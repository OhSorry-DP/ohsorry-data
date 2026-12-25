import test from 'node:test';
import assert from 'node:assert/strict';
import { advanceInitialStart, alignGrowthPoints, appendGrowthPoint, aggregateGrowthMonths, findInitialLoad, replayGrowth, shelfRevision, prepareFreshGrowth, applyFreshGrowth } from './growth-lib.mjs';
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

test('공식 별점 맞춤은 마지막 유효 점만 바꾸고 SP 마지막 값만 바꾸며 빈 모드는 만들지 않는다', () => {
  const points = [[202601, 4, 8], [202602, 9, null], [202603, null, 6], [202604, 7, 10]];
  const aligned = alignGrowthPoints({ points, star: 5, spStar: 11 });
  assert.deepEqual(aligned, [[202601, 4, 8], [202602, 9, null], [202603, null, 6], [202604, 5, 11]]);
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
  assert.deepEqual(result.growth.points, [[202610, null, 7]]);
  assert.equal('dpRawByMonth' in result, false);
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

test('fresh SP growth excludes initial plays and counts first-play charts once at their month-end best lamp', () => {
  const histRows = [row(1, 0, 20260101, { lamp: 7 }), row(5, 0, 20260210, { lamp: 2 }),
    row(2, 0, 20260302, { lamp: 2 }), row(2, 0, 20260320, { lamp: 7 }),
    row(3, 0, 20260303, { lamp: 2 }), row(3, 0, 20260325, { lamp: 6 }),
    row(4, 0, 20260305, { lamp: 2, version: -10 })];
  for (const item of histRows) item[6] = `${String(item[6]).slice(0, 4)}-${String(item[6]).slice(4, 6)}-${String(item[6]).slice(6, 8)}`;
  const shelf = { sp: { order: ['S'], totals: { S: 5 }, tiers: { '1|3': 'S', '2|3': 'S', '3|3': 'S', '4|3': 'S', '5|3': 'S' } } };
  const songs = [1, 2, 3, 4, 5].map(song_id => ({ song_id, textage_song_id: String(song_id), title: `song${song_id}` }));
  const prepared = prepareFreshGrowth({ id: 'x', histRows, start: [null, 20260101], shelf, songs,
    points: [[202602, 10, 9], [202603, 10, 8]], targetMonths: [202603] });
  assert.equal(prepared.length, 1);
  assert.equal(prepared[0].month, 202603);
  assert.deepEqual(prepared[0].groups, [
    { tier: 'S', lamp: 6, count: 1, denominator: 5, chartKeys: ['3|3'] },
    { tier: 'S', lamp: 7, count: 1, denominator: 5, chartKeys: ['2|3'] },
  ]);
});

test('fresh SP growth ranks whole-group impacts after aligned drops and preserves invalid and negative impacts', () => {
  const points = alignGrowthPoints({ points: [[202601, 1, 10], [202602, 1, null], [202603, 1, 8], [202604, 1, 9]], star: null, spStar: 7 });
  const fallingMonths = points.filter((point, index) => point[2] != null && points.slice(0, index).reverse().find(old => old[2] != null)?.[2] > point[2]).map(point => point[0]);
  assert.deepEqual(fallingMonths, [202603, 202604]);
  const rows = [{ song_id: 1, diff: 3 }, { song_id: 2, diff: 3 }, { song_id: 3, diff: 3 }, { song_id: 4, diff: 3 }];
  const prepared = [{ month: 202604, spGridRows: rows, groups: [
    { tier: 'S', lamp: 3, count: 2, denominator: 4, chartKeys: ['1|3', '2|3'] },
    { tier: 'S', lamp: 4, count: 1, denominator: 4, chartKeys: ['3|3'] },
    { tier: 'S', lamp: 5, count: 1, denominator: 4, chartKeys: ['4|3'] },
    { tier: 'S', lamp: 6, count: 1, denominator: 4, chartKeys: ['1|3'] },
    { tier: 'S', lamp: 7, count: 1, denominator: 4, chartKeys: ['2|3'] },
    { tier: 'S', lamp: 8, count: 1, denominator: 4, chartKeys: ['3|3'] },
  ] }];
  const score = grid => {
    if (grid.length === 4) return 100;
    if (!grid.some(row => row.song_id === 1) && !grid.some(row => row.song_id === 2)) return 97;
    if (!grid.some(row => row.song_id === 3)) return 108;
    if (!grid.some(row => row.song_id === 4)) return null;
    if (!grid.some(row => row.song_id === 2)) return 102;
    if (!grid.some(row => row.song_id === 1)) return 100;
    return 100;
  };
  const months = [[202604, [0, [], []], [0, [], [], [['old', 1, 1, 4]]]], [202605, [0, [], []], [0, [], []]]];
  const applied = applyFreshGrowth({ months, prepared, targetMonths: [202604, 202605], starOf: score });
  assert.deepEqual(applied[0][2][3], [['S', 4, 1, 4], ['S', 8, 1, 4], ['S', 7, 1, 4]]);
  assert.equal(applied[1][2].length, 3);
  assert.deepEqual(months[0][2][3], [['old', 1, 1, 4]]);
  assert.throws(() => applyFreshGrowth({ months: [[202604, [0, [], []], [0, [], []]]], prepared,
    targetMonths: [202604], starOf: () => Infinity }), TypeError);
  const invalidLast = applyFreshGrowth({ months: [[202604, [0, [], []], [0, [], []]]], prepared,
    targetMonths: [202604], starOf: grid => grid.length === 4 ? 100 : grid.some(row => row.song_id === 4) ? 100 : null });
  assert.equal(invalidLast[0][2].length, 3);
  assert.equal(invalidLast[0][2][3], undefined);
});

test('fresh DP growth uses raw monthly drops, skips null SP-only months, and leaves SP serialization unchanged', () => {
  const histRows = [row(1, 1, 20260101, { lamp: 3 }), row(8, 0, 20260210, { lamp: 3 }),
    row(2, 1, 20260302, { lamp: 3 }), row(3, 1, 20260402, { lamp: 3 })];
  for (const item of histRows) item[6] = `${String(item[6]).slice(0, 4)}-${String(item[6]).slice(4, 6)}-${String(item[6]).slice(6, 8)}`;
  const shelf = { dp: { order: ['12.1'], totals: { '12.1': 20 }, tiers: { '2|3': '12.1', '3|3': '12.1' } },
    sp: { order: [], totals: {}, tiers: {} } };
  const songs = [1, 2, 3, 8].map(song_id => ({ song_id, textage_song_id: String(song_id), title: `song${song_id}` }));
  const replayed = replayGrowth({ id: 'x', histRows, songs,
    arrange: [], R: {}, revision: 'r1', shelf, historyInputsFn: (_id, prefix) => ({ month: Number(prefix.at(-1)[6].replaceAll('-', '').slice(0, 6)) }),
    calculateFn: ({ inputs }) => ({ userFields: { star: 5, sp_star: inputs.month === 202602 ? 7 : 8 },
      dpRawStar: ({ 202601: 10.004, 202603: 9.996, 202604: 10.01 })[inputs.month] ?? null }) });
  assert.deepEqual(replayed.growth.points, [[202601, 10, null], [202602, null, 7], [202603, 10, null], [202604, 10.01, null]]);
  assert.equal('dpRawByMonth' in replayed, false);
  const points = replayed.growth.points;
  const targetMonths = [202601, 202603, 202604];
  const prepared = prepareFreshGrowth({ id: 'x', histRows, start: replayed.growth.start, shelf, songs: [1, 2, 3, 8].map(song_id => ({ song_id, textage_song_id: String(song_id), title: `song${song_id}` })), points,
    targetMonths: [202603], mode: 'dp' });
  assert.equal(prepared[0].month, 202603);
  assert.ok(Array.isArray(prepared[0].dpGridRows));
  const months = aggregateGrowthMonths({ histRows, start: replayed.growth.start, shelf });
  for (const item of months) item[2] = [0, [], [], ['sp-preserved']];
  const spBefore = JSON.stringify(months.map(item => item[2]));
  let scoreCalls = 0;
  const applied = applyFreshGrowth({ months, prepared, targetMonths, mode: 'dp', starOf: () => scoreCalls++ === 0 ? 10 : 12 });
  assert.deepEqual(applied.find(item => item[0] === 202603)[1][3], [['12.1', 3, 1, 20]]);
  assert.equal(applied.find(item => item[0] === 202604)[1].length, 3);
  assert.equal(JSON.stringify(applied.map(item => item[2])), spBefore);
  assert.equal(JSON.stringify(months.map(item => item[2])), spBefore);
  const adjusted = alignGrowthPoints({ points: [[202601, 10, null], [202602, null, 4], [202603, 9.99, null], [202604, 10.01, null]], star: 10.014, spStar: null });
  assert.deepEqual(adjusted, [[202601, 10, null], [202602, null, 4], [202603, 9.99, null], [202604, 10.014, null]]);
  assert.equal(Math.round(adjusted[2][1] * 100) < Math.round(adjusted[0][1] * 100), true);
  assert.equal(Math.round(adjusted[3][1] * 100) < Math.round(adjusted[2][1] * 100), false);
});

