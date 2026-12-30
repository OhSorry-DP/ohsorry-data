import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { attachArrange, chartsFromGridRows, handDiffForEntries, HANDDIFF_MEASUREMENT_VERSION, loadHandDiffScores, loadPersonaResources, logHandDiffSummary, personaFor, reachNpsFor, spPersonaFor, transformHandDiffId } from './persona-lib.mjs';

function fixture() {
  const rows = Array.from({ length: 30 }, (_, i) => Object.freeze({
    song_id: i + 1, diff: 3, title: `곡${i}`, textage_song_id: `tx${i}`,
    ex_score: i < 10 ? 200 : 100, lamp: 5, bp: i,
  }));
  const songs = Object.fromEntries(rows.map((r) => [r.textage_song_id, {
    notes: { DA: 100 }, levels: { DA: 12 },
  }]));
  return { rows: Object.freeze(rows), meta: { songs } };
}

function resources(vec = { NOTES: 0.25, __entries: [] }) {
  const calls = { weakness: [], profiles: [], arrange: [] };
  const R = {
    patternsMap: {}, ratingData: {}, zasaData: [], rateRef: {}, featScores: {},
    norm: (s) => s,
    weaknessLib: {
      FEATS: ['NOTES'],
      calcUserWeakness: (input) => { calls.weakness.push(input); return vec; },
      arrangeFeatureScores: (sc, arrange) => {
        calls.arrange.push({ sc, arrange });
        const result = { ...sc };
        const flip = arrange === 'FLIP' || (arrange & 1) !== 0;
        const mirrorL = arrange === 'MIRROR' || (arrange & 2) !== 0;
        const mirrorR = (arrange & 4) !== 0;
        if (flip) {
          for (const key of Object.keys(sc)) {
            if (key.endsWith('_L')) result[`${key.slice(0, -2)}_L`] = sc[`${key.slice(0, -2)}_R`];
            else if (key.endsWith('_R')) result[`${key.slice(0, -2)}_R`] = sc[`${key.slice(0, -2)}_L`];
          }
        }
        result.HANDS_LHAND = sc.HANDS_RHAND;
        result.HANDS_RHAND = sc.HANDS_LHAND;
        for (const hand of [...(mirrorL ? ['_L'] : []), ...(mirrorR ? ['_R'] : [])]) {
          const up = `SPIRAL_UP${hand}`, down = `SPIRAL_DN${hand}`;
          [result[up], result[down]] = [result[down], result[up]];
        }
        if (arrange === 'RANDOM_L' || arrange === 'RANDOM_R') {
          const suffix = arrange === 'RANDOM_L' ? '_L' : '_R';
          for (const key of Object.keys(result)) if (key.endsWith(suffix)) result[key] = null;
        }
        return result;
      },
    },
    personaLib: {
      richReportOf: (profile, lang = 'ko') => {
        calls.profiles.push(profile);
        return { head: lang, report: JSON.stringify(profile), persona: {
          oneLiner: '요약', prose: '본문', tags: ['태그'],
        } };
      },
    },
  };
  return { R, calls };
}

test('결합은 song_id·diff int 키와 DP만 사용하고 원본을 수정하지 않는다', () => {
  const { rows, meta } = fixture();
  const before = JSON.stringify(rows);
  const joined = attachArrange(rows, [
    { song_id: 1, diff: 3, play_style: 1, arrange: 5 },
    { song_id: 1, diff: 2, play_style: 1, arrange: 7 },
    { song_id: 2, diff: 3, play_style: 0, arrange: 2 },
    { song_id: 999, diff: 3, play_style: 1, arrange: 1 },
  ]);
  assert.notEqual(joined[0], rows[0]);
  assert.equal(joined[0].arrange, 5);
  assert.equal(joined[1], rows[1]);
  assert.equal(joined.length, rows.length);
  assert.equal(chartsFromGridRows(joined, meta)[0].arrange, 5);
  assert.equal(JSON.stringify(rows), before);
  assert.ok(rows.every((r) => !Object.hasOwn(r, 'arrange')));
});

test('배치 값은 정배·랜덤 비트·무효값까지 해석 없이 calcUserWeakness로 전달한다', () => {
  const { rows, meta } = fixture();
  const values = [0, 1, 2, 3, 4, 5, 6, 7, -1, 8, 32, 127, 128, -2, 1.5, '3', null];
  const charts = chartsFromGridRows(attachArrange(rows, values.map((arrange, i) => ({
    song_id: i + 1, diff: 3, play_style: 1, arrange,
  }))), meta);
  const { R, calls } = resources();
  personaFor(charts, R);
  assert.equal(calls.weakness[0].allCharts, charts);
  assert.deepEqual(charts.slice(0, values.length).map((c) => c.arrange), values);
  assert.ok(charts.slice(values.length).every((c) => !Object.hasOwn(c, 'arrange')));
  assert.equal(charts.length, 30);
  assert.equal(calls.weakness[0].patternsMap, R.patternsMap);
  assert.equal(calls.weakness[0].normFn, R.norm);
});

test('빈 배열이 아닌 조회 실패값을 배치 없음으로 삼키지 않는다', () => {
  const { rows } = fixture();
  for (const value of [null, undefined, {}, '']) assert.throws(() => attachArrange(rows, value), TypeError);
});

test('배치 없음은 기존 차트 JSON과 키 순서까지 동일하다', () => {
  const { rows, meta } = fixture();
  assert.equal(attachArrange(rows, []), rows);
  const expected = rows.map((r) => ({
    title: r.title, textageSongId: r.textage_song_id, diff: 'ANOTHER', exScore: r.ex_score,
    noteCount: 100, gameLevel: 12, lamp: 5, lampNum: 5, missCount: r.bp,
  }));
  const actual = chartsFromGridRows(attachArrange(rows, []), meta);
  assert.equal(JSON.stringify(actual), JSON.stringify(expected));
  assert.ok(actual.every((c) => !Object.hasOwn(c, 'arrange')));
});

test('배치 없음은 persona 입력·출력과 layoutProfile 경로를 유지한다', (t) => {
  // 시간 필드까지 포함한 JSON 바이트 비교를 위해 두 호출의 시각을 고정한다.
  t.mock.method(Date.prototype, 'toISOString', () => '2026-09-30T00:00:00.000Z');
  const { rows, meta } = fixture();
  const entries = rows.map((r, i) => ({ chartId: `${r.textage_song_id}|DP_ANO`, residual: i < 10 ? 1 : 0 }));
  const { R, calls } = resources({ NOTES: 0.25, __entries: entries });
  for (const r of rows) R.featScores[r.textage_song_id] = { DP_ANO: { HANDS_LHAND: 80 } };
  const baseline = personaFor(chartsFromGridRows(rows, meta), R);
  const actual = personaFor(chartsFromGridRows(attachArrange(rows, []), meta), R);
  assert.equal(JSON.stringify(calls.profiles[0]), JSON.stringify(calls.profiles[3]));
  assert.equal(JSON.stringify(actual), JSON.stringify(baseline));
  assert.equal(calls.arrange.length, 0);
});

test('layoutProfile은 entry.arrange로 변환된 손·나선 피처와 잔차 가중치를 읽는다', () => {
  const { rows, meta } = fixture();
  const entries = rows.map((r, i) => ({
    chartId: `${r.textage_song_id}|DP_ANO`, residual: i < 10 ? 1 : 0,
    ...(i < 10 ? { arrange: 2 } : {}),
  }));
  const { R, calls } = resources({ NOTES: 0.25, __entries: entries });
  for (const r of rows) R.featScores[r.textage_song_id] = Object.freeze({
    DP_ANO: Object.freeze({ HANDS_LHAND: 80, HANDS_RHAND: 0, SPIRAL_UP_L: 80, SPIRAL_DN_L: 0 }),
  });
  const before = JSON.stringify(R.featScores);
  personaFor(chartsFromGridRows(rows, meta), R);
  const layout = Object.fromEntries(calls.profiles[0].layoutProfile.map((p) => [p.key, p]));
  assert.equal(layout.HANDS_LHAND.n, 20);
  assert.equal(layout.HANDS_RHAND.n, 10);
  assert.equal(layout.SPIRAL_UP.n, 20);
  assert.equal(layout.SPIRAL_DN.n, 10);
  assert.ok(Math.abs(layout.HANDS_LHAND.mean + 1 / 3) < 1e-12);
  assert.ok(Math.abs(layout.HANDS_RHAND.mean - 2 / 3) < 1e-12);
  assert.ok(Math.abs(layout.SPIRAL_DN.mean - 2 / 3) < 1e-12);
  assert.ok(calls.arrange.length > 0);
  assert.ok(calls.arrange.every((c) => c.arrange === 2));
  assert.equal(JSON.stringify(R.featScores), before);
});

test('페르소나는 채보별 배치 잔차와 적격 표본을 1/K로 집계하고 grid를 보존한다', () => {
  const { rows, meta } = fixture();
  const originalGrid = JSON.stringify(rows);
  const entries = rows.flatMap((row, i) => i < 10
    ? [0, 1].map((arrange) => ({ chartId: `${row.textage_song_id}|DP_ANO`, residual: arrange * 2, arrange }))
    : [{ chartId: `${row.textage_song_id}|DP_ANO`, residual: 0 }]);
  const { R, calls } = resources({ NOTES: 0.25, __entries: entries });
  for (const row of rows.slice(0, 10)) R.featScores[row.textage_song_id] = { DP_ANO: { HANDS_LHAND: 80, HANDS_RHAND: 80 } };

  personaFor(chartsFromGridRows(rows, meta), R);

  assert.equal(calls.profiles[0].overallResid, 1 / 3);
  const layout = calls.profiles[0].layoutProfile.find(({ key }) => key === 'HANDS_LHAND');
  assert.equal(layout.n, 10);
  assert.ok(Math.abs(layout.mean - 2 / 3) < 1e-12);
  assert.equal(JSON.stringify(rows), originalGrid);
  assert.ok(rows.every((row) => !Object.hasOwn(row, 'arrange')));
});

