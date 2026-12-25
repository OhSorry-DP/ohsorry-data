import test from 'node:test';
import assert from 'node:assert/strict';
import { advanceInitialStart, alignGrowthPoints, appendGrowthPoint, aggregateGrowthMonths, findInitialLoad, replayGrowth, shelfRevision } from './growth-lib.mjs';
import { calculateOfficialScores } from './official-score.mjs';

const row = (song, style, date, { version = 34, lamp = 2, ex = 1500, bp = 20, notes = 1000 } = {}) =>
  [song, 3, lamp, ex, version, `${String(date).slice(0, 4)}-${String(date).slice(4, 6)}-${String(date).slice(6, 8)}T12:00:00+09:00`, String(date), style, bp, notes];

test('initial load uses ratio capped at 100 and folds through the last bulk date in its window', () => {
  const rows = [...Array.from({ length: 100 }, (_, i) => row(i, 1, 20260101)), ...Array.from({ length: 100 }, (_, i) => row(i + 100, 1, 20260110))];
  const result = findInitialLoad({ histRows: rows });
  assert.equal(result.details[0].threshold, 40);
  assert.equal(result.start[0], 20260110);
  const cappedRows = Array.from({ length: 500 }, (_, i) => row(i, 1, i < 100 ? 20260101 : 20260102));
  assert.equal(findInitialLoad({ histRows: cappedRows }).details[0].threshold, 100);
  assert.deepEqual(findInitialLoad({ histRows: [row(1, 1, 20260101)] }).start, [20260101, null]);
  assert.throws(() => findInitialLoad({ histRows: [], options: { ratio: 0 } }));
});

test('append replaces same month, preserves equal-value months, and rejects reverse months', () => {
  const points = [[202601, 1, 2], [202602, 1, 2]];
  assert.deepEqual(appendGrowthPoint({ points, month: 202602, values: [1, 2] }), [[202601, 1, 2], [202602, 1, 2]]);
  assert.throws(() => appendGrowthPoint({ points, month: 202512, values: [1, 2] }), RangeError);
  assert.equal(points.length, 2);
});

test('초기 적재 시작일은 빈 모드를 채우고 첫 대량 적재 28일 안에서만 뒤로 간다', () => {
  const bulk = (from, count, style, date) => Array.from({ length: count }, (_, i) => row(from + i, style, date));
  const early = [row(1, 1, 20260510), ...bulk(100, 200, 1, 20260601), ...bulk(400, 150, 1, 20260605), ...bulk(100, 120, 0, 20260605)];
  assert.deepEqual(advanceInitialStart({ histRows: early, saved: [20260510, null] }), [20260605, 20260605]);
  const late = [...early, row(900, 1, 20260801)];
  assert.deepEqual(advanceInitialStart({ histRows: late, saved: [20260601, 20260605] }), [20260601, 20260605]);
  assert.deepEqual(advanceInitialStart({ histRows: early, saved: [20260610, 20260605] }), [20260610, 20260605]);
});

test('대량 적재가 첫 기록일에서 29일이면 접고 30일이면 첫 기록일을 유지한다', () => {
  const rows = (first, bulkDate) => [row(1, 1, first), ...Array.from({ length: 20 }, (_, i) => row(i + 10, 1, bulkDate))];
  const folded = findInitialLoad({ histRows: rows(20260501, 20260530) }).details[0];
  assert.equal(folded.startDate, 20260530);
  assert.deepEqual(folded.foldedDates, [20260501, 20260530]);
  const guarded = findInitialLoad({ histRows: rows(20260501, 20260531) }).details[0];
  assert.equal(guarded.startDate, 20260501);
  assert.deepEqual(guarded.foldedDates, [20260501]);
});

test('공식 별점 맞춤은 DP 과거 상한과 마지막 값만, SP 마지막 값만 바꾸며 빈 모드는 만들지 않는다', () => {
  const points = [[202601, 4, 8], [202602, 9, null], [202603, null, 6], [202604, 7, 10]];
  const aligned = alignGrowthPoints({ points, star: 5, spStar: 11 });
  assert.deepEqual(aligned, [[202601, 4, 8], [202602, 5, null], [202603, null, 6], [202604, 5, 11]]);
  assert.deepEqual(points, [[202601, 4, 8], [202602, 9, null], [202603, null, 6], [202604, 7, 10]]);
  assert.deepEqual(alignGrowthPoints({ points: [[202601, null, null]], star: 3, spStar: 4 }), [[202601, null, null]]);
});

