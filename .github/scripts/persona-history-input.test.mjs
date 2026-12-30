import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { historyInputs, loadPersonaResources, chartsFromGridRows, chartsFromPlays, createSongMaster, personaFor, validatePlaysDocument } from './persona-lib.mjs';
import { mergeScoreHistory } from './score-history.mjs';
import { validatePlaysDocument as validateWebPlaysDocument } from '../../../ohSorryWeb/functions/api/me/plays.js';

const songs = [{ song_id: 101, title: 'TEST', textage_song_id: 'test', series_no: 34, ac: true, legen: false }];
const textageMeta = { songs: { test: { title: 'TEST', notes: { DA: 1000, SA: 1000 }, levels: { DA: 12, SA: 12 } } } };
const h34 = [101, 3, 6, 1800, 34, '2026-10-21T01:02:03.123456+00:00', '2026-10-21', 1, 20, 1000];
const late33 = [101, 3, 4, 1900, 33, '2026-10-22T01:02:03.123457+00:00', '2026-10-22', 1, 18, 1000];
const R = { textageMeta };

test('병합된 전체 hist로 DP grid와 persona 차트를 만든다', () => {
  const merged = mergeScoreHistory([h34], [late33]);
  const out = historyInputs('12345678', merged, songs, [], R);
  assert.equal(merged.length, 2);
  assert.deepEqual([out.dp[0].ex_score, out.dp[0].lamp, out.dp[0].bp], [1900, 6, 18]);
  assert.deepEqual([out.dpCharts[0].exScore, out.dpCharts[0].lampNum], [1900, 6]);
  const high33 = [...late33]; high33[3] = 1950; high33[2] = 6;
  const keptBest = mergeScoreHistory([h34, high33], [late33]);
  assert.equal(keptBest.length, 2);
  assert.equal(keptBest.find((row) => row[4] === 33)[3], 1950);
});

test('SP r-star 입력은 DBR을 빼고 전 시즌 원행과 note_count를 보존한다', () => {
  const s34 = [...h34]; s34[7] = 0;
  const s33 = [...late33]; s33[7] = 0;
  const old = [...s34]; old[4] = 0;
  const dbr = [...s34]; dbr[4] = -10;
  const out = historyInputs('12345678', [s34, s33, old, dbr], songs, [], R);
  assert.equal(out.sp.length, 1);
  assert.equal(out.spRateRows.length, 3);
  assert.deepEqual(out.spRateRows.map((r) => r.played_version), [34, 33, 0]);
  assert.ok(out.spRateRows.every((r) => r.note_count === 1000 && r.title === 'TEST'));
});

test('마이크로초 동률 tie 규칙과 8열 null 보충을 유지하고入力を変更しない', () => {
  const a = [...h34]; a[3] = 1900; a[2] = 6;
  const b = [...a]; b[4] = 33; b[5] = '2026-10-21T01:02:03.123457+00:00';
  const eight = [...a.slice(0, 8)]; eight[7] = 0;
  const input = [a, b, eight]; const before = structuredClone(input);
  const out = historyInputs('12345678', input, songs, [], R);
  assert.equal(out.dp[0].played_version, 34);
  assert.equal(out.spRateRows[0].bp, null);
  assert.equal(out.spRateRows[0].note_count, null);
  assert.deepEqual(input, before);
});

test('song join 후 차트 변환하고 미존재 song은 제외, timestamp 오류는 예외', () => {
  const missing = [...h34]; missing[0] = 999;
  const out = historyInputs('12345678', [h34, missing], songs, [], R);
  assert.equal(out.dpCharts.length, 1);
  assert.equal(out.dpCharts[0].title, 'TEST');
  const bad = [...h34]; bad[5] = 'not-a-date';
  assert.throws(() => historyInputs('12345678', [bad], songs, [], R), /timestamp/);
});

