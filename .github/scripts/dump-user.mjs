// dump-user.mjs — repository_dispatch(dump-user) 로 호출되는 단일 유저 덤프.
//   지정 iidx_id 유저를 supabase 에서 받아 user/{id}.json 으로 갱신(웹 fetchUserProfile 의 jsdelivr 소스).
//   ohSorryAdmin/scripts/dump-data-repo.js 의 단일유저판 — 스키마/RPC 동일하게 유지할 것.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { calculateOfficialScores } from './official-score.mjs';
import { historyInputs } from './persona-lib.mjs';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { loadPersonaResources, attachArrange, chartsFromGridRows, createSongMaster, loadPlaysDocument, personaFor, spChartsFromGridRows, spPersonaFor, reachNpsFor, spReachNpsFor, logHandDiffSummary } from './persona-lib.mjs';
import { getText } from './r2-client.mjs';
import { s3R2Client, conditionalR2Client } from './r2-client.mjs';
import { histGuardEnabled, publishHistWithLease, acquireHistLease, assertHistLease, releaseHistLease, mergeHistUser, mergeHistPending, mergeSlowUser, publishBest, isEdgeSkeletonUser } from './dump-fast-publish.mjs';
import { buildCandidate } from './score-buffer.mjs';
import { replayScoreBuffer } from './score-history.mjs';
import { normalizeAliasInputs } from './song-aliases.mjs';
import { fetchDpArrange } from './dp-arrange.mjs';
import { writeUserSliceFile } from './user-slice.mjs';
import { assembleUserDump, HIST_COLS, recentHistoryFromRows, slimRow } from './dump-fast-core.mjs';
const HIST_DATE_I = HIST_COLS.indexOf('date');
export { HIST_COLS } from './dump-fast-core.mjs';

