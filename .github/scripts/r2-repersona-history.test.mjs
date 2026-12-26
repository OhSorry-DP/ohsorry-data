import test from 'node:test';
import assert from 'node:assert/strict';
import { mergeScoreHistory } from './score-history.mjs';
import { createSongMaster, historyInputs } from './persona-lib.mjs';
import { personaFields, updateSinglePersona, historyPersonaFields, guardedSlowUserPut, runHistoryBatch } from './r2-repersona.mjs';

const id = '12345678';
const h34 = [101, 3, 6, 1800, 34, '2026-10-21T01:02:03.123456+00:00', '2026-10-21', 1, 20, 1000];
const late33 = [101, 3, 4, 1900, 33, '2026-10-22T01:02:03.123457+00:00', '2026-10-22', 1, 18, 1000];
const sp34 = [101, 3, 4, 1500, 34, '2026-10-21T01:02:03.123456+00:00', '2026-10-21', 0, 10, 1000];
const song = { song_id: 101, title: 'TEST', textage_song_id: 'test', series_no: 34, ac: true, legen: false };
const meta = { songs: { test: { title: 'TEST', notes: { DA: 1000, SA: 1000 }, levels: { DA: 12, SA: 12 } } } };
const spReach = { keyboard: { avg: {}, peak: {}, meta: { avg: {}, peak: {} } }, scratch: { avg: {}, peak: {}, meta: { avg: {}, peak: {} } }, bands: {} };
const baseData = () => ({ user: { iidx_id: id, dj_name: 'OLD', star: 1, native_star: 2, r_star: 3,
  sp_cpi: 4, sp_star: 5, sp_r_star: 6, sp_r_star_model_id: 'old', sp_r_star_formula_version: 1 },
  dp: [{ old: 'dp' }], sp: [{ old: 'sp' }], plays: 77, date: 'kept', persona: { p: 1 },
  spPersona: { s: 1 }, spReachNps: { old: true }, reachNps: { n: 1 }, osPattern: [{ play_style: 1, notes: 1 }] });

function officialResources(capture = {}) {
  return { textageMeta: meta, ratingJson: { ratings: {}, rateStar: { scale: 1 }, spRateStar: {} },
    ereterData: { charts: [], players: {} }, cpiData: [], norm: value => value,
    featScores: {}, spFeatScores: {},
    onlyOSR2eLib: { inferEreter(charts) { capture.dpCharts = charts; return { ereterStar: 8, ohsorryStar: 9 }; } },
    userRateStarLib: { inferUserRStar(charts) { capture.rCharts = charts; return { rStar: 10 }; } },
    spSkillLib: { computeSpStarGuarded() { return { cpiInt: 11, star: 12, starRounded: 12 }; } },
    spUserRateStarLib: { inferSpUserRStar(rows, _seed, opts) {
      capture.spCalls = (capture.spCalls || 0) + 1;
      capture.spRows = rows; capture.prevSp = opts.prev;
      return capture.spFew ? { status: 'few_plays', modelId: 'model-new', formulaVersion: 2 }
        : { status: 'ok', rStar: 13, modelId: 'model-new', formulaVersion: 2 };
    } },
    patternScoreKernelLib: { computePatternScoreKernel(rows) {
      capture.featureRows = rows;
      return { matched: 1, vec: { NOTES: capture.osNotes ?? 2 } };
    } } };
}
const historyEngine = (capture) => ({ historyInputs, personaFor(_charts, _R, user) { capture.personaUser = user; return { from: 'hist' }; },
  spPersonaFor() { return { sp: 'hist' }; }, reachNpsFor(charts) { capture.reachCharts = charts; return { count: charts.length }; },
  spReachNpsFor(charts) { capture.spReachCharts = charts; return capture.spReachFailure ? { ok: false } : { ok: true, value: spReach }; } });
const officialFields = (R, capture, data = baseData(), rows = [h34, late33]) =>
  historyPersonaFields(id, data, rows, [song], [], R, historyEngine(capture));

function makeClient(data, histRows = [h34, late33], etag = '"e1"') {
  const reads = [], puts = [];
  return { reads, puts,
    async read(key) {
      reads.push(key);
      if (key === `user/${id}.json`) return { body: JSON.stringify(data), etag };
      if (key === `hist/${id}.json`) return histRows === null ? null : { body: JSON.stringify(histRows), etag: '"hist-e1"' };
      return null;
    },
    async put(key, body, condition) { puts.push({ key, data: JSON.parse(body), condition }); } };
}

function makeS3(data, conflictStatuses = []) {
  let current = structuredClone(data), puts = 0, gets = 0;
  return { state: () => ({ current, puts, gets }), async request(key, init) {
    assert.equal(key, `user/${id}.json`);
    if (init.method === 'GET') { gets++; return new Response(JSON.stringify(current), { headers: { etag: `"s${gets}"` } }); }
    puts++;
    if (conflictStatuses.length) return new Response('', { status: conflictStatuses.shift() });
    assert.equal(init.headers['If-Match'], `"s${gets}"`);
    current = JSON.parse(init.body);
    return new Response('', { status: 200 });
  } };
}

