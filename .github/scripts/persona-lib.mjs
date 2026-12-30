// persona-lib.mjs — gist 모듈+데이터로 유저 성향 리포트(persona)를 산출하는 공용 라이브러리.
//   dump-user.mjs(웹훅 즉시 생성)와 백필 스크립트가 공유. 해석엔진 정본 = ohSorryRating/modules/persona.js (gist 호스팅).
//   프로파일 스냅샷 로직은 ohSorryRating/scripts/analyze/dp/dump-all-user-personas.js 와 동일 유지.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import { gridFromHistory } from './score-history.mjs';

const GIST_RAW = 'https://gist.githubusercontent.com/OhSorry-DP/c3da608194c44f431abd2f1a7a4a9f5e/raw';

async function fetchText(url, fetchImpl = globalThis.fetch) {
  const r = await fetchImpl(url);
  if (!r.ok) throw new Error(url + ' HTTP ' + r.status);
  return r.text();
}
const fetchJson = async (url, fetchImpl = globalThis.fetch) => JSON.parse(await fetchText(url, fetchImpl));

export const DIFF_INT_TO_STR = { 0: 'BEGINNER', 1: 'NORMAL', 2: 'HYPER', 3: 'ANOTHER', 4: 'LEGGENDARIA' };
const DIFF_TO_TEXTAGE = { BEGINNER: 'DB', NORMAL: 'DN', HYPER: 'DH', ANOTHER: 'DA', LEGGENDARIA: 'DX' };
const DP_DIFF_TO_KEY = { NORMAL: 'DP_NOR', HYPER: 'DP_HYP', ANOTHER: 'DP_ANO', LEGGENDARIA: 'DP_LEG' };
const MIN_CHARTS = 30;   // 표본 부족 시 persona 생략 (cold-start)
const DP_PLAY_NOTES_KEY = { DPB: 'DB', DPN: 'DN', DPH: 'DH', DPA: 'DA', DPL: 'DX' };
const residStatsCompatible = (actual, stats) => {
  const version = stats?.residVersion ?? stats?.meta?.residVersion ?? stats?._meta?.residVersion;
  return (actual == null && version == null) || (actual === 2 && version === 2);
};

// 운영 songs.json과 textage-meta를 INF DP 분석 엔진의 곡 마스터 계약으로 결합한다.
export function createSongMaster(songs, textageMeta) {
  if (!Array.isArray(songs)) throw new TypeError('INF DP 분석 자원 계약 위반: songs.json');
  if (!textageMeta?.songs || typeof textageMeta.songs !== 'object' || Array.isArray(textageMeta.songs)) {
    throw new TypeError('INF DP 분석 자원 누락: textage-meta songs');
  }
  const songMaster = songs.map((song) => {
    if (!song || typeof song !== 'object' || Array.isArray(song)) throw new TypeError('INF DP 분석 자원 계약 위반: songs.json 행');
    const notes = textageMeta.songs[song.textage_song_id]?.notes || {};
    const charts = {};
    for (const [chart, key] of Object.entries(DP_PLAY_NOTES_KEY)) {
      if (typeof notes[key] === 'number' && notes[key] > 0) charts[chart] = { notes: notes[key] };
    }
    return { ...song, charts };
  });
  if (!songMaster.some((song) => ['DPN', 'DPH', 'DPA', 'DPL'].some((chart) => song.charts[chart]?.notes > 0))) {
    throw new TypeError('INF DP 분석 자원 계약 위반: textage-meta 노트 결합 0곡');
  }
  return songMaster;
}

export const PLAY_COLUMNS = ['timestamp', 'song_id', 'title', 'difficulty', 'notes', 'ex_score', 'pgreat', 'great', 'miss_count', 'clear_lamp', 'dj_rate_pct', 'dj_rank', 'judge_16', 'settings_p1_11', 'settings_p2_11', 'battle_flag', 'gauge_p1_w77', 'gauge_p2_w78', 'source'];
export const PLAY_KEYS = [...PLAY_COLUMNS, 'app_version', 'game_version', 'play_speed', 'detail', 'lane_order_p1', 'lane_order_p2'];
const playEncoder = new TextEncoder();
const playByteLength = (value) => playEncoder.encode(value).byteLength;
const validPlayCount = (value) => Number.isSafeInteger(value) && value >= 0;
const validPlayLaneOrder = (value) => value === '' || (typeof value === 'string' && /^[0-6]{7}$/.test(value) && new Set(value).size === 7);
function validPlayFs(value) {
  return value === null || (value && typeof value === 'object' && !Array.isArray(value)
    && Object.keys(value).length === 4
    && ['fast_great', 'fast_good', 'slow_great', 'slow_good'].every((key) => Object.hasOwn(value, key) && validPlayCount(value[key])));
}
function validPlayDetail(detail, timestamp) {
  if (!detail || typeof detail !== 'object' || Array.isArray(detail)) return false;
  const keys = ['v', 'timestamp', 'complete', 'samples', 'dt_ms', 'p1', 'p2'];
  if (Object.keys(detail).length !== keys.length || Object.keys(detail).some((key) => !keys.includes(key))) return false;
  if (detail.v !== 1 || detail.timestamp !== timestamp || typeof detail.complete !== 'boolean'
    || !validPlayCount(detail.samples) || typeof detail.dt_ms !== 'number' || !Number.isFinite(detail.dt_ms) || detail.dt_ms < 0) return false;
  const sideKeys = ['fs', 'fs_unresolved', 'fs_ok', 'lanes', 'lanes_ok', 'lane_fs', 'lane_fs_unresolved'];
  for (const sideName of ['p1', 'p2']) {
    const side = detail[sideName];
    if (!side || typeof side !== 'object' || Array.isArray(side) || Object.keys(side).length !== sideKeys.length || Object.keys(side).some((key) => !sideKeys.includes(key))) return false;
    if (!validPlayFs(side.fs) || !validPlayCount(side.fs_unresolved) || typeof side.fs_ok !== 'boolean'
      || !Array.isArray(side.lanes) || side.lanes.length !== 8
      || !side.lanes.every((lane) => Array.isArray(lane) && lane.length === 6 && lane.every(validPlayCount))
      || typeof side.lanes_ok !== 'boolean'
      || !(side.lane_fs === null || (Array.isArray(side.lane_fs) && side.lane_fs.length === 8 && side.lane_fs.every((lane) => Array.isArray(lane) && lane.length === 4 && lane.every(validPlayCount))))
      || !validPlayCount(side.lane_fs_unresolved)) return false;
    if (!detail.complete && (side.fs !== null || side.lane_fs !== null)) return false;
  }
  return true;
}

// Web functions/api/me/plays.js 의 저장 문서 계약과 동일하게 검증한다.
export function validatePlaysDocument(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value) || value.v !== 1 || !Array.isArray(value.plays) || value.plays.length > 11000
    || (value.archiveAccountId !== undefined && (typeof value.archiveAccountId !== 'string' || !/^acct_.+$/.test(value.archiveAccountId)))) return false;
  return value.plays.every((row) => row && typeof row === 'object' && !Array.isArray(row)
    && Object.keys(row).every((key) => PLAY_KEYS.includes(key))
    && PLAY_COLUMNS.every((key) => typeof row[key] === 'string' && playByteLength(row[key]) <= 4096)
    && ['app_version', 'game_version', 'play_speed'].every((key) => row[key] === undefined || (typeof row[key] === 'string' && playByteLength(row[key]) <= 4096))
    && ['lane_order_p1', 'lane_order_p2'].every((key) => row[key] === undefined || (validPlayLaneOrder(row[key]) && playByteLength(row[key]) <= 4096))
    && (row.detail === undefined || validPlayDetail(row.detail, row.timestamp)));
}

export async function loadPlaysDocument(id, r2) {
  if (!/^[A-Za-z][A-Za-z0-9]*$/.test(id)) return { plays: [], absent: true };
  if (!r2 || typeof r2.read !== 'function') throw new TypeError('INF plays R2 reader is required');
  const source = await r2.read(`plays/${id}.json`);
  if (!source) return { plays: [], absent: true };
  let document;
  try {
    const raw = source.bytes ?? source.body;
    const text = typeof raw === 'string' ? raw : new TextDecoder('utf-8', { fatal: true }).decode(raw);
    document = JSON.parse(text);
  }
  catch (error) { throw new Error(`plays/${id}.json JSON 손상`, { cause: error }); }
  if (!validatePlaysDocument(document)) throw new Error(`plays/${id}.json 계약 위반`);
  return { plays: document.plays, absent: false };
}

export const HANDDIFF_MEASUREMENT_VERSION = 'handdiff-residual-v2';
const HANDDIFF_VALIDATED = new WeakMap();
const HANDDIFF_CHART_KEYS = new Set(['DP_NOR', 'DP_HYP', 'DP_ANO', 'DP_LEG']);
const HANDDIFF_IDS = Array.from({ length: 64 }, (_, i) => String(i + 1).padStart(2, '0'));

// H5 점수 자원의 스키마와 손별 MIRROR 대응표를 검증한다.
export function validateHandDiffScores(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new TypeError('handDiff score resource must be an object');
  const meta = data._meta;
  if (!meta || typeof meta !== 'object' || meta.scoreVersion !== 'handdiff-score-v1') throw new TypeError('handDiff score resource has invalid metadata');
  if (!meta.mirrorDetails || typeof meta.mirrorDetails !== 'object' || Array.isArray(meta.mirrorDetails)) throw new TypeError('handDiff mirrorDetails must be an object');
  const mirror = meta.mirrorDetails;
  const mirrorKeys = Object.keys(mirror);
  if (mirrorKeys.length !== 64 || HANDDIFF_IDS.some((id) => !Object.prototype.hasOwnProperty.call(mirror, id))) throw new TypeError('handDiff mirrorDetails must contain IDs 01 through 64');
  for (const id of HANDDIFF_IDS) {
    const mapped = mirror[id];
    if (!HANDDIFF_IDS.includes(mapped) || mirror[mapped] !== id) throw new TypeError(`handDiff mirrorDetails has invalid mapping for ${id}`);
  }
  if (!data.scores || typeof data.scores !== 'object' || Array.isArray(data.scores)) throw new TypeError('handDiff scores must be an object');
  if (!Array.isArray(data.failed)) throw new TypeError('handDiff failed must be an array');
  const seen = new Set();
  const addChart = (songId, chartKey, kind) => {
    if (typeof songId !== 'string' || songId.length === 0 || !HANDDIFF_CHART_KEYS.has(chartKey)) throw new TypeError(`handDiff ${kind} has invalid chart key`);
    const key = `${songId}|${chartKey}`;
    if (seen.has(key)) throw new TypeError(`handDiff chart is duplicated or both successful and failed: ${key}`);
    seen.add(key);
  };
  let successCount = 0;
  for (const [songId, charts] of Object.entries(data.scores)) {
    if (!charts || typeof charts !== 'object' || Array.isArray(charts)) throw new TypeError(`handDiff scores for ${songId} must be an object`);
    for (const [chartKey, record] of Object.entries(charts)) {
      addChart(songId, chartKey, 'scores');
      successCount += 1;
      if (!record || typeof record !== 'object' || Array.isArray(record)) throw new TypeError(`handDiff score record is invalid: ${songId}|${chartKey}`);
      if (record.p !== undefined && (!Number.isInteger(record.p) || record.p < 1 || record.p > 100)) throw new TypeError(`handDiff parent score is invalid: ${songId}|${chartKey}`);
      for (const axis of ['f', 'd']) {
        const values = record[axis];
        if (values === undefined) continue;
        if (!values || typeof values !== 'object' || Array.isArray(values)) throw new TypeError(`handDiff ${axis} scores are invalid: ${songId}|${chartKey}`);
        for (const [id, score] of Object.entries(values)) {
          const smallIds = HANDDIFF_IDS.slice(0, 16);
          const validId = id.length === 4 && (axis === 'f'
            ? smallIds.includes(id.slice(0, 2)) && smallIds.includes(id.slice(2, 4))
            : HANDDIFF_IDS.includes(id.slice(0, 2)) && HANDDIFF_IDS.includes(id.slice(2, 4)));
          if (!validId || !Number.isInteger(score) || score < 1 || score > 100) throw new TypeError(`handDiff ${axis} score is invalid: ${songId}|${chartKey}|${id}`);
        }
      }
    }
  }
  for (const item of data.failed) {
    if (!Array.isArray(item) || item.length !== 2) throw new TypeError('handDiff failed entry must be [songId, chartKey]');
    addChart(item[0], item[1], 'failed');
  }
  if (!Number.isInteger(meta.successCount) || meta.successCount !== successCount
    || !Number.isInteger(meta.failedCount) || meta.failedCount !== data.failed.length
    || !Number.isInteger(meta.chartCount) || meta.chartCount !== successCount + data.failed.length) throw new TypeError('handDiff chart counts do not match scores and failed lists');
  return { data, mirrorDetails: mirror, failedKeys: new Set(data.failed.map(([songId, chartKey]) => `${songId}|${chartKey}`)) };
}