test('공식 로더는 wrapper·필수 모듈을 읽고 누락 자산을 실패시킨다', async () => {
  const originalFetch = globalThis.fetch;
  const urls = [];
  const json = {
    'textage-meta.json': { songs: {} }, 'ohSorryRating.json': { ratings: {}, rateStar: { scale: 1 }, spRateStar: {} },
    'zasa-data.json': { charts: [] }, 'patterns-dp-0810.json': {}, 'patterns-dp-1112.json': {},
    'patterns-dp-rest.json': {}, 'feature-scores-slim.json': { scores: {} },
    'rate-reference-slim.json': { rates: {} }, 'sp-feature-scores-slim.json': { scores: {} },
    'sp-arrange.json': {}, 'sp-rate-reference.json': { byGameLevel: {} }, 'ereter-data.json': { charts: [], players: {} }, 'cpi.json': [],
  };
  const modules = new Set(['calcWeakness.js', 'persona.js', 'normTitle.js', 'reachNps.js', 'onlyOSR.js', 'OSR13.5+.js', 'onlyOSRtoEreter.js', 'userRateStar.js', 'spUserRateStar.js', 'spSkillCpi.js', 'cpiStar.js', 'patternScoreKernel.js']);
  globalThis.fetch = async (url) => {
    urls.push(String(url));
    const name = String(url).split('?')[0].split('/').at(-1);
    if (modules.has(name)) return { ok: true, text: async () => name === 'normTitle.js' ? 'exports.norm = (s) => s;' : 'module.exports = {};' };
    if (name in json) return { ok: true, text: async () => JSON.stringify(json[name]) };
    return { ok: false, status: 404, text: async () => '' };
  };
  try {
    const R = await loadPersonaResources({ official: true });
    for (const key of ['ratingJson', 'ereterData', 'cpiData', 'onlyOSR2eLib', 'userRateStarLib', 'spUserRateStarLib', 'spSkillLib', 'patternScoreKernelLib', 'spFeatScores']) assert.ok(key in R, key);
    assert.deepEqual(R.ratingJson.ratings, {});
    assert.deepEqual(R.ereterData.charts, []);
    assert.ok(urls.some((u) => u.includes('https://data.iidx.in/lib/spUserRateStar.js')));
    json['ohSorryRating.json'] = { ratings: {}, rateStar: { scale: 1 } };
    await assert.rejects(loadPersonaResources({ official: true }), /official resources missing/);
    json['ohSorryRating.json'] = { ratings: {}, rateStar: { scale: 1 }, spRateStar: {} };
    json['sp-feature-scores-slim.json'] = {};
    await assert.rejects(loadPersonaResources({ official: true }), /official resources missing/);
  } finally { globalThis.fetch = originalFetch; }
});

test('기본 로더 모드 시그니처와 기존 차트 변환은 호환된다', () => {
  const rows = [{ song_id: 101, diff: 3, lamp: 6, ex_score: 1900, title: 'TEST', textage_song_id: 'test', bp: 18 }];
  assert.equal(chartsFromGridRows(rows, textageMeta)[0].noteCount, 1000);
  assert.equal(loadPersonaResources.length, 0);
});

test('운영 songs.json 행에 textage-meta의 다섯 DP 노트 수를 결합한다', () => {
  const operationalSongs = [{ song_id: 101, title: 'TEST', ac: true, legen: false, textage_song_id: 'test', series_no: 34 }];
  const master = createSongMaster(operationalSongs, { songs: { test: { notes: { DB: 101, DN: 201, DH: 301, DA: 401, DX: 501 } } } });
  assert.deepEqual(master, [{ ...operationalSongs[0], charts: {
    DPB: { notes: 101 }, DPN: { notes: 201 }, DPH: { notes: 301 }, DPA: { notes: 401 }, DPL: { notes: 501 },
  } }]);
  assert.throws(() => createSongMaster(operationalSongs, {}), /textage-meta songs/);
  assert.throws(() => createSongMaster(operationalSongs, { songs: { test: { notes: {} } } }), /textage-meta 노트 결합 0곡/);
});

const playRow = () => ({
  timestamp: '2026-10-22T01:02:03.123456Z', song_id: '101', title: 'TEST', difficulty: 'DPA', notes: '1000',
  ex_score: '1800', pgreat: '900', great: '0', miss_count: '20', clear_lamp: '6', dj_rate_pct: '90.00', dj_rank: 'A',
  judge_16: '900 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0', settings_p1_11: '0 0 0 0 0 0 0 0 0 0 0',
  settings_p2_11: '', battle_flag: '0', gauge_p1_w77: '', gauge_p2_w78: '', source: 'playdata',
});