test('공식 계산은 병합 hist grid의 늦은 33 EX와 lamp를 사용하고 user dp를 읽지 않는다', () => {
  const histRows = mergeScoreHistory([h34], [late33]);
  const capture = {}, R = officialResources(capture);
  const data = baseData();
  const fields = officialFields(R, capture, data, histRows);
  assert.equal(histRows.length, 2);
  assert.deepEqual(capture.dpCharts.map(({ exScore, lampNum, noteCount }) => ({ exScore, lampNum, noteCount })),
    [{ exScore: 1900, lampNum: 6, noteCount: 1000 }]);
  assert.equal(capture.dpCharts[0].missCount, 18);
  assert.deepEqual(fields.persona, { from: 'hist' });
  assert.deepEqual(fields.reachNps, { count: 1 });
  assert.deepEqual(data.dp, [{ old: 'dp' }]);
});

test('단일 grid와 history persona 경로는 같은 grid·plays·songMaster를 personaFor에 전달한다', () => {
  const plays = [{ timestamp: '2026-10-22T01:02:03Z', song_id: '101', title: 'TEST', difficulty: 'DPA', notes: '1000',
    ex_score: '1800', pgreat: '900', great: '0', miss_count: '20', clear_lamp: '6', dj_rate_pct: '90', dj_rank: 'A',
    judge_16: '900 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0', settings_p1_11: '0 0 0 0 0 0 0 0 0 0 0',
    settings_p2_11: '', battle_flag: '0', gauge_p1_w77: '', gauge_p2_w78: '', source: 'playdata' }];
  const grid = historyInputs(id, [h34, late33], [song], [], { textageMeta: meta }).dpCharts;
  const analysisOpts = { iidxId: 'INF123', songMaster: createSongMaster([song], meta), patternsMap: {}, normFn: value => value };
  const seen = [];
  const personaFor = (...args) => { seen.push(args); return { chartCount: args[0].length, playCount: args[3].length }; };
  const singleEngine = { attachArrange: rows => rows, chartsFromGridRows: () => grid, spChartsFromGridRows: () => [],
    personaFor, spPersonaFor: () => null };
  const single = personaFields({ user: { iidx_id: 'INF123' }, dp: [], sp: [] }, { textageMeta: meta },
    new Map([[song.song_id, song]]), [], singleEngine, grid, plays, analysisOpts);
  const historyEngine = { historyInputs, personaFor, spPersonaFor: () => null, reachNpsFor: () => null };
  const history = historyPersonaFields('INF123', baseData(), [h34, late33], [song], [], officialResources(), historyEngine, plays, analysisOpts);
  assert.deepEqual(seen[0][0], seen[1][0]);
  assert.deepEqual(seen[0][3], seen[1][3]);
  assert.deepEqual(seen[0][4], seen[1][4]);
  assert.deepEqual(single.persona, history.persona);
});

test('첫 412 후 user와 hist를 재읽고 새 user 원본과 1950 hist로 재계산한다', async () => {
  const first = baseData();
  const second = { ...baseData(), user: { ...baseData().user, dj_name: 'NEW' }, dp: [{ stale: 1 }], sp: [{ stale: 2 }], plays: 99, date: 'new-date' };
  const oldRows = [h34, late33], freshRows = [h34, [101, 3, 6, 1950, 33, late33[5], late33[6], 1, 17, 1000]];
  const reads = [], writes = [];
  let round = 0;
  const client = { async read(key) {
    reads.push(key);
    if (key === `user/${id}.json`) return round++ === 0 ? { body: JSON.stringify(first), etag: '"u1"' } : { body: JSON.stringify(second), etag: '"u2"' };
    if (key === `hist/${id}.json`) return { body: JSON.stringify(round <= 1 ? oldRows : freshRows), etag: '"h"' };
  }, async put(_key, body, etag) {
    writes.push({ data: JSON.parse(body), etag });
    if (writes.length === 1) throw new Error('HTTP 412');
  } };
  const seen = [];
  const result = await updateSinglePersona(id, { client, official: true, calculate: async (data, { histRows }) => {
    seen.push({ name: data.user.dj_name, dp: data.dp, sp: data.sp, plays: data.plays, date: data.date,
      best: Math.max(...histRows.map(row => row[3])) });
    return { persona: { name: data.user.dj_name }, userFields: {}, osPattern: data.osPattern, reachNps: data.reachNps };
  } });
  assert.deepEqual(result, { updated: true });
  assert.deepEqual(seen.map(x => [x.name, x.best]), [['OLD', 1900], ['NEW', 1950]]);
  assert.deepEqual(seen[1].dp, [{ stale: 1 }]); assert.deepEqual(seen[1].sp, [{ stale: 2 }]);
  assert.equal(seen[1].plays, 99); assert.equal(seen[1].date, 'new-date');
  assert.deepEqual(writes.map(x => x.etag), ['"u1"', '"u2"']);
  assert.deepEqual(reads, [`user/${id}.json`, `hist/${id}.json`, `user/${id}.json`, `hist/${id}.json`]);
});

