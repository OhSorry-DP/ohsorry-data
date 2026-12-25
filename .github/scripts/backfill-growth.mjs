import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { fork } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { GROWTH_FORMULA, INITIAL_LOAD_DEFAULTS, replayGrowth, findInitialLoad, dateNumber, alignGrowthPoints, prepareFreshGrowth, applyFreshGrowth } from './growth-lib.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const URLS = {
  users: 'https://data.iidx.in/users-list.json', songs: 'https://data.iidx.in/songs.json',
  user: id => `https://data.iidx.in/user/${id}.json`, hist: id => `https://data.iidx.in/hist/${id}.json`,
};
const STAR_KEYS = ['star', 'sp_star'];
const SHELF_URLS = {
  'sp-tier-12.json': 'https://data.iidx.in/data/sp-tier-12.json',
  'sp-fallback-tier.json': 'https://data.iidx.in/data/sp-fallback-tier.json',
  'shelf-overrides.json': 'https://data.iidx.in/data/shelf-overrides.json',
  'service-status.json': 'https://data.iidx.in/data/service-status.json',
};
const SHELF_FILES = Object.keys(SHELF_URLS);
const jsonBytes = value => Buffer.from(JSON.stringify(value), 'utf8');
const digest = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const mkdir = dir => fs.mkdir(dir, { recursive: true });
const exists = async file => { try { await fs.access(file); return true; } catch { return false; } };
const userFile = (dir, id) => path.join(dir, 'user', `${id}.json`);
const histFile = (dir, id) => path.join(dir, 'hist', `${id}.json`);
const resourceFile = (dir, url) => path.join(dir, 'resources', `${digest(Buffer.from(new URL(url).origin + new URL(url).pathname))}.bin`);
const isId = id => typeof id === 'string' && /^[A-Za-z0-9]+$/.test(id);

export function parseArgs(args) {
  const out = { mode: 'dry', explicitMode: null, procs: 4, limit: Infinity, writeConcurrency: 8 };
  const setMode = mode => { if (out.explicitMode && out.explicitMode !== mode) throw new Error('모드 옵션 충돌'); out.mode = mode; out.explicitMode = mode; };
  for (const arg of args) {
    if (arg === '--fetch') setMode('fetch');
    else if (arg === '--dry') setMode('dry');
    else if (arg === '--write') setMode('write');
    else if (arg === '--summarize') setMode('summarize');
    else if (arg.startsWith('--cache=')) out.cache = path.resolve(arg.slice(8));
    else if (arg.startsWith('--out=')) out.out = path.resolve(arg.slice(6));
    else if (arg.startsWith('--procs=')) out.procs = Number(arg.slice(8));
    else if (arg.startsWith('--write-concurrency=')) out.writeConcurrency = Number(arg.slice(20));
    else if (arg.startsWith('--limit=')) out.limit = Number(arg.slice(8));
    else if (arg.startsWith('--only=')) out.only = [...new Set(arg.slice(7).split(',').filter(Boolean))];
    else if (arg.startsWith('--daily-check=')) out.dailyCheck = [...new Set(arg.slice(14).split(',').filter(Boolean))];
    else throw new Error(`알 수 없는 옵션: ${arg}`);
  }
  if (!out.out && ['dry', 'summarize', 'write'].includes(out.mode)) throw new Error('--out=<폴더> 필요');
  if (['fetch', 'dry'].includes(out.mode) && !out.cache) throw new Error('--cache=<폴더> 필요');
  if (!Number.isSafeInteger(out.procs) || out.procs < 1) throw new Error('--procs는 양의 정수여야 함');
  if (!Number.isSafeInteger(out.writeConcurrency) || out.writeConcurrency < 1) throw new Error('--write-concurrency는 양의 정수여야 함');
  if (out.limit !== Infinity && (!Number.isSafeInteger(out.limit) || out.limit < 0)) throw new Error('--limit은 0 이상의 정수여야 함');
  if (out.only?.some(id => !isId(id))) throw new Error('--only에 잘못된 ID 포함');
  if (out.dailyCheck?.some(id => !isId(id))) throw new Error('--daily-check에 잘못된 ID 포함');
  if (['summarize', 'write'].includes(out.mode) && (out.cache || out.only || out.limit !== Infinity)) throw new Error(`${out.mode}와 cache/only/limit 충돌`);
  return out;
}