const SB = process.env.SUPABASE_URL;
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!SB || !KEY) { console.error('SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY 없음'); process.exit(1); }
const H = { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' };

async function rest(pathq) {
  const r = await fetch(SB + '/rest/v1/' + pathq, { headers: H });
  if (!r.ok) throw new Error(pathq + ' HTTP ' + r.status);
  return r.json();
}
// make_update_history RPC — 최근 92일 갱신(향상) 이력 (song_id, diff, date_kst).
//   웹 ④ 연습추천 피처 recency(방치 가점/집중 감점)용. RPC 미적용(404 등)이면 null — 필드 생략(웹이 RPC fallback).
async function rpcUpdateHistory(id, ps) {
  const r = await fetch(SB + '/rest/v1/rpc/make_update_history', {
    method: 'POST', headers: H, body: JSON.stringify({ p_iidx_id: id, p_days: 92, p_play_style: ps }),
  });
  if (!r.ok) return null;
  const rows = await r.json();
  return Array.isArray(rows) ? rows : null;
}
// make_grid_data RPC — 웹 fetchGridData 와 동일(p_iidx_id, p_play_style, limit/offset 페이징).
async function rpcGrid(id, ps) {
  const out = []; let off = 0;
  while (true) {
    const r = await fetch(SB + `/rest/v1/rpc/make_grid_data?limit=1000&offset=${off}`, {
      method: 'POST', headers: H, body: JSON.stringify({ p_iidx_id: id, p_play_style: ps }),
    });
    if (!r.ok) throw new Error(`grid ${id} ps${ps} HTTP ${r.status}`);
    const rows = await r.json(); if (!Array.isArray(rows)) break;
    out.push(...rows); if (rows.length < 1000) break; off += 1000;
  }
  return out;
}
// score row 슬림 — 곡메타는 공유 songs.json 으로 분리(웹이 song_id 조인). dump-data-repo.js 와 동일 유지.
// ⚠️ 단일 정본 — ohSorryAdmin/scripts/dump-data-repo.js(전체·증분 덤프)가 이 함수를 import 해서 쓴다.
//   과거 dump-data-repo.js 가 같은 스키마를 따로 구현하다 persona/spPersona/dpRecent/spRecent 를 누락해,
//   수동 덤프한 유저의 리포트가 통째로 사라진 사고가 있었다(2026-08-04, 37명). 필드 추가는 여기만 고칠 것.
//
// 🔴 종전 `opts.baseDir` 은 없앴다 — persona 보존값을 **로컬 user/{id}.json** 에서 읽었는데,
//    2026-09-04 에 그 폴더를 git 추적에서 끊어 로컬본이 아예 없어졌다. 이제 R2 에서 직접 읽는다.
//    ⚠️ 그래서 **R2 자격증명(CLOUDFLARE_R2_TOKEN 또는 CLOUDFLARE_API_TOKEN)이 필요하다.**
//    없으면 r2-client 가 wrangler 폴백을 타서 유저마다 프로세스를 스폰한다(전체 재덤프면 치명적).
//    ohSorryAdmin/scripts/dump-data-repo.js 는 3번째 인자를 아직 넘기지만 **무시된다**(무해).

// 이전 덤프를 R2 에서 한 번만 읽는다. 세 상태를 구별하는 게 핵심이다 —
//   있음 / 정당한 부재(404, 신규 유저) / **모름**(조회 실패). 마지막을 '없음' 으로 바꾸면
//   그게 곧 데이터 삭제다(users.star 사고와 같은 구조, 2026-09-04).
async function readPreviousDump(id, r2, official = false) {
  try {
    const sourceStarted = performance.now();
    const object = r2 ? await r2.read(`user/${id}.json`) : undefined;
    const text = r2 ? (object ? (object.bytes ?? object.body).toString('utf8') : null) : await getText(`user/${id}.json`);
    logTiming('readPreviousDumpSource', sourceStarted);
    if (text === null) {
      logTiming('beforePreviousDumpLog', cliStarted, 'missing=1');
      console.log('이전 덤프 없음(신규 유저, ' + id + ')');
      return { prevOk: true, prev: null };
    }
    try {
      const prev = JSON.parse(text);
      if (official && isEdgeSkeletonUser(prev)) {
        logTiming('beforePreviousDumpLog', cliStarted);
        console.log(`이전 덤프 = Edge 골격(신규 유저, ${id})`);
        return { prevOk: true, prev };
      }
      if (official && (!prev || typeof prev !== 'object' || Array.isArray(prev)
        || !prev.user || typeof prev.user !== 'object' || Array.isArray(prev.user))) {
        throw new Error('이전 공식 user 덤프 형식 오류');
      }
      logTiming('beforePreviousDumpLog', cliStarted);
      console.log('이전 덤프 읽음(' + id + ')');
      return { prevOk: true, prev };
    } catch (e) {
      console.warn('::warning::이전 덤프 JSON 파싱 실패(' + id + '): ' + e.message);
      return { prevOk: false, prev: null };
    }
  } catch (e) {
    console.warn('::warning::이전 덤프 R2 조회 실패(' + id + '): ' + e.message);
    return { prevOk: false, prev: null };
  }
}

let cliStarted = null;
function logTiming(stage, started, detail = '') {
  if (cliStarted === null) return;
  console.log(`[timing] ${stage} ${(performance.now() - started).toFixed(1)}ms${detail ? ` ${detail}` : ''}`);
}

export async function dumpUser(id, personaRes, opts = {}) {
  const preparing = histGuardEnabled(process.env) || process.env.SCORE_BUFFER_PREPARE === '1' || process.env.SCORE_BUFFER_CUMULATIVE === '1';
  const cumulative = histGuardEnabled(process.env) || process.env.SCORE_BUFFER_CUMULATIVE === '1';
  let prepared = null;
  if (preparing) {
    const started = performance.now();
    prepared = await prepareOfficialHistory(id, personaRes, opts);
    logTiming('prepareOfficialHistory', started);
  } else logTiming('prepareOfficialHistory', performance.now(), 'skipped=1');
  if (preparing) {
    const started = performance.now();
    personaRes = await officialResources(personaRes);
    logTiming('officialResources', started);
  }
  const eid = encodeURIComponent(id);
  const parallelStart = performance.now();
  const observe = (name, promise) => {
    if (promise === null) { logTiming(name, parallelStart, 'elapsedFrom=parallelStart skipped=1'); return promise; }
    if (!promise || typeof promise.then !== 'function') { logTiming(name, parallelStart, 'elapsedFrom=parallelStart'); return promise; }
    promise.then(() => logTiming(name, parallelStart, 'elapsedFrom=parallelStart'), () => logTiming(name, parallelStart, 'elapsedFrom=parallelStart'));
    return promise;
  };
  let [user, radars, osPattern, dp, spResult, dpRecent, spRecent, prevResult, dpArrange] = await Promise.all([
    // dbr_pw 는 비밀(공개 repo·anon 노출 금지) → 명시 컬럼만 select(select=* 금지). plays 는 2026-10-25 부터 R2 plays/{id}.json 이 정본이라 동결된 users.plays 를 싣지 않는다.
    observe('users', rest(`users?iidx_id=eq.${eid}&select=iidx_id,dj_name,star,r_star,ereter_star,sp_rank,dp_rank,date,native_star,sp_cpi,sp_star,sp_r_star,sp_r_star_model_id,sp_r_star_formula_version`)),
    observe('userRadars', rest(`user_radars?iidx_id=eq.${eid}&select=*`)),
    // SP(play_style=0)/DP(1) 두 행 모두 — SP 분석탭 피처별 랭킹용. 소비처(웹 osPatternFromRows·
    //   merge-user-into-list)는 반드시 play_style 로 골라 쓸 것(순서에 기대면 SP↔DP 혼입).
    observe('userOhsorryRadars', rest(`user_ohsorry_radars?iidx_id=eq.${eid}&select=*`)),
    observe('rpcGridDp', preparing ? null : rpcGrid(id, 1)),
    observe('rpcGridSp', preparing ? null : rpcGrid(id, 0).then((rows) => ({ ok: true, rows })).catch((error) => ({ ok: false, error }))),
    observe('recentDp', cumulative ? recentHistoryFromRows(prepared.histRows, 1) : rpcUpdateHistory(id, 1).catch(() => null)),
    observe('recentSp', cumulative ? recentHistoryFromRows(prepared.histRows, 0) : rpcUpdateHistory(id, 0).catch(() => null)),
    observe('readPreviousDump', readPreviousDump(id, opts.r2, preparing)),
    observe('fetchDpArrange', fetchDpArrange(id)),   // 실패는 DP grid와 같이 덤프 전체 중단 — 배치 없음으로 대체하지 않는다.
  ]);
  logTiming('parallelTotal', parallelStart);
  const { prevOk, prev } = prevResult;
  let inputs = null;
  if (preparing) {
    if (!prevOk) throw new Error(`이전 공식 덤프 상태 모름(${id})`);
    inputs = historyInputs(id, prepared.histRows, prepared.songs, dpArrange, personaRes);
    const officialStarted = performance.now();
    const official = calculateOfficialScores({ id, inputs, R: personaRes,
      previousUser: prev && !isEdgeSkeletonUser(prev) ? prev.user : user[0], previousOsPattern: prev ? prev.osPattern : osPattern });
    logTiming('calculateOfficialScores', officialStarted);
    if (user[0]) user = [{ ...user[0], ...official.userFields }];
    osPattern = official.osPattern;
    dp = inputs.dp;
    spResult = { ok: true, rows: inputs.sp };
  }
  // ── persona (DP)/spPersona (SP) 성향 리포트 — raw grid rows 로 슬림 전에 산출. 실패 시 이전값 유지, 이전 상태도 모르면 중단. ──
  let persona = null;
  let personaError = null;
  let dpCharts = null;
  try {
    dpCharts = inputs ? inputs.dpCharts : chartsFromGridRows(attachArrange(dp, dpArrange), personaRes.textageMeta);
    // 미룸은 이전 덤프 상태를 알 때만 — 모르면(R2 조회 실패) 보존할 값이 없으니 예전처럼 여기서 계산한다.
    if (!opts.deferPersona || !prevOk) {
      let plays = [];
      let analysisOpts = null;
      if (/^[A-Za-z][A-Za-z0-9]*$/.test(id)) {
        const r2 = opts.r2 ?? historyClient();
        const loaded = await loadPlaysDocument(id, r2);
        plays = loaded.plays;
        if (plays.length) {
          const songsSource = await r2.read('songs.json');
          if (!songsSource) throw new Error('INF DP 분석 자원 누락: songs.json');
          let songMaster;
          try { songMaster = createSongMaster(JSON.parse((songsSource.bytes ?? songsSource.body).toString('utf8')), personaRes.textageMeta); }
          catch (error) { throw new Error('INF DP 분석 자원 손상: songs.json', { cause: error }); }
          if (!Array.isArray(songMaster)) throw new Error('INF DP 분석 자원 계약 위반: songs.json');
          analysisOpts = { iidxId: id, songMaster, patternsMap: personaRes.patternsMap, normFn: personaRes.norm };
        }
      }
      persona = personaFor(dpCharts, personaRes, user[0], plays, analysisOpts);
    }
  } catch (e) {
    personaError = e;
  }
  if (persona === null) {
    const reason = opts.deferPersona ? 'deferred to persona job' : personaError ? personaError.message : '산출값 null';
    if (!prevOk) {
      console.error('::error::persona 산출 실패 및 이전 덤프 상태 모름(' + id + '): ' + reason);
      throw new Error('persona 보존 불가(' + id + ')');
    }
    if (opts.deferPersona && !personaError) console.log('persona 는 persona job 에서 갱신 — 이전 값 유지(' + id + ')');
    else console.warn('::warning::persona 산출 실패, 이전 값 유지(' + id + '): ' + reason);
    persona = (prev && prev.persona) || null;
  }

  // ── 도달 NPS — 전 레벨 DP 차트 기준 프런티어. 코치 Worker 는 CPU 예산(10ms) 때문에 못 재서 덤프가 실어 보낸다(nps-reach.md §8.1). ──
  //    🔴 계산 실패를 「값 없음」으로 만들지 않는다 — 예외면 이전 값을 유지하고, 이전도 모르면 null(코치가 unavailable 로 표시).
  //    차트 0건은 정상 결과라 helper 가 전 기준 null 을 담은 객체를 돌려준다 — 이건 실패가 아니다.
  let reachNps = null;
  if (dpCharts === null) {
    reachNps = (prev && prev.reachNps) || null;   // 차트 변환 자체가 실패 — 이유는 위 persona 경고에 남는다
  } else {
    try {
      reachNps = reachNpsFor(dpCharts, personaRes);
    } catch (e) {
      console.warn('::warning::reachNps 산출 실패, 이전 값 유지(' + id + '): ' + e.message);
      reachNps = (prev && prev.reachNps) || null;
    }
  }

  // 🔴 반드시 null 로 시작한다 — undefined 로 두면 spPersonaFor 가 throw 했을 때
  //    아래 `=== null` 가드가 안 걸리고, JSON.stringify 가 키를 빼서 필드가 통째로 사라진다.
  let sp = null, spPersona = null;
  let spCharts = null;
  let spReachNps = null;
  let spReachNpsError = null;
  if (!spResult.ok) {
    const reason = spResult.error && spResult.error.message ? spResult.error.message : String(spResult.error);
    if (!prevOk || !prev) {
      console.error('::error::SP RPC 실패 및 이전 덤프 복구 불가(' + id + '): ' + reason);
      throw new Error('SP 데이터 보존 불가(' + id + ')');
    }
    console.warn('::warning::SP RPC 실패, 이전 sp/spPersona 유지(' + id + '): ' + reason);
    if (!Array.isArray(prev.sp)) {
      console.error('::error::SP RPC 실패 + 이전 덤프에 sp 배열이 없다(' + id + ') — 빈 값으로 덮어쓰지 않고 중단');
      throw new Error('SP 데이터 보존 불가(' + id + ')');
    }
    sp = prev.sp;
    spPersona = prev.spPersona || null;
    spReachNps = prev.spReachNps ?? null;
  } else {
    sp = spResult.rows.map(slimRow);
    let spPersonaError = null;
    try {
      spCharts = spChartsFromGridRows(spResult.rows, personaRes.textageMeta);
      if (!opts.deferPersona || !prevOk) spPersona = spPersonaFor(spCharts, personaRes);
    } catch (e) {
      spPersonaError = e;
    }
    try {
      if (spCharts === null) spCharts = spChartsFromGridRows(spResult.rows, personaRes.textageMeta);
      const computed = spReachNpsFor(spCharts, personaRes);
      if (computed?.ok) spReachNps = computed.value;
      else {
        spReachNpsError = computed?.reason || 'SP NPS 산출 실패';
        spReachNps = prev?.spReachNps ?? null;
      }
    } catch (e) {
      spReachNpsError = e;
      spReachNps = prev?.spReachNps ?? null;
    }
    if (spReachNpsError) console.warn('::warning::spReachNps 산출 실패, 이전 값 유지(' + id + '): ' + (spReachNpsError.message || spReachNpsError));
    if (spPersona === null) {
      const reason = opts.deferPersona ? 'deferred to persona job' : spPersonaError ? spPersonaError.message : '산출값 null';
      if (!prevOk) {
        console.error('::error::spPersona 산출 실패 및 이전 덤프 상태 모름(' + id + '): ' + reason);
        throw new Error('spPersona 보존 불가(' + id + ')');
      }
      if (opts.deferPersona && !spPersonaError) console.log('spPersona 는 persona job 에서 갱신 — 이전 값 유지(' + id + ')');
      else console.warn('::warning::spPersona 산출 실패, 이전 값 유지(' + id + '): ' + reason);
      spPersona = (prev && prev.spPersona) || null;
    }
  }
  if (!prevOk && spReachNps === null && spResult.ok) {
    console.error('::error::spReachNps 이전 상태를 확인할 수 없음(' + id + ')');
    throw new Error('spReachNps 보존 불가(' + id + ')');
  }
  const result = assembleUserDump({ timestamp: new Date().toISOString(), userRows: user, radars, osPattern,
    persona, spPersona, reachNps, spReachNps, dpRows: dp, sp, cumulative, dpRecent, spRecent });
  if (histGuardEnabled(process.env)) result.histRevision = bytesHash(prepared.histBytes);
  if (opts.logHandDiff !== false) logHandDiffSummary(personaRes);
  return result;
}

// ─── 무손실 이력 hist/{id}.json (CF 통합 §1) ──────────────────────────────────
// user/{id}.json 의 dp/sp 는 "곡별 최신 1행 · 슬림 필드"다. 스냅샷을 아무리 떠도
//   iidx_id·date_kst·play_style 이 없어 **supabase 를 복원할 수 없다.**
//   hist 는 scores 를 전 이력·전 필드로 담아 복원 원본이 된다(계획: d:/work/docs/cf-consolidation.md §1).
// - 배열형인 이유: 키 이름 반복 제거. 전 유저 기준 객체형 102MB vs 배열형 44.5MB.
// - user/{id}.json 에 합치지 않는다 — 히스토리는 랭킹모달을 열 때만 필요한데 카드 첫 로딩에
//   매번 딸려오면 응답이 느려진다.
// - DBR(played_version=-10)은 dbr 문서에서 공급한다. 일반 hist 에는 포함하지 않는다.
let officialResourcePromise;
function officialResources(resources) {
  if (resources?.onlyOSR2eLib && resources?.spUserRateStarLib && resources?.patternScoreKernelLib) return resources;
  return officialResourcePromise ??= loadPersonaResources({ official: true });
}

const preparedFiles = new Map();
const bytesHash = (bytes) => createHash('sha256').update(bytes).digest('hex');
export function guardedHistoryClient(options = {}) {
  const client = s3R2Client({ account: process.env.CLOUDFLARE_ACCOUNT_ID, ...options, retries: 0 });
  return {
    async read(key) {
      const response = await client.request(key);
      if (response.status === 404) return null;
      if (!response.ok) throw new Error(`R2 GET HTTP ${response.status}`);
      const bytes = Buffer.from(await response.arrayBuffer());
      return { bytes, body: new TextDecoder('utf-8', { fatal: true }).decode(bytes), etag: response.headers.get('etag') };
    },
    async put(key, body, etag) {
      const response = await client.request(key, { method: 'PUT', body, headers: {
        'Content-Type': 'application/json', ...(etag === null ? { 'If-None-Match': '*' } : { 'If-Match': etag }) } });
      if (!response.ok) throw new Error(`R2 PUT HTTP ${response.status}`);
    },
  };
}
const historyClient = () => histGuardEnabled(process.env) ? guardedHistoryClient() : conditionalR2Client({
  account: process.env.CLOUDFLARE_ACCOUNT_ID,
  token: process.env.CLOUDFLARE_R2_TOKEN || process.env.CLOUDFLARE_API_TOKEN,
  rawBytes: true,
  retry: false,
});

export async function prepareOfficialHistory(id, personaRes, opts = {}) {
  if (!/^[A-Za-z0-9]+$/.test(id)) throw new Error('invalid iidx_id');
  if (opts.histFile !== undefined && !path.isAbsolute(opts.histFile)) throw new Error('histFile must be absolute');
  const file = path.resolve(opts.histFile ?? path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'hist', `${id}.json`));
  preparedFiles.delete(file);
  const r2 = opts.r2 ?? historyClient();
  let started = performance.now();
  const previous = await r2.read(`hist/${id}.json`);
  logTiming('readHist', started);
  if (!previous) {
    started = performance.now();
    const user = await readPreviousDump(id, r2, true);
    logTiming('readPreviousDumpMissingHist', started);
    if (!user.prevOk || user.prev) throw new Error(`missing hist for existing or unknown user ${id}`);
  }
  const oldRows = previous ? JSON.parse((previous.bytes ?? previous.body).toString('utf8')) : [];
  if (!Array.isArray(oldRows)) throw new Error('R2 hist 응답이 배열이 아닙니다');
  const fetched = await fetchUserHistWithScores(id);
  // Keep deletion fingerprints independent of alias normalization and replay.
  const restRows = fetched.restRows.map((row) => ({ ...row }));
  const cumulative = histGuardEnabled(process.env) || process.env.SCORE_BUFFER_CUMULATIVE === '1';
  if (!cumulative && !fetched.histRows.length && oldRows.some((row) => !Array.isArray(row) || row[4] !== -10)) {
    throw new Error(`hist 급감(${id}): ${oldRows.length}행 → 0행 — 기존본 유지`);
  }
  started = performance.now();
  const songsObject = opts.songs === undefined ? await r2.read('songs.json') : null;
  logTiming('readSongs', started, opts.songs === undefined ? '' : 'skipped=1');
  let songs = opts.songs ?? (songsObject ? JSON.parse((songsObject.bytes ?? songsObject.body).toString('utf8')) : null);
  if (!Array.isArray(songs)) throw new Error('R2 songs 응답이 배열이 아닙니다');
  started = performance.now();
  const aliasesObject = await r2.read('meta/song-aliases.json');
  logTiming('readSongAliases', started);
  if (!aliasesObject) throw new Error('missing meta/song-aliases.json');
  const aliasesBytes = Buffer.from(aliasesObject.bytes ?? aliasesObject.body, 'utf8');
  const aliases = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(aliasesBytes));
  const previousHistRows = cumulative ? oldRows : [];
  started = performance.now();
  const normalized = normalizeAliasInputs({ histRows: previousHistRows, restRows, aliases, songs });
  let histRows = replayScoreBuffer(normalized.histRows, normalized.restRows);
  logTiming('normalizeReplay', started, `rows=${histRows.length}`);
  let histBytes = Buffer.from(JSON.stringify(histRows), 'utf8');
  // Validate the original fingerprints and replay evidence before any mutation.
  started = performance.now();
  buildCandidate({ iidxId: id, restRows, previousHistRows, aliases, aliasesBytes, songs,
    publishedHistBytes: histBytes, downloadedHistBytes: histBytes });
  logTiming('buildCandidate', started);
  if (opts.publishHist !== false) {
    // Conflicts and uncertain PUT outcomes propagate. The next run rereads current
    // history and aliases and recomputes from the original buffer, never stale bytes.
    started = performance.now();
    if (histGuardEnabled(process.env)) {
      const published = await publishGuardedHistory(id, { r2, restRows, allowCreate: previous === null });
      histRows = published.histRows; histBytes = Buffer.from(published.histBytes); songs = published.prepared.songs;
    } else await publishPreparedHist(id, { restRows, histBytes, r2, previous, previousHistRows, aliases, aliasesBytes, songs });
    logTiming('publishPreparedHist', started);
  }
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, histBytes);
  const result = { histRows, histBytes, restRows, songs };
  if (opts.publishHist !== false) preparedFiles.set(file, { id, hash: bytesHash(histBytes), result });
  return result;
}

