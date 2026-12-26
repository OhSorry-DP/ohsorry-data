import test from 'node:test';
import assert from 'node:assert/strict';
import { advanceInitialStart, alignGrowthPoints, appendGrowthPoint, aggregateGrowthMonths, findInitialLoad, replayGrowth, shelfRevision, rankGrowthMonths } from './growth-lib.mjs';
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
  assert.deepEqual(result.rawStars, [[202610, null, null]]);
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

test('상승은 영향도 순으로 재정렬하고 음수는 빼며 0은 기존 비율 순서를 유지한다', () => {
  const histRows = [];
  const tiers = {};
  const songs = [];
  for (let song = 1; song <= 8; song += 1) {
    histRows.push(row(song, 1, 20261010, { lamp: song <= 4 ? 3 : 2 }));
    if (song > 4) histRows.push(row(song, 1, 20261110, { lamp: 3 }));
    tiers[`${song}|3`] = String(song <= 4 ? song : song - 4);
    songs.push({ song_id: song, textage_song_id: String(song), title: `s${song}` });
  }
  for (const item of histRows) item[6] = `${String(item[6]).slice(0, 4)}-${String(item[6]).slice(4, 6)}-${String(item[6]).slice(6, 8)}`;
  const shelf = { dp: { order: ['1', '2', '3', '4'], totals: { 1: 40, 2: 10, 3: 10, 4: 10 }, tiers },
    sp: { order: [], totals: {}, tiers: {} } };
  const months = aggregateGrowthMonths({ histRows, start: [null, null], shelf, allIncreases: true });
  const ranked = rankGrowthMonths({ id: 'x', histRows, songs, shelf, start: [null, null], months, oldMonths: [],
    points: [[202610, 90, null], [202611, 100, null]], riseTargets: { dp: [202611], sp: [] }, fallTargets: {},
    rawStars: [[202610, 90, null], [202611, 100, null]],
    starOf: { dp: grid => {
      if (grid.some(item => item.song_id === 5 && item.lamp === 2)) return 99;
      if (grid.some(item => item.song_id === 6 && item.lamp === 2)) return 101;
      return 100;
    }, sp: () => null } });
  assert.deepEqual(ranked[1][1][1], [['1', 3, 1, 2, 40], ['3', 3, 1, 2, 10], ['4', 3, 1, 2, 10]]);
  assert.deepEqual(aggregateGrowthMonths({ histRows, start: [null, null], shelf })[1][1][1].length, 3);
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

test('SP 하드·FAILED 묶음은 같은 EXH 미달로 합쳐 영향도를 다시 매기고 FC 미달도 보존한다', () => {
  const histRows = [row(1, 0, 20260402, { lamp: 4 }), row(2, 0, 20260403, { lamp: 1 }),
    row(3, 0, 20260404, { lamp: 6 }), row(4, 0, 20260405, { lamp: 2 }), row(5, 0, 20260406, { lamp: 8 })];
  for (const item of histRows) item[6] = `${String(item[6]).slice(0, 4)}-${String(item[6]).slice(4, 6)}-${String(item[6]).slice(6, 8)}`;
  const songs = [1, 2, 3, 4, 5].map(song_id => ({ song_id, textage_song_id: String(song_id), title: `s${song_id}` }));
  const shelf = { dp: { order: [], totals: {}, tiers: {} },
    sp: { order: ['S'], totals: { S: 10 }, tiers: Object.fromEntries(songs.map(song => [`${song.song_id}|3`, 'S'])) } };
  const points = [[202603, null, 100], [202604, null, 90]];
  const months = [[202604, null, [0, [], []]]];
  const star = grid => {
    const has1 = grid.some(item => item.song_id === 1), has2 = grid.some(item => item.song_id === 2), has3 = grid.some(item => item.song_id === 3);
    if (!has1 && !has2) return 99;
    if (!has1) return 92;
    if (!has2) return 94;
    if (!has3) return 96;
    const a = grid.find(item => item.song_id === 1)?.lamp;
    const b = grid.find(item => item.song_id === 2)?.lamp;
    const c = grid.find(item => item.song_id === 3)?.lamp;
    if ((has1 && a === 5) || (has2 && b === 5)) return 91;
    if (c === 7) return 91;
    return 90;
  };
  const ranked = rankGrowthMonths({ id: 'x', histRows, songs, shelf, start: [null, null], points, months, oldMonths: [],
    fallTargets: { sp: [202604] }, starOf: { dp: () => null, sp: star } });
  assert.deepEqual(ranked.find(month => month[0] === 202604)[2][3], [['S', 5, 2, 10], ['S', 7, 1, 10]]);
});

test('DP rank uses raw month-end star, retains other-mode data, and allows FC as the missing target', () => {
  const histRows = [row(2, 1, 20260302, { lamp: 6 })];
  histRows[0][6] = '2026-03-02';
  const songs = [{ song_id: 2, textage_song_id: '2', title: 's2' }];
  const shelf = { dp: { order: ['12.1'], totals: { '12.1': 20 }, tiers: { '2|3': '12.1' } },
    sp: { order: [], totals: {}, tiers: {} } };
  const points = [[202602, 10, null], [202603, 9, null]];
  const months = [[202603, [0, [['12.1', 7, 1, 1, 20]], []], [0, [], [], [['keep', 2, 1, 4]]]]];
  const ranked = rankGrowthMonths({ id: 'x', histRows, songs, shelf, start: [null, null], points, months,
    oldMonths: [[202603, [0, [], []], [0, [], [], [['keep', 2, 1, 4]]]]],
    riseTargets: { dp: [202603] }, fallTargets: { dp: [202603] }, rawStars: [[202603, 9, null]],
    starOf: { dp: grid => !grid.length ? 10 : grid.some(item => item.lamp === 7) ? 9.01 : 9, sp: () => null } });
  assert.deepEqual(ranked.find(month => month[0] === 202603)[1][3], [['12.1', 7, 1, 20]]);
  assert.deepEqual(ranked.find(month => month[0] === 202603)[2][3], [['keep', 2, 1, 4]]);
});