function percentile(values, p) {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const position = (sorted.length - 1) * p, low = Math.floor(position), high = Math.ceil(position);
  return sorted[low] + (sorted[high] - sorted[low]) * (position - low);
}
const median = values => percentile(values, 0.5);
const shown = value => value == null || !Number.isFinite(value) ? null : Number(value.toFixed(2));

function getInitialStarts(histRows, settings) {
  const value = findInitialLoad({ histRows, options: settings });
  return value;
}

export function summarizeGrowthRows(rows) {
  const valid = rows.filter(row => row.status === 'ok' && row.growth && row.initialData);
  const criteria = [INITIAL_LOAD_DEFAULTS, { minCharts: 100, ratio: 1, maxCharts: 100, windowDays: 28 }];
  const initial = criteria.map((_, index) => {
    const details = valid.map(row => row.initialData[index]);
    const startsChanged = valid.filter(row => JSON.stringify(row.initialData[0]?.start) !== JSON.stringify(row.initialData[1]?.start)).length;
    const folded = details.flatMap(item => item.details.map(d => ({ id: item.id, ...d })));
    const smallFolded = folded.filter(d => d.totalCharts < d.threshold && d.foldedDates.length > 1);
    const onePoint = valid.filter(row => row.initialData[index]?.onePointAfterInitial?.some(Boolean));
    const delayDays = details.flatMap(item => item.details.filter(d => d.firstDate != null && d.startDate != null)
      .map(d => (Date.parse(`${String(d.startDate).slice(0,4)}-${String(d.startDate).slice(4,6)}-${String(d.startDate).slice(6,8)}T00:00:00Z`) - Date.parse(`${String(d.firstDate).slice(0,4)}-${String(d.firstDate).slice(4,6)}-${String(d.firstDate).slice(6,8)}T00:00:00Z`)) / 86400000));
    return { label: index === 0 ? 'proposed' : 'fixed-100-28d', changedUsers: startsChanged,
      firstToStartDays: distribution(delayDays), foldedDateCount: distribution(details.flatMap(item => item.details.map(d => Math.max(0, d.foldedDates.length - 1)))),
      onePointAfterInitialUsers: onePoint.length, onePointIds: onePoint.map(row => row.id),
      onePointAfterInitialModes: ['dp', 'sp'].map((mode, slot) => ({ mode, users: valid.filter(row => row.initialData[index]?.onePointAfterInitial?.[slot]).length })),
      smallUserEntireInitialFold: { count: smallFolded.length, ids: [...new Set(smallFolded.map(d => d.id))] },
      sizeBands: sizeBands(details), details: details.map(item => ({ id: item.id, ...item })) };
  });
  const comparisons = STAR_KEYS.map((key, index) => {
    const items = valid.map(row => ({ id: row.id, official: row.comparison?.[key]?.official ?? null,
      replay: row.comparison?.[key]?.replay ?? null, previous: row.comparison?.[key]?.previous ?? null,
      growth: row.comparison?.[key]?.growth ?? null }));
    const comparable = items.filter(item => Number.isFinite(item.official) && Number.isFinite(item.replay));
    const diffs = comparable.map(item => item.official - item.replay);
    const abs = diffs.map(Math.abs);
    const exact = comparable.filter(item => Object.is(item.official, item.replay)).length;
    const shownMatch = comparable.filter(item => shown(item.official) === shown(item.replay)).length;
    const growthDiffLarger = items.filter(item => Number.isFinite(item.official) && Number.isFinite(item.replay) && Number.isFinite(item.growth) && Math.abs(item.official - item.replay) > Math.abs(item.growth)).length;
    const belowPrevious = items.filter(item => Number.isFinite(item.official) && Number.isFinite(item.previous) && item.official < item.previous).length;
    return { key, values: items, count: items.length, comparable: comparable.length, notComparable: items.length - comparable.length,
      exact: { count: exact, denominator: comparable.length, rate: comparable.length ? exact / comparable.length : null },
      displayTwoDecimals: { count: shownMatch, denominator: comparable.length, rate: comparable.length ? shownMatch / comparable.length : null },
      positiveDifference: diffs.filter(x => x > 0).length, negativeDifference: diffs.filter(x => x < 0).length,
      absoluteDifference: { median: median(abs), p90: percentile(abs, .9), p95: percentile(abs, .95), p99: percentile(abs, .99), max: abs.length ? Math.max(...abs) : null },
      officialDifferenceExceedsGrowth: { count: growthDiffLarger, denominator: items.length },
      officialBelowPreviousReplay: { count: belowPrevious, denominator: items.filter(item => Number.isFinite(item.official) && Number.isFinite(item.previous)).length } };
  });
  return { revisionMismatch: valid.filter(row => row.revisionMismatch).length, initial, comparisons };
}
function distribution(values) {
  const xs = values.filter(Number.isFinite);
  return { count: xs.length, min: xs.length ? Math.min(...xs) : null, median: median(xs), p90: percentile(xs, .9), max: xs.length ? Math.max(...xs) : null };
}
function sizeBands(detailRows) {
  const bands = [{ name: '0-19', min: 0, max: 19 }, { name: '20-99', min: 20, max: 99 }, { name: '100+', min: 100, max: Infinity }];
  return bands.map(band => {
    const records = detailRows.flatMap(item => item.details.map((d, slot) => ({ id: item.id, slot, d })))
      .filter(({ d }) => d.totalCharts >= band.min && d.totalCharts <= band.max);
    return { ...band, sampleCount: records.length, users: new Set(records.map(x => x.id)).size,
      changedStartCount: records.filter(x => x.d.startChanged).length,
      days: distribution(records.map(x => x.d.firstDate == null || x.d.startDate == null ? null : (Date.parse(`${String(x.d.startDate).slice(0,4)}-${String(x.d.startDate).slice(4,6)}-${String(x.d.startDate).slice(6,8)}T00:00:00Z`) - Date.parse(`${String(x.d.firstDate).slice(0,4)}-${String(x.d.firstDate).slice(4,6)}-${String(x.d.firstDate).slice(6,8)}T00:00:00Z`)) / 86400000)) };
  });
}