// scores 전 행 → 배열형. score_id 오름차순으로 페이징(안정 정렬이 없으면 offset 페이징이 행을 흘린다).
// nullsfirst 는 순서를 바꾸지 않는다(score_id 에 NULL 없음). 빼면 일부 유저에서 DB 가 느린 경로를 골라 시간 초과가 난다.
export async function fetchUserHist(id) {
  const eid = encodeURIComponent(id);
  const out = []; let off = 0;
  while (true) {
    const rows = await rest(`scores?iidx_id=eq.${eid}&played_version=neq.-10&select=${HIST_COLS.join(',')}`
      + `&order=score_id.asc.nullsfirst&limit=1000&offset=${off}`);
    if (!Array.isArray(rows)) break;
    for (const r of rows) out.push(HIST_COLS.map((k) => (r[k] === undefined ? null : r[k])));
    if (rows.length < 1000) break; off += 1000;
  }
  return out;
}

export async function fetchUserHistWithScores(id) {
  const started = performance.now();
  const eid = encodeURIComponent(id);
  const histRows = [], restRows = []; let off = 0, pages = 0;
  while (true) {
    const pageStarted = performance.now();
    const rows = await rest(`scores?iidx_id=eq.${eid}&played_version=neq.-10&select=score_id,iidx_id,${HIST_COLS.join(',')}`
      + `&order=score_id.asc.nullsfirst&limit=1000&offset=${off}`);
    pages++;
    logTiming('fetchUserHistPage', pageStarted, `rows=${Array.isArray(rows) ? rows.length : 'invalid'} pages=${pages}`);
    if (!Array.isArray(rows)) throw new Error('scores 응답이 배열이 아닙니다');
    for (const r of rows) {
      restRows.push(r);
      histRows.push(HIST_COLS.map((k) => (r[k] === undefined ? null : r[k])));
    }
    if (rows.length < 1000) break; off += 1000;
  }
  logTiming('fetchUserHistWithScores', started, `rows=${histRows.length} pages=${pages}`);
  return { histRows, restRows };
}