// 점수 JSON은 주입한 fetch 또는 기본 Gist 원본에서 읽는다.
export async function loadHandDiffScores(opts = {}) {
  const fetchImpl = opts.fetch || globalThis.fetch;
  if (typeof fetchImpl !== 'function') throw new TypeError('handDiff fetch must be a function');
  const url = opts.url; if (typeof url !== 'string' || !url) throw new TypeError('handDiff score url is required');   // 출처는 레포 공급본 — gist 기본값을 두지 않는다
  const response = await fetchImpl(url);
  if (!response?.ok) throw new Error(`handDiff score resource HTTP ${response?.status ?? 'unknown'}`);
  const data = typeof response.json === 'function' ? await response.json() : JSON.parse(await response.text());
  validateHandDiffScores(data);
  return data;
}

// 조합 ID에 FLIP과 물리 손별 MIRROR를 정해진 순서로 적용한다.
export function transformHandDiffId(id, arrange, layer, mirrorDetails) {
  if (!['p', 'f', 'd'].includes(layer)) throw new TypeError(`invalid handDiff layer: ${layer}`);
  if (typeof id !== 'string' || id.length !== 4) throw new TypeError('handDiff combination ID must be four characters');
  if (layer === 'p') return id;
  let value = id;
  const bits = Number.isInteger(arrange) ? arrange : 0;
  if (bits & 1) value = value.slice(2, 4) + value.slice(0, 2);
  if (layer === 'd' && (bits & 2)) value = mirrorDetails[value.slice(0, 2)] + value.slice(2, 4);
  if (layer === 'd' && (bits & 4)) value = value.slice(0, 2) + mirrorDetails[value.slice(2, 4)];
  return value;
}

// 배치 반영 후 calcUserWeakness가 만든 잔차와 H5 점수를 공용 계산한다.
export function handDiffForEntries(entries, scoreData) {
  if (!Array.isArray(entries)) return { calculated: false, reason: 'entries_missing' };
  let validated;
  try { validated = HANDDIFF_VALIDATED.get(scoreData) || validateHandDiffScores(scoreData); HANDDIFF_VALIDATED.set(scoreData, validated); }   // 자원 검증은 자료당 1회 — 유저마다 7MB 전체를 다시 훑지 않는다
  catch { return { calculated: false, reason: 'score_resource_invalid' }; }
  const charts = new Map();
  const unregisteredCharts = new Set();
  for (const entry of entries) {
    if (!entry || typeof entry.chartId !== 'string' || !entry.chartId.includes('|')) return { calculated: false, reason: 'entry_invalid' };
    if (typeof entry.residual !== 'number' || !Number.isFinite(entry.residual)) return { calculated: false, reason: 'residual_invalid' };
    const splitAt = entry.chartId.lastIndexOf('|');
    const songId = entry.chartId.slice(0, splitAt), chartKey = entry.chartId.slice(splitAt + 1);
    if (!songId || !HANDDIFF_CHART_KEYS.has(chartKey)) return { calculated: false, reason: 'chart_id_invalid' };
    const chartId = `${songId}|${chartKey}`;
    const arrange = entry.arrange == null ? 0 : entry.arrange;
    if (!Number.isInteger(arrange) || arrange < 0 || arrange > 7) return { calculated: false, reason: 'arrange_invalid' };
    let chart = charts.get(chartId);
    if (!chart) {
      const record = validated.failedKeys.has(chartId) ? null : scoreData.scores[songId]?.[chartKey] || null;
      if (!record && !validated.failedKeys.has(chartId)) unregisteredCharts.add(chartId);
      chart = { arrangements: new Map(), record };
      charts.set(chartId, chart);
    }
    let arrangement = chart.arrangements.get(arrange);
    if (!arrangement) {
      arrangement = { entries: [], stages: new Set() };
      chart.arrangements.set(arrange, arrangement);
    }
    const stage = entry.stage == null ? null : entry.stage;
    if (stage !== null && !['ec', 'hc', 'exh'].includes(stage)) return { calculated: false, reason: 'entry_invalid' };
    const stageKey = stage === null ? '' : stage;
    if (arrangement.stages.has(stageKey)) return { calculated: false, reason: 'duplicate_chart' };
    arrangement.stages.add(stageKey);
    arrangement.entries.push(entry);
  }
  if (!charts.size) return { calculated: false, reason: 'no_valid_residuals' };
  const arrangeWeights = entryArrangeWeights(entries);
  const totalEntries = [...charts.values()].reduce((sum, chart) => sum + [...chart.arrangements.values()].reduce((s, a) => s + a.entries.reduce((t, entry) => t + arrangeWeights.get(entry), 0), 0), 0);
  const meanResidual = [...charts.values()].reduce((sum, chart) => sum + [...chart.arrangements.values()].reduce((s, a) => s + a.entries.reduce((t, entry) => t + entry.residual * arrangeWeights.get(entry), 0), 0), 0) / totalEntries;   // HEAD 와 같은 채보별 합산 순서(무가중 입력 바이트 동일)
  const axes = { p: new Map(), f: new Map(), d: new Map() };
  for (const chart of charts.values()) {
    if (!chart.record) continue;
    const add = (layer, id, score, arrange, arrangement) => {
      if (score < 40) return;
      const transformedId = layer === 'p' ? 'p' : transformHandDiffId(id, arrange, layer, validated.mirrorDetails);
      const aggregate = axes[layer].get(transformedId) || { weighted: 0, weightSum: 0, charts: new Set() };
      const weight = score / 100;
      for (const entry of arrangement.entries) {
        aggregate.weighted += weight * entry.residual * arrangeWeights.get(entry);
        aggregate.weightSum += weight * arrangeWeights.get(entry);
        aggregate.charts.add(entry.chartId);
      }
      axes[layer].set(transformedId, aggregate);
    };
    for (const [arrange, arrangement] of chart.arrangements) {
      if (chart.record.p !== undefined) add('p', 'p', chart.record.p, arrange, arrangement);
      for (const [id, score] of Object.entries(chart.record.f || {})) add('f', id, score, arrange, arrangement);
      for (const [id, score] of Object.entries(chart.record.d || {})) add('d', id, score, arrange, arrangement);
    }
  }
  const handDiff = {};
  for (const layer of ['p', 'f', 'd']) {
    for (const [id, aggregate] of axes[layer]) {
      if (aggregate.charts.size < 10) continue;
      const value = { mean: aggregate.weighted / aggregate.weightSum - meanResidual, n: aggregate.charts.size };
      if (layer === 'p') handDiff.p = value;
      else (handDiff[layer] ||= {})[id] = value;
    }
  }
  return { calculated: true, handDiff, ...(unregisteredCharts.size ? { unregisteredCharts: unregisteredCharts.size } : {}) };
}

export function entryArrangeWeights(entries) {
  const groups = new Map();
  for (const entry of entries) {
    const groupKey = JSON.stringify([entry?.chartId, entry?.stage == null ? '' : entry.stage]);
    let arrangements = groups.get(groupKey);
    if (!arrangements) groups.set(groupKey, arrangements = new Set());
    arrangements.add(entry?.arrange == null ? 0 : entry.arrange);
  }
  return new Map(entries.map((entry) => {
    const groupKey = JSON.stringify([entry?.chartId, entry?.stage == null ? '' : entry.stage]);
    return [entry, 1 / groups.get(groupKey).size];
  }));
}

// clearStar 정책은 ohSorryWeb/user/components/helpers.js:16 recBaseStarOf 및
// ohSorryRating/scripts/analyze/dp/poc-user-score-vs-clear-axis.js 와 동일 유지.
function recBaseStar(user) {
  const star = typeof user?.star === 'number' ? user.star : null;
  const nativeStar = typeof user?.native_star === 'number' ? user.native_star : null;
  return star != null && star >= 0.5 && star < 2 ? star : (nativeStar != null ? nativeStar : star);
}

// ── SP 상수 (ohSorryRating scripts/analyze/sp/dump-sp-user-personas.js 와 동일 유지) ──
const SP_FEATS = ['NOTES', 'CHORD', 'PEAK', 'CHARGE', 'SCRATCH', 'SOF-LAN', 'PHRASE', 'JACK', 'TRILL', 'RAND'];
const REL_KEYS = SP_FEATS;
const SP_DIFF_TO_KEY = { NORMAL: 'SP_NOR', HYPER: 'SP_HYP', ANOTHER: 'SP_ANO', LEGGENDARIA: 'SP_LEG' };
const SP_TKEY = { NORMAL: 'SN', HYPER: 'SH', ANOTHER: 'SA', LEGGENDARIA: 'SX' };
const SEC_TIER = { s_lo: '저속', s8: '저속', s11: '저속', s14: '중속', s18: '중속', s22: '고속', s27: '고속', s33: '초고속', s40: '초고속' };
const TIERS = ['저속', '중속', '고속', '초고속'];