test('plays 문서 검증은 Web 정본과 유효·무효 코퍼스에서 일치한다', () => {
  const good = { v: 1, plays: [playRow()] };
  const detail = {
    v: 1, timestamp: good.plays[0].timestamp, complete: true, samples: 1, dt_ms: 1, p1: {
      fs: { fast_great: 0, fast_good: 0, slow_great: 0, slow_good: 0 }, fs_unresolved: 0, fs_ok: true,
      lanes: Array.from({ length: 8 }, () => [0, 0, 0, 0, 0, 0]), lanes_ok: true,
      lane_fs: Array.from({ length: 8 }, () => [0, 0, 0, 0]), lane_fs_unresolved: 0,
    }, p2: { fs: null, fs_unresolved: 0, fs_ok: false, lanes: Array.from({ length: 8 }, () => [0, 0, 0, 0, 0, 0]),
      lanes_ok: false, lane_fs: null, lane_fs_unresolved: 0 },
  };
  const validDetail = structuredClone(good); validDetail.plays[0].detail = detail;
  const validOptional = structuredClone(good); validOptional.plays[0].lane_order_p1 = '0123456';
  const invalid = [];
  invalid.push([playRow()]);
  invalid.push({ v: 1, columns: [playRow()] });
  for (const mutate of [
    (row) => delete row.title,
    (row) => { row.ex_score = 1; },
    (row) => { row.extra = 'x'; },
    (row) => { row.title = '가'.repeat(1366); },
    (row) => { row.lane_order_p1 = '0012345'; },
    (row) => { row.detail = { v: 1 }; },
  ]) { const row = playRow(); mutate(row); invalid.push({ v: 1, plays: [row] }); }
  invalid.push({ v: 2, plays: [] });
  const boundary = playRow(); boundary.title = 'a'.repeat(4096);
  const overBoundary = playRow(); overBoundary.title = 'a'.repeat(4097);
  const maxRows = { v: 1, plays: Array(1000).fill(playRow()) };
  const cases = [[good, true], [validDetail, true], [validOptional, true], [{ v: 1, plays: [] }, true],
    [{ v: 1, plays: [boundary] }, true], [maxRows, true], [invalid[0], false], [invalid[1], false],
    ...invalid.slice(2).map((value) => [value, false]), [{ v: 1, plays: [overBoundary] }, false]];
  for (const [document, expected] of cases) {
    assert.equal(validateWebPlaysDocument(document), expected);
    assert.equal(validatePlaysDocument(document), expected);
    assert.equal(validatePlaysDocument(document), validateWebPlaysDocument(document));
  }
});

test('장기 plays 문서는 11000행과 유효한 archiveAccountId만 허용한다', () => {
  const row = playRow();
  assert.equal(validatePlaysDocument({ v: 1, plays: Array(11000).fill(row) }), true);
  assert.equal(validatePlaysDocument({ v: 1, plays: Array(11001).fill(row) }), false);
  assert.equal(validatePlaysDocument({ v: 1, archiveAccountId: 'acct_owner-1', plays: [row] }), true);
  for (const archiveAccountId of ['', 'account_1', 1, null]) {
    assert.equal(validatePlaysDocument({ v: 1, archiveAccountId, plays: [row] }), false);
  }
  assert.equal(validatePlaysDocument({ v: 1, plays: [row] }), true);
});