async function fetchCached(cache, url, { force = false, gate } = {}) {
  const key = resourceFile(cache, url);
  if (!force && await exists(key)) return fs.readFile(key);
  await mkdir(path.dirname(key));
  for (let attempt = 0; attempt < 6; attempt++) {
    await gate.acquire?.();
    try {
      await gate();
      const response = await fetch(url);
      if (response.status === 429 || response.status >= 500) {
        const raw = response.headers.get('retry-after');
        const wait = raw && /^\d+(\.\d+)?$/.test(raw) ? Number(raw) * 1000 : Math.min(30000, 1000 * 2 ** attempt);
        console.warn(`HTTP ${response.status}; ${wait}ms 대기: ${url}`);
        gate.defer?.(wait);
        try { await response.arrayBuffer(); } catch { /* 응답 본문 폐기 */ }
        if (attempt === 5) throw new Error(`GET ${url} HTTP ${response.status}`);
        await new Promise(resolve => setTimeout(resolve, wait));
        continue;
      }
      if (!response.ok) throw new Error(`GET ${url} HTTP ${response.status}`);
      const bytes = Buffer.from(await response.arrayBuffer());
      await fs.writeFile(key, bytes);
      return bytes;
    } finally { gate.release?.(); }
  }
  throw new Error(`GET ${url} retry limit reached`);
}