// gist 에서 해석엔진 모듈(UMD/CommonJS)·데이터 일괄 로드. Actions 1회 실행당 1번만 호출.
export async function loadPersonaResources(opts = {}) {
  const official = opts?.official === true;
  const fetchImpl = opts.fetch || globalThis.fetch;
  const getText = (url) => fetchText(url, fetchImpl);
  const getJson = (url) => fetchJson(url, fetchImpl);
  let handDiffResource;
  if (opts.handDiff === false) handDiffResource = { ok: false, reason: 'score_resource_disabled' };
  else {
    try {
      const scorePath = opts.handDiffPath || path.resolve('persona-handdiff-scores.json');
      const data = opts.handDiffScores || JSON.parse(fs.readFileSync(scorePath, 'utf8'));
      handDiffResource = { ok: true, data };
      HANDDIFF_VALIDATED.set(handDiffResource.data, validateHandDiffScores(handDiffResource.data));
    } catch (error) {
      const reason = error?.code === 'ENOENT' ? 'score_resource_missing' : 'score_resource_invalid';
      handDiffResource = { ok: false, reason };
      console.warn(`H6 자원 실패: ${reason}`);
    }
  }
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'persona-'));
  const bust = '?t=' + Date.now();
  const mods = ['calcWeakness.js', 'persona.js', 'normTitle.js', 'reachNps.js'];
  await Promise.all(mods.map(async (n) => {
    fs.writeFileSync(path.join(tmp, n), await getText(`${GIST_RAW}/${n}${bust}`));
  }));
  const req = createRequire(path.join(tmp, 'x.js'));
  const weaknessLib = req(path.join(tmp, 'calcWeakness.js'));
  const personaLib = req(path.join(tmp, 'persona.js'));
  const { norm } = req(path.join(tmp, 'normTitle.js'));
  const reachNpsLib = req(path.join(tmp, 'reachNps.js'));
  let officialLibs = null;
  let ereterData = null, cpiData = null, spFeatScores = null, spSkillScores = null;
  if (official) {
    const files = ['normTitle.js', 'onlyOSR.js', 'OSR13.5+.js', 'onlyOSRtoEreter.js', 'userRateStar.js', 'spUserRateStar.js', 'spSkillCpi.js', 'cpiStar.js', 'patternScoreKernel.js'];
    for (const n of files) {
      const url = n === 'spUserRateStar.js' ? `https://data.iidx.in/lib/${n}${bust}` : `${GIST_RAW}/${n}${bust}`;
      fs.writeFileSync(path.join(tmp, n), await getText(url));
    }
    officialLibs = {};
    for (const n of ['onlyOSR.js', 'OSR13.5+.js', 'onlyOSRtoEreter.js', 'userRateStar.js', 'spUserRateStar.js', 'spSkillCpi.js', 'cpiStar.js', 'patternScoreKernel.js']) {
      try { officialLibs[n] = req(path.join(tmp, n)); }
      catch (e) { throw new Error(`official module ${n} failed to load: ${e.message}`, { cause: e }); }
    }
  }
  // r★ 모듈은 신규 배포 전 과도기에도 기존 덤프를 막지 않도록 optional. 없으면 호출부가 이전값을 보존한다.
  let userRateStarLib = null;
  try {
    fs.writeFileSync(path.join(tmp, 'userRateStar.js'), await getText(`${GIST_RAW}/userRateStar.js${bust}`));
    userRateStarLib = req(path.join(tmp, 'userRateStar.js'));
  } catch { /* 아직 미배포 */ }
  const [textageMeta, ratingJson, zasaRaw, band1, band2, band3, featScoresJson, rateRef, spSlimRaw, spArrange, spRateRefRaw] = await Promise.all([
    getJson(`${GIST_RAW}/textage-meta.json${bust}`),
    getJson(`${GIST_RAW}/ohSorryRating.json${bust}`),
    getJson(`${GIST_RAW}/zasa-data.json${bust}`),
    // patterns 는 웹과 같은 3밴드 사용(patterns-all-slim 은 gist 미갱신 사본이라 사용 금지) — c(차트) 레벨 딥머지.
    getJson(`${GIST_RAW}/patterns-dp-0810.json${bust}`),
    getJson(`${GIST_RAW}/patterns-dp-1112.json${bust}`),
    getJson(`${GIST_RAW}/patterns-dp-rest.json${bust}`),
    getJson(`${GIST_RAW}/feature-scores-slim.json${bust}`),
    getJson(`${GIST_RAW}/rate-reference-slim.json${bust}`).catch(() => null),   // 없으면 self-relative
    // SP persona 용 — 실패해도 DP 는 계속(spKeymaps null → spPersona 생략).
    getJson(`${GIST_RAW}/sp-feature-scores-slim.json${bust}`).catch(() => null),
    getJson(`${GIST_RAW}/sp-arrange.json${bust}`).catch(() => null),
    getJson(`${GIST_RAW}/sp-rate-reference.json${bust}`).catch(() => null),   // SP 스코어링 마스터용 인구 rate 기준(gameLevel별). 없으면 SP overallResid null
  ]);
  const spNpsSlimRaw = await getJson(`${GIST_RAW}/sp-feature-scores-slim.json${bust}`).catch(() => null);
  if (official) {
    const [ereterRaw, cpiRaw, spFeaturesRaw] = await Promise.all([
      getJson(`${GIST_RAW}/ereter-data.json${bust}`),
      getJson(`${GIST_RAW}/cpi.json${bust}`),
      getJson(`${GIST_RAW}/sp-feature-scores-slim.json${bust}`),
    ]);
    ereterData = Array.isArray(ereterRaw) ? { charts: ereterRaw, extractedAt: null, players: null }
      : ereterRaw && Array.isArray(ereterRaw.charts) ? {
        charts: ereterRaw.charts, extractedAt: ereterRaw.extractedAt || null,
        players: ereterRaw.players && typeof ereterRaw.players === 'object' ? ereterRaw.players : null,
      } : null;
    cpiData = Array.isArray(cpiRaw) ? cpiRaw : Array.isArray(cpiRaw?.data) ? cpiRaw.data : null;
    spFeatScores = spFeaturesRaw?.scores;
    spSkillScores = spFeaturesRaw?.skillScores;
    if (!ratingJson?.ratings || !ratingJson?.rateStar || !ratingJson?.spRateStar
      || !ereterData || !Array.isArray(ereterData.charts) || !Array.isArray(cpiData)
      || !spFeatScores || !officialLibs) throw new Error('official resources missing required rating, ereter, CPI, feature scores, or modules');
  }
  // SP rate 인구 기준 — gameLevel(int) → 평균 rate. spPersonaFor 가 SP overallResid(스코어링 마스터) 계산에 사용.
  const spRateRef = spRateRefRaw && spRateRefRaw.byGameLevel ? spRateRefRaw : null;
  const patternsMap = {};
  for (const band of [band1, band2, band3]) {
    for (const sid in band) {
      const src = band[sid];
      if (!patternsMap[sid]) { patternsMap[sid] = { ...src, c: { ...(src.c || {}) } }; continue; }
      for (const cn in src.c || {}) if (src.c[cn] != null) patternsMap[sid].c[cn] = src.c[cn];
    }
  }
  // SP 키맵 — scoresByKey(ID|diff → 피처/리듬) / noteByKey / bpmById / offByKey(무리 정배 성분).
  let spKeymaps = null;
  if (spSlimRaw && textageMeta && textageMeta.songs) {
    const spSlim = spSlimRaw.scores || spSlimRaw;
    const meta = textageMeta.songs;
    const scoresByKey = new Map(), noteByKey = new Map(), bpmById = new Map(), offByKey = new Map(), idsByNorm = new Map();
    const residWeightsByKey = new Map(), starByKey = new Map();
    const residFeatureKey = { notes: 'NOTES', chord: 'CHORD', peak: 'PEAK', charge: 'CHARGE', scratch: 'SCRATCH', soflan: 'SOF-LAN', phrase: 'PHRASE', jack: 'JACK', trill: 'TRILL', rand: 'RAND' };
    const residWeights = spSlimRaw.residWeights || {};
    let spClearStar = null;
    try { spClearStar = await getJson(`${GIST_RAW}/sp-clear-star.json${bust}`); } catch { /* 별 기준 부재 */ }
    const starRows = Array.isArray(spClearStar?.rows) ? spClearStar.rows : [];
    const starLookup = new Map();
    for (const row of starRows) {
      if (!row || row.textageId == null || !row.diff || typeof row.estHc !== 'number' || !Number.isFinite(row.estHc)) continue;
      const key = `${row.textageId}|${row.diff}`;
      if (!starLookup.has(key) || row.variant === 'ac') starLookup.set(key, row.estHc);
    }
    for (const id in spSlim) {
      if (id === '_meta') continue;
      const m = meta[id]; if (!m || !m.title) continue;
      for (const diff in SP_DIFF_TO_KEY) {
        const sc = spSlim[id][SP_DIFF_TO_KEY[diff]];
        if (sc) {
          const key = id + '|' + diff;
          scoresByKey.set(key, sc);
          const weight = residWeights[id]?.[SP_DIFF_TO_KEY[diff]];
          if (weight) residWeightsByKey.set(key, Object.fromEntries(Object.entries(residFeatureKey).map(([source, target]) => [target, weight[target] ?? weight[source]])));
          const starKey = `${id}|${diff}`;
          if (starLookup.has(starKey)) starByKey.set(key, starLookup.get(starKey));
        }
      }
    }
    for (const id in meta) {
      const m = meta[id]; if (!m || !m.title) continue;
      const titleNorm = norm(m.title);
      if (!idsByNorm.has(titleNorm)) idsByNorm.set(titleNorm, []);
      idsByNorm.get(titleNorm).push(id);
      const bs = String(m.bpm == null ? '' : m.bpm).trim();
      bpmById.set(id, /^\d+$/.test(bs) ? parseInt(bs, 10) : null);
      if (m.notes) for (const diff in SP_TKEY) { const nc = m.notes[SP_TKEY[diff]]; if (nc > 0) { const k = id + '|' + diff; if (!noteByKey.has(k)) noteByKey.set(k, nc); } }
    }
    if (spArrange) {
      for (const id in spArrange) {
        if (id === '_meta') continue;
        const e = spArrange[id]; if (!e || !e.title || !e.charts) continue;
        for (const diff in SP_DIFF_TO_KEY) {
          const c = e.charts[SP_DIFF_TO_KEY[diff]];
          if (c && c.cat && c.cat.off) offByKey.set(id + '|' + diff, c.cat.off);
        }
      }
    }
    spKeymaps = { scoresByKey, noteByKey, bpmById, offByKey, idsByNorm, residWeightsByKey, starByKey };
  }
  // persona usernorm 인구 통계 — repo 루트 persona-pop.json(있으면). { dp: {NOTES:{mean,sd},.., _relSd}, sp: {..} }
  //   축별 인구 편향("누구나 낮은 축"이 전원 약점으로 잡히는 문제)을 걷어내는 데 쓴다.
  //   없으면 persona 는 종전대로 본인 평균 중심화만 한다(하위호환) — 생성은 ohSorryAdmin/scripts/buildPersonaPop.js.
  //   ⚠️ 실행 위치가 둘이다 — Action 은 repo 루트(cwd), ohSorryAdmin 은 자기 폴더에서 dump-data-repo.js 를
  //      돌린다. cwd 만 보면 후자가 pop 을 못 찾아 조용히 종전 동작으로 떨어진다 → 이 파일 기준 경로도 시도.
  const localInputPaths = (name) => [...new Set([
    path.join(process.cwd(), name),
    path.join(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..', '..', name),
  ].map((pp) => path.resolve(pp)))];
  const localJson = (name) => {
    for (const pp of localInputPaths(name)) { try { return JSON.parse(fs.readFileSync(pp, 'utf8')); } catch { /* 다음 후보 */ } }
    return null;
  };
  const populationNormPaths = localInputPaths('population-norm.json');
  let populationNormBytes = null;
  let populationNormReadFailure = false;
  for (const pp of populationNormPaths) {
    try { populationNormBytes = fs.readFileSync(pp); break; }
    catch (e) { if (e?.code !== 'ENOENT') populationNormReadFailure = true; }
  }
  const populationNormPresent = populationNormBytes !== null || populationNormReadFailure;
  let populationNorm = null;
  if (populationNormPresent) {
    try { populationNorm = JSON.parse(populationNormBytes.toString('utf8')); } catch { /* 모두 불일치 처리 */ }
  }
  const localJsonChecked = (name) => {
    if (!populationNormPresent) return { value: localJson(name), mismatch: false };
    const cands = localInputPaths(name);
    const matches = cands.filter((pp) => { try { return fs.statSync(pp).isFile(); } catch { return false; } });
    if (!matches.length) return { value: null, mismatch: Boolean(populationNorm?.inputs?.[name]) };
    if (matches.length > 1) return { value: null, mismatch: true };
    const pp = matches[0];
    let bytes;
    try { bytes = fs.readFileSync(pp); } catch { return { value: null, mismatch: true }; }
    let value;
    try { value = JSON.parse(bytes.toString('utf8')); } catch { return { value: null, mismatch: true }; }
    const meta = populationNorm?.inputs?.[name];
    const sha256 = crypto.createHash('sha256').update(bytes).digest('hex');
    const validMeta = meta && typeof meta.generation === 'string' && meta.generation.length > 0
      && typeof meta.sha256 === 'string' && /^[0-9a-f]{64}$/.test(meta.sha256);
    const validManifest = populationNorm?.schemaVersion === 1 && typeof populationNorm?.generation === 'string'
      && populationNorm.generation.length > 0;
    const mismatch = !validManifest || !validMeta || meta.generation !== populationNorm.generation || meta.sha256 !== sha256;
    return { value: mismatch ? null : value, mismatch };
  };
  const popResult = localJsonChecked('persona-pop.json');
  // 배치/무리/지구력 축 usernorm — repo 루트 persona-popmean.json (ohSorryRating gen-persona-popmean.js 산출물).
  //   ⚠️ **DP 전용**. supabase make_grid_data(전 레벨) DP 잔차로 잰 통계라 SP 에 주입하면 스케일이 어긋난다.
  //   없으면 persona 는 종전 raw 경로(자기중심화만) — 하위호환.
  const popmeanResult = localJsonChecked('persona-popmean.json');
  const popmeanSpResult = localJsonChecked('persona-popmean-sp.json');   // SP 판 — 축·스케일이 달라 파일이 별개다
  const pop = popResult.value;
  const popmean = popmeanResult.value;
  const popmeanSp = popmeanSpResult.value;
  const localInputNames = ['persona-pop.json', 'persona-popmean.json', 'persona-popmean-sp.json'];
  const populationNormStatus = populationNormPresent ? {
    present: true,
    mismatches: [...new Set([
      ...(popResult.mismatch ? ['persona-pop.json'] : []),
      ...(popmeanResult.mismatch ? ['persona-popmean.json'] : []),
      ...(popmeanSpResult.mismatch ? ['persona-popmean-sp.json'] : []),
      ...(!populationNorm || !populationNorm.inputs || typeof populationNorm.inputs !== 'object' || Array.isArray(populationNorm.inputs)
        ? localInputNames
        : localInputNames.filter((name) => !populationNorm.inputs[name])),
      ...Object.keys(populationNorm?.inputs || {}).filter((name) => !localInputNames.includes(name)),
    ])],
  } : { present: false };
  const result = {
    weaknessLib, personaLib, userRateStarLib, norm, textageMeta,
    ratingData: ratingJson.ratings,
    rateStarScale: ratingJson.rateStar && ratingJson.rateStar.scale,
    zasaData: Array.isArray(zasaRaw.charts) ? zasaRaw.charts : zasaRaw,
    patternsMap, featScores: featScoresJson.scores, dpSkillScores: featScoresJson.skillScores, rateRef, spKeymaps, spRateRef, pop, popmean, popmeanSp, reachNpsLib,
    spResidVersion: spSlimRaw?._meta?.residVersion === 2 && spRateRefRaw?.meta?.residVersion === 2 && spRateRefRaw?.byLevelStar ? 2 : null,
    populationNormStatus,
    handDiffResource,
    handDiffMeasurementVersion: HANDDIFF_MEASUREMENT_VERSION,
    handDiffStats: { calculated: 0, notCalculated: 0, reasons: {} },
    spNpsScores: spNpsSlimRaw?.scores ?? null, spNpsSchemaVersion: spNpsSlimRaw?._meta?.npsSchemaVersion ?? null,
  };
  if (official) Object.assign(result, {
    ratingJson, ereterData, cpiData, spFeatScores, spSkillScores,
    onlyOSR2eLib: officialLibs['onlyOSRtoEreter.js'],
    userRateStarLib: officialLibs['userRateStar.js'], spUserRateStarLib: officialLibs['spUserRateStar.js'],
    spSkillLib: officialLibs['spSkillCpi.js'], patternScoreKernelLib: officialLibs['patternScoreKernel.js'],
  });
  return result;
}