test('빈 plays persona 직렬화는 기존 인자 경로와 바이트가 같다', () => {
  const OriginalDate = globalThis.Date;
  const fixed = '2026-10-22T00:00:00.000Z';
  globalThis.Date = class extends OriginalDate {
    constructor(...args) { super(...(args.length ? args : [fixed])); }
  };
  try {
    const charts = Array.from({ length: 30 }, (_, i) => ({ title: `곡${i}`, diff: 'ANOTHER', exScore: 100, noteCount: 100, lampNum: 0 }));
    const R = {
      weaknessLib: { FEATS: [], calcUserWeakness: () => ({}), mergeInfDpAnalysisCharts: () => { throw new Error('empty plays must skip merge'); } },
      patternsMap: {}, norm: (s) => s, ratingData: {}, zasaData: [], rateRef: {}, featScores: {},
      personaLib: { richReportOf: () => ({ head: 'h', report: 'r', persona: { oneLiner: 'o', prose: 'p', tags: [], rel: {} } }) },
    };
    const original = personaFor(charts, R);
    const emptyPlays = personaFor(charts, R, null, [], null);
    assert.ok(Buffer.from(JSON.stringify(original)).equals(Buffer.from(JSON.stringify(emptyPlays))));
  } finally { globalThis.Date = OriginalDate; }
});

test('실제 Rating 엔진은 grid·FLIP·최고 동일 배치를 보존하고 101·1000번째 play를 변환한다', () => {
  const require = createRequire(import.meta.url);
  const weaknessLib = require('../../../ohSorryRating/modules/calcWeakness.js');
  const songsById = [], patternsMap = {}, plays = [];
  const metaSongs = {};
  for (let i = 0; i < 1000; i += 1) {
    const title = `TEST ${i}`; const textageId = `test${i}`;
    songsById.push({ song_id: i + 1, title, textage_song_id: textageId, ac: true, legen: false, series_no: 34 });
    metaSongs[textageId] = { notes: { DA: 10 } };
    patternsMap[textageId] = { title, c: { DP_ANO: {} } };
    const row = {
      timestamp: `2026-10-22T01:${String(Math.floor(i / 60)).padStart(2, '0')}:${String(i % 60).padStart(2, '0')}Z`,
      song_id: String(i + 1), title, difficulty: 'DPA', notes: '10', ex_score: i === 2 ? '0' : '20',
      pgreat: i === 2 ? '0' : '10', great: '0', miss_count: i === 2 ? '10' : '1', clear_lamp: i % 2 ? '4' : '0',
      dj_rate_pct: '50', dj_rank: 'A', judge_16: i === 2 ? '0 0 10 0 0 0 0 0 0 0 0 0 0 0 0 0' : '10 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0',
      settings_p1_11: '0 0 0 0 0 0 0 0 0 0 0', settings_p2_11: '',
      battle_flag: '0', gauge_p1_w77: '', gauge_p2_w78: '', source: 'playdata',
    };
    plays.push(row);
  }
  const songMaster = createSongMaster(songsById, { songs: metaSongs });
  const first = plays[0];
  const duplicate = { ...first, timestamp: '2026-10-23T00:00:00Z', ex_score: '20', pgreat: '10', judge_16: '10 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0', settings_p1_11: '0 0 0 1 0 0 0 0 0 0 0' };
  const lowerDuplicate = { ...duplicate, timestamp: '2026-10-22T23:00:00Z', ex_score: '18', pgreat: '9', judge_16: '9 0 1 0 0 0 0 0 0 0 0 0 0 0 0 0' };
  plays.splice(1, 0, duplicate);
  plays.splice(2, 0, lowerDuplicate);
  const rejected = [
    { battle_flag: '1' },
    { play_speed: '2' },
    { settings_p1_11: '0 0 6 0 0 0 0 0 0 0 0' },
    { judge_16: '0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0' },
    { judge_16: '' },
    { notes: '11' },
  ].map((patch, index) => ({ ...plays[3], ...patch, timestamp: `2026-10-24T00:00:0${index}Z` }));
  plays.push(...rejected);
  const assist = { ...plays[3], timestamp: '2026-10-24T00:00:10Z', settings_p1_11: '0 0 1 0 0 0 0 0 0 0 0' };
  plays.push(assist);
  const grid = [{ title: 'TEST 0', textageSongId: 'test0', diff: 'ANOTHER', exScore: 12, noteCount: 10, lamp: 6, lampNum: 6 }];
  const before = structuredClone(grid);
  const opts = { iidxId: 'INF123', songMaster, patternsMap, normFn: (s) => String(s).toLowerCase() };
  const converted = chartsFromPlays(grid, plays, opts, weaknessLib);
  assert.deepEqual(grid, before);
  assert.ok(converted.some((row) => row.title === 'TEST 0' && row._gridLampNum === 6));
  const firstChart = converted.filter((row) => row.title === 'TEST 0');
  assert.deepEqual(firstChart.map((row) => row.arrange).sort(), [0, 1]);
  assert.equal(firstChart.find((row) => row.arrange === 1).exScore, 20);
  assert.ok(converted.some((row) => row.title === 'TEST 100' && row.exScore === 20));
  assert.ok(converted.some((row) => row.title === 'TEST 999' && row.exScore === 20));
  assert.ok(converted.some((row) => row.title === 'TEST 1' && row.lampNum === 4));
  assert.ok(converted.some((row) => row.title === 'TEST 2' && row.lampNum === 0 && row.exScore === 0));
  assert.equal(converted.find((row) => row.title === 'TEST 3')?.timestamp, '2026-10-22T01:00:03Z');
  assert.ok(converted.some((row) => row.timestamp === assist.timestamp));
  assert.ok(rejected.every(({ timestamp }) => !converted.some((row) => row.timestamp === timestamp)));
  const missingPatterns = { ...patternsMap, test0: { title: 'TEST 0', c: {} } };
  const second = { ...plays[1], title: 'TEST 1', song_id: '2', timestamp: '2026-10-22T02:00:00Z' };
  const withoutFirstPattern = chartsFromPlays(grid, [first, second], { ...opts, patternsMap: missingPatterns }, weaknessLib);
  assert.ok(withoutFirstPattern.some((row) => row.title === 'TEST 1' && row.timestamp === second.timestamp));
  assert.ok(!withoutFirstPattern.some((row) => row.title === 'TEST 0' && row.timestamp === first.timestamp));
  const missingNotes = songMaster.map((song) => song.title === 'TEST 0' ? { ...song, charts: {} } : song);
  const withoutFirstNotes = chartsFromPlays(grid, [first, second], { ...opts, songMaster: missingNotes }, weaknessLib);
  assert.ok(withoutFirstNotes.some((row) => row.title === 'TEST 1' && row.timestamp === second.timestamp));
  assert.ok(!withoutFirstNotes.some((row) => row.title === 'TEST 0' && row.timestamp === first.timestamp));
  const withoutSongMaster = chartsFromPlays(grid, [first], { ...opts, songMaster: [] }, weaknessLib);
  assert.equal(withoutSongMaster.length, 1);
  assert.ok(withoutSongMaster[0]._analysisSource === 'grid');
  assert.ok(!withoutSongMaster.some((row) => row.timestamp === first.timestamp));
});