test('두 번 412면 재시도 후 중단하고 다른 PUT 오류는 전달한다', async () => {
  for (const failure of ['HTTP 412', 'HTTP 403', 'HTTP 500']) {
    const client = makeClient(baseData()); let puts = 0;
    client.put = async () => { puts++; throw new Error(failure); };
    const calculate = async () => ({ persona: { next: true } });
    if (failure === 'HTTP 412') {
      const warn = console.warn; console.warn = () => {};
      try { assert.deepEqual(await updateSinglePersona(id, { client, official: true, calculate }), { conflicted: true }); }
      finally { console.warn = warn; }
      assert.equal(puts, 2);
    } else {
      await assert.rejects(updateSinglePersona(id, { client, official: true, calculate }), new RegExp(failure.replace(' ', ' ')));
      assert.equal(puts, 1);
    }
  }
});

test('persona 불변이어도 공식 tuple, 모델명, osPattern과 reachNps 변화는 PUT하고 few_plays tuple도 반영한다', async () => {
  const data = baseData(), capture = {}, R = officialResources(capture);
  const fields = officialFields(R, capture, data);
  let client = makeClient(data);
  assert.deepEqual(await updateSinglePersona(id, { client, official: true, calculate: async () => ({ persona: data.persona,
    spPersona: data.spPersona, ...fields }) }), { updated: true });
  assert.equal(client.puts.length, 1);

  client = makeClient(data);
  assert.deepEqual(await updateSinglePersona(id, { client, official: true, calculate: async () => ({ persona: data.persona,
    spPersona: data.spPersona, reachNps: data.reachNps, userFields: { star: data.user.star, native_star: data.user.native_star,
      r_star: data.user.r_star, sp_cpi: data.user.sp_cpi, sp_star: data.user.sp_star, sp_r_star: data.user.sp_r_star,
      sp_r_star_model_id: data.user.sp_r_star_model_id, sp_r_star_formula_version: data.user.sp_r_star_formula_version }, osPattern: data.osPattern }) }),
  { unchanged: true });
  assert.equal(client.puts.length, 0);

  const noSpCapture = {}, noSp = officialFields(officialResources(noSpCapture), noSpCapture, data, [h34, late33]);
  assert.equal(noSpCapture.spCalls || 0, 0);
  assert.deepEqual({ rStar: noSp.userFields.sp_r_star, model: noSp.userFields.sp_r_star_model_id,
    formula: noSp.userFields.sp_r_star_formula_version }, { rStar: 6, model: 'old', formula: 1 });

  const fewCapture = { spFew: true }, fewR = officialResources(fewCapture);
  const few = officialFields(fewR, fewCapture, data, [h34, late33, sp34]);
  assert.equal(fewCapture.spCalls, 1);
  assert.equal(fewCapture.spRows.length, 1);
  assert.deepEqual(few.userFields, { star: 8, native_star: 9, r_star: 10, sp_cpi: 11, sp_star: 12,
    sp_r_star: null, sp_r_star_model_id: 'model-new', sp_r_star_formula_version: 2 });
  client = makeClient(data);
  assert.deepEqual(await updateSinglePersona(id, { client, official: true, calculate: async () => ({
    persona: data.persona, spPersona: data.spPersona, ...few,
  }) }), { updated: true });
  assert.equal(client.puts.length, 1);
  assert.equal(client.puts[0].data.user.sp_r_star, null);
  assert.equal(client.puts[0].data.user.sp_r_star_model_id, 'model-new');
  assert.equal(client.puts[0].data.user.sp_r_star_formula_version, 2);
});

test('hist 부재, JSON·배열·identity·timestamp 오류는 PUT 없이 실패하고 빈 hist는 허용한다', async () => {
  const cases = [
    { hist: null, error: /hist missing/ },
    { hist: '{bad', error: /hist JSON invalid/ },
    { hist: JSON.stringify({ history: [] }), error: /hist must be an array/ },
    { hist: JSON.stringify([[...h34.slice(0, 5), 'bad-date', ...h34.slice(6)]]), error: /timestamp/ },
  ];
  for (const item of cases) {
    const client = makeClient(baseData());
    client.read = async key => key.startsWith('user/') ? { body: JSON.stringify(baseData()), etag: '"u"' }
      : item.hist === null ? null : { body: item.hist, etag: '"h"' };
    await assert.rejects(updateSinglePersona(id, { client, official: true, calculate: async () => ({}) }), item.error);
    assert.equal(client.puts.length, 0);
  }
  const mismatch = makeClient(baseData());
  mismatch.read = async key => key.startsWith('user/')
    ? { body: JSON.stringify({ ...baseData(), user: { iidx_id: '87654321' } }), etag: '"u"' }
    : { body: '[]', etag: '"h"' };
  await assert.rejects(updateSinglePersona(id, { client: mismatch, official: true, calculate: async () => ({}) }), /identity mismatch/);
  assert.equal(mismatch.puts.length, 0);
  const empty = makeClient(baseData(), []);
  assert.deepEqual(await updateSinglePersona(id, { client: empty, official: true, calculate: async (_data, { histRows }) => {
    assert.deepEqual(histRows, []); return {};
  } }), { unchanged: true });
});