// Release before slow official calculations; final publication reacquires and verifies revision.
export async function publishGuardedHistory(id, { r2, restRows, allowCreate = false, fetchHist = fetchUserHistWithScores }) {
  const published = await publishHistWithLease({ r2, id, restRows, enabled: true, allowCreate,
    prepare: async ({ previousHistRows, restRows }) => {
      const current = await fetchHist(id);
      const fingerprint = (rows) => createHash('sha256').update(JSON.stringify([...rows]
        .sort((a, b) => Number(a.score_id) - Number(b.score_id))
        .map(row => ['score_id', 'iidx_id', ...HIST_COLS].map(key => row[key] === undefined ? null : row[key])))).digest('hex');
      if (!current || !Array.isArray(current.restRows)
        || fingerprint(current.restRows) !== fingerprint(restRows)) throw new Error('score buffer changed before hist publication');
      const [aliasesSource, songsSource] = await Promise.all([r2.read('meta/song-aliases.json'), r2.read('songs.json')]);
      if (!aliasesSource || !songsSource) throw new Error('missing hist references');
      const aliasesBytes = Buffer.from(aliasesSource.bytes ?? aliasesSource.body, 'utf8');
      const aliases = JSON.parse(aliasesBytes.toString('utf8'));
      const songs = JSON.parse((songsSource.bytes ?? songsSource.body).toString('utf8'));
      const normalized = normalizeAliasInputs({ histRows: previousHistRows, restRows, aliases, songs });
      const histRows = replayScoreBuffer(normalized.histRows, normalized.restRows);
      const histBytes = Buffer.from(JSON.stringify(histRows));
      buildCandidate({ iidxId: id, restRows, previousHistRows, aliases, aliasesBytes, songs,
        publishedHistBytes: histBytes, downloadedHistBytes: histBytes });
      return { histRows, histBytes, previousHistRows, aliases, aliasesBytes, songs, songsBody: songsSource.body };
    } });
  if (!published.ok) throw new Error(`hist publish: ${published.reason}`);
  const { lease, prepared } = published;
  const [downloaded, aliasesSource, songsSource] = await Promise.all([
    r2.read(`hist/${id}.json`), r2.read('meta/song-aliases.json'), r2.read('songs.json')]);
  if (!aliasesSource || !songsSource
    || !Buffer.from(aliasesSource.bytes ?? aliasesSource.body).equals(prepared.aliasesBytes)
    || songsSource.body !== prepared.songsBody) throw new Error('hist references changed');
  await assertHistLease({ r2, id, lease });
  const candidate = buildCandidate({ iidxId: id, restRows, ...prepared,
    publishedHistBytes: published.histBytes, downloadedHistBytes: downloaded?.bytes ?? Buffer.from(downloaded?.body ?? '') });
  // Keep the existing PREPARE/CUMULATIVE candidate publication gate.
  if (process.env.SCORE_BUFFER_PREPARE === '1' || process.env.SCORE_BUFFER_CUMULATIVE === '1') {
    const key = `meta/scores-delete-${id}.json`;
    const existing = await r2.read(key);
    await assertHistLease({ r2, id, lease });
    await r2.put(key, JSON.stringify(candidate), existing ? existing.etag : null);
  }
  const released = await releaseHistLease({ r2, id, lease });
  if (!released.ok) throw new Error(released.reason);
  await publishBestWithWarning(id, prepared.histRows, prepared.songs, bytesHash(published.histBytes), r2);
  return published;
}