test('textage_song_id가 null인 플레이만 제외하고 정상 플레이는 persona 계산에 반영한다', () => {
  const require = createRequire(import.meta.url);
  const weaknessLib = require('../../../ohSorryRating/modules/calcWeakness.js');
  const operationalSongs = [
    { song_id: 1, title: 'NO TEXTAGE', textage_song_id: null },
    { song_id: 2, title: 'TEST', textage_song_id: 'test' },
  ];
  const songMaster = createSongMaster(operationalSongs, { songs: { test: { notes: { DA: 1000 } } } });
  const patternsMap = { test: { title: 'TEST', c: { DP_ANO: {} } } };
  const validPlay = { ...playRow(), notes: '1000', judge_16: '900 0 100 0 0 0 0 0 0 0 0 0 0 0 0 0' };
  const unidentified = { ...validPlay, song_id: '1', title: 'NO TEXTAGE', timestamp: '2026-10-22T02:00:00Z' };
  const normal = { ...validPlay, song_id: '2', timestamp: '2026-10-22T02:01:00Z' };
  const result = chartsFromPlays([], [unidentified, normal], {
    iidxId: 'INF123', songMaster, patternsMap, normFn: value => String(value).toLowerCase(),
  }, weaknessLib);
  assert.ok(result.some((row) => row.title === 'TEST' && row.timestamp === normal.timestamp));
  assert.ok(!result.some((row) => row.title === 'NO TEXTAGE' && row.timestamp === unidentified.timestamp));
});