test('legacy는 hist를 읽지 않고 기존 calculate 인자를 유지하며 dry는 PUT하지 않는다', async () => {
  const data = baseData();
  let histReads = 0, argsSeen, legacyPuts = 0, dryPuts = 0;
  const client = { async read(key) {
    if (key.startsWith('hist/')) histReads++;
    return { body: JSON.stringify(data), etag: '"u"' };
  }, async put() { legacyPuts++; } };
  assert.deepEqual(await updateSinglePersona(id, { client, calculate: async (...args) => {
    argsSeen = args; return { persona: { legacy: true }, spPersona: null };
  } }), { updated: true });
  assert.equal(histReads, 0); assert.equal(argsSeen.length, 1); assert.equal(legacyPuts, 1);
  const dryClient = makeClient(data); dryClient.put = async () => { dryPuts++; };
  assert.deepEqual(await updateSinglePersona(id, { client: dryClient, official: true, dry: true,
    calculate: async () => ({ persona: { dry: true } }) }), { dry: true, changed: true });
  assert.equal(dryPuts, 0);
  assert.deepEqual(await updateSinglePersona(id, { client: dryClient, official: true, dry: true,
    calculate: async () => ({}) }), { dry: true, changed: false });
});

test('GUARD OFF는 기존 본문과 PUT 횟수 및 ETag를 유지한다', async () => {
  const old = process.env.FAST_DUMP_LIGHT_GUARD;
  delete process.env.FAST_DUMP_LIGHT_GUARD;
  try {
    const data = baseData(), client = makeClient(data);
    assert.deepEqual(await updateSinglePersona(id, { client, calculate: async () => ({ persona: { next: 1 } }) }), { updated: true });
    assert.equal(client.puts.length, 1);
    assert.equal(client.puts[0].condition, '"e1"');
    assert.equal(client.puts[0].data.persona.next, 1);
  } finally { if (old === undefined) delete process.env.FAST_DUMP_LIGHT_GUARD; else process.env.FAST_DUMP_LIGHT_GUARD = old; }
});

test('GUARD ON S3 If-Match PUT은 최신 fast4와 generation 및 미지 필드를 보존한다', async () => {
  const old = process.env.FAST_DUMP_LIGHT_GUARD; process.env.FAST_DUMP_LIGHT_GUARD = '1';
  try {
    const local = baseData(), latest = { ...baseData(), dp: [{ newest: 1 }], sp: [{ newest: 2 }],
      dpRecent: [3], spRecent: [4], fastGeneration: '9', unknown: { retained: true } };
    const s3 = makeS3(latest), client = makeClient(local);
    assert.deepEqual(await updateSinglePersona(id, { client, s3, official: true, calculate: async () => ({ persona: { fresh: true } }) }), { updated: true });
    const { current, puts } = s3.state();
    for (const key of ['dp', 'sp', 'dpRecent', 'spRecent', 'fastGeneration']) assert.deepEqual(current[key], latest[key]);
    assert.deepEqual(current.unknown, { retained: true }); assert.deepEqual(current.persona, { fresh: true });
    assert.equal(puts, 1);
  } finally { if (old === undefined) delete process.env.FAST_DUMP_LIGHT_GUARD; else process.env.FAST_DUMP_LIGHT_GUARD = old; }
});

test('GUARD ON S3 CAS는 412 두 번 뒤 최신 원본 재병합 후 성공한다', async () => {
  const old = process.env.FAST_DUMP_LIGHT_GUARD; process.env.FAST_DUMP_LIGHT_GUARD = '1';
  try {
    const data = baseData(), s3 = makeS3(data, [412, 412]);
    assert.equal(await guardedSlowUserPut({ client: null, key: `user/${id}.json`, source: {}, local: { ...data, persona: { next: 1 } }, s3 }), true);
    assert.deepEqual(s3.state().current.persona, { next: 1 });
    assert.equal(s3.state().gets, 3); assert.equal(s3.state().puts, 3);
  } finally { if (old === undefined) delete process.env.FAST_DUMP_LIGHT_GUARD; else process.env.FAST_DUMP_LIGHT_GUARD = old; }
});

test('GUARD ON S3 CAS 412 세 번이면 실패하고 무조건 PUT은 없다', async () => {
  const old = process.env.FAST_DUMP_LIGHT_GUARD; process.env.FAST_DUMP_LIGHT_GUARD = '1';
  try {
    const data = baseData(), s3 = makeS3(data, [412, 412, 412]);
    assert.equal(await guardedSlowUserPut({ client: null, key: `user/${id}.json`, source: {}, local: { ...data, persona: { next: 1 } }, s3 }), false);
    assert.equal(s3.state().gets, 3); assert.equal(s3.state().puts, 3);
  } finally { if (old === undefined) delete process.env.FAST_DUMP_LIGHT_GUARD; else process.env.FAST_DUMP_LIGHT_GUARD = old; }
});

test('official=false light guard는 412 뒤 persona와 성장 값을 함께 조건부 저장한다', async () => {
  const old = process.env.FAST_DUMP_LIGHT_GUARD; process.env.FAST_DUMP_LIGHT_GUARD = '1';
  try {
    const data = baseData(), s3 = makeS3(data, [412]), client = makeClient(data);
    const growth = { v: 1, formula: 'test', rev: 'a'.repeat(64), points: [[202610, 3, 4]] };
    const result = await updateSinglePersona(id, { client, s3, growthUpdate: async () => growth,
      calculate: async () => ({ persona: { next: true } }) });
    assert.deepEqual(result, { updated: true });
    assert.deepEqual(s3.state().current.persona, { next: true });
    assert.deepEqual(s3.state().current.growth, growth);
    assert.equal(s3.state().puts, 2);
  } finally { if (old === undefined) delete process.env.FAST_DUMP_LIGHT_GUARD; else process.env.FAST_DUMP_LIGHT_GUARD = old; }
});