async function fetchAll(options) {
  await mkdir(options.cache);
  let nextAt = 0, blockedUntil = 0, requestTail = Promise.resolve(), inFlight = 0;
  const waitForSlot = async () => { while (inFlight >= 8) await new Promise(resolve => setTimeout(resolve, 5)); inFlight++; };
  const gate = () => {
    const turn = requestTail.then(async () => {
      const wait = Math.max(nextAt, blockedUntil) - Date.now();
      if (wait > 0) await new Promise(resolve => setTimeout(resolve, wait));
      nextAt = Date.now() + 50;
    });
    requestTail = turn.catch(() => {});
    return turn;
  };
  gate.defer = ms => { if (Number.isFinite(ms) && ms > 0) blockedUntil = Math.max(blockedUntil, Date.now() + ms); };
  gate.acquire = waitForSlot;
  gate.release = () => { inFlight = Math.max(0, inFlight - 1); };
  const getBytes = url => fetchCached(options.cache, url, { gate });
  const getJson = async url => JSON.parse((await getBytes(url)).toString('utf8'));
  const list = await getJson(URLS.users);
  if (!Array.isArray(list)) throw new Error('users-list.json 배열 아님');
  const ids = [...new Set(list.map(row => row?.iidx_id).filter(isId))].sort()
    .filter(id => !options.only || options.only.includes(id)).slice(0, options.limit);
  await getBytes(URLS.songs);
  const failures = [];
  let cursor = 0;
  await Promise.all(Array.from({ length: Math.min(8, ids.length) }, async () => {
    while (cursor < ids.length) {
      const id = ids[cursor++];
      for (const [kind, url] of [['user', URLS.user(id)], ['hist', URLS.hist(id)]]) {
        try {
          const bytes = await getBytes(url), target = kind === 'user' ? userFile(options.cache, id) : histFile(options.cache, id);
          await mkdir(path.dirname(target)); await fs.writeFile(target, bytes);
        } catch (error) { failures.push({ id, kind, reason: String(error?.message || error) }); console.error(`fetch 실패 ${id} ${kind}: ${error.message}`); }
      }
    }
  }));
  const { loadPersonaResources } = await import('./persona-lib.mjs');
  const resourceStarted = Date.now();
  const R = await loadPersonaResources({ official: true, handDiff: false,
    fetch: async (url, init) => {
      const bytes = await getBytes(url);
      return new Response(bytes, { status: 200, headers: { 'content-type': String(url).endsWith('.json') ? 'application/json' : 'application/javascript' } });
    } });
  await Promise.all(SHELF_FILES.map(file => getBytes(SHELF_URLS[file])));
  await fs.writeFile(path.join(options.cache, 'fetch-manifest.json'), JSON.stringify({ ids, failures, officialResourceMs: Date.now() - resourceStarted, resources: 'cached by queryless URL hash' }, null, 2));
  console.log(`fetch 완료: users=${ids.length}, 실패=${failures.length}, 공식자료 초기화=${Date.now() - resourceStarted}ms`);
}

async function loadCache(cache) {
  const list = JSON.parse(await fs.readFile(resourceFile(cache, URLS.users), 'utf8'));
  const songs = JSON.parse(await fs.readFile(resourceFile(cache, URLS.songs), 'utf8'));
  if (!Array.isArray(list) || !Array.isArray(songs)) throw new Error('캐시 users-list/songs 형식 오류');
  return { list, songs };
}