function handDiffFixture(rows) {
  const mirrorDetails = Object.fromEntries(Array.from({ length: 64 }, (_, i) => {
    const id = String(i + 1).padStart(2, '0');
    return [id, id];
  }));
  const scores = Object.fromEntries(rows.map((row, i) => [row.textage_song_id, { DP_ANO: {
    p: 80, f: { '0101': 80 }, d: { '0101': 90 },
  } }]));
  return { _meta: { scoreVersion: 'handdiff-score-v1', mirrorDetails,
    successCount: rows.length, failedCount: 0, chartCount: rows.length }, scores, failed: [] };
}

function injectedResourceFetch() {
  const moduleBodies = {
    'calcWeakness.js': 'module.exports = { FEATS: [], calcUserWeakness: () => ({ __entries: [] }) };',
    'persona.js': 'module.exports = { richReportOf: profile => ({ head: "ok", report: "ok", persona: { oneLiner: "ok", prose: "ok", tags: [] } }) };',
    'normTitle.js': 'exports.norm = value => value;',
    'reachNps.js': 'module.exports = {};',
  };
  const jsonBodies = {
    'textage-meta.json': { songs: {} }, 'ohSorryRating.json': { ratings: {}, rateStar: {}, spRateStar: {} },
    'zasa-data.json': { charts: [] }, 'patterns-dp-0810.json': {}, 'patterns-dp-1112.json': {},
    'patterns-dp-rest.json': {}, 'feature-scores-slim.json': { scores: {} },
    'sp-feature-scores-slim.json': { scores: {} }, 'sp-arrange.json': {}, 'sp-rate-reference.json': {},
  };
  return async (url) => {
    const name = new URL(url).pathname.split('/').at(-1);
    const body = moduleBodies[name] ?? (jsonBodies[name] === undefined ? '{}' : JSON.stringify(jsonBodies[name]));
    return { ok: true, status: 200, text: async () => body, json: async () => JSON.parse(body) };
  };
}

test('운영 점수 자원은 한 번 파싱해 공유하고 잔차는 richReportOf 전에 한 번 연결한다', async () => {
  const { rows, meta } = fixture();
  const scores = handDiffFixture(rows);
  const scoreText = JSON.stringify(scores);
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'h6d-test-'));
  const scorePath = path.join(tempDir, 'persona-handdiff-scores.json');
  fs.writeFileSync(scorePath, scoreText);
  const originalParse = JSON.parse;
  let scoreParses = 0;
  JSON.parse = function (value, ...args) {
    if (value === scoreText) scoreParses += 1;
    return originalParse.call(this, value, ...args);
  };
  try {
    const R = await loadPersonaResources({ fetch: injectedResourceFetch(), handDiffPath: scorePath });
    let weaknessCalls = 0;
    const reportProfiles = [];
    let currentEntries = rows.map((row, i) => ({ chartId: `${row.textage_song_id}|DP_ANO`, residual: i / rows.length }));
    R.weaknessLib.FEATS = ['NOTES'];
    R.weaknessLib.calcUserWeakness = () => { weaknessCalls += 1; return { NOTES: 0.25, __entries: currentEntries }; };
    const richReportOf = R.personaLib.richReportOf;
    R.personaLib.richReportOf = (profile, lang) => {
      reportProfiles.push(profile);
      return richReportOf(profile, lang);
    };
    const first = personaFor(chartsFromGridRows(rows, meta), R);
    assert.deepEqual(reportProfiles[0].handDiff, {
      ...handDiffForEntries(currentEntries, scores).handDiff, calculated: true,
    });
    currentEntries = rows.map((row, i) => ({ chartId: `${row.textage_song_id}|DP_ANO`, residual: i / rows.length }));
    currentEntries[0] = { ...currentEntries[0], chartId: 'unregistered|DP_ANO' };
    const second = personaFor(chartsFromGridRows(rows, meta), R);
    assert.equal(scoreParses, 1);
    assert.equal(weaknessCalls, 2);
    assert.equal(reportProfiles.length, 6);
    assert.equal(reportProfiles[0], reportProfiles[1]);
    assert.equal(reportProfiles[0], reportProfiles[2]);
    assert.equal(reportProfiles[3], reportProfiles[4]);
    assert.equal(reportProfiles[3], reportProfiles[5]);
    assert.ok(reportProfiles.slice(0, 3).every(profile => profile.handDiff.calculated === true));
    assert.ok(reportProfiles.slice(3).every(profile => profile.handDiff.calculated === true));
    assert.ok(reportProfiles.every(profile => profile.feats.NOTES === 0.25));
    assert.ok(first.layoutProfile.length <= 18);
    assert.ok(second.layoutProfile.length <= 18);
    assert.equal(first.head, 'ok');
    assert.equal(second.head, 'ok');
    assert.equal(R.handDiffMeasurementVersion, HANDDIFF_MEASUREMENT_VERSION);
    assert.equal(R.handDiffStats.calculated, 2);
    assert.equal(R.handDiffStats.notCalculated, 0);
    assert.deepEqual([R.handDiffStats.unregisteredCharts, R.handDiffStats.unregisteredChartUsers], [1, 1]);
  } finally {
    JSON.parse = originalParse;
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
});

test('점수 자원 누락은 기존 persona 출력을 유지하고 유저별 미계산 사유를 센다', async () => {
  const { rows, meta } = fixture();
  const R = await loadPersonaResources({ fetch: injectedResourceFetch(), handDiffPath: path.join(os.tmpdir(), 'h6d-no-such-scores.json') });
  R.weaknessLib.FEATS = ['NOTES'];
  R.weaknessLib.calcUserWeakness = () => ({ NOTES: 0.25, __entries: [] });
  const result = personaFor(chartsFromGridRows(rows, meta), R);
  assert.deepEqual([result.head, result.oneLiner, result.prose, result.report, result.tags], ['ok', 'ok', 'ok', 'ok', []]);
  assert.equal(R.handDiffStats.calculated, 0);
  assert.equal(R.handDiffStats.notCalculated, 1);
  assert.deepEqual(R.handDiffStats.reasons, { score_resource_missing: 1 });
});

test('랜덤 제외는 weakness의 entries에 맡기고 nCharts·MAX- 통계는 전체 차트를 센다', () => {
  const { rows, meta } = fixture();
  const charts = chartsFromGridRows(attachArrange(rows, rows.slice(0, 10).map((r) => ({
    song_id: r.song_id, diff: r.diff, play_style: 1, arrange: -1,
  }))), meta);
  // calcWeakness가 랜덤 10곡을 제외한 결과를 반환하는 경계를 고정한다.
  const entries = rows.slice(10).map((r) => ({ chartId: `${r.textage_song_id}|DP_ANO`, residual: 0.5 }));
  const { R, calls } = resources({ NOTES: 0.25, __entries: entries });
  const result = personaFor(charts, R);
  assert.equal(calls.weakness[0].allCharts.length, 30);
  assert.equal(result.nCharts, 30);
  assert.equal(calls.profiles[0].nCharts, 30);
  assert.deepEqual(calls.profiles[0].maxMinusStats, { share: 1 / 3, tot: 30 });
  assert.equal(calls.profiles[0].overallResid, 0.5);
  assert.deepEqual(Object.keys(result), ['head', 'oneLiner', 'prose', 'report', 'tags', 'rel', 'nCharts', '_v', 'i18n', 'layoutProfile']);
});

test('reachNps는 배치 유무와 랜덤값에 무관하게 전체 차트를 전달한다', () => {
  const { rows, meta } = fixture();
  const { R } = resources();
  for (const r of rows) R.patternsMap[r.textage_song_id] = { c: { DP_ANO: { nps: { a: 5, p: 10 } } } };
  const calls = [];
  const criteria = ['ec', 'hc', 'exh', 'a', 'aa', 'aaa'];
  R.reachNpsLib = (records) => {
    calls.push(records);
    const values = Object.fromEntries(criteria.map((k) => [k, 5]));
    const cellMeta = Object.fromEntries(criteria.map((k) => [k, { fallback: false, total: records.length, gate: 1 }]));
    return { avg: values, peak: values, meta: { avg: cellMeta, peak: cellMeta } };
  };
  const baseline = reachNpsFor(chartsFromGridRows(rows, meta), R);
  const arranged = reachNpsFor(chartsFromGridRows(attachArrange(rows, rows.map((r) => ({
    song_id: r.song_id, diff: r.diff, play_style: 1, arrange: -1,
  }))), meta), R);
  assert.equal(calls[0].length, rows.length);
  assert.equal(JSON.stringify(calls[0]), JSON.stringify(calls[1]));
  assert.equal(JSON.stringify(baseline), JSON.stringify(arranged));
});

function relResources(rel) {
  const calls = [];
  const { R } = resources();
  R.personaLib.richReportOf = (profile, lang = 'ko') => {
    calls.push(profile);
    return { head: lang, report: 'report', persona: {
      oneLiner: 'summary', prose: 'prose', tags: [], rel,
    } };
  };
  return { R, calls };
}