async function publishBestWithWarning(id, histRows, songs, histRevision, r2) {
  try {
    const result = await publishBest({ r2, id, histRows, songs, histRevision });
    if (!result.ok || result.warning) console.warn(`::warning::best 게시 실패 또는 곡 메타 누락(${id}): ${result.reason || result.missingSongCount}`);
  } catch (error) {
    console.warn(`::warning::best 게시 실패(${id}): ${error?.message || error}`);
  }
}

export async function publishGuardedActions(id, local, { r2, env = process.env } = {}) {
  if (!histGuardEnabled(env)) throw new Error('hist guard disabled');
  r2 ??= guardedHistoryClient();
  const acquired = await acquireHistLease({ r2, id, enabled: true });
  if (!acquired.ok) throw new Error(acquired.reason);
  const { lease } = acquired;
  const verify = async () => {
    await assertHistLease({ r2, id, lease });
    const hist = await r2.read(`hist/${id}.json`);
    if (!hist || bytesHash(hist.bytes ?? Buffer.from(hist.body)) !== local.histRevision) throw new Error('hist revision changed');
    await assertHistLease({ r2, id, lease });
  };
  const generation = env.FAST_DUMP_GENERATION;
  const patch = Object.fromEntries(['dp', 'sp', 'dpRecent', 'spRecent'].map(key => [key, local[key]]));
  Object.assign(patch, { fastGeneration: generation, histRevision: local.histRevision });
  const userKey = `user/${id}.json`;
  let value;
  for (let attempt = 0; attempt < 3; attempt++) {
    await verify();
    const source = await r2.read(userKey);
    const current = source ? JSON.parse(source.body) : {};
    // Edge may have computed the same history at a different Recent window boundary.
    const actionsPatch = current.fastGeneration === generation && current.histRevision === local.histRevision
      ? { ...patch, ...Object.fromEntries(['dp', 'sp', 'dpRecent', 'spRecent'].map(key => [key, current[key]])) }
      : patch;
    const merged = mergeHistUser(current, actionsPatch, generation, local.histRevision);
    if (!merged.ok) throw new Error(merged.reason);
    value = mergeSlowUser(merged.value, local);
    await verify();
    try { await r2.put(userKey, JSON.stringify(value), source ? source.etag : null); break; }
    catch (error) { if (!/\b412\b/.test(error.message) || attempt === 2) throw error; }
  }
  await verify();
  const user = await r2.read(userKey);
  if (!user || user.body !== JSON.stringify(value)) throw new Error('user readback mismatch');
  const pendingKey = `pending/${id}.json`;
  const pending = await r2.read(pendingKey);
  if (!pending) throw new Error('pending missing');
  const merged = mergeHistPending(JSON.parse(pending.body), { generation, since: env.FAST_DUMP_SINCE,
    histRevision: local.histRevision, done: new Date().toISOString() });
  if (!merged.ok) throw new Error(merged.reason);
  await verify();
  await r2.put(pendingKey, JSON.stringify(merged.value), pending.etag);
  const released = await releaseHistLease({ r2, id, lease });
  if (!released.ok) throw new Error(released.reason);
  return value;
}