async function dry(options) {
  const { list, songs } = await loadCache(options.cache);
  let ids = [...new Set(list.map(row => row?.iidx_id).filter(isId))].sort();
  if (options.only) ids = ids.filter(id => options.only.includes(id));
  ids = ids.slice(0, options.limit);
  await mkdir(options.out);
  const results = new Array(ids.length); let next = 0, complete = 0;
  const childCount = Math.min(options.procs, Math.max(1, ids.length));
  const started = Date.now();
  const childPath = fileURLToPath(import.meta.url);
  const workers = Array.from({ length: childCount }, () => new Promise((resolve, reject) => {
    const child = fork(childPath, [], { env: { ...process.env, GROWTH_CHILD: '1' }, serialization: 'advanced' });
    let busy = false, dead = false, active = null;
    const assign = () => {
      if (dead) return;
      if (next >= ids.length) { if (!busy) child.send({ type: 'stop' }); return; }
      const index = next++, id = ids[index]; busy = true;
      active = { index, id };
      child.send({ type: 'run', index, id, cache: options.cache, songs, dailyCheck: options.dailyCheck?.includes(id) });
    };
    child.on('message', message => {
      if (message.type !== 'result') return;
      results[message.index] = message.result; busy = false; active = null; complete++;
      if (message.result.status !== 'ok') console.error(`dry 실패 ${message.result.id}: ${message.result.reason}`);
      else if (complete % 25 === 0) console.log(`dry 진행 ${complete}/${ids.length}`);
      assign();
    });
    child.on('exit', (code, signal) => {
      dead = true;
      if (busy && active) results[active.index] = { id: active.id, status: 'child-error', reason: signal ? `자식 종료 signal=${signal}` : `자식 종료 code=${code}` };
      resolve();
    });
    child.on('error', error => { dead = true; reject(error); });
    child.once('spawn', assign);
  }));
  await Promise.all(workers);
  for (let index = 0; index < ids.length; index++) if (!results[index]) results[index] = { id: ids[index], status: 'error', reason: '자식이 결과를 반환하지 않음' };
  const elapsedMs = Date.now() - started;
  const report = { version: 1, formula: GROWTH_FORMULA, createdAt: new Date().toISOString(), source: { cache: options.cache, users: ids.length },
    timing: { elapsedMs, processCount: childCount,
      officialResourceInitMsPerProcess: results.filter(row => row.resourceInitMs != null).map(row => ({ id: row.id, ms: row.resourceInitMs })),
      maxRssKbPerProcess: results.filter(row => row.maxRssKb != null).map(row => ({ id: row.id, kb: row.maxRssKb })),
      largestObservedChildRssKb: Math.max(0, ...results.map(row => row.maxRssKb || 0)),
      possibleConcurrentRssUpperKb: Math.max(0, ...results.map(row => row.maxRssKb || 0)) * childCount,
      processScaleComparison: [4, 8, 12, 16].map(requested => ({ requested, actualWorkers: Math.min(requested, ids.length),
        usersPerSecond: null, maxRssKb: null, measured: requested === childCount ? 'limited-sample-run' : false })),
      perUser: results.map(row => ({ id: row.id, ms: row.calculationMs ?? null, calculationCount: row.calculationCount ?? 0 })) },
    results, summary: summarizeGrowthRows(results) };
  await fs.writeFile(path.join(options.out, 'growth-report.json'), JSON.stringify(report, null, 2));
  console.log(`dry 완료: ${results.filter(row => row.status === 'ok').length}/${ids.length}, revision 불일치=${report.summary.revisionMismatch}, ${elapsedMs}ms, 자식=${childCount}, 관측 최대 자식 RSS=${(report.timing.largestObservedChildRssKb / 1024).toFixed(1)}MiB, 동시 RSS 상한=${(report.timing.possibleConcurrentRssUpperKb / 1024).toFixed(1)}MiB; 4/8/12/16 처리량 비교는 전체 규모 측정 필요`);
}