test('DP rel is copied from the rich persona with canonical keys and finite values only', () => {
  const { rows, meta } = fixture();
  const rel = { NOTES: -1.9, CHORD: 2.4, PEAK: 0, 'SOF-LAN': 1.1, EXTRA: 7,
    CHARGE: NaN, SCRATCH: Infinity, PHRASE: '2', JACK: undefined };
  const { R, calls } = relResources(rel);
  const result = personaFor(chartsFromGridRows(rows, meta), R);
  assert.deepEqual(result.rel, {
    NOTES: -1.9, CHORD: 2.4, PEAK: 0, CHARGE: null, SCRATCH: null,
    'SOF-LAN': 1.1, PHRASE: null, JACK: null, TRILL: null, RAND: null,
  });
  assert.equal(calls.length, 3);
  assert.ok(calls.every((profile) => profile === calls[0]));
});

test('SP rel is copied from the rich persona and keeps the 30 chart gate', () => {
  const rel = { NOTES: -1.9, CHORD: 2.4, PEAK: 0, 'SOF-LAN': 1 };
  const { R, calls } = relResources(rel);
  const ownSp = Array.from({ length: 30 }, (_, i) => ({ title: `song${i}`, textageSongId: `tx${i}`, diff: 'ANOTHER', exScore: 100 }));
  const noteByKey = new Map(), scoresByKey = new Map(), bpmById = new Map(), offByKey = new Map();
  for (const chart of ownSp) {
    const key = `${chart.textageSongId}|${chart.diff}`;
    noteByKey.set(key, 100);
    scoresByKey.set(key, { SARA_RHYTHM: {}, KEY_RHYTHM: {} });
  }
  R.textageMeta = { songs: Object.fromEntries(ownSp.map(chart => [chart.textageSongId, { title: chart.title }])) };
  R.spKeymaps = { noteByKey, scoresByKey, bpmById, offByKey };
  R.spRateRef = null;
  assert.equal(spPersonaFor(ownSp.slice(0, 29), R), null);
  const result = spPersonaFor(ownSp, R);
  assert.deepEqual(result.rel, {
    NOTES: -1.9, CHORD: 2.4, PEAK: 0, CHARGE: null, SCRATCH: null,
    'SOF-LAN': 1, PHRASE: null, JACK: null, TRILL: null, RAND: null,
  });
  assert.equal(calls.length, 3);
  assert.ok(calls.every((profile) => profile === calls[0]));
});

test('DP persona remains null below 30 charts', () => {
  const { rows, meta } = fixture();
  const { R } = relResources({ NOTES: 1 });
  assert.equal(personaFor(chartsFromGridRows(rows.slice(0, 29), meta), R), null);
});

test('layout 18 axes mapping', () => {
  const { rows, meta } = fixture();
  const { R, calls } = resources({ NOTES: 0.25, __entries: rows.map((r) => ({ chartId: `${r.textage_song_id}|DP_ANO`, residual: 1 })) });
  for (const r of rows) R.featScores[r.textage_song_id] = { DP_ANO: { HANDS_LHAND: 80 } };
  const result = personaFor(chartsFromGridRows(rows, meta), R);
  assert.equal(result.layoutProfile.length, 18);
  assert.deepEqual(result.layoutProfile.map(({ key }) => key), [
    'HSTAIR_ONEHAND', 'HSTAIR_SYNC', 'HSTAIR_SYM', 'HSTAIR_ASYM', 'SPIRAL_UP', 'SPIRAL_DN',
    'HANDS_LHAND', 'HANDS_RHAND', 'HANDS_SAME', 'HANDS_DIFF', 'HANDS_CROSS', 'HANDS_INDEP',
    'HANDS_ROLE', 'JUMP_WIDE', 'PHRASE_LOOP_FAST', 'PEAK_CHORD_SIZE',
    'HSTAIR_ONEHAND_L', 'HSTAIR_ONEHAND_R',
  ]);
  assert.equal(result.layoutProfile[6].label,
    calls.profiles[0].layoutProfile.find(({ key }) => key === 'HANDS_LHAND').label);
  assert.deepEqual(result.layoutProfile.map(({ key }) => key), [
    'HSTAIR_ONEHAND', 'HSTAIR_SYNC', 'HSTAIR_SYM', 'HSTAIR_ASYM', 'SPIRAL_UP', 'SPIRAL_DN',
    'HANDS_LHAND', 'HANDS_RHAND', 'HANDS_SAME', 'HANDS_DIFF', 'HANDS_CROSS', 'HANDS_INDEP',
    'HANDS_ROLE', 'JUMP_WIDE', 'PHRASE_LOOP_FAST', 'PEAK_CHORD_SIZE',
    'HSTAIR_ONEHAND_L', 'HSTAIR_ONEHAND_R',
  ]);
});

test('layout ready values', () => {
  const { rows, meta } = fixture();
  const entries = rows.map((r) => ({ chartId: `${r.textage_song_id}|DP_ANO`, residual: 1 }));
  const { R, calls } = resources({ NOTES: 0.25, __entries: entries });
  for (const r of rows) R.featScores[r.textage_song_id] = { DP_ANO: { HANDS_LHAND: 80 } };
  const result = personaFor(chartsFromGridRows(rows, meta), R);
  const item = result.layoutProfile.find((axis) => axis.key === 'HANDS_LHAND');
  const expected = calls.profiles[0].layoutProfile.find((axis) => axis.key === 'HANDS_LHAND');
  assert.equal(item.mean, expected.mean);
  assert.equal(item.n, expected.n);
  assert.equal(item.mean, 0);
  assert.equal(item.n, 30);
});

test('layout nine versus ten', () => {
  const { rows, meta } = fixture();
  const makeResult = (readyCount) => {
    const entries = rows.slice(0, readyCount).map((r) => ({ chartId: `${r.textage_song_id}|DP_ANO`, residual: 1 }));
    const { R } = resources({ NOTES: 0.25, __entries: entries });
    for (const r of rows) R.featScores[r.textage_song_id] = { DP_ANO: { HANDS_LHAND: 80 } };
    return personaFor(chartsFromGridRows(rows, meta), R).layoutProfile.find((axis) => axis.key === 'HANDS_LHAND');
  };
  const nine = makeResult(9), ten = makeResult(10);
  assert.equal(nine.n, null);
  assert.equal(typeof ten.mean, 'number');
  assert.equal(ten.n, 10);
});

test('layout excludes CN', () => {
  const { rows, meta } = fixture();
  const { R } = resources();
  const result = personaFor(chartsFromGridRows(rows, meta), R);
  assert.equal(result.layoutProfile.some((axis) => axis.key.startsWith('CN_')), false);
});

test('persona existing fields unchanged', () => {
  const { rows, meta } = fixture();
  const { R, calls } = resources();
  const result = personaFor(chartsFromGridRows(rows, meta), R);
  const { head, oneLiner, prose, report, tags, rel, nCharts, _v, i18n } = result;
  assert.deepEqual({ head, oneLiner, prose, report, tags, rel, nCharts, _v, i18n }, {
    head: 'ko', oneLiner: '요약', prose: '본문', report: JSON.stringify(calls.profiles[0]), tags: ['태그'],
    rel: { NOTES: null, CHORD: null, PEAK: null, CHARGE: null, SCRATCH: null, 'SOF-LAN': null,
      PHRASE: null, JACK: null, TRILL: null, RAND: null }, nCharts: 30, _v,
    i18n: { ja: { head: 'ja', report: JSON.stringify(calls.profiles[1]) }, en: { head: 'en', report: JSON.stringify(calls.profiles[2]) } },
  });
});

test('DP 신규 persona 축의 관측 경계', () => {
  const { rows, meta } = fixture();
  const entries = rows.map((r, i) => ({ chartId: `${r.textage_song_id}|DP_ANO`, residual: i / 10 }));
  const makeProfile = (scores) => {
    const { R, calls } = resources({ NOTES: 0.25, __entries: entries });
    for (const [i, r] of rows.entries()) R.featScores[r.textage_song_id] = { DP_ANO: scores(r, i) };
    personaFor(chartsFromGridRows(rows, meta), R);
    return calls.profiles[0].layoutProfile;
  };
  const belowScore = makeProfile((_r) => ({ DELAY_L: 39 }));
  assert.equal(belowScore?.some((axis) => axis.key === 'DELAY') ?? false, false);

  const belowCount = makeProfile((_r, i) => ({ DELAY_L: i < 9 ? 40 : 0 }));
  assert.equal(belowCount?.some((axis) => axis.key === 'DELAY') ?? false, false);

  const ready = makeProfile((_r, i) => ({ DELAY_L: i < 10 ? 40 + i * 4 : 0 }))
    .find((axis) => axis.key === 'DELAY');
  assert.deepEqual([ready.label, ready.n], ['딜레이', 10]);
  const selected = Array.from({ length: 10 }, (_, i) => ({ residual: i / 10, weight: (40 + i * 4) / 100 }));
  const weightedMean = selected.reduce((sum, row) => sum + row.residual * row.weight, 0)
    / selected.reduce((sum, row) => sum + row.weight, 0);
  const overallResid = rows.reduce((sum, _row, i) => sum + i / 10, 0) / rows.length;
  assert.ok(Math.abs(ready.mean - (weightedMean - overallResid)) < 1e-12);
});