test('light guard 비교 대상이 달라지면 최신 user 기준으로 persona와 성장을 다시 계산한다', async () => {
  const oldGuard = process.env.FAST_DUMP_LIGHT_GUARD; process.env.FAST_DUMP_LIGHT_GUARD = '1';
  try {
    const oldData = baseData(), latestData = { ...baseData(), user: { ...baseData().user, star: 22 }, growth: { rev: 'newer' } };
    let userReads = 0, calculations = 0, growthCalculations = 0;
    const client = { puts: [], async read(key) {
      if (key.startsWith('user/')) return { body: JSON.stringify(++userReads === 1 ? oldData : latestData), etag: `"u${userReads}"` };
      if (key.startsWith('hist/')) return { body: JSON.stringify([h34]), etag: '"h"' };
      return null;
    }, async put(key, body, etag) { this.puts.push({ key, body: JSON.parse(body), etag }); } };
    const s3 = makeS3(latestData), nextGrowth = { rev: 'fresh', points: [[202610, 22, 5]] };
    const result = await updateSinglePersona(id, { client, s3,
      calculate: async data => { calculations++; return { persona: { starSeen: data.user.star } }; },
      growthUpdate: async data => { growthCalculations++; return { ...nextGrowth, rev: `rev-${data.user.star}` }; } });
    assert.deepEqual(result, { updated: true });
    assert.equal(calculations, 2); assert.equal(growthCalculations, 2);
    assert.deepEqual(s3.state().current.persona, { starSeen: 22 });
    assert.deepEqual(s3.state().current.growth, { ...nextGrowth, rev: 'rev-22' });
    assert.equal(s3.state().puts, 1);
  } finally { if (oldGuard === undefined) delete process.env.FAST_DUMP_LIGHT_GUARD; else process.env.FAST_DUMP_LIGHT_GUARD = oldGuard; }
});

test('official=false hist 부재와 성장 계산 실패는 persona 저장을 막지 않고 기존 growth를 보존한다', async () => {
  for (const growthFailure of ['missing', 'calculate']) {
    const data = { ...baseData(), growth: { rev: 'old', points: [] } };
    const client = makeClient(data, growthFailure === 'missing' ? null : [h34]);
    const result = await updateSinglePersona(id, { client,
      growthUpdate: async () => { if (growthFailure === 'calculate') throw new Error('계산 실패'); return null; },
      calculate: async () => ({ persona: { saved: true } }) });
    assert.deepEqual(result, { updated: true });
    assert.deepEqual(client.puts[0].data.growth, data.growth);
    assert.deepEqual(client.puts[0].data.persona, { saved: true });
  }
});

test('pending growth replay 표시는 강제 재생 성공 후 캡처한 필드만 ETag 조건부 제거한다', async () => {
  const data = { ...baseData(), growth: { rev: 'old', months: [[202610, ['reuse']]] } };
  const pending = { generation: '9', growthReplayGeneration: '12', keep: { value: 1 } };
  const client = makeClient(data);
  let pendingReads = 0, forceReplay;
  const originalRead = client.read.bind(client), originalPut = client.put.bind(client);
  client.read = async key => key === `pending/${id}.json`
    ? (++pendingReads, { body: JSON.stringify(pending), etag: '"pending-12"' }) : originalRead(key);
  client.put = async (key, body, etag) => {
    if (key === `pending/${id}.json`) {
      assert.equal(etag, '"pending-12"');
      const saved = JSON.parse(body);
      assert.deepEqual(saved, { generation: '9', keep: { value: 1 } });
      return;
    }
    return originalPut(key, body, etag);
  };
  const result = await updateSinglePersona(id, { client, calculate: async () => ({ persona: { replayed: true } }),
    growthUpdate: async (_data, args) => { forceReplay = args.forceReplay; return { rev: 'full-replay', months: [[202610, ['fresh']]] }; } });
  assert.deepEqual(result, { updated: true });
  assert.equal(forceReplay, true); assert.equal(pendingReads, 2);
  assert.deepEqual(client.puts[0].data.growth, { rev: 'full-replay', months: [[202610, ['fresh']]] });
});

test('pending 읽기 실패·손상·404는 표시 없음으로 확정하지 않고 일반 growth 갱신을 보존한다', async () => {
  for (const mode of ['missing', 'read-failure', 'corrupt']) {
    const data = { ...baseData(), growth: { rev: 'old' } }, client = makeClient(data);
    const read = client.read.bind(client);
    client.read = async key => {
      if (key !== `pending/${id}.json`) return read(key);
      if (mode === 'missing') return null;
      if (mode === 'read-failure') throw new Error('temporary pending read failure');
      return { body: '{bad', etag: '"p"' };
    };
    let forceReplay;
    const result = await updateSinglePersona(id, { client, calculate: async () => ({ persona: { updated: mode } }),
      growthUpdate: async (_data, args) => { forceReplay = args.forceReplay; return { rev: 'normal' }; } });
    assert.deepEqual(result, { updated: true });
    assert.equal(forceReplay, false);
    assert.equal(client.puts[0].data.growth.rev, 'normal');
    assert.equal(client.puts.some(item => item.key === `pending/${id}.json`), false);
  }
});

