import test from 'node:test';
import assert from 'node:assert/strict';
import { appendGrowthPoint, aggregateGrowthMonths, findInitialLoad, replayGrowth } from './growth-lib.mjs';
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

test('append replaces same day, removes a now duplicate preceding point, and rejects reverse dates', () => {
  const points = [[20260101, 1, 2, 3, 4], [20260102, 2, 2, 3, 4]];
  assert.deepEqual(appendGrowthPoint({ points, date: 20260102, values: [1, 2, 3, 4] }), [[20260101, 1, 2, 3, 4]]);
  assert.throws(() => appendGrowthPoint({ points, date: 20251231, values: [1, 2, 3, 4] }), RangeError);
  assert.equal(points.length, 2);
});

test('replay limits each prefix to its date, passes previous fields, and accepts SP decrease', () => {
  const histRows = [row(1, 1, 20261002), row(2, 0, 20261001), row(1, 1, 20261001)];
  const seen = [];
  const result = replayGrowth({ id: 'x', histRows, songs: [], arrange: [], R: {}, revision: 'r1', compressedThrough: 20260930,
    historyInputsFn: (_id, prefix) => ({ prefix }),
    calculateFn: ({ inputs, previousUser, includeOsPattern }) => {
      seen.push([inputs.prefix.map((item) => item[0]), previousUser?.sp_star ?? null, includeOsPattern]);
      const n = inputs.prefix.length;
      return { userFields: { star: n, r_star: 1, sp_star: 10 - n, sp_r_star: 4 } };
    } });
  assert.deepEqual(seen, [[[2, 1], null, false], [[1, 2, 1], 8, false]]);
  assert.deepEqual(result.growth.points, [[20261001, 2, 1, 8, 4], [20261002, 3, 1, 7, 4]]);
  assert.equal(result.calculationCount, 2);

  const compressedRows = [row(9, 1, 20260920), row(9, 1, 20260927)];
  const compressed = replayGrowth({ id: 'x', histRows: compressedRows, songs: [], arrange: [], R: {}, revision: 'r1',
    historyInputsFn: (_id, prefix) => ({ prefix }), calculateFn: ({ inputs }) => ({ userFields: { star: inputs.prefix.length, r_star: null, sp_star: null, sp_r_star: null } }) });
  assert.equal(compressed.growth.points.at(-1)[0], 20260927);
});

test('monthly counts use month boundary, ignore first observation, and distinguish BP null from zero', () => {
  const histRows = [
    row(1, 1, 20261031, { lamp: 2, ex: 1500, bp: 8 }),
    row(1, 1, 20261101, { lamp: 4, ex: 1800, bp: 0 }),
    row(2, 1, 20261101, { lamp: 1, ex: 1500, bp: null }),
    row(2, 1, 20261120, { lamp: 5, ex: 1800, bp: 1 }),
  ];
  histRows.push([3, 3, 2, 1500, 34, '2026-10-31T12:00:00+09:00', '20261031', 1],
    [3, 3, 2, 1800, 34, '2026-11-20T12:00:00+09:00', '20261120', 1]);
  const months = aggregateGrowthMonths({ histRows, songs: [{ song_id: 3, textage_song_id: 'song3' }],
    textageMeta: { songs: { song3: { notes: { DA: 1000 } } } }, start: [null, null] });
  assert.deepEqual(months, [[202611, 1, 2, 1, null, null, null]]);
});

test('monthly AC season re-registration uses cumulative best and does not count season re-attainment', () => {
  const histRows = [row(1, 0, 20261001, { version: 33, lamp: 4, bp: 10 }), row(1, 0, 20261101, { version: 34, lamp: 2, bp: 9 }),
    row(1, 0, 20261201, { version: 35, lamp: 4, bp: 9 })];
  assert.deepEqual(aggregateGrowthMonths({ histRows, songs: [], start: [null, null] }),
    [[202611, null, null, null, 0, 0, 1], [202612, null, null, null, 0, 0, 0]]);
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