test('DP 신규 persona 축의 배치와 16칸', () => {
  const { rows, meta } = fixture();
  const run = (arrange, rightHandScore = 30) => {
    const arrangedRows = attachArrange(rows, rows.map((r) => ({
      song_id: r.song_id, diff: r.diff, play_style: 1, arrange,
    })));
    const entries = rows.map((r, i) => ({ chartId: `${r.textage_song_id}|DP_ANO`, residual: i / 10, arrange }));
    const { R, calls } = resources({ NOTES: 0.25, __entries: entries });
    R.weaknessLib.arrangeFeatureScores = (source, mode) => {
      const result = { ...source };
      const pairs = [
        'HSTAIR_ONEHAND', 'DELAY', 'ZURE', 'GACHI', 'DOUBLE_TRILL', 'DENIM', 'CN_MULTI', 'CN_OFFSET',
      ];
      if (mode === 'FLIP') {
        for (const key of pairs) [result[`${key}_L`], result[`${key}_R`]] = [source[`${key}_R`], source[`${key}_L`]];
      } else if (mode === 'RANDOM_L') {
        for (const key of pairs) result[`${key}_L`] = null;
      } else if (mode === 'RANDOM_R') {
        for (const key of pairs) result[`${key}_R`] = null;
      }
      return result;
    };
    for (const [i, r] of rows.entries()) R.featScores[r.textage_song_id] = { DP_ANO: {
      HSTAIR_ONEHAND_L: 80, HSTAIR_ONEHAND_R: rightHandScore,
      DELAY_L: 50 + i, DELAY_R: 80 - i,
      ZURE_L: 50 + i, ZURE_R: 80 - i,
      GACHI_L: 50 + i, GACHI_R: 80 - i,
      DOUBLE_TRILL_L: 50 + i, DOUBLE_TRILL_R: 80 - i,
      DENIM_L: 50 + i, DENIM_R: 80 - i,
      CN_MULTI_L: 50 + i, CN_MULTI_R: 80 - i,
      CN_OFFSET_L: 50 + i, CN_OFFSET_R: 80 - i,
      SPIRAL_UP_L: 50 + i, SPIRAL_UP_R: 70 + i, SPIRAL_DN_L: 60 + i, SPIRAL_DN_R: 80 + i,
      HANDS_LHAND: 80,
    } };
    const result = personaFor(chartsFromGridRows(arrangedRows, meta), R);
    const layout = Object.fromEntries(calls.profiles[0].layoutProfile.map((axis) => [axis.key, axis]));
    return { result, layout, profileLayout: calls.profiles[0].layoutProfile };
  };

  const normal = run('NORMAL');
  const mirror = run('MIRROR');
  const flip = run('FLIP');
  const randomL = run('RANDOM_L');
  const randomR = run('RANDOM_R');
  const allAxes = run('NORMAL', 60);
  assert.equal(normal.layout.HSTAIR_ONEHAND_L.n, 30);
  assert.equal(normal.layout.HSTAIR_ONEHAND_R, undefined);
  assert.equal(mirror.layout.HSTAIR_ONEHAND_L.n, 30);
  assert.equal(flip.layout.HSTAIR_ONEHAND_L, undefined);
  assert.equal(flip.layout.HSTAIR_ONEHAND_R.n, 30);
  assert.equal(randomL.layout.HSTAIR_ONEHAND_L, undefined);
  assert.equal(randomL.layout.HSTAIR_ONEHAND_R, undefined);
  assert.equal(randomR.layout.HSTAIR_ONEHAND_L.n, 30);
  assert.equal(randomR.layout.HSTAIR_ONEHAND_R, undefined);
  assert.equal(normal.layout.DELAY.n, 30);
  assert.equal(flip.layout.DELAY.n, 30);
  assert.equal(randomL.layout.DELAY.n, 30);
  assert.equal(randomR.layout.DELAY.n, 30);
  const selected = rows.map((_r, i) => ({ residual: i / 10, weight: Math.max(50 + i, 80 - i) / 100 }));
  const weightedMean = selected.reduce((sum, row) => sum + row.residual * row.weight, 0)
    / selected.reduce((sum, row) => sum + row.weight, 0);
  const overallResid = rows.reduce((sum, _row, i) => sum + i / 10, 0) / rows.length;
  assert.ok(Math.abs(normal.layout.DELAY.mean - (weightedMean - overallResid)) < 1e-12);
  assert.equal(flip.layout.DELAY.mean, normal.layout.DELAY.mean);
  const existingAxes = new Set([
    'HSTAIR_ONEHAND_L', 'HSTAIR_ONEHAND_R', 'DELAY', 'ZURE', 'GACHI', 'DOUBLE_TRILL', 'DENIM', 'CN_MULTI', 'CN_OFFSET',
  ]);
  assert.deepEqual(allAxes.profileLayout.filter(({ key }) => existingAxes.has(key)).map(({ key, label }) => [key, label]), [
    ['HSTAIR_ONEHAND_L', '왼손 한손계단'], ['HSTAIR_ONEHAND_R', '오른손 한손계단'],
    ['DELAY', '딜레이'], ['ZURE', '즈레'], ['GACHI', '가치오시'], ['DOUBLE_TRILL', '이중트릴'],
    ['DENIM', '데님'], ['CN_MULTI', '다중차지'], ['CN_OFFSET', '시간차차지'],
  ]);
  const spiralAxes = new Set(['SPIRAL_UP_L', 'SPIRAL_DN_L', 'SPIRAL_DN_R', 'SPIRAL_UP_R']);
  assert.deepEqual(allAxes.profileLayout.filter(({ key }) => spiralAxes.has(key)).map(({ key }) => key), [
    'SPIRAL_UP_L', 'SPIRAL_DN_L', 'SPIRAL_DN_R', 'SPIRAL_UP_R',
  ]);
  assert.equal(existingAxes.size, 9);
  assert.equal(spiralAxes.size, 4);
  assert.equal(normal.result.layoutProfile.length, 18);
  assert.deepEqual(normal.result.layoutProfile.map(({ key }) => key), [
    'HSTAIR_ONEHAND', 'HSTAIR_SYNC', 'HSTAIR_SYM', 'HSTAIR_ASYM', 'SPIRAL_UP', 'SPIRAL_DN',
    'HANDS_LHAND', 'HANDS_RHAND', 'HANDS_SAME', 'HANDS_DIFF', 'HANDS_CROSS', 'HANDS_INDEP',
    'HANDS_ROLE', 'JUMP_WIDE', 'PHRASE_LOOP_FAST', 'PEAK_CHORD_SIZE',
    'HSTAIR_ONEHAND_L', 'HSTAIR_ONEHAND_R',
  ]);
});

test('DP patternAxes 전달', () => {
  const { rows, meta } = fixture();
  const axes = {
    DELAY: 0.75, ZURE: null, GACHI: -0.5, DOUBLE_TRILL: null,
    DENIM: 1.25, CN_MULTI: null, CN_OFFSET: -0.25,
  };
  const makeResult = (patternAxes) => {
    const { R } = resources();
    const richReportOf = R.personaLib.richReportOf;
    R.personaLib.richReportOf = (profile, lang = 'ko') => {
      const rich = richReportOf(profile, lang);
      if (patternAxes !== undefined) rich.persona.patternAxes = patternAxes;
      return rich;
    };
    return personaFor(chartsFromGridRows(rows, meta), R);
  };
  const result = makeResult(axes);
  const stored = JSON.parse(JSON.stringify(result));
  assert.deepEqual(Object.keys(stored.patternAxes), [
    'DELAY', 'ZURE', 'GACHI', 'DOUBLE_TRILL', 'DENIM', 'CN_MULTI', 'CN_OFFSET',
  ]);
  assert.deepEqual(stored.patternAxes, axes);
  assert.equal(Object.hasOwn(makeResult(undefined), 'patternAxes'), false);
});

function handDiffMirror() {
  const ids = Array.from({ length: 64 }, (_, i) => String(i + 1).padStart(2, '0'));
  const map = Object.fromEntries(ids.map((id) => [id, id]));
  for (const [a, b] of [['01', '02'], ['06', '07'], ['17', '22'], ['18', '21'], ['19', '20'], ['35', '36'], ['37', '38'], ['40', '41'], ['42', '43'], ['54', '55']]) {
    map[a] = b;
    map[b] = a;
  }
  return map;
}

function handDiffResource(scores = {}, failed = []) {
  return {
    _meta: {
      scoreVersion: 'handdiff-score-v1', mirrorDetails: handDiffMirror(),
      successCount: Object.values(scores).reduce((n, charts) => n + Object.keys(charts).length, 0),
      failedCount: failed.length,
      chartCount: Object.values(scores).reduce((n, charts) => n + Object.keys(charts).length, 0) + failed.length,
    },
    scores, failed,
  };
}

function handDiffSupplySetup({ arrange = 0, popmean = true, residualOffset = 0 } = {}) {
  const { rows, meta } = fixture();
  const entries = rows.map((row, i) => ({
    chartId: `${row.textage_song_id}|DP_ANO`, residual: Math.floor(i / 10) - 1 + residualOffset, arrange,
  }));
  const scoreRows = Object.fromEntries(rows.map((row, i) => {
    const group = String(Math.floor(i / 10) + 1).padStart(2, '0');
    return [row.textage_song_id, { DP_ANO: {
      p: 50, f: { [`01${group}`]: 50 }, d: { [`02${group}`]: 50 },
    } }];
  }));
  const scores = handDiffResource(scoreRows);
  const { R, calls } = resources({ NOTES: 0.25, __entries: entries });
  R.handDiffResource = { ok: true, data: scores };
  if (popmean) {
    const f = {}, d = {};
    for (let group = 1; group <= 3; group += 1) {
      f[`01${String(group).padStart(2, '0')}`] = { rel: 0.75, n: 30 };
      d[`02${String(group).padStart(2, '0')}`] = { rel: 0.75, n: 30 };
    }
    R.popmean = { axes: { handDiff: { f, d } } };
  }
  return { rows, meta, entries, scores, R, calls };
}

function handDiffPopulationForProfile(profile, { rel = 0.75, n = 30 } = {}) {
  const f = {}, d = {};
  for (const [id] of Object.entries(profile.handDiff.f || {})) f[id] = { rel, n };
  for (const [id] of Object.entries(profile.handDiff.d || {})) d[id] = { rel, n };
  return { axes: { handDiff: { f, d } } };
}