test('growth replay·user 저장·pending 조건부 PUT 실패 또는 새 generation 경쟁은 표시를 유지한다', async () => {
  for (const failure of ['growth', 'user-put', 'pending-put', 'generation-changed']) {
    const data = baseData(), client = makeClient(data);
    let pendingReads = 0;
    client.read = async key => {
      if (key === `pending/${id}.json`) {
        pendingReads++;
        const generation = failure === 'generation-changed' && pendingReads > 1 ? '14' : '13';
        return { body: JSON.stringify({ generation: '2', growthReplayGeneration: generation }), etag: `"p${pendingReads}"` };
      }
      if (key === `user/${id}.json`) return { body: JSON.stringify(data), etag: '"u"' };
      if (key === `hist/${id}.json`) return { body: JSON.stringify([h34]), etag: '"h"' };
      return null;
    };
    const basePut = client.put.bind(client);
    client.put = async (key, body, etag) => {
      if (key === `user/${id}.json` && failure === 'user-put') throw new Error('conditional user PUT failed');
      if (key === `pending/${id}.json` && failure === 'pending-put') throw new Error('conditional pending PUT failed');
      return basePut(key, body, etag);
    };
    await assert.rejects(updateSinglePersona(id, { client, calculate: async () => ({ persona: { attempted: true } }),
      growthUpdate: async () => { if (failure === 'growth') throw new Error('replay failed'); return { rev: 'replayed' }; } }),
    failure === 'growth' ? /replay failed/ : failure === 'user-put' ? /conditional user PUT failed/
      : failure === 'pending-put' ? /conditional pending PUT failed/ : /generation changed/);
    assert.equal(client.puts.some(item => item.key === `pending/${id}.json`), false);
  }
});

test('history batch는 표시 있는 유저의 실패를 수집하고 뒤 유저 계산도 계속한다', async () => {
  const oldCode = process.exitCode;
  const first = id, second = '87654321';
  const reads = [], puts = [];
  const client = {
    async read(key) {
      reads.push(key);
      const userId = key.split('/')[1]?.split('.')[0];
      if (key.startsWith('user/')) return { body: JSON.stringify({ ...baseData(), user: { ...baseData().user, iidx_id: userId } }), etag: `"u-${userId}"` };
      if (key.startsWith('hist/')) return { body: JSON.stringify([h34, late33]), etag: `"h-${userId}"` };
      if (key.startsWith('pending/')) return { body: JSON.stringify({ growthReplayGeneration: userId === first ? '21' : '22' }), etag: `"p-${userId}"` };
      return null;
    },
    async put(key, body, etag) { puts.push({ key, body: JSON.parse(body), etag }); },
  };
  const reached = [];
  try {
    const results = await runHistoryBatch({ ids: [first, second], client, R: officialResources(), songs: [song],
      engine: historyEngine({}), arrangeFor: async () => [], concurrency: 1,
      growthUpdateFor: async (userId, _data, args) => {
        reached.push(userId); assert.equal(args.forceReplay, true);
        if (userId === first) throw new Error('first replay failure');
        return { rev: 'full' };
      } });
    assert.equal(results[0].error.message, 'first replay failure');
    assert.equal(results[1].updated, true);
    assert.deepEqual(reached, [first, second]);
    assert.equal(puts.some(item => item.key === `pending/${first}.json`), false);
    assert.equal(puts.some(item => item.key === `pending/${second}.json`), true);
  } finally { process.exitCode = oldCode; }
});

test('표시 없는 history batch는 유저당 pending 한 번만 읽고 growth 계산을 추가하지 않는다', async () => {
  const client = makeClient(baseData());
  let growthCalls = 0;
  const results = await runHistoryBatch({ ids: [id], client, R: officialResources(), songs: [song],
    engine: historyEngine({}), arrangeFor: async () => [], concurrency: 1,
    growthUpdateFor: async () => { growthCalls++; return { rev: 'unexpected' }; } });
  assert.equal(results[0].updated, true);
  assert.equal(client.reads.filter(key => key === `pending/${id}.json`).length, 1);
  assert.equal(growthCalls, 0);
});

test('GUARD ON 배치 경로도 공유 S3 CAS 함수를 사용한다', async () => {
  const old = process.env.FAST_DUMP_LIGHT_GUARD; process.env.FAST_DUMP_LIGHT_GUARD = '1';
  try {
    const h = makeClient(baseData()), s3 = makeS3(baseData());
    const r = await runHistoryBatch({ ids: [id], client: h, s3, R: officialResources(), songs: [song],
      engine: historyEngine({}), arrangeFor: async () => [], concurrency: 1 });
    assert.equal(r[0].updated, true); assert.equal(s3.state().puts, 1);
  } finally { if (old === undefined) delete process.env.FAST_DUMP_LIGHT_GUARD; else process.env.FAST_DUMP_LIGHT_GUARD = old; }
});