async function childRun(message) {
  const { id, cache, songs } = message;
  const result = { id, status: 'error', reason: null, calculationCount: 0, calculationMs: null, revisionMismatch: false };
  try {
    const [userBytes, histBytes] = await Promise.all([fs.readFile(userFile(cache, id)), fs.readFile(histFile(cache, id))]);
    const userDoc = JSON.parse(userBytes.toString('utf8')), histRows = JSON.parse(histBytes.toString('utf8'));
    if (String(userDoc?.user?.iidx_id) !== id || !Array.isArray(histRows)) throw new Error('입력 사용자 정체성 또는 hist 형식 오류');
    const revision = digest(histBytes), sourceRevision = userDoc.histRevision ?? null;
    result.revisionMismatch = sourceRevision != null && sourceRevision !== revision;
    const { R, ms: resourceInitMs } = await getChildResources(cache);
    result.resourceInitMs = resourceInitMs;
    result.maxRssKb = process.resourceUsage().maxRSS;
    const { historyInputs } = await import('./persona-lib.mjs');
    const { calculateOfficialScores, computeOfficialSpResult, computeOfficialDpResult } = await import('./official-score.mjs');
    const { attachArrange, chartsFromGridRows } = await import('./persona-lib.mjs');
    const environment = /^[A-Za-z]/.test(id) ? 'INF' : 'AC';
    const built = await getGrowthShelf(cache, environment, songs, R);
    const started = Date.now();
    const first = replayGrowth({ id, histRows, songs, arrange: [], R, revision, shelf: built, historyInputsFn: historyInputs, calculateFn: calculateOfficialScores });
    result.calculationMs = Date.now() - started; result.calculationCount = first.calculationCount;
    const fixed = findInitialLoad({ histRows, options: { minCharts: 100, ratio: 1, maxCharts: 100, windowDays: 28 } });
    const prior = userDoc.growth ?? null;
    const comparison = Object.fromEntries(STAR_KEYS.map((key, index) => {
      const official = userDoc.user[key] ?? null;
      const modePoints = first.growth.points.map(point => [point[0], point[index + 1]]).filter(point => point[1] != null);
      const replay = modePoints.at(-1)?.[1] ?? null;
      const previous = modePoints.at(-2)?.[1] ?? null;
      return [key, { official, replay, previous, growth: Number.isFinite(replay) && Number.isFinite(modePoints[0]?.[1]) ? replay - modePoints[0][1] : null }];
    }));
    const validMonthCounts = starts => [1, 0].map(style => {
      const startDate = starts[style === 1 ? 0 : 1];
      return new Set(histRows.filter(row => row?.[7] === style && row?.[4] !== -10 && dateNumber(row?.[6] ?? row?.[5]) != null
        && (startDate == null || dateNumber(row?.[6] ?? row?.[5]) > startDate)).map(row => Math.floor(dateNumber(row?.[6] ?? row?.[5]) / 100))).size;
    });
    const alignedPoints = alignGrowthPoints({ points: first.growth.points, star: userDoc.user.star, spStar: userDoc.user.sp_star });
    const targetMonths = alignedPoints.map(point => point[0]);
    const finiteSp = alignedPoints.filter(point => typeof point[2] === 'number' && Number.isFinite(point[2]));
    const fallingMonths = finiteSp.slice(1).filter((point, index) => point[2] < finiteSp[index][2]).map(point => point[0]);
    const finiteDp = alignedPoints.filter(point => typeof point[1] === 'number' && Number.isFinite(point[1]));
    const fallingDpMonths = finiteDp.slice(1).filter((point, index) => {
      const current = first.dpRawByMonth.get(point[0]), previous = first.dpRawByMonth.get(finiteDp[index][0]);
      return Number.isFinite(current) && Number.isFinite(previous) && current < previous;
    }).map(point => point[0]);
    const dpPrepared = prepareFreshGrowth({ id, histRows, start: first.growth.start, shelf: built, songs, points: alignedPoints, targetMonths: fallingDpMonths, mode: 'dp' });
    const prepared = prepareFreshGrowth({ id, histRows, start: first.growth.start, shelf: built, songs, points: alignedPoints, targetMonths: fallingMonths });
    const alignedGrowth = { ...first.growth, points: alignedPoints,
      months: applyFreshGrowth({ months: applyFreshGrowth({ months: first.growth.months, prepared: dpPrepared, targetMonths, mode: 'dp',
        starOf: rows => computeOfficialDpResult(chartsFromGridRows(attachArrange(rows, []), R.textageMeta), R).er?.ereterStar }), prepared, targetMonths,
        starOf: rows => computeOfficialSpResult(rows, R).star }) };
    result.status = 'ok'; result.growth = alignedGrowth; result.initialData = [
      { id, start: first.initial.start, validMonthCounts: validMonthCounts(first.initial.start), onePointAfterInitial: validMonthCounts(first.initial.start).map(count => count === 1), details: first.initial.details.map((d, slot) => ({ ...d, startChanged: JSON.stringify(d.startDate) !== JSON.stringify(fixed.details[slot].startDate) })) },
      { id, start: fixed.start, validMonthCounts: validMonthCounts(fixed.start), onePointAfterInitial: validMonthCounts(fixed.start).map(count => count === 1), details: fixed.details.map((d, slot) => ({ ...d, startChanged: JSON.stringify(d.startDate) !== JSON.stringify(first.initial.details[slot].startDate) })) },
    ];
    result.initial = first.initial; result.fixedInitial = fixed; result.comparison = comparison;
    if (message.dailyCheck) {
      let dailyPrevious = null, dailyCount = 0;
      const dailyByMonth = new Map();
      const dailyRows = histRows.filter(row => row?.[4] !== -10 && dateNumber(row?.[6] ?? row?.[5]) != null);
      const days = [...new Set(dailyRows.map(row => dateNumber(row?.[6] ?? row?.[5])))].sort((a, b) => a - b);
      for (const day of days) {
        const prefix = dailyRows.filter(row => dateNumber(row?.[6] ?? row?.[5]) <= day);
        const inputs = historyInputs(id, prefix, songs, [], R);
        const calculated = calculateOfficialScores({ id, inputs, R, previousUser: dailyPrevious, previousOsPattern: undefined, includeOsPattern: false });
        dailyPrevious = calculated.userFields; dailyCount++;
        const month = Math.floor(day / 100);
        const values = dailyByMonth.get(month) || [null, null];
        const dayRows = dailyRows.filter(row => dateNumber(row?.[6] ?? row?.[5]) === day);
        if (dayRows.some(row => row[7] === 1) && (first.initial.start[0] == null || day >= first.initial.start[0])) values[0] = calculated.userFields.star;
        if (dayRows.some(row => row[7] === 0) && (first.initial.start[1] == null || day >= first.initial.start[1])) values[1] = calculated.userFields.sp_star;
        dailyByMonth.set(month, values);
      }
      const comparisons = first.growth.points.map(point => {
        const daily = dailyByMonth.get(point[0]) || null;
        return { month: point[0], monthly: point.slice(1), daily, difference: daily ? point.slice(1).map((value, index) => value == null ? null : value - daily[index]) : null,
          comparable: Boolean(daily && point.slice(1).every((value, index) => value == null || Number.isFinite(daily[index]))) };
      });
      result.dailyCheck = { requested: true, calculationCount: dailyCount, comparisons };
    }
    result.originalBytes = userBytes.length; result.growthDocumentBytes = jsonBytes({ ...userDoc, growth: alignedGrowth }).length;
    result.byteDelta = result.growthDocumentBytes - result.originalBytes;
    result.source = { histSha256: revision, userHistRevision: sourceRevision, revisionMatch: !result.revisionMismatch,
      identityMatch: String(userDoc.user.iidx_id) === id, official: Object.fromEntries(STAR_KEYS.map(key => [key, userDoc.user[key] ?? null])), existingGrowth: prior };
  } catch (error) { result.reason = String(error?.message || error); }
  return result;
}