test('H6a 점수 자원은 주입 fetch로 로드하고 64종 손 MIRROR를 검증한다', async () => {
  assert.equal(HANDDIFF_MEASUREMENT_VERSION, 'handdiff-residual-v2');
  const resource = handDiffResource({ song: { DP_NOR: { p: 40, f: { '0101': 40 }, d: { '0101': 40 } } } });
  let requestedUrl;
  const loaded = await loadHandDiffScores({ url: 'fixture', fetch: async (url) => {
    requestedUrl = url;
    return { ok: true, json: async () => resource };
  } });
  assert.equal(requestedUrl, 'fixture');
  assert.equal(loaded, resource);
  assert.equal(Object.keys(loaded._meta.mirrorDetails).length, 64);
  assert.equal(loaded._meta.mirrorDetails['01'], '02');
  await assert.rejects(loadHandDiffScores({ fetch: async () => ({ ok: true, json: async () => resource }) }), /url is required/);
  await assert.rejects(loadHandDiffScores({ url: 'fixture', fetch: async () => ({ ok: true, json: async () => ({ ...resource, _meta: { ...resource._meta, mirrorDetails: { ...resource._meta.mirrorDetails, '01': '03' } } }) }) }), /mirrorDetails/);
});

test('H6a 조합 ID는 부모·계열·세부 층을 분리하고 FLIP 뒤 물리 손 MIRROR 및 앞자리 0을 보존한다', () => {
  const mirror = handDiffMirror();
  assert.equal(transformHandDiffId('0106', 1, 'p', mirror), '0106');
  assert.equal(transformHandDiffId('0106', 1, 'f', mirror), '0601');
  assert.equal(transformHandDiffId('0106', 3, 'd', mirror), '0701');
  assert.equal(transformHandDiffId('0106', 5, 'd', mirror), '0602');
  assert.equal(transformHandDiffId('0106', 7, 'd', mirror), '0702');
  const familyIds = Array.from({ length: 16 }, (_, left) => Array.from({ length: 16 }, (_, right) => `${String(left + 1).padStart(2, '0')}${String(right + 1).padStart(2, '0')}`)).flat();
  const detailIds = Array.from({ length: 64 }, (_, left) => Array.from({ length: 64 }, (_, right) => `${String(left + 1).padStart(2, '0')}${String(right + 1).padStart(2, '0')}`)).flat();
  assert.equal(new Set(familyIds).size, 256);
  assert.equal(new Set(detailIds).size, 4096);
  assert.equal(familyIds[0], '0101');
  assert.equal(detailIds[0], '0101');
});

test('H6a 각 배치의 FLIP·손별 MIRROR 조합은 ID 순열이다', () => {
  const mirror = handDiffMirror();
  const smallIds = Array.from({ length: 16 }, (_, i) => String(i + 1).padStart(2, '0'));
  const allIds = Array.from({ length: 64 }, (_, i) => String(i + 1).padStart(2, '0'));
  for (let arrange = 0; arrange < 8; arrange += 1) {
    for (const [layer, ids] of [['f', smallIds], ['d', allIds]]) {
      const originals = ids.flatMap((left) => ids.map((right) => left + right));
      const transformed = originals.map((id) => transformHandDiffId(id, arrange, layer, mirror));
      assert.equal(new Set(transformed).size, originals.length, `arrange=${arrange}, layer=${layer}`);
    }
  }
});

test('H6a 40점과 n=10은 포함하고 39점과 n=9는 제외하며 실패 차트 잔차는 전체 평균에만 포함한다', () => {
  const scores = {};
  const entries = [];
  for (let i = 0; i < 10; i += 1) {
    const songId = `ok${i}`;
    scores[songId] = { DP_NOR: { p: 40, f: { '0101': i === 9 ? 39 : 40 }, d: { '0101': 40 } } };
    entries.push({ chartId: `${songId}|DP_NOR`, residual: 0, arrange: 0 });
  }
  scores.low = { DP_NOR: { p: 39, f: { '0101': 39 }, d: { '0101': 39 } } };
  entries.push({ chartId: 'low|DP_NOR', residual: 0, arrange: 0 });
  const resource = handDiffResource(scores, [['failed', 'DP_NOR']]);
  entries.push({ chartId: 'failed|DP_NOR', residual: 10, arrange: 0 });
  const result = handDiffForEntries(entries, resource);
  assert.deepEqual(result, { calculated: true, handDiff: { p: { mean: -10 / 12, n: 10 }, d: { '0101': { mean: -10 / 12, n: 10 } } } });

  const nineScores = {}, nineEntries = [];
  for (let i = 0; i < 9; i += 1) {
    nineScores[`n${i}`] = { DP_NOR: { p: 40, f: { '0101': 40 }, d: { '0101': 40 } } };
    nineEntries.push({ chartId: `n${i}|DP_NOR`, residual: 2, arrange: 0 });
  }
  assert.deepEqual(handDiffForEntries(nineEntries, handDiffResource(nineScores)), { calculated: true, handDiff: {} });
});

test('H6a 빈 적격 축과 계산 불가를 구분하고 미등록·실패 차트에 사유 코드를 반환한다', () => {
  const resource = handDiffResource({ low: { DP_NOR: { p: 39 } } }, [['failed', 'DP_NOR']]);
  assert.deepEqual(handDiffForEntries([{ chartId: 'low|DP_NOR', residual: 1 }], resource), { calculated: true, handDiff: {} });
  assert.deepEqual(handDiffForEntries([{ chartId: 'failed|DP_NOR', residual: 1 }], resource), { calculated: true, handDiff: {} });
  assert.deepEqual(handDiffForEntries([{ chartId: 'missing|DP_NOR', residual: 1 }], resource), { calculated: true, handDiff: {}, unregisteredCharts: 1 });
  assert.deepEqual(handDiffForEntries([], resource), { calculated: false, reason: 'no_valid_residuals' });
});

test('H6 미등록 채보는 평균 잔차에 포함하고 축 집계에서는 측정 실패처럼 제외한다', () => {
  const score = { p: 50, f: { '0101': 50 }, d: { '0101': 50 } };
  const scores = Object.fromEntries(Array.from({ length: 10 }, (_, i) => [`ok${i}`, { DP_NOR: score }]));
  const validEntries = Array.from({ length: 10 }, (_, i) => ({ chartId: `ok${i}|DP_NOR`, residual: 2 }));
  const resource = handDiffResource(scores);
  const validResult = handDiffForEntries(validEntries, resource);
  const withUnregistered = handDiffForEntries([...validEntries, { chartId: 'unknown|DP_NOR', residual: 2 }], resource);
  assert.equal(withUnregistered.calculated, true);
  assert.equal(withUnregistered.unregisteredCharts, 1);
  assert.deepEqual(withUnregistered.handDiff, validResult.handDiff);

  const outlier = { chartId: 'unknown|DP_NOR', residual: 10 };
  const missingResult = handDiffForEntries([...validEntries.map((entry) => ({ ...entry, residual: 0 })), outlier], resource);
  const failedResult = handDiffForEntries([...validEntries.map((entry) => ({ ...entry, residual: 0 })), { ...outlier, chartId: 'failed|DP_NOR' }], handDiffResource(scores, [['failed', 'DP_NOR']]));
  assert.deepEqual(missingResult.handDiff, failedResult.handDiff);
  assert.equal(missingResult.handDiff.p.mean, -10 / 11);
  assert.equal(missingResult.unregisteredCharts, 1);
  assert.equal(Object.hasOwn(failedResult, 'unregisteredCharts'), false);
});

test('H6 미등록 채보도 중복·stage 검증을 유지하고 집계 로그는 합계만 출력한다', () => {
  const score = { p: 50, f: { '0101': 50 }, d: { '0101': 50 } };
  const scores = Object.fromEntries(Array.from({ length: 10 }, (_, i) => [`ok${i}`, { DP_NOR: score }]));
  const resource = handDiffResource(scores, [['failed', 'DP_NOR']]);
  const multipleStages = handDiffForEntries([
    { chartId: 'unknown|DP_NOR', stage: 'ec', residual: 1 },
    { chartId: 'unknown|DP_NOR', stage: 'hc', residual: 2 },
    { chartId: 'failed|DP_NOR', stage: 'ec', residual: 3 },
  ], resource);
  assert.deepEqual(multipleStages, { calculated: true, handDiff: {}, unregisteredCharts: 1 });
  assert.deepEqual(handDiffForEntries([
    { chartId: 'unknown|DP_NOR', stage: 'ec', residual: 1 },
    { chartId: 'unknown|DP_NOR', stage: 'ec', residual: 2 },
  ], resource), { calculated: false, reason: 'duplicate_chart' });
  assert.deepEqual(handDiffForEntries([
    { chartId: 'ok0|DP_NOR', residual: 1 }, { chartId: 'ok0|DP_NOR', residual: 1 },
  ], resource), { calculated: false, reason: 'duplicate_chart' });
  assert.deepEqual(handDiffForEntries([{ chartId: 'ok0|DP_NOR', residual: NaN }], resource), { calculated: false, reason: 'residual_invalid' });

  const { rows, meta, R } = handDiffSupplySetup();
  let entries = [...R.weaknessLib.calcUserWeakness({}).__entries];
  R.weaknessLib.calcUserWeakness = () => ({ NOTES: 0.25, __entries: entries });
  const charts = chartsFromGridRows(rows, meta);
  entries = entries.map((entry, i) => i === 0 ? { ...entry, chartId: 'private-user-chart-a|DP_ANO' } : entry);
  personaFor(charts, R);
  entries = entries.map((entry, i) => i < 2 ? { ...entry, chartId: `private-user-chart-${i}|DP_ANO` } : entry);
  personaFor(charts, R);
  entries = rows.map((row, i) => ({ chartId: `${row.textage_song_id}|DP_ANO`, residual: i / 10 }));
  personaFor(charts, R);
  const output = [];
  const originalLog = console.log;
  console.log = (message) => output.push(String(message));
  try { logHandDiffSummary(R); } finally { console.log = originalLog; }
  assert.equal(R.handDiffStats.unregisteredCharts, 3);
  assert.equal(R.handDiffStats.unregisteredChartUsers, 2);
  assert.ok(output.includes('미등록 채보 건너뜀 3개(유저 2명)'));
  assert.ok(output.every((line) => !line.includes('private-user-chart')));

  const zeroOutput = [];
  console.log = (message) => zeroOutput.push(String(message));
  try { logHandDiffSummary({}); } finally { console.log = originalLog; }
  assert.ok(zeroOutput.includes('미등록 채보 건너뜀 0개(유저 0명)'));
});