test('GUARD ON S3 자격 누락은 유저 실패이며 REST PUT fallback을 하지 않는다', async () => {
  const old = process.env.FAST_DUMP_LIGHT_GUARD, access = process.env.R2_ACCESS_KEY_ID, secret = process.env.R2_SECRET_ACCESS_KEY;
  process.env.FAST_DUMP_LIGHT_GUARD = '1'; delete process.env.R2_ACCESS_KEY_ID; delete process.env.R2_SECRET_ACCESS_KEY;
  try {
    const data = baseData(), client = makeClient(data);
    assert.deepEqual(await updateSinglePersona(id, { client, calculate: async () => ({ persona: { next: 1 } }) }), { conflicted: true });
    assert.equal(client.puts.length, 0);
  } finally {
    if (old === undefined) delete process.env.FAST_DUMP_LIGHT_GUARD; else process.env.FAST_DUMP_LIGHT_GUARD = old;
    if (access === undefined) delete process.env.R2_ACCESS_KEY_ID; else process.env.R2_ACCESS_KEY_ID = access;
    if (secret === undefined) delete process.env.R2_SECRET_ACCESS_KEY; else process.env.R2_SECRET_ACCESS_KEY = secret;
  }
});

test('hist guard only preserves verified revision and fast fields', async () => {
  const old = process.env.FAST_DUMP_HIST_GUARD;
  process.env.FAST_DUMP_HIST_GUARD = '1';
  try {
    const local = { ...baseData(), fastGeneration: '8', histRevision: 'a'.repeat(64), persona: { new: true } };
    const latest = { ...baseData(), dp: [{ newest: 1 }], sp: [{ newest: 2 }],
      dpRecent: [3], spRecent: [4], fastGeneration: '9', histRevision: 'b'.repeat(64), unknown: { retained: true } };
    const s3 = makeS3(latest), client = makeClient(local);
    assert.deepEqual(await updateSinglePersona(id, { client, s3, official: true, calculate: async () => ({ persona: { fresh: true } }) }), { updated: true });
    const { current } = s3.state();
    for (const key of ['dp', 'sp', 'dpRecent', 'spRecent', 'fastGeneration']) assert.deepEqual(current[key], latest[key]);
    assert.equal(current.histRevision, 'b'.repeat(64));
    assert.deepEqual(current.unknown, { retained: true }); assert.deepEqual(current.persona, { fresh: true });
  } finally { if (old === undefined) delete process.env.FAST_DUMP_HIST_GUARD; else process.env.FAST_DUMP_HIST_GUARD = old; }
});

test('hist guard CAS rebases after 412', async () => {
  const old = process.env.FAST_DUMP_HIST_GUARD;
  process.env.FAST_DUMP_HIST_GUARD = '1';
  try {
    const data = baseData();
    const s3State = { current: { ...data }, puts: 0, gets: 0 };
    const s3 = {
      async request(key, init) {
        assert.equal(key, `user/${id}.json`);
        if (init.method === 'GET') {
          s3State.gets++;
          if (s3State.gets === 1) return new Response(JSON.stringify(s3State.current), { headers: { etag: '"s1"' } });
          s3State.current.fastGeneration = '10';
          s3State.current.histRevision = 'c'.repeat(64);
          return new Response(JSON.stringify(s3State.current), { headers: { etag: '"s2"' } });
        }
        s3State.puts++;
        if (s3State.puts === 1) return new Response('', { status: 412 });
        assert.equal(init.headers['If-Match'], '"s2"');
        s3State.current = JSON.parse(init.body);
        return new Response('', { status: 200 });
      },
    };
    const client = makeClient(data);
    assert.deepEqual(await updateSinglePersona(id, { client, s3, official: true, calculate: async () => ({ persona: { next: 1 } }) }), { updated: true });
    assert.equal(s3State.gets, 2); assert.equal(s3State.puts, 2);
  } finally { if (old === undefined) delete process.env.FAST_DUMP_HIST_GUARD; else process.env.FAST_DUMP_HIST_GUARD = old; }
});

test('hist guard failure never uses REST fallback', async () => {
  const old = process.env.FAST_DUMP_HIST_GUARD;
  process.env.FAST_DUMP_HIST_GUARD = '1';
  try {
    for (const failure of ['403', '500', 'throw', 'weak-etag']) {
      const data = baseData();
      const s3 = {
        async request(key, init) {
          if (init.method === 'GET') {
            if (failure === 'weak-etag') return new Response(JSON.stringify(data), { headers: { etag: 'W/"weak"' } });
            if (failure === 'throw') throw new Error('network error');
            return new Response('', { status: Number(failure) });
          }
          throw new Error('unexpected PUT when failure=' + failure);
        },
      };
      const client = makeClient(data);
      assert.deepEqual(await updateSinglePersona(id, { client, s3, official: true, calculate: async () => ({ persona: { next: 1 } }) }), { conflicted: true });
      assert.equal(client.puts.length, 0);
    }
  } finally { if (old === undefined) delete process.env.FAST_DUMP_HIST_GUARD; else process.env.FAST_DUMP_HIST_GUARD = old; }
});