let childResourcesPromise;
const growthShelfPromises = new Map();
function getGrowthShelf(cache, environment, songs, R) {
  if (!growthShelfPromises.has(environment)) growthShelfPromises.set(environment, (async () => {
    const shelfData = {};
    for (const name of SHELF_FILES) shelfData[name] = JSON.parse(await fs.readFile(resourceFile(cache, SHELF_URLS[name]), 'utf8'));
    const generated = await import('./growth-shelf.mjs');
    if (typeof generated.buildGrowthShelf !== 'function') throw new TypeError('growth-shelf.mjs buildGrowthShelf export missing');
    return generated.buildGrowthShelf({ environment, songs, textageMeta: R.textageMeta, ratingData: R.ratingJson, zasaData: R.zasaData,
      spTier12: shelfData['sp-tier-12.json'], spFallback: shelfData['sp-fallback-tier.json'],
      overrides: shelfData['shelf-overrides.json'], serviceStatus: shelfData['service-status.json'] });
  })());
  return growthShelfPromises.get(environment);
}

function getChildResources(cache) {
  return childResourcesPromise ??= (async () => {
    const started = Date.now();
    const resources = await cachedResourceFetch(cache);
    const { loadPersonaResources } = await import('./persona-lib.mjs');
    const R = await loadPersonaResources({ official: true, handDiff: false, fetch: resources });
    return { R, ms: Date.now() - started };
  })();
}

async function cachedResourceFetch(cache) {
  return async url => {
    const file = resourceFile(cache, String(url));
    if (!await exists(file)) throw new Error(`공식자료 캐시 누락: ${new URL(String(url)).origin + new URL(String(url)).pathname}`);
    const bytes = await fs.readFile(file);
    return new Response(bytes, { status: 200, headers: { 'content-type': String(url).endsWith('.json') ? 'application/json' : 'application/javascript' } });
  };
}

async function summarize(options) {
  const file = path.join(options.out, 'growth-report.json');
  const report = JSON.parse(await fs.readFile(file, 'utf8'));
  report.summary = summarizeGrowthRows(report.results);
  await fs.writeFile(file, JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report.summary, null, 2));
}