// DP 배치를 계산용 행에만 결합한다. 값 해석은 calcWeakness의 normArrange에 맡긴다.
export function attachArrange(rows, arrangeRows) {
  if (!Array.isArray(arrangeRows)) throw new TypeError('chart_arrange 응답이 배열이 아님');
  if (arrangeRows.length === 0) return rows;
  const byChart = new Map();
  for (const r of arrangeRows) {
    if (r?.play_style === 1) byChart.set(`${r.song_id}|${r.diff}`, r.arrange);
  }
  return rows.map((r) => {
    const key = `${r.song_id}|${r.diff}`;
    return byChart.has(key) ? { ...r, arrange: byChart.get(key) } : r;
  });
}
// make_grid_data raw row(title/diff/ex_score/lamp/textage_song_id) → calcUserWeakness 입력 차트 배열.
export function chartsFromGridRows(rows, textageMeta) {
  const out = [];
  for (const r of rows) {
    if (!r.title || r.diff == null) continue;
    const diff = DIFF_INT_TO_STR[r.diff]; if (!diff) continue;
    let noteCount = null, gameLevel = null;
    if (r.textage_song_id) {
      const m = textageMeta.songs[r.textage_song_id];
      const tk = DIFF_TO_TEXTAGE[diff];
      if (m) {
        if (m.notes && m.notes[tk] > 0) noteCount = m.notes[tk];
        if (m.levels && m.levels[tk] > 0) gameLevel = m.levels[tk];
      }
    }
    if (!noteCount) continue;
    const lampNum = typeof r.lamp === 'number' ? r.lamp : 0;
    out.push({
      title: r.title, textageSongId: r.textage_song_id, diff, exScore: typeof r.ex_score === 'number' ? r.ex_score : 0,
      noteCount, gameLevel, lamp: lampNum, lampNum,
      missCount: typeof r.bp === 'number' ? r.bp : null,   // bp(미스카운트) — calcUserWeakness 의 bp 반영 보정용
      ...(Object.hasOwn(r, 'arrange') ? { arrange: r.arrange } : {}),
    });
  }
  return out;
}

// 공식 grid 차트와 검증된 INF plays를 Rating 분석 엔진의 단일 행 집합으로 합친다.
export function chartsFromPlays(gridCharts, plays, opts, weaknessLib) {
  if (!Array.isArray(gridCharts) || !Array.isArray(plays)) throw new TypeError('gridCharts and plays must be arrays');
  if (!weaknessLib || typeof weaknessLib.mergeInfDpAnalysisCharts !== 'function') throw new TypeError('INF DP 분석 엔진 mergeInfDpAnalysisCharts 누락');
  if (!opts || typeof opts.iidxId !== 'string' || !opts.iidxId || !Array.isArray(opts.songMaster)
    || !opts.patternsMap || typeof opts.normFn !== 'function') throw new TypeError('INF DP 분석 자원 누락(iidxId/songMaster/patternsMap/normFn)');
  return weaknessLib.mergeInfDpAnalysisCharts(gridCharts, plays, opts);
}

// 전 레벨 DP 차트의 도달선 계산. 값 부재(0건)는 정상 결과로 반환하고 계산 예외는 전파한다.
export function reachNpsFor(charts, R) {
  const criteria = ['ec', 'hc', 'exh', 'a', 'aa', 'aaa'];
  const bandCriteria = [
    ['ec', (r) => r.lamp >= 3], ['hc', (r) => r.lamp >= 5],
    ['exh', (r) => r.lamp >= 6], ['fc', (r) => r.lamp >= 7],
  ];
  const bands = [9, 10, 11, 12];
  // 칸 하나를 믿기 위한 최소 플레이 곡수. §5.5-3b④ 가 실측으로 「80 과 100 은 결과가 동일」을
  // 확인한 구간의 하단이다. 100 이면 81곡짜리 대역이 통째로 표본부족이 되어 빈 화면이 남는다.
  const BAND_MIN_PLAYED = 80;
  const empty = () => Object.fromEntries(criteria.map((key) => [key, null]));
  const emptyMeta = () => Object.fromEntries(criteria.map((key) => [key, { fallback: false, total: 0 }]));
  const records = [];
  const zasaMap = new Map();
  for (const z of Array.isArray(R.zasaData) ? R.zasaData : []) {
    if (z?.title && z?.diff) zasaMap.set(R.norm(z.title) + '|' + z.diff, z);
  }
  for (const chart of Array.isArray(charts) ? charts : []) {
    const key = DP_DIFF_TO_KEY[chart?.diff];
    const pattern = key && chart?.textageSongId != null
      ? R.patternsMap?.[chart.textageSongId]?.c?.[key]
      : null;
    const nps = pattern?.nps;
    if (!nps || ![nps.a, nps.p, chart?.lampNum, chart?.exScore, chart?.noteCount].every(Number.isFinite)) continue;
    const z = zasaMap.get(R.norm(chart.title || '') + '|' + chart.diff);
    records.push({ avgNps: nps.a, peakNps: nps.p, lamp: chart.lampNum, exScore: chart.exScore, noteCount: chart.noteCount,
      band: z && typeof z.level === 'number' ? Math.floor(z.level) : null });
  }
  const makeEmptyBands = (status, includePlayed) => Object.fromEntries(bands.map((band) => [String(band), {
    status, ...(includePlayed ? { played: 0 } : {}),
  }]));
  if (records.length === 0) return { avg: empty(), peak: empty(), meta: { avg: emptyMeta(), peak: emptyMeta() }, bands: makeEmptyBands('NPS_REACH_SAMPLE_INSUFFICIENT', true) };
  const result = R.reachNpsLib(records);
  const trimMeta = (ruler) => Object.fromEntries(criteria.map((key) => [key, {
    fallback: result.meta[ruler][key].fallback,
    total: result.meta[ruler][key].total,
    gate: result.meta[ruler][key].gate,
  }]));
  const meta = { avg: trimMeta('avg'), peak: trimMeta('peak') };
  let bandResult;
  try {
    bandResult = Object.fromEntries(bands.map((band) => {
      const all = records.filter((r) => r.band === band);
      const played = all.filter((r) => r.lamp > 0);
      if (played.length < BAND_MIN_PLAYED) return [String(band), { status: 'NPS_REACH_SAMPLE_INSUFFICIENT', played: played.length }];
      const cells = bandCriteria.map(([criterion, fn]) => {
        const rate = played.filter(fn).length / played.length;
        if (rate < 0.30 || rate > 0.70) return { criterion, rate, played: played.length, reason: rate < 0.30 ? 'hard' : 'easy' };
        let rr;
        try { rr = R.reachNpsLib(played, { criteria: { [criterion]: fn } }); }
        catch { return { criterion, rate, played: played.length, reason: 'value' }; }
        const fallback = rr.meta?.avg?.[criterion]?.fallback === true || rr.meta?.peak?.[criterion]?.fallback === true;
        if (fallback) return { criterion, rate, played: played.length, reason: 'fallback' };
        let avg = rr.avg?.[criterion], peak = rr.peak?.[criterion];
        // 자 간 단조성(peak >= avg) 위반이면 reachNps 는 신뢰도가 낮은 쪽(boundaryTotal 이 작은 쪽)을
        // null 로 지운다(§5.2). 격자는 avg·peak 을 둘 다 써야 칸이 서므로, 지워진 쪽을 남은 쪽 값으로
        // 끌어올려 칸을 살린다 — peak >= avg 는 자의 구조적 성질이고 위반은 추정 오차로 본다.
        // 도달선이 높아지는 방향이라 「이미 쉬운 곡이 도전으로 올라오는」 위험은 커지지 않는다.
        if ((rr.meta?.crossRulerViolations || []).some((v) => v?.criterion === criterion)) {
          if (!Number.isFinite(peak) && Number.isFinite(avg)) peak = avg;
          else if (!Number.isFinite(avg) && Number.isFinite(peak)) avg = peak;
        }
        if (!Number.isFinite(avg) || !Number.isFinite(peak)) return { criterion, rate, played: played.length, reason: 'value' };
        return { criterion, rate, played: played.length, reason: 'ok', avg, peak };
      });
      const normal = cells.filter((c) => c.reason === 'ok');
      if (normal.length) {
        normal.sort((a, b) => Math.abs(a.rate - 0.50) - Math.abs(b.rate - 0.50) || b.played - a.played ||
          bandCriteria.findIndex(([k]) => k === a.criterion) - bandCriteria.findIndex(([k]) => k === b.criterion));
        const c = normal[0];
        return [String(band), { status: 'ok', criterion: c.criterion, played: c.played, rate: c.rate, avg: c.avg, peak: c.peak }];
      }
      const reasons = cells.map((c) => c.reason);
      let status = 'NPS_NO_NORMAL_REACH_CELL';
      if (reasons.every((r) => r === 'hard')) status = 'NPS_REACH_CELL_TOO_HARD';
      else if (reasons.every((r) => r === 'easy')) status = 'NPS_REACH_CELL_TOO_EASY';
      else if (reasons.every((r) => r === 'fallback')) status = 'NPS_REACH_FALLBACK_UNTRUSTED';
      else if (reasons.some((r) => r === 'fallback')) status = 'NPS_REACH_FALLBACK_UNTRUSTED';
      else if (reasons.some((r) => r === 'value')) status = 'NPS_REACH_VALUE_UNAVAILABLE';
      return [String(band), { status }];
    }));
  } catch {
    bandResult = makeEmptyBands('NPS_REACH_VALUE_UNAVAILABLE', false);
  }
  return { avg: result.avg, peak: result.peak, meta, bands: bandResult };
}