async function publishPreparedHist(id, { restRows, histBytes, previous, r2, previousHistRows, aliases, aliasesBytes, songs }) {
  if (!/^[A-Za-z0-9]+$/.test(id)) throw new Error('잘못된 iidx_id 형식');
  const histKey = `hist/${id}.json`;
  const histEtag = previous ? previous.etag : null;
  let started = performance.now();
  await r2.put(histKey, histBytes, histEtag);
  logTiming('publishHistPut', started);
  started = performance.now();
  const downloaded = await r2.read(histKey);
  logTiming('publishHistReadback', started);
  if (!downloaded) throw new Error(`hist 재다운로드 실패(${histKey})`);
  const downloadedBytes = downloaded.bytes ?? Buffer.from(downloaded.body, 'utf8');
  started = performance.now();
  const candidate = buildCandidate({ iidxId: id, restRows, previousHistRows, aliases, aliasesBytes, songs,
    publishedHistBytes: histBytes, downloadedHistBytes: downloadedBytes });
  logTiming('buildPublishedCandidate', started);
  const candidateKey = `meta/scores-delete-${id}.json`;
  started = performance.now();
  const existingCandidate = await r2.read(candidateKey);
  logTiming('readExistingCandidate', started);
  const candidateBody = Buffer.from(JSON.stringify(candidate), 'utf8');
  started = performance.now();
  await r2.put(candidateKey, candidateBody, existingCandidate ? existingCandidate.etag : null);
  logTiming('publishCandidatePut', started);
  if (histGuardEnabled(process.env) || process.env.SCORE_BUFFER_PREPARE === '1' || process.env.SCORE_BUFFER_CUMULATIVE === '1')
    await publishBestWithWarning(id, JSON.parse(downloadedBytes.toString('utf8')), songs, bytesHash(downloadedBytes), r2);
  return { candidateKey, candidate };
}