test('H6a3 엔트리 단위 잔차 누적과 고유 차트 수를 계산한다', () => {
  const score = { p: 50, f: { '0101': 50 }, d: { '0101': 50 } };
  const stageEntries = [], stageScores = {};
  for (let i = 0; i < 10; i += 1) {
    stageScores[`s${i}`] = { DP_NOR: score };
    for (const [stageIndex, stage] of ['ec', 'hc', 'exh'].entries()) stageEntries.push({
      chartId: `s${i}|DP_NOR`, stage, residual: i === 0 ? stageIndex + 1 : 0, arrange: 0,
    });
  }
  const stageResource = (failed = []) => handDiffResource(stageScores, failed);
  const stageResult = handDiffForEntries([...stageEntries, { chartId: 'failed|DP_NOR', stage: 'ec', residual: 6, arrange: 0 }], stageResource([['failed', 'DP_NOR']]));
  assert.deepEqual(stageResult, { calculated: true, handDiff: {
    p: { mean: 6 / 30 - 12 / 31, n: 10 }, f: { '0101': { mean: 6 / 30 - 12 / 31, n: 10 } }, d: { '0101': { mean: 6 / 30 - 12 / 31, n: 10 } },
  } });
  const sameResidualResult = handDiffForEntries([
    ...stageEntries.map((entry) => ({ ...entry, residual: 2 })),
    { chartId: 'failed|DP_NOR', stage: 'ec', residual: 6, arrange: 0 },
  ], stageResource([['failed', 'DP_NOR']]));
  assert.deepEqual(sameResidualResult, { calculated: true, handDiff: {
    p: { mean: 2 - 66 / 31, n: 10 }, f: { '0101': { mean: 2 - 66 / 31, n: 10 } }, d: { '0101': { mean: 2 - 66 / 31, n: 10 } },
  } });
  assert.deepEqual(handDiffForEntries([stageEntries[0], { ...stageEntries[0] }], stageResource()), { calculated: false, reason: 'duplicate_chart' });
  assert.deepEqual(handDiffForEntries([
    { chartId: 's0|DP_NOR', residual: 1, arrange: 0 }, { chartId: 's0|DP_NOR', residual: 1, arrange: 0 },
  ], stageResource()), { calculated: false, reason: 'duplicate_chart' });
  assert.deepEqual(handDiffForEntries([stageEntries[0], { ...stageEntries[1], arrange: 1 }], stageResource()), { calculated: true, handDiff: {} });

  const nineScores = {}, nineEntries = [];
  for (let i = 0; i < 9; i += 1) {
    nineScores[`n${i}`] = { DP_NOR: score };
    for (const [stageIndex, stage] of ['ec', 'hc', 'exh'].entries()) nineEntries.push({
      chartId: `n${i}|DP_NOR`, stage, residual: stageIndex, arrange: 0,
    });
  }
  assert.deepEqual(handDiffForEntries(nineEntries, handDiffResource(nineScores)), { calculated: true, handDiff: {} });

  const tenScores = {}, tenEntries = [];
  for (let i = 0; i < 10; i += 1) {
    tenScores[`t${i}`] = { DP_NOR: score };
    for (const [stageIndex, stage] of ['ec', 'hc', 'exh'].entries()) tenEntries.push({
      chartId: `t${i}|DP_NOR`, stage, residual: stageIndex, arrange: 0,
    });
  }
  assert.deepEqual(handDiffForEntries(tenEntries, handDiffResource(tenScores)), { calculated: true, handDiff: {
    p: { mean: 0, n: 10 }, f: { '0101': { mean: 0, n: 10 } }, d: { '0101': { mean: 0, n: 10 } },
  } });

  const unequalScores = {}, unequalEntries = [];
  for (let i = 0; i < 10; i += 1) {
    unequalScores[`u${i}`] = { DP_NOR: score };
    unequalEntries.push({ chartId: `u${i}|DP_NOR`, stage: 'ec', residual: 0, arrange: 0 });
    if (i < 5) unequalEntries.push({ chartId: `u${i}|DP_NOR`, stage: 'hc', residual: 2, arrange: 0 });
  }
  const failedEntries = ['ec', 'hc', 'exh'].map((stage, i) => ({ chartId: 'failed|DP_NOR', stage, residual: 4 + i, arrange: 0 }));
  const unequalResult = handDiffForEntries([...unequalEntries, ...failedEntries], handDiffResource(unequalScores, [['failed', 'DP_NOR']]));
  const expectedMean = (5 * (0.5 * 0 + 0.5 * 2) + 5 * (0.5 * 0)) / (5 * 1 + 5 * 0.5) - 25 / 18;
  assert.equal(unequalResult.handDiff.p.n, 10);
  assert.ok(Math.abs(unequalResult.handDiff.p.mean - expectedMean) < 1e-12);
});

test('handDiff는 채보별 1/K 배치를 묶고 고유 채보 10개를 표본 기준으로 삼는다', () => {
  const score = { p: 50, f: { '0106': 50 }, d: { '0106': 50 } };
  const makeEntries = (chartCount) => Array.from({ length: chartCount }, (_, chartIndex) => {
    const chartId = `multi${chartIndex}|DP_NOR`;
    return Array.from({ length: 8 }, (_value, arrange) => ({ chartId, stage: 'ec', arrange, residual: 0 }));
  }).flat();
  const scores = Object.fromEntries(Array.from({ length: 10 }, (_, i) => [`multi${i}`, { DP_NOR: score }]));
  const below = handDiffForEntries(makeEntries(9), handDiffResource(Object.fromEntries(
    Array.from({ length: 9 }, (_, i) => [`multi${i}`, { DP_NOR: score }]),
  )));
  assert.deepEqual(below, { calculated: true, handDiff: {} });

  const entries = [
    ...makeEntries(10),
    { chartId: 'unknown|DP_NOR', stage: 'ec', arrange: 0, residual: 8 },
    { chartId: 'unknown|DP_NOR', stage: 'ec', arrange: 1, residual: 8 },
  ];
  const result = handDiffForEntries(entries, handDiffResource(scores));
  assert.equal(result.unregisteredCharts, 1);
  assert.equal(result.handDiff.p.n, 10);
  assert.equal(result.handDiff.p.mean, -8 / 11);
  for (const id of ['0106', '0601']) {
    assert.equal(result.handDiff.f[id].n, 10);
    assert.equal(result.handDiff.f[id].mean, -8 / 11);
  }
  for (const id of ['0106', '0601', '0206', '0701', '0107', '0602', '0207', '0702']) {
    assert.equal(result.handDiff.d[id].n, 10);
    assert.equal(result.handDiff.d[id].mean, -8 / 11);
  }

  const allMissing = handDiffForEntries([
    { chartId: 'unknown|DP_NOR', stage: 'ec', arrange: 0, residual: 1 },
    { chartId: 'unknown|DP_NOR', stage: 'ec', arrange: 1, residual: 2 },
    { chartId: 'unknown|DP_NOR', stage: 'hc', arrange: 1, residual: 3 },
  ], handDiffResource());
  assert.deepEqual(allMissing, { calculated: true, handDiff: {}, unregisteredCharts: 1 });
  assert.deepEqual(handDiffForEntries([
    { chartId: 'multi0|DP_NOR', stage: 'ec', arrange: 0, residual: 1 },
    { chartId: 'multi0|DP_NOR', stage: 'ec', arrange: 0, residual: 2 },
  ], handDiffResource(scores)), { calculated: false, reason: 'duplicate_chart' });
});