test('hist guard contention stops after three attempts', async () => {
  const old = process.env.FAST_DUMP_HIST_GUARD;
  process.env.FAST_DUMP_HIST_GUARD = '1';
  try {
    const data = baseData();
    const s3 = {
      gets: 0, puts: 0,
      async request(key, init) {
        if (init.method === 'GET') { this.gets++; return new Response(JSON.stringify(data), { headers: { etag: `"s${this.gets}"` } }); }
        this.puts++;
        return new Response('', { status: 412 });
      },
    };
    assert.equal(await guardedSlowUserPut({ client: null, key: `user/${id}.json`, source: {}, local: { ...data, persona: { next: 1 } }, s3 }), false);
    assert.equal(s3.gets, 3); assert.equal(s3.puts, 3);
  } finally { if (old === undefined) delete process.env.FAST_DUMP_HIST_GUARD; else process.env.FAST_DUMP_HIST_GUARD = old; }
});

test('both guards OFF preserve original bytes and IO', async () => {
  const old = process.env.FAST_DUMP_LIGHT_GUARD, hist = process.env.FAST_DUMP_HIST_GUARD;
  delete process.env.FAST_DUMP_LIGHT_GUARD;
  delete process.env.FAST_DUMP_HIST_GUARD;
  try {
    const data = baseData(), client = makeClient(data);
    assert.deepEqual(await updateSinglePersona(id, { client, calculate: async () => ({ persona: { next: 1 } }) }), { updated: true });
    assert.equal(client.puts.length, 1);
    assert.equal(client.puts[0].condition, '"e1"');
    assert.equal(client.puts[0].data.persona.next, 1);
    assert.deepEqual(client.puts[0].data.dp, data.dp);
  } finally {
    if (old === undefined) delete process.env.FAST_DUMP_LIGHT_GUARD; else process.env.FAST_DUMP_LIGHT_GUARD = old;
    if (hist === undefined) delete process.env.FAST_DUMP_HIST_GUARD; else process.env.FAST_DUMP_HIST_GUARD = hist;
  }
});

test('hist guard covers default and official entry paths', async () => {
  const old = process.env.FAST_DUMP_HIST_GUARD;
  process.env.FAST_DUMP_HIST_GUARD = '1';
  try {
    const data = baseData(), s3 = makeS3(data);
    const h = makeClient(data);
    const r = await runHistoryBatch({ ids: [id], client: h, s3, R: officialResources(), songs: [song],
      engine: historyEngine({}), arrangeFor: async () => [], concurrency: 1, dry: false });
    assert.equal(r[0].updated, true); assert.equal(s3.state().puts, 1);
    const dryS3 = makeS3(data);
    const dryR = await runHistoryBatch({ ids: [id], client: makeClient(data), s3: dryS3, R: officialResources(), songs: [song],
      engine: historyEngine({}), arrangeFor: async () => [], concurrency: 1, dry: true });
    assert.equal(dryR[0].dry, true); assert.equal(dryS3.state().puts, 0);
  } finally { if (old === undefined) delete process.env.FAST_DUMP_HIST_GUARD; else process.env.FAST_DUMP_HIST_GUARD = old; }
});

test('SP reach NPS official snapshot, batch, preserve, and dry behavior', async () => {
  const data = baseData(), capture = {}, R = officialResources(capture);
  const fields = officialFields(R, capture, data);
  assert.deepEqual(fields.spReachNps, spReach);
  const changedClient = makeClient(data);
  assert.deepEqual(await updateSinglePersona(id, { client: changedClient, official: true, calculate: async () => ({ ...fields }) }), { updated: true });
  assert.deepEqual(changedClient.puts[0].data.spReachNps, spReach);
  const sameData = { ...data, persona: fields.persona, spPersona: fields.spPersona, spReachNps: spReach,
    reachNps: fields.reachNps, osPattern: fields.osPattern, user: { ...data.user, ...fields.userFields } };
  const sameClient = makeClient(sameData);
  assert.deepEqual(await updateSinglePersona(id, { client: sameClient, official: true, calculate: async () => ({ ...fields }) }), { unchanged: true });
  assert.equal(sameClient.puts.length, 0);
  const absent = { ...data }; delete absent.spReachNps;
  const failedCapture = { spReachFailure: true };
  const failed = officialFields(officialResources(failedCapture), failedCapture, absent);
  assert.equal(Object.hasOwn(failed, 'spReachNps'), false);
  const preservedClient = makeClient(absent);
  assert.deepEqual(await updateSinglePersona(id, { client: preservedClient, official: true,
    calculate: async () => ({ ...failed, persona: { progressed: true } }) }), { updated: true });
  assert.equal(Object.hasOwn(preservedClient.puts[0].data, 'spReachNps'), false);
  assert.deepEqual(preservedClient.puts[0].data.persona, { progressed: true });
  const batchClient = makeClient(baseData());
  const batch = await runHistoryBatch({ ids: [id], client: batchClient, R, songs: [song], engine: historyEngine({}), arrangeFor: async () => [], concurrency: 1 });
  assert.equal(batch[0].updated, true); assert.deepEqual(batchClient.puts[0].data.spReachNps, spReach);
  const dryClient = makeClient(baseData()); let dryPuts = 0; dryClient.put = async () => { dryPuts++; };
  const dry = await runHistoryBatch({ ids: [id], client: dryClient, R, songs: [song], engine: historyEngine({}), arrangeFor: async () => [], concurrency: 1, dry: true });
  assert.equal(dry[0].dry, true); assert.equal(dry[0].changed, true); assert.equal(dryPuts, 0);
});