// 스코어링 마스터 칭호용 — 어나더+(ANOTHER/LEGGENDARIA) 채보 중 MAX-권(스코어율 ≥ 17/18) 비율.
//   noteOf(c): 차트 → 노트수 (DP 는 c.noteCount 직접, SP 는 spKeymaps.noteByKey 조회). 표본 <30 이면 null(소표본 방지).
//   ⚠️ ohSorryRating dump-all/dump-sp 스크립트의 동명 계산과 1:1 동기.
function maxMinusStatsOf(charts, noteOf) {
  let hit = 0, tot = 0;
  for (const c of charts) {
    if (!c || (c.diff !== 'ANOTHER' && c.diff !== 'LEGGENDARIA')) continue;
    if (typeof c.exScore !== 'number' || c.exScore <= 0) continue;
    const nc = noteOf(c);
    if (typeof nc !== 'number' || nc <= 0) continue;
    tot++;
    if (c.exScore / (nc * 2) >= 17 / 18) hit++;
  }
  return tot >= 30 ? { share: hit / tot, tot } : null;
}

// ── SP persona (dump-sp-user-personas.js 이식 — self-relative 잔차, mirror/손별/overallResid 없음) ──

// SP raw grid rows(play_style=0) → ownSp 차트 배열 (gameLevel 은 textage 레벨).
export function spChartsFromGridRows(rows, textageMeta) {
  const out = [];
  for (const r of rows) {
    const diff = DIFF_INT_TO_STR[r.diff];
    if (!diff || diff === 'BEGINNER' || !r.title) continue;
    const id = r.textage_song_id ?? null;
    const m = id != null ? textageMeta?.songs?.[id] : null;
    const gl = m && m.levels ? (m.levels[SP_TKEY[diff]] || 0) : 0;
    const rawNotes = m?.notes?.[SP_TKEY[diff]];
    const noteCount = Number.isFinite(rawNotes) && rawNotes > 0 ? rawNotes : null;
    out.push({ title: r.title, textageSongId: id, diff, exScore: r.ex_score || 0, lampNum: r.lamp || 0, gameLevel: gl, noteCount });
  }
  return out;
}

const SP_NPS_CRITERIA = ['ec', 'hc', 'exh', 'a', 'aa', 'aaa'];
const SP_NPS_BANDS = [9, 10, 11, 12];
const SP_NPS_DIFF = { NORMAL: 'SP_NOR', HYPER: 'SP_HYP', ANOTHER: 'SP_ANO', LEGGENDARIA: 'SP_LEG' };
const SP_NPS_TKEY = { NORMAL: 'SN', HYPER: 'SH', ANOTHER: 'SA', LEGGENDARIA: 'SX' };
const spEmptyRulers = () => ({
  avg: Object.fromEntries(SP_NPS_CRITERIA.map((k) => [k, null])),
  peak: Object.fromEntries(SP_NPS_CRITERIA.map((k) => [k, null])),
  meta: Object.fromEntries(['avg', 'peak'].map((r) => [r, Object.fromEntries(SP_NPS_CRITERIA.map((k) => [k, { fallback: false, total: 0, gate: null }]))])),
});

export function spReachNpsFor(ownSp, R) {
  const bad = (reason) => ({ ok: false, reason });
  if (R.spNpsSchemaVersion !== 1 || !R.spNpsScores || typeof R.spNpsScores !== 'object' || typeof R.reachNpsLib !== 'function') return bad('sp_nps_asset_missing');
  const records = [];
  let excluded = 0;
  for (const c of ownSp) {
    const key = SP_NPS_DIFF[c?.diff];
    const asset = c?.textageSongId != null && key ? R.spNpsScores[c.textageSongId]?.[key] : null;
    const noteKey = SP_NPS_TKEY[c?.diff];
    const notes = c?.textageSongId != null ? R.textageMeta?.songs?.[c.textageSongId]?.notes?.[noteKey] : null;
    if (!key) { excluded++; continue; }
    if (c?.textageSongId == null || !R.spNpsScores[c.textageSongId] || !Object.hasOwn(R.spNpsScores[c.textageSongId], key)
      || !Number.isFinite(notes) || notes <= 0) { excluded++; continue; }
    if (!asset || ![asset.nps?.a, asset.nps?.p, asset.scratchNps?.a, asset.scratchNps?.p].every((v) => Number.isFinite(v) && v >= 0)
      || !Number.isFinite(c.lampNum) || !Number.isFinite(c.exScore)) return bad('sp_nps_invalid');
    records.push({ keyboardAvg: asset.nps.a, keyboardPeak: asset.nps.p, scratchAvg: asset.scratchNps.a, scratchPeak: asset.scratchNps.p,
      lamp: c.lampNum, exScore: c.exScore, notes, gameLevel: c.gameLevel });
  }
  if (!records.some((r) => r.lamp > 0)) return bad('sp_nps_no_plays');
  const ruler = (subset, avgField, peakField, emptyTotal) => {
    if (!subset.length) {
      const e = spEmptyRulers();
      for (const k of SP_NPS_CRITERIA) for (const n of ['avg', 'peak']) e.meta[n][k].total = emptyTotal;
      return e;
    }
    const input = subset.map((r) => ({ avgNps: r[avgField], peakNps: r[peakField], lamp: r.lamp, exScore: r.exScore, noteCount: r.notes }));
    const res = R.reachNpsLib(input);
    const meta = Object.fromEntries(['avg', 'peak'].map((side) => [side, Object.fromEntries(SP_NPS_CRITERIA.map((k) => [k, {
      fallback: res.meta[side][k].fallback, total: res.meta[side][k].total, gate: res.meta[side][k].gate,
    }]))]));
    return { avg: Object.fromEntries(SP_NPS_CRITERIA.map((k) => [k, res.avg[k]])), peak: Object.fromEntries(SP_NPS_CRITERIA.map((k) => [k, res.peak[k]])), meta };
  };
  const keyboard = ruler(records, 'keyboardAvg', 'keyboardPeak', 0);
  const scratch = ruler(records, 'scratchAvg', 'scratchPeak', 0);
  const bands = Object.fromEntries(SP_NPS_BANDS.map((level) => {
    const all = records.filter((r) => r.gameLevel === level);
    const played = all.filter((r) => r.lamp > 0);
    if (played.length < 80) {
      const blank = () => {
        const e = spEmptyRulers();
        for (const side of ['avg', 'peak']) for (const k of SP_NPS_CRITERIA) e.meta[side][k] = { fallback: false, total: played.length, gate: null };
        return e;
      };
      return [String(level), { played: played.length, status: 'NPS_REACH_SAMPLE_INSUFFICIENT', keyboard: blank(), scratch: blank() }];
    }
    return [String(level), { played: played.length, status: 'ok', keyboard: ruler(played, 'keyboardAvg', 'keyboardPeak', played.length), scratch: ruler(played, 'scratchAvg', 'scratchPeak', played.length) }];
  }));
  return { ok: true, value: { keyboard, scratch, bands }, excluded };
}

function resolvedSpTextageId(chart, R) {
  if (!chart) return null;
  if (chart.textageSongId == null) return null;
  const id = String(chart.textageSongId);
  if (Object.hasOwn(R.textageMeta.songs, id)) return id;
  const ids = R.spKeymaps.idsByNorm?.get(R.norm(chart.title)) || [];
  return ids.length === 1 ? ids[0] : null;
}