test('DP 나선계단 네 축의 실제 배치와 공개 경계', () => {
  const { rows, meta } = fixture();
  const run = (arrange) => {
    const arrangedRows = attachArrange(rows, rows.map((r) => ({
      song_id: r.song_id, diff: r.diff, play_style: 1, arrange,
    })));
    const entries = arrange === -1 ? [] : rows.map((r, i) => ({
      chartId: `${r.textage_song_id}|DP_ANO`, residual: i / 10, arrange,
    }));
    const { R, calls } = resources({ NOTES: 0.25, __entries: entries });
    for (const [i, r] of rows.entries()) R.featScores[r.textage_song_id] = { DP_ANO: {
      SPIRAL_UP_L: 50 + i, SPIRAL_DN_L: 60 + i, SPIRAL_UP_R: 70 + i, SPIRAL_DN_R: 80 + i,
      HSTAIR_ONEHAND: 50, HSTAIR_SYNC: 50, HSTAIR_SYM: 50, HSTAIR_ASYM: 50,
      SPIRAL_UP: 45 + i, SPIRAL_DN: 55 + i,
      DELAY_L: 50, DELAY_R: 0, ZURE_L: 50, ZURE_R: 0, GACHI_L: 50, GACHI_R: 0,
      DOUBLE_TRILL_L: 50, DOUBLE_TRILL_R: 0, DENIM_L: 50, DENIM_R: 0,
      CN_MULTI_L: 50, CN_MULTI_R: 0, CN_OFFSET_L: 50, CN_OFFSET_R: 0,
    } };
    const result = personaFor(chartsFromGridRows(arrangedRows, meta), R);
    return { result, internal: calls.profiles[0].layoutProfile, calls };
  };
  const normal = run(0), mirrorLeft = run(2), flip = run(1), flipMirrorRight = run(5), random = run(-1);
  const cases = [
    [normal, { SPIRAL_UP_L: 50, SPIRAL_DN_L: 60, SPIRAL_UP_R: 70, SPIRAL_DN_R: 80 }],
    [mirrorLeft, { SPIRAL_UP_L: 60, SPIRAL_DN_L: 50, SPIRAL_UP_R: 70, SPIRAL_DN_R: 80 }],
    [flip, { SPIRAL_UP_L: 70, SPIRAL_DN_L: 80, SPIRAL_UP_R: 50, SPIRAL_DN_R: 60 }],
    [flipMirrorRight, { SPIRAL_UP_L: 70, SPIRAL_DN_L: 80, SPIRAL_UP_R: 60, SPIRAL_DN_R: 50 }],
  ];
  for (const [result, expectedScores] of cases) {
    for (const [key, base] of Object.entries(expectedScores)) {
      const axis = result.internal.find((item) => item.key === key);
      assert.equal(axis.n, 30);
      const weights = rows.map((_r, i) => (base + i) / 100);
      const weighted = rows.reduce((sum, _r, i) => sum + (i / 10) * weights[i], 0)
        / weights.reduce((sum, weight) => sum + weight, 0);
      const overall = rows.reduce((sum, _r, i) => sum + i / 10, 0) / rows.length;
      assert.ok(Math.abs(axis.mean - (weighted - overall)) < 1e-12);
    }
  }
  assert.deepEqual(normal.internal.slice(-4).map(({ key, label }) => [key, label]), [
    ['SPIRAL_UP_L', '왼손 밖→안 나선계단'], ['SPIRAL_DN_L', '왼손 안→밖 나선계단'],
    ['SPIRAL_DN_R', '오른손 밖→안 나선계단'], ['SPIRAL_UP_R', '오른손 안→밖 나선계단'],
  ]);
  assert.deepEqual(normal.internal.slice(0, 6).map(({ key }) => key), [
    'HSTAIR_ONEHAND', 'HSTAIR_SYNC', 'HSTAIR_SYM', 'HSTAIR_ASYM', 'SPIRAL_UP', 'SPIRAL_DN',
  ]);
  assert.equal(normal.internal.find(({ key }) => key === 'SPIRAL_UP').n, 30);
  assert.equal(normal.internal.find(({ key }) => key === 'SPIRAL_DN').n, 30);
  for (const result of [mirrorLeft, flip, flipMirrorRight]) {
    for (const key of ['SPIRAL_UP', 'SPIRAL_DN']) {
      assert.deepEqual(result.internal.find((axis) => axis.key === key),
        normal.internal.find((axis) => axis.key === key));
    }
  }
  assert.equal(random.internal, null);
  assert.deepEqual(random.calls.weakness[0].allCharts.map(({ arrange }) => arrange), Array(30).fill(-1));
  assert.equal(normal.result.layoutProfile.length, 18);
  assert.equal(Object.hasOwn(normal.result, 'spiralAxes'), false);
  assert.deepEqual(Object.keys(normal.result), [
    'head', 'oneLiner', 'prose', 'report', 'tags', 'rel', 'nCharts', '_v', 'i18n', 'layoutProfile',
  ]);
  const exposed = resources();
  exposed.R.personaLib.richReportOf = (_profile, lang = 'ko') => ({
    head: lang, report: '', persona: { oneLiner: '', prose: '', tags: [], patternAxes: {
      DELAY: null, ZURE: null, GACHI: null, DOUBLE_TRILL: null, DENIM: null, CN_MULTI: null, CN_OFFSET: null,
    } },
  });
  const r2 = personaFor(chartsFromGridRows(rows, meta), exposed.R);
  assert.deepEqual(Object.keys(r2.patternAxes), [
    'DELAY', 'ZURE', 'GACHI', 'DOUBLE_TRILL', 'DENIM', 'CN_MULTI', 'CN_OFFSET',
  ]);
  assert.equal(r2.layoutProfile.some(({ key }) => key === 'SPIRAL_UP_L' || key === 'SPIRAL_DN_L'
    || key === 'SPIRAL_DN_R' || key === 'SPIRAL_UP_R'), false);
});

test('C1 personaFor는 부모 대비 음수·중립·양수 조합과 버전을 공급하며 차감·강중립 제외·문구 변경 시 실패한다', (t) => {
  t.mock.method(Date.prototype, 'toISOString', () => '2026-09-30T00:00:00.000Z');
  const { rows, meta, R, calls } = handDiffSupplySetup({ residualOffset: 2 });
  for (let i = 10; i < 30; i += 1) delete R.handDiffResource.data.scores[`tx${i}`].DP_ANO.p;
  const originalRichReportOf = R.personaLib.richReportOf;
  R.personaLib.richReportOf = (profile, lang) => originalRichReportOf(profile, lang);
  const result = personaFor(chartsFromGridRows(rows, meta), R);
  assert.equal(calls.profiles[0].handDiff.p.mean, -1);
  assert.deepEqual(['0101', '0102', '0103'].map((id) => calls.profiles[0].handDiff.f[id].mean), [-1, 0, 1]);
  assert.deepEqual(['0201', '0202', '0203'].map((id) => calls.profiles[0].handDiff.d[id].mean), [-1, 0, 1]);
  assert.deepEqual(result.handDiffWeakness, {
    scoreVersion: 'handdiff-score-v1', measurementVersion: 'handdiff-residual-v2',
    f: { '0101': { d: 0, n: 10 }, '0102': { d: 1, n: 10 }, '0103': { d: 2, n: 10 } },
    d: { '0201': { d: 0, n: 10 }, '0202': { d: 1, n: 10 }, '0203': { d: 2, n: 10 } },
  });
  assert.equal(calls.profiles.length, 3);
  assert.ok(calls.profiles.every((profile) => !Object.hasOwn(profile, 'handDiffWeakness')));
  assert.deepEqual([result.head, result.oneLiner, result.prose, result.report, result.tags], ['ko', '요약', '본문', JSON.stringify(calls.profiles[0]), ['태그']]);
  assert.deepEqual(result.i18n, { ja: { head: 'ja', report: JSON.stringify(calls.profiles[0]) }, en: { head: 'en', report: JSON.stringify(calls.profiles[0]) } });
  const existingResult = { ...result };
  delete existingResult.handDiffWeakness;
  assert.deepEqual(Object.keys(existingResult), ['head', 'oneLiner', 'prose', 'report', 'tags', 'rel', 'nCharts', '_v', 'i18n', 'layoutProfile']);
  assert.deepEqual(existingResult, {
    head: 'ko', oneLiner: '요약', prose: '본문', report: JSON.stringify(calls.profiles[0]), tags: ['태그'],
    rel: result.rel, nCharts: 30, _v: '2026-09-30T00:00:00.000Z',
    i18n: { ja: { head: 'ja', report: JSON.stringify(calls.profiles[0]) }, en: { head: 'en', report: JSON.stringify(calls.profiles[0]) } },
    layoutProfile: result.layoutProfile,
  });
});