// 변경 프로브 — 행수(count=exact, 본문은 1행뿐) + 최신 date 1행. 응답 바이트가 사실상 0 이다.
//   webhook 은 users.date 갱신만으로도 발화하므로(INF 15분 자동동기화 포함) 점수가 안 바뀐 회차가 많다.
//   프로브 없이 매번 전체 재조회하면 덤프 1회 supabase 읽기가 **+94%** 늘어난다(실측 2026-08-09:
//   현행 516KB → 1000KB, 하루 ~70회 덤프 기준 월 800MB). egress 절감이 이 파이프라인의 존재 이유라
//   그 비용을 그냥 낼 수 없다.
export async function histProbe(id) {
  const eid = encodeURIComponent(id);
  const r = await fetch(SB + `/rest/v1/scores?iidx_id=eq.${eid}&played_version=neq.-10&select=score_id&limit=1`, {
    headers: { ...H, Prefer: 'count=exact', Range: '0-0' },
  });
  if (!r.ok) throw new Error(`hist count ${id} HTTP ${r.status}`);
  const n = Number((r.headers.get('content-range') || '').split('/')[1]);
  const top = await rest(`scores?iidx_id=eq.${eid}&played_version=neq.-10&select=date&order=date.desc&limit=1`);
  return { n: Number.isFinite(n) ? n : -1, maxDate: (top && top[0] && top[0].date) || null };
}

// 기존 hist 와 프로브가 (행수, 최신 date) 둘 다 같으면 재생성 불필요로 본다.
//   scores 는 자연키 upsert 라 점수가 갱신되면 그 행의 date 가 최신으로 바뀐다 → 행수가 그대로여도
//   maxDate 로 잡힌다. 삭제는 행수로 잡힌다. (과거 date 로 덮어쓰는 재업로드만 못 잡는데,
//   그건 행수도 date 도 안 변하는 경우라 §2 스냅샷의 sanity check 영역이다.)
export function histUnchanged(prev, probe) {
  if (!probe || !Array.isArray(prev) || !prev.length || !probe.maxDate) return false;
  if (prev.length !== probe.n) return false;
  let max = null;
  for (const r of prev) { const d = r[HIST_DATE_I]; if (d && (max === null || d > max)) max = d; }
  return max === probe.maxDate;   // 둘 다 postgres 가 같은 형식으로 내주므로 문자열 비교로 충분
}