test('replay is monthly, limits prefixes, carries previous fields, and stores two stars', () => {
  const histRows = [row(1, 1, 20261002), row(2, 0, 20261001), row(1, 1, 20261001)];
  const shelf = { dp: { order: ['12.1'], totals: { '12.1': 10 }, tiers: {} }, sp: { order: ['S'], totals: { S: 10 }, tiers: {} } };
  const seen = [];
  const result = replayGrowth({ id: 'x', histRows, songs: [], arrange: [], R: {}, revision: 'r1', shelf,
    historyInputsFn: (_id, prefix) => ({ prefix }),
    calculateFn: ({ inputs, previousUser, includeOsPattern }) => {
      seen.push([inputs.prefix.map((item) => item[0]), previousUser?.sp_star ?? null, includeOsPattern]);
      const n = inputs.prefix.length;
      return { userFields: { star: n, r_star: 1, sp_star: 10 - n, sp_r_star: 4 } };
    } });
  assert.deepEqual(seen, [[[1, 2, 1], null, false]]);
  assert.deepEqual(result.growth.points, [[202610, 3, 7]]);
  assert.equal(result.calculationCount, 1);
});

test('monthly ramp first entry and increase use shelf denominator thresholds', () => {
  const tiers = {};
  for (let i = 0; i < 10; i++) tiers[`${i + 1}|3`] = '12.1';
  const histRows = [
    row(1, 1, 20261031, { lamp: 2 }), row(1, 1, 20261101, { lamp: 3 }),
    row(2, 1, 20261031, { lamp: 3 }), row(2, 1, 20261120, { lamp: 5 }),
  ];
  const shelf = { dp: { order: ['12.1'], totals: { '12.1': 10 }, tiers }, sp: { order: ['S'], totals: { S: 9 }, tiers: {} } };
  const months = aggregateGrowthMonths({ histRows, start: [null, null], shelf });
  assert.deepEqual(months, [[202610, [0, [], [['12.1', 3]]], null], [202611, [2, [['12.1', 3, 1, 2, 10]], [['12.1', 5]]], null]]);
  assert.equal(shelfRevision(shelf).length, 64);
});

test('partial initial month uses its end date as baseline, separates non-tier lamps, and respects denominator 9', () => {
  const tiers = {};
  for (let song = 1; song <= 9; song++) tiers[`${song}|3`] = '12.1';
  tiers['10|3'] = '12.2';
  const shelf = { dp: { order: ['12.1', '12.2'], totals: { '12.1': 9, '12.2': 10 }, tiers }, sp: { order: [], totals: {}, tiers: {} } };
  const histRows = [
    row(1, 1, 20260612, { lamp: 3 }), row(2, 1, 20260612, { lamp: 2 }),
    row(2, 1, 20260614, { lamp: 3 }), row(10, 1, 20260614, { lamp: 3 }), row(20, 1, 20260615, { lamp: 2 }),
    row(20, 1, 20260701, { lamp: 3 }), row(3, 1, 20260702, { lamp: 3 }),
  ];
  const months = aggregateGrowthMonths({ histRows, start: [20260613, null], shelf });
  assert.deepEqual(months, [
    [202606, [1, [], [['12.2', 3]]], null],
    [202607, [1, [], []], null],
  ]);
});

test('unavailable months are null and months without any active mode are omitted', () => {
  const shelf = { dp: { order: [], totals: {}, tiers: {} }, sp: { order: [], totals: {}, tiers: {} } };
  const histRows = [row(1, 1, 20260501), row(2, 1, 20260701)];
  assert.deepEqual(aggregateGrowthMonths({ histRows, start: [20260615, null], shelf }), [[202607, [0, [], []], null]]);
});

test('monthly AC season re-registration uses cumulative best and does not count season re-attainment', () => {
  const histRows = [row(1, 0, 20261001, { version: 33, lamp: 4, bp: 10 }), row(1, 0, 20261101, { version: 34, lamp: 2, bp: 9 }),
    row(1, 0, 20261201, { version: 35, lamp: 4, bp: 9 })];
  const shelf = { dp: { order: [], totals: {}, tiers: {} }, sp: { order: [], totals: {}, tiers: {} } };
  assert.deepEqual(aggregateGrowthMonths({ histRows, start: [null, null], shelf }),
    [[202610, null, [0, [], []]], [202611, null, [0, [], []]], [202612, null, [0, [], []]]]);
});

test('includeOsPattern false preserves userFields and skips the feature kernel', () => {
  const R = {
    ratingJson: { ratings: [], rateStar: { scale: { unit: 1, star0: 0 } }, spRateStar: {} },
    onlyOSR2eLib: { inferEreter: () => ({ ereterStar: 2, ohsorryStar: 1 }) }, ereterData: { charts: [], players: {} },
    userRateStarLib: { inferUserRStar: () => ({ rStar: 3 }) }, norm: () => 0,
    spSkillLib: { computeSpStarGuarded: () => ({ cpiInt: 4, star: 5 }) }, cpiData: [],
    patternScoreKernelLib: { computePatternScoreKernel: () => ({ matched: 0, vec: null }) },
  };
  const inputs = { dpCharts: [], dp: [], sp: [], spRateRows: [] };
  const base = { id: 'x', inputs, R, previousUser: null, previousOsPattern: [] };
  assert.deepEqual(calculateOfficialScores({ ...base, includeOsPattern: false }).userFields,
    calculateOfficialScores(base).userFields);
});