function spResidRows(ownSp, R) {
  const { noteByKey, scoresByKey } = R.spKeymaps;
  const rows = [];
  for (const c of ownSp) {
    if (!c || !c.title || !c.diff) continue;
    if (typeof c.exScore !== 'number' || c.exScore <= 0) continue;
    const textageSongId = resolvedSpTextageId(c, R);
    if (textageSongId == null) continue;
    const key = textageSongId + '|' + c.diff;
    const nc = noteByKey.get(key); if (typeof nc !== 'number' || nc <= 0) continue;
    const sc = scoresByKey.get(key); if (!sc) continue;
    if (R.spResidVersion !== 2 && (!sc.SARA_RHYTHM && !sc.KEY_RHYTHM)) continue;
    const gl = (typeof c.gameLevel === 'number' && c.gameLevel > 0) ? c.gameLevel : 0;
    const rate = c.exScore / (nc * 2) * 100;
    if (R.spResidVersion === 2 && !Number.isFinite(rate)) continue;
    rows.push({ rate, gl, key, textageSongId, sc });
  }
  if (!rows.length) return [];
  // 신식은 채보별 최고 기록 하나만 쓴다(구식은 종전대로 전부).
  const best = new Map();
  if (R.spResidVersion === 2) for (const r of rows) if (!(best.get(r.key)?.rate >= r.rate)) best.set(r.key, r);
  const validRows = R.spResidVersion === 2 ? [...best.values()] : rows;
  const glAgg = {};
  for (const r of validRows) { if (!glAgg[r.gl]) glAgg[r.gl] = { sum: 0, n: 0 }; glAgg[r.gl].sum += r.rate; glAgg[r.gl].n++; }
  const glMean = {}; for (const g in glAgg) glMean[g] = glAgg[g].sum / glAgg[g].n;
  // 잔차 기준선(2026-08-08) — R.spRateRef(인구 평균 rate)가 있으면 **인구 대비**로 잰다(DP rateRef 와 같은 사상).
  //   종전 self-relative 는 SP 유저풀이 10~20명이던 시절의 임시안. 실력이 값에서 지워져 고수에게도
  //   "대부분의 배치가 연습이 필요하다" 가 붙었다. 표에 없는 gameLevel 만 self 로 폴백한다.
  //   ⚠️ ohSorryRating/scripts/analyze/sp/dump-sp-user-personas.js 의 spResidRows 와 1:1 동기.
  for (const r of validRows) {
    let ref = R.spResidVersion === 2 ? R.spRateRef?.byGameLevel?.[r.gl] : (R.spRateRef?.byGameLevel?.[r.gl] ?? R.spRateRef?.[r.gl]);
    if (R.spResidVersion === 2 && (r.gl === 11 || r.gl === 12)) {
      const hc = R.spKeymaps.starByKey?.get(r.key);
      const bucket = Math.max(0, Math.min(13, Math.floor(Math.max(0, Number.isFinite(hc) ? hc : 0))));
      const starRef = R.spRateRef?.byLevelStar?.[r.gl]?.[bucket];
      if (Number.isFinite(hc) && starRef?.n >= 30 && Number.isFinite(starRef.mean)) ref = starRef.mean;
    }
    r.resid = r.rate - (Number.isFinite(ref) ? ref : glMean[r.gl]);
    r.residWeights = R.spKeymaps.residWeightsByKey?.get(r.key) || null;
  }
  return validRows;
}
// 피처 적성(강도 가중 잔차) — 웹 spUserProfile(클리어 구성)과 다름, 리포트 목적의 적성 축.
function spFeatAptitude(residRows, R) {
  const acc = {}, wsum = {}; for (const f of SP_FEATS) { acc[f] = 0; wsum[f] = 0; }
  const rows = R.spResidVersion === 2 ? residRows.filter((r) => r.residWeights) : residRows;
  for (const r of rows) {
    for (const f of SP_FEATS) {
      const w = R.spResidVersion === 2
        ? (r.residWeights && Number.isFinite(r.residWeights[f]) ? r.residWeights[f] : 0)
        : (Number(r.sc[f]) || 0) / 100;
      if (w <= 0) continue;
      acc[f] += r.resid * w; wsum[f] += w;
    }
  }
  // 표본 하한 없음 — DP(personaFor)와 대칭. DP 는 "친 곡 30곡" 게이트 하나뿐이고 계산 표본에 추가 하한을
  //   두지 않는다. SP 만 여기와 spPersonaFor 에 resid 30 게이트가 더 있어, SP 를 587곡 친 유저도 SP12
  //   feature score 매칭이 24곡이면 리포트가 안 나왔다(LIMT./1899/VVV). 0곡일 때만 막는다.
  if (!rows.length) return null;
  const prof = {};
  for (const f of SP_FEATS) {
    if (R.spResidVersion !== 2) prof[f] = wsum[f] > 0 ? acc[f] / wsum[f] : 0;
    else prof[f] = wsum[f] > 0 ? acc[f] / wsum[f] : null;   // 본인 평균은 빼지 않는다 — 빼면 축별 인구 편차가 벌어져 강약이 뒤집힌다
  }
  return prof;
}
function spKeyRhythmHist(sc, blocks) {
  const kr = sc && sc.KEY_RHYTHM; if (!kr) return null;
  let out = null, tot = 0;
  for (const b of blocks) {
    const blk = kr[b]; const h = b === 'tr' ? (blk && blk.ioiSec) : blk;
    if (!h) continue; if (!out) out = {};
    for (const k in h) { out[k] = (out[k] || 0) + h[k]; tot += h[k]; }
  }
  return (out && tot >= 20) ? out : null;
}
function tierSharesOfHist(h) {
  if (!h) return null;
  const ts = { 저속: 0, 중속: 0, 고속: 0, 초고속: 0 }; let tot = 0;
  for (const b in h) { const t = SEC_TIER[b]; if (!t) continue; ts[t] += h[b]; tot += h[b]; }
  if (tot <= 0) return null;
  return { 저속: ts.저속 / tot, 중속: ts.중속 / tot, 고속: ts.고속 / tot, 초고속: ts.초고속 / tot };
}
function tierProfileOf(rows, sharesFn) {
  const agg = {}; for (const t of TIERS) agg[t] = { wsum: 0, w: 0, keys: new Set() };
  for (const r of rows) {
    const shares = sharesFn(r.sc); if (!shares) continue;
    for (const t of TIERS) { const sh = shares[t]; if (sh <= 0) continue; agg[t].wsum += r.resid * sh; agg[t].w += sh; if (sh >= 0.15) agg[t].keys.add(r.key); }
  }
  const inc = []; let cSum = 0, cW = 0;
  for (const t of TIERS) { const a = agg[t]; if (a.keys.size < 3 || a.w <= 0) continue; inc.push({ t, raw: a.wsum / a.w, w: a.w, charts: a.keys.size }); cSum += a.wsum; cW += a.w; }
  const center = cW > 0 ? cSum / cW : 0;
  const profile = {};
  for (const it of inc) profile[it.t] = { mean: it.raw - center, absMean: it.raw, n: Math.round(it.w), charts: it.charts };
  return profile;
}
function computeSpMixProfile(rows) {
  let sumRW = 0, sumW = 0, n = 0, absSum = 0, allSum = 0, allN = 0;
  for (const r of rows) {
    allSum += r.resid; allN++;
    const shares = tierSharesOfHist(spKeyRhythmHist(r.sc, ['all'])); if (!shares) continue;
    const top = Math.max(shares.저속, shares.중속, shares.고속, shares.초고속);
    const mixed = 1 - top; if (mixed < 0.40) continue;
    sumRW += r.resid * mixed; sumW += mixed; absSum += r.resid; n++;
  }
  if (sumW <= 0 || n < 3 || allN <= 0) return null;
  return { mean: sumRW / sumW - allSum / allN, absMean: absSum / n, n };
}
function computeSpKensei(rows) {
  let sumRW = 0, sumW = 0, n = 0, absSum = 0, allSum = 0, allN = 0;
  for (const r of rows) {
    allSum += r.resid; allN++;
    const sr = r.sc.SARA_RHYTHM; if (!sr) continue;
    const ev = (sr.rollN || 0) + (sr.interN || 0); if (ev < 20) continue;
    const ir = sr.interN / ev; if (ir < 0.30) continue;
    sumRW += r.resid * ir; sumW += ir; absSum += r.resid; n++;
  }
  if (sumW <= 0 || n < 3 || allN <= 0) return null;
  return { mean: sumRW / sumW - allSum / allN, absMean: absSum / n, n };   // self-relative — 자체 중심화
}
const SP_MURI_DEFS = [
  { key: 'denim', label: '데님', gate: 3, scale: 20, of: (o) => o.denim || 0 },
  { key: 'chordT', label: '한손몰림', gate: 2, scale: 10, of: (o) => o.chordT || 0 },
  { key: 'hardTrill', label: '약지트릴', gate: 2, scale: 10, of: (o) => (o.hardL || 0) + (o.hardR || 0) },
  { key: 'stair', label: '겹계단', gate: 2, scale: 10, of: (o) => o.stair || 0 },
];
// 배치 적성 축 (2026-08-08) — sp-feature-scores 의 SP 배치축 가중 잔차 + 본인 평균 중심화.
//   ⚠️ ohSorryRating/scripts/analyze/sp/dump-sp-user-personas.js 의 SP_LAYOUT_DEFS 및
//      persona.js SP_LAYOUT_GROUPS 와 **3곳이 1:1** 이어야 한다. 한쪽만 바꾸면 그룹 평균이 조용히 빈다.
//   ⚠️ KEIMA(계마)는 DP 전용 개념이라 제외. HSTAIR/HANDS 는 DP 의 1P↔2P 상호작용이라 SP 에 없다.
const SP_LAYOUT_DEFS = [
  { key: 'DOUBLE_STAIR', label: '겹계단' },
  //   축연타 (2026-08-24) — RANDOM 불변 축. sp-feature-scores 의 AXIS_SPEED 를 노출만 추가.
  { key: 'AXIS_SPEED', label: '축연타' },
  //   ⚠️ 나선 2·중앙트릴 3·JUMP_WIDE 는 persona.js SP_LAYOUT_GROUPS 에서 빠졌다(레인 의존). 공급만 유지.
  { key: 'SPIRAL_UP', label: '오른나선' },
  { key: 'SPIRAL_DN', label: '왼나선' },
  { key: 'TRILL_K4', label: '중앙트릴34' },
  { key: 'TRILL_K35', label: '중앙트릴35' },
  { key: 'TRILL_K24', label: '중앙트릴24' },
  { key: 'JUMP_WIDE', label: '도약' },
  { key: 'PHRASE_LOOP_FAST', label: '고속반복' },
  { key: 'PEAK_CHORD_SIZE', label: '최대동시' },
  // 차지 세부 6축 (2026-08-08) — 배치 축이 아니라 CHARGE 하위 축(persona.js CN_AXES 가 소비).
  //   ⚠️ SP 는 1P-side 단일이라 `_L`/`_R` 이 없다. ohSorryRating dump-sp-user-personas.js 와 1:1.
  { key: 'CN_SOLO', label: '단독차지' },
  { key: 'CN_CHORD', label: '차지동시' },
  { key: 'CN_MIX', label: '차지혼재' },
  { key: 'CN_REPEAT', label: '차지연타' },
  { key: 'CN_SHAPE', label: '차지이동' },
  { key: 'CN_HOLD', label: '누른채처리' },
  { key: 'DELAY', label: '딜레이' },
  { key: 'ZURE', label: '즈레' },
  { key: 'GACHI', label: '가치오시' },
  { key: 'DOUBLE_TRILL', label: '이중트릴' },
  { key: 'DENIM', label: '데님' },
  { key: 'CN_MULTI', label: '다중차지' },
  { key: 'CN_OFFSET', label: '시간차차지' },
];
function computeSpLayoutProfile(rows) {
  if (!rows.length) return null;
  let allSum = 0;
  for (const r of rows) allSum += r.resid;
  const center = allSum / rows.length;
  const out = [];
  for (const def of SP_LAYOUT_DEFS) {
    let sumRW = 0, sumW = 0, n = 0;
    for (const r of rows) {
      const v = (r.sc && r.sc[def.key]) || 0;
      if (v < 40) continue;
      const w = v / 100;
      sumRW += r.resid * w; sumW += w; n++;
    }
    if (sumW <= 0 || n < 10) continue;
    out.push({ key: def.key, label: def.label, mean: sumRW / sumW - center, n });
  }
  return out.length ? out : null;
}

function computeSpMuriProfile(rows, offByKey) {
  let allSum = 0, allN = 0;
  for (const r of rows) { allSum += r.resid; allN++; }
  if (allN <= 0) return null;
  const center = allSum / allN;
  const out = [];
  for (const def of SP_MURI_DEFS) {
    let sumRW = 0, sumW = 0, n = 0, absSum = 0;
    for (const r of rows) {
      const off = offByKey.get(r.key); if (!off) continue;
      const v = def.of(off); if (v < def.gate) continue;
      const w = Math.min(1, v / def.scale);
      sumRW += r.resid * w; sumW += w; absSum += r.resid; n++;
    }
    if (sumW <= 0 || n < 3) continue;
    out.push({ key: def.key, label: def.label, mean: sumRW / sumW - center, absMean: absSum / n, n });
  }
  return out.length ? out : null;
}
function computeSpBpmProfile(rows, bpmById) {
  const agg = {};
  for (const r of rows) {
    const b = bpmById.get(r.textageSongId);
    if (typeof b !== 'number') continue;
    const bk = Math.floor(b / 10) * 10;
    if (!agg[bk]) agg[bk] = { sum: 0, n: 0, keys: new Set() };
    agg[bk].sum += r.resid; agg[bk].n++; agg[bk].keys.add(r.key);
  }
  let tot = 0, totN = 0;
  for (const k in agg) { tot += agg[k].sum; totN += agg[k].n; }
  const center = totN ? tot / totN : 0;
  const out = {};
  for (const k in agg) {
    const a = agg[k];
    if (a.keys.size < 3) continue;
    out[k] = { bpm: +k, mean: a.sum / a.n - center, absMean: a.sum / a.n, n: a.n, charts: a.keys.size };
  }
  return Object.keys(out).length ? out : null;
}

// SP 차트 배열 → spPersona 필드. 표본/키맵 부족 시 null.
// SP lamp 통계 (풀콤보/EX하드 마스터 칭호용) — **SP12(gameLevel 12) 곡** 중 FC/PFC·EX하드+ 비중.
//   "SP12 곡의 80% 이상이 그 램프"면 칭호. 12레벨 표본 <10 이면 null(소표본 노이즈 방지).
function spLampStats(ownSp) {
  let fc = 0, exh = 0, tot = 0;
  for (const c of ownSp) {
    if (!c || !c.title || !c.diff || c.gameLevel !== 12) continue;   // SP12 곡만
    tot++; const ln = c.lampNum || 0;
    if (ln >= 7) fc++;
    if (ln >= 6) exh++;
  }
  return tot >= 10 ? { fcShare: fc / tot, exhShare: exh / tot, tot } : null;
}

function personaRelOf(persona) {
  const rel = {};
  for (const key of REL_KEYS) {
    const value = persona?.rel?.[key];
    rel[key] = typeof value === 'number' && Number.isFinite(value) ? value : null;
  }
  return rel;
}