// hist 파일 갱신. file 에 R2 현재본이 미리 놓여 있으면(워크플로가 받아둠) 변경 없을 때 전체 조회를 건너뛴다.
export async function updateHistFile(id, file) {
  const preparing = histGuardEnabled(process.env) || process.env.SCORE_BUFFER_PREPARE === '1' || process.env.SCORE_BUFFER_CUMULATIVE === '1';
  const normalizedFile = path.resolve(file);
  const cached = preparedFiles.get(normalizedFile);
  if (preparing && cached) {
    if (cached.id === id && fs.existsSync(normalizedFile)
      && bytesHash(fs.readFileSync(normalizedFile)) === cached.hash) {
      return { rebuilt: true, rows: cached.result.histRows.length, restRows: cached.result.restRows };
    }
  }
  if (preparing) {
    const result = await prepareOfficialHistory(id, undefined, { histFile: normalizedFile });
    return { rebuilt: true, rows: result.histRows.length, restRows: result.restRows };
  }
  let prev = null;
  try { prev = JSON.parse(fs.readFileSync(file, 'utf8')); } catch { /* 없거나 깨짐 → 재생성 */ }
  let probe = null;
  try { probe = await histProbe(id); } catch (e) { console.error('hist 프로브 실패(' + id + '):', e.message); }
  if (histUnchanged(prev, probe)) {
    try {
      const r2 = historyClient(); // 자격 누락도 best 경고로만 끝나야 한다 — hist 무변경 반환을 막지 않는다
      const hist = await r2.read(`hist/${id}.json`);
      const songs = await r2.read('songs.json');
      if (hist && songs && hist.body === JSON.stringify(prev))
        await publishBestWithWarning(id, prev, JSON.parse(songs.body), bytesHash(Buffer.from(hist.body)), r2);
    } catch (error) { console.warn(`::warning::best 재시도 실패(${id}): ${error?.message || error}`); }
    return { rebuilt: false, rows: prev.length };
  }
  const rows = await fetchUserHist(id);
  // ⚠️ 있던 이력이 0 행으로 바뀌는 건 정상 상황이 아니다(supabase 일시 오류·필터 사고).
  //    덮어쓰면 R2 의 유일한 복원 원본이 빈 파일이 되므로 기존본을 남기고 실패로 알린다.
  if (!rows.length && prev && prev.length) {
    const hasNonDbr = prev.some((r) => Array.isArray(r) && r.length === HIST_COLS.length
      && Number.isInteger(r[HIST_COLS.indexOf('played_version')]) && r[HIST_COLS.indexOf('played_version')] !== -10);
    const allValidDbr = prev.every((r) => Array.isArray(r) && r.length === HIST_COLS.length
      && Number.isInteger(r[HIST_COLS.indexOf('played_version')]) && r[HIST_COLS.indexOf('played_version')] === -10);
    if (hasNonDbr || !allValidDbr) {
      throw new Error(`hist 급감(${id}): ${prev.length}행 → 0행 — 기존본 유지`);
    }
  }
  fs.writeFileSync(file, JSON.stringify(rows));
  return { rebuilt: true, rows: rows.length };
}

export { loadPersonaResources };

// CLI 로 직접 실행할 때만 동작 — import 시엔 아래 블록을 타지 않는다(dump-data-repo.js 가 import 함).
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  cliStarted = performance.now();
  const args = process.argv.slice(2).filter(Boolean);
  if (args[0] === 'publish-guarded-actions') {
    if (args.length !== 2 || !/^[A-Za-z0-9]+$/.test(args[1])) throw new Error('invalid guarded publication arguments');
    const id = args[1];
    await publishGuardedActions(id, JSON.parse(fs.readFileSync(`user/${id}.json`, 'utf8')));
    process.exit(0);
  }
  const ids = args;
  if (!ids.length) { console.error('iidx_id 인자 없음'); process.exit(1); }
  fs.mkdirSync('user', { recursive: true });
  fs.mkdirSync('hist', { recursive: true });
  const resourcesStarted = performance.now();
  const personaRes = await loadPersonaResources({ official: histGuardEnabled(process.env) || process.env.SCORE_BUFFER_PREPARE === '1' || process.env.SCORE_BUFFER_CUMULATIVE === '1' });
  logTiming('loadPersonaResources', resourcesStarted);
  for (const id of ids) {
    if (!/^[A-Za-z0-9]+$/.test(id)) { console.error('잘못된 iidx_id 형식:', id); process.exit(1); }
    const data = await dumpUser(id, personaRes, { deferPersona: true, logHandDiff: false });
    if (!data.user) { console.error('유저 없음(삭제됨?):', id); continue; }
    fs.writeFileSync(`user/${id}.json`, JSON.stringify(data));
    const h = await updateHistFile(id, `hist/${id}.json`);
    const slice = writeUserSliceFile(id, data, `uslice-out/${id}.json`, { histFile: `hist/${id}.json` });
    console.log('slice 계산:', id, '| rc', slice.rc);
    console.log('덤프:', id, '| dp', data.dp.length, 'sp', data.sp.length, '| persona', data.persona ? 'OK' : '없음', '| spPersona', data.spPersona ? 'OK' : '없음',
      '| hist', h.rows + '행', h.rebuilt ? '(재생성)' : '(변경없음)');
  }
  logHandDiffSummary(personaRes);
  logTiming('mainTotal', cliStarted);
}