test('C1 rel 0.5·1, 모집단 n=30, 부모·축 n=10은 포함하고 각 rel·n·mean 경계 실패 시 제외한다', () => {
  const accepted = (rel, n) => {
    const { rows, meta, R } = handDiffSupplySetup();
    for (let i = 10; i < 30; i += 1) delete R.handDiffResource.data.scores[`tx${i}`].DP_ANO.p;
    const f = Object.fromEntries(['0101', '0102', '0103'].map((id) => [id, { rel, n }]));
    const d = Object.fromEntries(['0201', '0202', '0203'].map((id) => [id, { rel, n }]));
    R.popmean = { axes: { handDiff: { f, d } } };
    const result = personaFor(chartsFromGridRows(rows, meta), R);
    assert.equal(R.handDiffStats.calculated, 1);
    for (const layer of ['f', 'd']) assert.ok(Object.values(result.handDiffWeakness[layer]).every((axis) => axis.n === 10));
    return result;
  };
  for (const rel of [0.5, 1]) assert.ok(accepted(rel, 30).handDiffWeakness);

  const rejectedPopulation = (field, value, missing = false) => {
    const { rows, meta, R } = handDiffSupplySetup();
    const stats = Object.fromEntries(['0101', '0102', '0103'].map((id) => [id, { rel: 0.75, n: 30 }]));
    const dStats = Object.fromEntries(['0201', '0202', '0203'].map((id) => [id, { rel: 0.75, n: 30 }]));
    for (const axis of Object.values(stats)) { if (missing) delete axis[field]; else axis[field] = value; }
    for (const axis of Object.values(dStats)) { if (missing) delete axis[field]; else axis[field] = value; }
    R.popmean = { axes: { handDiff: { f: stats, d: dStats } } };
    return personaFor(chartsFromGridRows(rows, meta), R);
  };
  for (const rel of [0.499, 1.001, NaN, Infinity, '0.75']) {
    const { rows, meta, R } = handDiffSupplySetup();
    const stats = handDiffPopulationForProfile({ handDiff: {
      f: { '0101': { mean: 0, n: 10 } }, d: { '0201': { mean: 0, n: 10 } },
    } }, { rel });
    R.popmean = stats;
    const result = personaFor(chartsFromGridRows(rows, meta), R);
    assert.deepEqual(result.handDiffWeakness.f, {});
    assert.deepEqual(result.handDiffWeakness.d, {});
  }
  for (const n of [29, NaN, Infinity, '30']) {
    const result = rejectedPopulation('n', n);
    assert.deepEqual(result.handDiffWeakness.f, {});
    assert.deepEqual(result.handDiffWeakness.d, {});
  }
  assert.deepEqual(rejectedPopulation('n', undefined, true).handDiffWeakness.f, {});
  assert.deepEqual(rejectedPopulation('rel', undefined, true).handDiffWeakness.d, {});

  const axisNine = handDiffSupplySetup();
  delete axisNine.scores.scores.tx29.DP_ANO.f;
  delete axisNine.scores.scores.tx29.DP_ANO.d;
  const axisNineResult = personaFor(chartsFromGridRows(axisNine.rows, axisNine.meta), axisNine.R);
  assert.equal(Object.keys(axisNineResult.handDiffWeakness.f).length, 2);
  assert.equal(Object.keys(axisNineResult.handDiffWeakness.d).length, 2);

  const parentNine = handDiffSupplySetup();
  for (let i = 9; i < 30; i += 1) delete parentNine.scores.scores[`tx${i}`].DP_ANO.p;
  const parentNineResult = personaFor(chartsFromGridRows(parentNine.rows, parentNine.meta), parentNine.R);
  assert.equal(Object.hasOwn(parentNineResult, 'handDiffWeakness'), false);

  const parentNonfinite = handDiffSupplySetup();
  parentNonfinite.entries.forEach((entry) => { entry.residual = Number.MAX_VALUE; });
  const parentNonfiniteResult = personaFor(chartsFromGridRows(parentNonfinite.rows, parentNonfinite.meta), parentNonfinite.R);
  assert.equal(Object.hasOwn(parentNonfiniteResult, 'handDiffWeakness'), false);

  const axisNonfinite = handDiffSupplySetup();
  axisNonfinite.entries.forEach((entry, i) => { entry.residual = i % 2 === 0 ? -1e308 : 1e308; });
  const positives = axisNonfinite.entries.filter((_entry, i) => i % 2 === 1);
  const nonfiniteId = '0101';
  for (const entry of positives.slice(0, 10)) axisNonfinite.scores.scores[entry.chartId.split('|')[0]].DP_ANO.f = { [nonfiniteId]: 80 };
  axisNonfinite.R.popmean = { axes: { handDiff: { f: { [nonfiniteId]: { rel: 0.75, n: 30 } }, d: {} } } };
  const axisNonfiniteResult = personaFor(chartsFromGridRows(axisNonfinite.rows, axisNonfinite.meta), axisNonfinite.R);
  assert.equal(Object.hasOwn(axisNonfiniteResult.handDiffWeakness.f, nonfiniteId), false);
});

test('C1 배치 변환 후 profile 값만 소비하고 실패·누락·부모 부재·빈 축은 계약대로 처리하며 원본을 보존한다', () => {
  const arranged = handDiffSupplySetup({ arrange: 7 });
  for (const layer of ['f', 'd']) {
    const ids = new Set();
    for (const entry of arranged.entries) {
      const songId = entry.chartId.split('|')[0];
      const scoreId = Object.keys(arranged.scores.scores[songId].DP_ANO[layer])[0];
      ids.add(transformHandDiffId(scoreId, 7, layer, arranged.scores._meta.mirrorDetails));
    }
    arranged.R.popmean.axes.handDiff[layer] = Object.fromEntries([...ids].map((id) => [id, { rel: 0.75, n: 30 }]));
  }
  const originalEntries = JSON.stringify(arranged.entries);
  const originalScores = JSON.stringify(arranged.scores);
  const result = personaFor(chartsFromGridRows(arranged.rows, arranged.meta), arranged.R);
  const profile = arranged.calls.profiles[0];
  for (const layer of ['f', 'd']) {
    for (const [id, value] of Object.entries(result.handDiffWeakness[layer])) {
      assert.deepEqual(value, { d: profile.handDiff[layer][id].mean - profile.handDiff.p.mean, n: profile.handDiff[layer][id].n });
    }
  }
  assert.equal(JSON.stringify(arranged.entries), originalEntries);
  assert.equal(JSON.stringify(arranged.scores), originalScores);

  const missingPopmean = handDiffSupplySetup({ popmean: false });
  assert.equal(Object.hasOwn(personaFor(chartsFromGridRows(missingPopmean.rows, missingPopmean.meta), missingPopmean.R), 'handDiffWeakness'), false);
  const noParent = handDiffSupplySetup();
  for (const record of Object.values(noParent.scores.scores)) delete record.DP_ANO.p;
  assert.equal(Object.hasOwn(personaFor(chartsFromGridRows(noParent.rows, noParent.meta), noParent.R), 'handDiffWeakness'), false);
  const emptyAxes = handDiffSupplySetup();
  emptyAxes.R.popmean.axes.handDiff = { f: {}, d: {} };
  assert.deepEqual(personaFor(chartsFromGridRows(emptyAxes.rows, emptyAxes.meta), emptyAxes.R).handDiffWeakness, {
    scoreVersion: 'handdiff-score-v1', measurementVersion: 'handdiff-residual-v2', f: {}, d: {},
  });
  const invalidResource = handDiffSupplySetup();
  invalidResource.R.handDiffResource = { ok: true, data: { _meta: { scoreVersion: 'invalid' } } };
  assert.equal(Object.hasOwn(personaFor(chartsFromGridRows(invalidResource.rows, invalidResource.meta), invalidResource.R), 'handDiffWeakness'), false);
  const missingResource = handDiffSupplySetup();
  delete missingResource.R.handDiffResource;
  assert.equal(Object.hasOwn(personaFor(chartsFromGridRows(missingResource.rows, missingResource.meta), missingResource.R), 'handDiffWeakness'), false);
  const unregistered = handDiffSupplySetup();
  unregistered.entries[0].chartId = 'unregistered|DP_ANO';
  const unregisteredBefore = JSON.stringify(unregistered.entries);
  assert.equal(Object.hasOwn(personaFor(chartsFromGridRows(unregistered.rows, unregistered.meta), unregistered.R), 'handDiffWeakness'), true);
  assert.equal(JSON.stringify(unregistered.entries), unregisteredBefore);
});

test('C1 JSON 결과에는 허용된 요약값만 직렬화하고 원본 엔트리·잔차·부모·rel을 노출하지 않아야 실패한다', () => {
  const { rows, meta, R, entries, scores } = handDiffSupplySetup();
  const result = personaFor(chartsFromGridRows(rows, meta), R);
  const decoded = JSON.parse(JSON.stringify(result));
  const json = JSON.stringify(decoded.handDiffWeakness);
  assert.deepEqual(Object.keys(decoded.handDiffWeakness).sort(), ['d', 'f', 'measurementVersion', 'scoreVersion']);
  assert.deepEqual(Object.keys(decoded.handDiffWeakness.f['0101']).sort(), ['d', 'n']);
  assert.deepEqual(Object.keys(decoded.handDiffWeakness.d['0201']).sort(), ['d', 'n']);
  for (const forbidden of ['entries', 'residual', 'parent', 'rel', 'mean', 'scores', 'chartId']) {
    assert.equal(json.includes(`"${forbidden}"`), false, forbidden);
  }
  assert.equal(json.includes(JSON.stringify(entries)), false);
  assert.equal(json.includes(JSON.stringify(scores.scores)), false);
});

test('DP 나선계단 네 축의 점수 및 표본 경계', () => {
  const { rows, meta } = fixture();
  const makeProfile = (scoreAt) => {
    const entries = rows.map((r, i) => ({ chartId: `${r.textage_song_id}|DP_ANO`, residual: i / 10 }));
    const { R, calls } = resources({ NOTES: 0.25, __entries: entries });
    for (const [i, r] of rows.entries()) R.featScores[r.textage_song_id] = { DP_ANO: scoreAt(i) };
    personaFor(chartsFromGridRows(rows, meta), R);
    return calls.profiles[0].layoutProfile;
  };
  const labels = {
    SPIRAL_UP_L: '왼손 밖→안 나선계단', SPIRAL_DN_L: '왼손 안→밖 나선계단',
    SPIRAL_DN_R: '오른손 밖→안 나선계단', SPIRAL_UP_R: '오른손 안→밖 나선계단',
  };
  for (const key of Object.keys(labels)) {
    assert.equal(makeProfile(() => ({ [key]: 39 }))?.some((axis) => axis.key === key) ?? false, false);
    assert.equal(makeProfile((i) => ({ [key]: i < 9 ? 40 : 0 }))?.some((axis) => axis.key === key) ?? false, false);
    const ready = makeProfile((i) => ({ [key]: i < 10 ? 40 + i * 4 : 0 }))
      .find((axis) => axis.key === key);
    assert.deepEqual([ready.label, ready.n], [labels[key], 10]);
    const selected = rows.slice(0, 10);
    const weighted = selected.reduce((sum, _r, i) => sum + (i / 10) * ((40 + i * 4) / 100), 0)
      / selected.reduce((sum, _r, i) => sum + (40 + i * 4) / 100, 0);
    const overall = rows.reduce((sum, _r, i) => sum + i / 10, 0) / rows.length;
    assert.ok(Math.abs(ready.mean - (weighted - overall)) < 1e-12);
  }
});