export function spPersonaFor(ownSp, R) {
  // 게이트는 "친 SP 곡 30곡"(ownSp) 하나뿐 — DP(personaFor)와 대칭.
  //   과거엔 resid(= SP feature score 매칭 + exScore>0, 사실상 SP12 중심) 에도 30 하한이 있어, SP 를
  //   587곡 친 유저가 매칭 24곡이라는 이유로 리포트를 못 받았다. SP12 를 30곡 안 쳐도 생성한다.
  if (!R.spKeymaps || !Array.isArray(ownSp) || ownSp.length < MIN_CHARTS) return null;
  const resolvedOwnSp = ownSp.map((chart) => ({ ...chart, textageSongId: resolvedSpTextageId(chart, R) }));
  const resid = spResidRows(resolvedOwnSp, R);
  const feats = spFeatAptitude(resid, R);
  if (!feats) return null;
  const rhythmResid = R.spResidVersion === 2 ? resid.filter((r) => r.sc.SARA_RHYTHM || r.sc.KEY_RHYTHM) : resid;
  // SP overallResid — 인구 rate 기준 대비 잔차 평균. 스코어링 마스터(SP) 판정 + 배치/무리 축 중심화 기준.
  //   2026-08-08 부터 resid 자체가 인구 기준이라 그 평균이 곧 overallResid 다(종전엔 여기서만 따로 계산했다).
  let spOverallResid = null;
  if (R.spRateRef && rhythmResid.length) spOverallResid = rhythmResid.reduce((a, r) => a + r.resid, 0) / rhythmResid.length;
  const profile = {
    pop: (R.pop && residStatsCompatible(R.spResidVersion, R.pop)) ? R.pop.sp : null,
    nCharts: ownSp.length,
    isSp: true,                   // SP 분기용 (견제스크 용어·배치 임계 완화 등)
    overallResid: spOverallResid, // 인구 rate 기준 대비(만능형 하한·스코어/램프지향 문구·중심화용)
    feats, mirror: null, featsL: null, featsR: null,
    lampStats: spLampStats(ownSp),   // 풀콤보/EX하드 마스터 칭호 (SP scores lamp 비중)
    // 스코어링 마스터 — 어나더+ MAX-권 비율 (노트수는 SP 키맵 조회. 2026-08-10 기준 교체)
    maxMinusStats: maxMinusStatsOf(resolvedOwnSp, (c) => c.textageSongId == null ? null : R.spKeymaps.noteByKey.get(c.textageSongId + '|' + c.diff)),
    bpmProfile: computeSpBpmProfile(rhythmResid, R.spKeymaps.bpmById),
    kensei: computeSpKensei(rhythmResid),
    scratchProfile: tierProfileOf(rhythmResid, (sc) => { const sr = sc.SARA_RHYTHM; if (!sr || (sr.rollN || 0) < 20) return null; return tierSharesOfHist(sr.ioiSec); }),
    trillProfile: tierProfileOf(rhythmResid, (sc) => tierSharesOfHist(spKeyRhythmHist(sc, ['tr']))),
    jackProfile: tierProfileOf(rhythmResid, (sc) => tierSharesOfHist(spKeyRhythmHist(sc, ['jack', 'axis']))),
    streamProfile: tierProfileOf(rhythmResid, (sc) => tierSharesOfHist(spKeyRhythmHist(sc, ['all']))),
    mixProfile: computeSpMixProfile(rhythmResid),
    muriProfile: computeSpMuriProfile(rhythmResid, R.spKeymaps.offByKey),
    layoutProfile: computeSpLayoutProfile(rhythmResid),
    // 배치/무리 축 usernorm — **SP 전용 파일**. DP 것(persona-popmean.json)과 섞으면 안 된다:
    //   실측 μ 부호가 반대고(SP 음수 / DP 양수) 스케일이 5배 차이난다.
    popAxes: (R.popmeanSp && residStatsCompatible(R.spResidVersion, R.popmeanSp) && R.popmeanSp.axes) || null,
    popDerived: (R.popmeanSp && residStatsCompatible(R.spResidVersion, R.popmeanSp) && R.popmeanSp.derived) || null,
  };
  const rich = R.personaLib.richReportOf(profile);
  const P = rich.persona;
  const i18n = {};   // ja/en 본문(head/report) — 웹 언어 버튼용. ko 는 최상위 head/report.
  for (const lang of ['ja', 'en']) { const r = R.personaLib.richReportOf(profile, lang); i18n[lang] = { head: r.head, report: r.report }; }
  const result = {
    head: rich.head, oneLiner: P.oneLiner, prose: P.prose, report: rich.report,
    tags: P.tags, rel: personaRelOf(P), nCharts: ownSp.length, _v: new Date().toISOString(), i18n,
  };
  if (P.patternAxes !== undefined) result.patternAxes = P.patternAxes;
  return result;
}

const HIST_COLS = ['song_id', 'diff', 'lamp', 'ex_score', 'played_version', 'date', 'date_kst', 'play_style', 'bp', 'note_count'];

export function historyInputs(id, histRows, songs, arrangeRows, R) {
  if (!Array.isArray(histRows) || !Array.isArray(songs)) throw new TypeError('histRows and songs must be arrays');
  const dp = gridFromHistory(id, histRows, songs, 1);
  const sp = gridFromHistory(id, histRows, songs, 0);
  const dpCharts = chartsFromGridRows(attachArrange(dp, arrangeRows), R.textageMeta);
  const spCharts = spChartsFromGridRows(sp, R.textageMeta);
  const songById = new Map(songs.map((song) => [song.song_id, song]));
  const spRateRows = [];
  for (let i = 0; i < histRows.length; i += 1) {
    const row = histRows[i];
    if (!Array.isArray(row) || (row.length !== 8 && row.length !== 10)) throw new TypeError(`hist row at index ${i} must have 8 or 10 columns`);
    const values = row.length === 8 ? [...row, null, null] : [...row];
    if (values[7] !== 0 || values[4] === -10) continue;
    const song = songById.get(values[0]);
    if (!song) continue;
    spRateRows.push(Object.fromEntries(HIST_COLS.map((key, col) => [key, values[col]]).concat([
      ['title', song.title], ['textage_song_id', song.textage_song_id],
    ])));
  }
  return { dp, sp, dpCharts, spCharts, spRateRows };
}

// persona 의 10피처 프로파일(feats)만 산출 — **usernorm 인구 통계 생성 전용**.
//   personaFor/spPersonaFor 는 리포트까지 만들어 무겁고 feats 를 반환하지 않으므로, 그 앞부분(피처 계산)만
//   떼어낸다. 계산식은 각 함수와 동일하게 유지할 것(어긋나면 인구 통계와 실제 persona 축이 달라진다).
//   반환: { NOTES..RAND } 또는 null(표본 부족).
export function featsFor(charts, R, isSp) {
  if (!Array.isArray(charts) || charts.length < MIN_CHARTS) return null;
  if (isSp) {
    if (!R.spKeymaps) return null;
    return spFeatAptitude(spResidRows(charts, R), R);
  }
  const vec = R.weaknessLib.calcUserWeakness({
    allCharts: charts, patternsMap: R.patternsMap, normFn: R.norm,
    ratingMap: R.ratingData, zasaMap: R.zasaData, rateRef: R.rateRef,
  });
  const feats = {};
  for (const k of Object.keys(vec)) {
    if (!k.startsWith('__') && R.weaknessLib.FEATS.includes(k)) feats[k] = vec[k];
  }
  return Object.keys(feats).length ? feats : null;
}