async function writeReport(options) {
  const report = JSON.parse(await fs.readFile(path.join(options.out, 'growth-report.json'), 'utf8'));
  const clientModule = await import('./r2-client.mjs');
  let client;
  // Cloudflare API 제한은 계정 전체 공용이라 운영 업로드가 막히지 않게 초당 3건으로 묶는다.
  const requestGate = clientModule.createRequestGate({ intervalMs: 334, recheckDefer: true });
  try { client = clientModule.conditionalR2Client({ account: process.env.CLOUDFLARE_ACCOUNT_ID, token: process.env.CLOUDFLARE_R2_TOKEN || process.env.CLOUDFLARE_API_TOKEN, rawBytes: true, requestGate }); }
  catch {
    for (const row of report.results) if (row.status === 'ok') row.write = 'auth-missing';
    const counts = summarizeWriteResults(report.results);
    await fs.writeFile(path.join(options.out, 'growth-write-report.json'), JSON.stringify({ results: report.results, summary: counts }, null, 2));
    console.log(`growth 저장 결과: ${JSON.stringify(counts)}`); process.exitCode = 1; return;
  }
  let next = 0;
  const worker = async () => { while (next < report.results.length) {
    const row = report.results[next++];
    if (row.status !== 'ok' || row.revisionMismatch) { row.write = row.revisionMismatch ? 'revision-mismatch' : 'not-success'; continue; }
    if (report.formula !== GROWTH_FORMULA || row.growth?.v !== 1 || row.growth?.formula !== GROWTH_FORMULA
      || row.growth?.rev !== row.source?.histSha256 || row.source?.identityMatch !== true) { row.write = 'report-validation-mismatch'; continue; }
    try {
      const hist = await client.read(`hist/${row.id}.json`);
      if (!hist) { row.write = 'hist-missing'; continue; }
      if (digest(hist.bytes) !== row.growth.rev) { row.write = 'hist-mismatch'; continue; }
      const current = await client.read(`user/${row.id}.json`);
      if (!current) { row.write = 'latest-missing'; continue; }
      const latest = JSON.parse(current.body);
      const expected = row.source;
      if (String(latest?.user?.iidx_id) !== row.id || (latest.histRevision ?? null) !== (expected.userHistRevision ?? null) || STAR_KEYS.some(key => !Object.is(latest.user?.[key] ?? null, expected.official[key])) || JSON.stringify(latest.growth ?? null) !== JSON.stringify(expected.existingGrowth ?? null)) { row.write = 'validation-mismatch'; continue; }
      latest.growth = row.growth;
      try { await client.put(`user/${row.id}.json`, JSON.stringify(latest), current.etag); row.write = 'updated'; }
      catch (error) { row.write = /HTTP 412\b/.test(String(error?.message || error)) ? 'etag-conflict' : `put-error: ${error.message}`; }
    } catch (error) { row.write = `read-error: ${error.message}`; }
  } };
  await Promise.all(Array.from({ length: Math.min(options.writeConcurrency, report.results.length) }, worker));
  const counts = summarizeWriteResults(report.results);
  report.writeSummary = counts;
  await fs.writeFile(path.join(options.out, 'growth-write-report.json'), JSON.stringify({ results: report.results, summary: counts }, null, 2));
  console.log(`growth 저장 결과: ${JSON.stringify(counts)}`);
  if (Object.keys(counts).some(key => key !== 'updated' && key !== 'not-success')) process.exitCode = 1;
}

const summarizeWriteResults = results => Object.fromEntries([...new Set(results.map(row => row.write || 'not-attempted'))]
  .map(key => [key, results.filter(row => (row.write || 'not-attempted') === key).length]));

export async function main(args = process.argv.slice(2)) {
  if (process.env.GROWTH_CHILD === '1') {
    process.on('message', async message => {
      if (message.type === 'stop') { process.disconnect(); return; }
      const result = await childRun(message); process.send({ type: 'result', index: message.index, result });
    });
    return;
  }
  const options = parseArgs(args);
  if (options.mode === 'fetch') return fetchAll(options);
  if (options.mode === 'dry') return dry(options);
  if (options.mode === 'summarize') return summarize(options);
  return writeReport(options);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main().catch(error => { console.error(error.stack || error); process.exitCode = 1; });