// 차트 배열 → persona 필드. 표본 부족/실패 시 null.
//   반환: { head, oneLiner, prose, report, tags, nCharts, _v }
export function personaFor(allCharts, R, userRow = null, plays = [], analysisOpts = null) {
  const analysisCharts = plays.length ? chartsFromPlays(allCharts, plays, analysisOpts, R.weaknessLib) : allCharts;
  if (!Array.isArray(analysisCharts) || analysisCharts.length < MIN_CHARTS) {
    recordHandDiffResult(R, { calculated: false, reason: 'insufficient_charts' });
    return null;
  }
  const vec = R.weaknessLib.calcUserWeakness({
    allCharts: analysisCharts, patternsMap: R.patternsMap, normFn: R.norm,
    ratingMap: R.ratingData, zasaMap: R.zasaData, rateRef: R.rateRef,
  });
  const residVersion = vec.__residVersion === 2 ? 2 : null;
  // ── 프로파일 스냅샷 (dump-all-user-personas.js 와 동일) ──
  const feats = {}, mirror = {};
  for (const k of Object.keys(vec)) {
    if (k.startsWith('__')) continue;
    if (R.weaknessLib.FEATS.includes(k)) feats[k] = vec[k];
    else mirror[k] = vec[k];
  }
  const analysisEntries = vec.__entries || [];
  const analysisWeights = entryArrangeWeights(analysisEntries);
  const resids = analysisEntries.filter((entry) => entry && typeof entry.residual === 'number');
  const overallResidWeight = resids.reduce((sum, entry) => sum + analysisWeights.get(entry), 0);
  const overallResid = overallResidWeight ? resids.reduce((sum, entry) => sum + entry.residual * analysisWeights.get(entry), 0) / overallResidWeight : null;
  // 배치 적성(36dim 미포함 내부값) — featScores 가중 잔차 + 본인 평균 중심화.
  //   HSTAIR 4축(chart-level) + 나선계단 2축(손별 _L/_R → max, 계약 외 EXTRA 필드. up=오른방향(1→7)/dn=왼방향).
  const LAYOUT_DEFS = [
    { key: 'HSTAIR_ONEHAND', label: '한손계단', of: (sc) => sc.HSTAIR_ONEHAND },
    { key: 'HSTAIR_SYNC', label: '쌍계단', of: (sc) => sc.HSTAIR_SYNC },
    // §11-6 — legacy 길이 일치 축은 DB 36dim 호환용으로 retire하고, 실제 방향 대칭 축으로 교체.
    { key: 'HSTAIR_SYM', label: '대칭동기계단', of: (sc) => sc.HSTAIR_SYM },
    { key: 'HSTAIR_ASYM', label: '비대칭동기계단', of: (sc) => sc.HSTAIR_ASYM },
    { key: 'SPIRAL_UP', label: '오른나선', of: (sc) => Math.max(sc.SPIRAL_UP_L || 0, sc.SPIRAL_UP_R || 0) },
    { key: 'SPIRAL_DN', label: '왼나선', of: (sc) => Math.max(sc.SPIRAL_DN_L || 0, sc.SPIRAL_DN_R || 0) },
    // 2026-08-07 확장 — ohSorryRating dump-all-user-personas.js LAYOUT_DEFS 와 동일 유지.
    //   HANDS 계층 7(양손 상호작용) + 배치/리듬 3. 손별(_L/_R)은 max 로 한 축 취급(SPIRAL 동형).
    { key: 'HANDS_LHAND', label: '왼손주도', of: (sc) => sc.HANDS_LHAND },
    { key: 'HANDS_RHAND', label: '오른손주도', of: (sc) => sc.HANDS_RHAND },
    { key: 'HANDS_SAME', label: '대칭계단', of: (sc) => sc.HANDS_SAME },
    { key: 'HANDS_DIFF', label: '비대칭계단', of: (sc) => sc.HANDS_DIFF },
    { key: 'HANDS_CROSS', label: '교차', of: (sc) => sc.HANDS_CROSS },
    { key: 'HANDS_INDEP', label: '양손독립', of: (sc) => sc.HANDS_INDEP },
    { key: 'HANDS_ROLE', label: '역할분리', of: (sc) => sc.HANDS_ROLE },
    { key: 'JUMP_WIDE', label: '도약', of: (sc) => Math.max(sc.JUMP_WIDE_L || 0, sc.JUMP_WIDE_R || 0) },
    { key: 'PHRASE_LOOP_FAST', label: '고속반복', of: (sc) => Math.max(sc.PHRASE_LOOP_FAST_L || 0, sc.PHRASE_LOOP_FAST_R || 0) },
    { key: 'PEAK_CHORD_SIZE', label: '최대동시', of: (sc) => Math.max(sc.PEAK_CHORD_SIZE_L || 0, sc.PEAK_CHORD_SIZE_R || 0) },
    // 차지 세부 6축 (2026-08-08) — 산식이 같아 여기 얹지만 **배치 축이 아니다**.
    //   persona.js 는 LAYOUT_GROUPS 에 넣지 않고 🎲개인차의 '차지 상세' 줄에서만 소비한다(CN_AXES).
    //   ⚠️ ohSorryRating dump-all-user-personas.js LAYOUT_DEFS 와 동일 유지.
    { key: 'CN_SOLO', label: '단독차지', of: (sc) => Math.max(sc.CN_SOLO_L || 0, sc.CN_SOLO_R || 0) },
    { key: 'CN_CHORD', label: '차지동시', of: (sc) => Math.max(sc.CN_CHORD_L || 0, sc.CN_CHORD_R || 0) },
    { key: 'CN_MIX', label: '차지혼재', of: (sc) => Math.max(sc.CN_MIX_L || 0, sc.CN_MIX_R || 0) },
    { key: 'CN_REPEAT', label: '차지연타', of: (sc) => Math.max(sc.CN_REPEAT_L || 0, sc.CN_REPEAT_R || 0) },
    { key: 'CN_SHAPE', label: '차지이동', of: (sc) => Math.max(sc.CN_SHAPE_L || 0, sc.CN_SHAPE_R || 0) },
    { key: 'CN_HOLD', label: '누른채처리', of: (sc) => Math.max(sc.CN_HOLD_L || 0, sc.CN_HOLD_R || 0) },
    { key: 'HSTAIR_ONEHAND_L', label: '왼손 한손계단', of: (sc) => sc.HSTAIR_ONEHAND_L },
    { key: 'HSTAIR_ONEHAND_R', label: '오른손 한손계단', of: (sc) => sc.HSTAIR_ONEHAND_R },
    { key: 'DELAY', label: '딜레이', of: (sc) => Math.max(sc.DELAY_L || 0, sc.DELAY_R || 0) },
    { key: 'ZURE', label: '즈레', of: (sc) => Math.max(sc.ZURE_L || 0, sc.ZURE_R || 0) },
    { key: 'GACHI', label: '가치오시', of: (sc) => Math.max(sc.GACHI_L || 0, sc.GACHI_R || 0) },
    { key: 'DOUBLE_TRILL', label: '이중트릴', of: (sc) => Math.max(sc.DOUBLE_TRILL_L || 0, sc.DOUBLE_TRILL_R || 0) },
    { key: 'DENIM', label: '데님', of: (sc) => Math.max(sc.DENIM_L || 0, sc.DENIM_R || 0) },
    { key: 'CN_MULTI', label: '다중차지', of: (sc) => Math.max(sc.CN_MULTI_L || 0, sc.CN_MULTI_R || 0) },
    { key: 'CN_OFFSET', label: '시간차차지', of: (sc) => Math.max(sc.CN_OFFSET_L || 0, sc.CN_OFFSET_R || 0) },
    { key: 'SPIRAL_UP_L', label: '왼손 밖→안 나선계단', of: (sc) => sc.SPIRAL_UP_L },
    { key: 'SPIRAL_DN_L', label: '왼손 안→밖 나선계단', of: (sc) => sc.SPIRAL_DN_L },
    { key: 'SPIRAL_DN_R', label: '오른손 밖→안 나선계단', of: (sc) => sc.SPIRAL_DN_R },
    { key: 'SPIRAL_UP_R', label: '오른손 안→밖 나선계단', of: (sc) => sc.SPIRAL_UP_R },
    { key: 'MIX_STAIR', label: '섞인 계단', of: (sc) => Math.max(sc.MIX_STAIR_L || 0, sc.MIX_STAIR_R || 0), minCharts: 30 },
    { key: 'MIX_TRILL', label: '섞인 트릴', of: (sc) => Math.max(sc.MIX_TRILL_L || 0, sc.MIX_TRILL_R || 0), minCharts: 30 },
    { key: 'POLY', label: '폴리리듬', of: (sc) => sc.POLY, minCharts: 100 },
  ];
  let layoutProfile = null;
  if (overallResid != null) {
    layoutProfile = [];
    for (const def of LAYOUT_DEFS) {
      let sumRW = 0, sumW = 0, n = 0;
      const chartIds = new Set();
      const isNewAxis = def.minCharts !== undefined;
      for (const e of analysisEntries) {
        if (!e || typeof e.residual !== 'number' || !e.chartId) continue;
        const [sid, cn] = e.chartId.split('|');
        let sc = R.featScores[sid] && R.featScores[sid][cn];
        if (sc && e.arrange) sc = R.weaknessLib.arrangeFeatureScores(sc, e.arrange);   // §27 — calcWeakness와 같은 배치 변환
        const raw = sc ? def.of(sc) : 0;
        if (isNewAxis && (typeof raw !== 'number' || !Number.isFinite(raw) || raw < 40)) continue;
        const v = typeof raw === 'number' ? raw : 0;
        if (v < 40) continue;   // 해당 축이 유의미한 곡만(quantile 40+)
        const w = v / 100;
        const entryWeight = analysisWeights.get(e);
        sumRW += e.residual * w * entryWeight; sumW += w * entryWeight;
        if (isNewAxis) chartIds.add(e.chartId);
        else n += entryWeight;
      }
      if (isNewAxis) {
        n = chartIds.size;
        if (sumW <= 0 || n < def.minCharts) continue;
      } else if (sumW <= 0 || n < 10) continue;
      layoutProfile.push({ key: def.key, label: def.label, mean: sumRW / sumW - overallResid, n });
    }
    if (!layoutProfile.length) layoutProfile = null;
  }
  const profile = {
    // usernorm 인구 통계(있으면) — persona.js 가 축별 z 로 편향 제거 후 본인 평균 중심화한다.
    pop: (R.pop && residStatsCompatible(residVersion, R.pop)) ? R.pop.dp : null,
    // 배치(16축)/무리/지구력 축 usernorm — DP 전용. 없으면 persona 가 종전 raw 경로로 폴백.
    popAxes: (R.popmean && residStatsCompatible(residVersion, R.popmean) && R.popmean.axes) || null,
    popDerived: (R.popmean && residStatsCompatible(residVersion, R.popmean) && R.popmean.derived) || null,
    star: recBaseStar(userRow), rStar: userRow?.r_star ?? null,
    nCharts: allCharts.length, overallResid, feats, mirror,
    featsL: vec.__vecL || null, featsR: vec.__vecR || null,
    bpmProfile: vec.__bpmProfile || null, kensei: vec.__kensei || null,
    scratchProfile: vec.__scratchProfile || null, trillProfile: vec.__trillProfile || null,
    jackProfile: vec.__jackProfile || null, streamProfile: vec.__streamProfile || null,
    mixProfile: vec.__mixProfile || null, muriProfile: vec.__muriProfile || null,
    layoutProfile,
    notesProfile: vec.__notesProfile || null,   // 지구력(노트수) 축
    lampStats: vec.__lampStats || null,          // 풀콤보/EX하드 마스터 칭호용 FC/PFC 비중
    maxMinusStats: maxMinusStatsOf(allCharts, (c) => c.noteCount),   // 스코어링 마스터 — 어나더+ MAX-권 비율 (2026-08-10 기준 교체)
  };
  const handDiffResult = R.handDiffResource?.ok
    ? handDiffForEntries(vec.__entries || [], R.handDiffResource.data)
    : { calculated: false, reason: R.handDiffResource?.reason || 'score_resource_missing' };
  profile.handDiff = handDiffResult.calculated
    ? { ...handDiffResult.handDiff, calculated: true }
    : { calculated: false, reason: handDiffResult.reason };
  profile.handDiffVersion = R.handDiffMeasurementVersion || HANDDIFF_MEASUREMENT_VERSION;
  recordHandDiffResult(R, handDiffResult);
  const rich = R.personaLib.richReportOf(profile);
  const P = rich.persona;
  const i18n = {};   // ja/en 본문(head/report) — 웹 언어 버튼용. ko 는 최상위 head/report.
  for (const lang of ['ja', 'en']) { const r = R.personaLib.richReportOf(profile, lang); i18n[lang] = { head: r.head, report: r.report }; }
  const result = {
    head: rich.head, oneLiner: P.oneLiner, prose: P.prose, report: rich.report,
    tags: P.tags, rel: personaRelOf(P), nCharts: allCharts.length, _v: new Date().toISOString(), i18n,
    layoutProfile: [...LAYOUT_DEFS.slice(0, 16), ...LAYOUT_DEFS.filter((def) => ['HSTAIR_ONEHAND_L', 'HSTAIR_ONEHAND_R'].includes(def.key))].map((def) => {
      const existing = layoutProfile?.find((item) => item.key === def.key);
      return { key: def.key, label: def.label, mean: existing?.mean ?? null, n: existing?.n ?? null };
    }),
  };
  if (P.patternAxes !== undefined) result.patternAxes = P.patternAxes;
  const handDiffWeakness = handDiffWeaknessForProfile(profile, R, handDiffResult);
  if (handDiffWeakness) result.handDiffWeakness = handDiffWeakness;
  return result;
}

function handDiffWeaknessForProfile(profile, R, handDiffResult) {
  const scoreData = R?.handDiffResource?.data;
  const measurementVersion = profile?.handDiffVersion || R?.handDiffMeasurementVersion || HANDDIFF_MEASUREMENT_VERSION;
  const parent = profile?.handDiff?.p;
  const population = R?.popmean?.axes?.handDiff;
  if (!handDiffResult?.calculated || !scoreData || typeof scoreData._meta?.scoreVersion !== 'string'
    || !population || typeof population !== 'object'
    || !Number.isFinite(parent?.mean) || typeof parent?.n !== 'number' || !Number.isFinite(parent.n) || parent.n < 10) return null;

  const result = { scoreVersion: scoreData._meta.scoreVersion, measurementVersion, f: {}, d: {} };
  for (const layer of ['f', 'd']) {
    const layerMeans = profile.handDiff[layer];
    const layerPopulation = population?.[layer];
    if (!layerMeans || typeof layerMeans !== 'object' || !layerPopulation || typeof layerPopulation !== 'object') continue;
    for (const [id, axis] of Object.entries(layerMeans)) {
      const popAxis = layerPopulation[id];
      if (!Number.isFinite(axis?.mean) || typeof axis?.n !== 'number' || !Number.isFinite(axis.n) || axis.n < 10
        || typeof popAxis?.rel !== 'number' || !Number.isFinite(popAxis.rel) || popAxis.rel < 0.5 || popAxis.rel > 1
        || typeof popAxis.n !== 'number' || !Number.isFinite(popAxis.n) || popAxis.n < 30) continue;
      const difference = axis.mean - parent.mean;
      if (Number.isFinite(difference)) result[layer][id] = { d: difference, n: axis.n };
    }
  }
  return result;
}

function recordHandDiffResult(R, result) {
  if (!R || !result) return;
  const stats = R.handDiffStats ||= { calculated: 0, notCalculated: 0, reasons: {}, unregisteredCharts: 0, unregisteredChartUsers: 0 };
  if (result.calculated) {
    stats.calculated += 1;
    stats.unregisteredCharts = (stats.unregisteredCharts || 0) + (result.unregisteredCharts || 0);
    if (result.unregisteredCharts > 0) stats.unregisteredChartUsers = (stats.unregisteredChartUsers || 0) + 1;
  }
  else {
    stats.notCalculated += 1;
    const reason = result.reason || 'unknown';
    stats.reasons[reason] = (stats.reasons[reason] || 0) + 1;
  }
}

export function logHandDiffSummary(R) {
  const stats = R?.handDiffStats || { calculated: 0, notCalculated: 0, reasons: {}, unregisteredCharts: 0, unregisteredChartUsers: 0 };
  const reasons = Object.entries(stats.reasons).map(([reason, count]) => `${reason} ${count}`).join(', ') || '없음';
  console.log(`H6 잔차: 계산됨 ${stats.calculated}명 / 계산 안 됨 ${stats.notCalculated}명 (사유: ${reasons})`);
  console.log(`미등록 채보 건너뜀 ${stats.unregisteredCharts || 0}개(유저 ${stats.unregisteredChartUsers || 0}명)`);
}
