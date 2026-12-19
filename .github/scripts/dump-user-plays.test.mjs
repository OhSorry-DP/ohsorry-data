import assert from 'node:assert/strict';
import test from 'node:test';

const playRow = (timestamp, title) => ({ timestamp, song_id: '101', title, difficulty: 'DPA', notes: '10', ex_score: '10',
  pgreat: '5', great: '0', miss_count: '1', clear_lamp: '4', dj_rate_pct: '50', dj_rank: 'A',
  judge_16: '5 0 5 0 0 0 0 0 0 0 0 0 0 0 0 0', settings_p1_11: '0 0 0 0 0 0 0 0 0 0 0',
  settings_p2_11: '', battle_flag: '0', gauge_p1_w77: '', gauge_p2_w78: '', source: 'playdata' });
const plays = { v: 1, plays: [playRow('2026-10-20T00:00:00Z', '오래된 한글'), playRow('2026-10-21T00:00:00Z', '새 판 "quoted"')] };
const baseUser = {
  iidx_id: 'tester', dj_name: '한글 이름', star: 1, r_star: 2, ereter_star: 3,
  sp_rank: 4, dp_rank: 5, date: '2026-10-14', native_star: 6, sp_cpi: 7, sp_star: 8,
  sp_r_star: 12, sp_r_star_model_id: 'model-sp', sp_r_star_formula_version: 'sp-v1',
};

process.env.SUPABASE_URL = 'https://supabase.invalid';
process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-key';
process.env.CLOUDFLARE_R2_TOKEN = 'test-r2-token';

const { dumpUser, fetchUserHist, histProbe, updateHistFile, prepareOfficialHistory, HIST_COLS } = await import('./dump-user.mjs');
const { loadPlaysDocument, validatePlaysDocument } = await import('./persona-lib.mjs');
const { validatePlaysDocument: validateWebPlaysDocument } = await import('../../../ohSorryWeb/functions/api/me/plays.js');

assert.equal(validateWebPlaysDocument(plays), true);
assert.equal(validatePlaysDocument(plays), true);

async function run(user, { id = 'tester', r2, deferPersona = true, previous = baseUser } = {}) {
  const originalFetch = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (url, options = {}) => {
    const target = String(url);
    calls.push({ target, options });
    if (target.includes('/rest/v1/users?')) return response([user]);
    if (target.includes('/rest/v1/user_radars?')) return response([]);
    if (target.includes('/rest/v1/user_ohsorry_radars?')) return response([]);
    if (target.includes('/rest/v1/rpc/make_grid_data')) return response([]);
    if (target.includes('/rest/v1/rpc/make_update_history')) return response([]);
    if (target.includes('/rest/v1/chart_arrange?')) return response([], { 'content-range': '*/0' });
    if (target.includes('/r2/buckets/ohsorry-data/objects/user/tester.json')) {
      return textResponse(JSON.stringify({ user: { ...baseUser, plays } }));
    }
    throw new Error(`Unexpected network request: ${target}`);
  };
  try {
    const result = await dumpUser(id, { textageMeta: {} }, { deferPersona, r2 });
    return { result, calls };
  } finally {
    globalThis.fetch = originalFetch;
  }
}

function response(value, headers = {}) {
  return { ok: true, json: async () => value, headers: { get: (name) => headers[name.toLowerCase()] ?? headers[name] ?? null } };
}

function textResponse(value, headers = {}) {
  return { ok: true, status: 200, text: async () => value, headers: { get: (name) => headers[name.toLowerCase()] ?? headers[name] ?? null } };
}

test('dumpUser no longer selects frozen users.plays', async () => {
  const { result, calls } = await run({ ...baseUser });
  const usersRequest = calls.find(({ target }) => target.includes('/rest/v1/users?'));
  assert.ok(usersRequest, 'users REST request was made');
  const select = usersRequest.target.match(/[?&]select=([^&]*)/)[1];
  const cols = select.split(',');
  assert.equal(cols.includes('plays'), false);
  assert.equal(cols.at(-1), 'sp_r_star_formula_version');
  assert.equal(Object.hasOwn(result.user, 'plays'), false);
  assert.deepEqual(result.user, baseUser);
  assert.equal(calls.some(({ options }) => options.method === 'PUT'), false);
});

test('dumpUser는 INF에서만 plays를 읽고 부재 시 기존 grid persona 경로를 사용한다', async () => {
  for (const id of ['INF123', '12345678']) {
    const keys = [];
    const r2 = { read: async (key) => {
      keys.push(key);
      if (key === `user/${id}.json`) return { body: JSON.stringify({ user: baseUser, dp: [], sp: [] }) };
      if (key === `plays/${id}.json`) return null;
      throw new Error(`Unexpected R2 read: ${key}`);
    } };
    await run({ ...baseUser }, { id, r2, deferPersona: false });
    assert.equal(keys.filter((key) => key === `plays/${id}.json`).length, id.startsWith('INF') ? 1 : 0);
  }
});

test('plays R2 장애는 기존 persona를 보존한다', async () => {
  const previous = { ...baseUser, persona: { head: '기존 persona' } };
  const r2 = { read: async (key) => {
    if (key === 'user/INF123.json') return { body: JSON.stringify({ user: previous, persona: previous.persona, dp: [], sp: [] }) };
    if (key === 'plays/INF123.json') throw new Error('R2 offline');
    throw new Error(`Unexpected R2 read: ${key}`);
  } };
  const { result } = await run({ ...baseUser }, { id: 'INF123', r2, deferPersona: false, previous });
  assert.deepEqual(result.persona, previous.persona);
});

test('dumpUser preserves absent plays as absent', async () => {
  const { result } = await run({ ...baseUser });
  assert.deepEqual(result.user, baseUser);
  assert.equal(Object.hasOwn(result.user, 'plays'), false);
});

test('plays 로더는 R2 부재·장애·손상을 구분하고 INF가 아니면 조회하지 않는다', async () => {
  const row = {
    timestamp: '2026-10-22T01:02:03Z', song_id: '101', title: 'TEST', difficulty: 'DPA', notes: '10', ex_score: '10',
    pgreat: '5', great: '0', miss_count: '1', clear_lamp: '4', dj_rate_pct: '50', dj_rank: 'A',
    judge_16: '5 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0', settings_p1_11: '0 0 0 0 0 0 0 0 0 0 0',
    settings_p2_11: '', battle_flag: '0', gauge_p1_w77: '', gauge_p2_w78: '', source: 'playdata',
  };
  const document = { v: 1, plays: [row] };
  assert.equal(validateWebPlaysDocument(document), true);
  assert.equal(validatePlaysDocument(document), true);
  let calls = 0;
  const absent = await loadPlaysDocument('INF123', { read: async (key) => { calls += 1; assert.equal(key, 'plays/INF123.json'); return null; } });
  assert.deepEqual(absent, { plays: [], absent: true });
  await assert.rejects(loadPlaysDocument('INF123', { read: async () => { throw new Error('R2 offline'); } }), /R2 offline/);
  await assert.rejects(loadPlaysDocument('INF123', { read: async () => ({ body: '{' }) }), /JSON 손상/);
  await assert.rejects(loadPlaysDocument('INF123', { read: async () => ({ body: JSON.stringify([row]) }) }), /계약 위반/);
  assert.deepEqual(await loadPlaysDocument('12345678', { read: async () => { calls += 1; throw new Error('must not read'); } }), { plays: [], absent: true });
  assert.equal(calls, 1);
});

test('hist fetch and both probes exclude DBR with the same filter', async () => {
  const originalFetch = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (url, options = {}) => {
    const target = String(url); calls.push({ target, options });
    if (options.headers?.Prefer) return response([], { 'content-range': '0-0/0' });
    return response([]);
  };
  try {
    await fetchUserHist('tester');
    await histProbe('tester');
  } finally { globalThis.fetch = originalFetch; }
  const scores = calls.map(({ target }) => target).filter((target) => target.includes('/rest/v1/scores?'));
  assert.equal(scores.length, 3);
  for (const target of scores) assert.match(target, /played_version=neq\.\-10/);
});

function histRow(version) {
  const row = Array(HIST_COLS.length).fill(null);
  row[0] = 1; row[1] = 0; row[HIST_COLS.indexOf('played_version')] = version;
  row[HIST_COLS.indexOf('date')] = '2026-10-14T00:00:00Z';
  return row;
}

async function runHistUpdate(previous, incoming) {
  const fs = await import('node:fs');
  const os = await import('node:os');
  const path = await import('node:path');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hist-retire-'));
  const file = path.join(dir, 'hist.json');
  fs.writeFileSync(file, JSON.stringify(previous));
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url, options = {}) => {
    const target = String(url);
    if (options.headers?.Prefer) return response([], { 'content-range': '0-0/0' });
    if (target.includes('select=date')) return response([]);
    if (target.includes('select=' + HIST_COLS.join(','))) return response(incoming.map((r) => Object.fromEntries(HIST_COLS.map((c, i) => [c, r[i]]))));
    throw new Error(`Unexpected network request: ${target}`);
  };
  try { return { result: await updateHistFile('tester', file), file, fs }; }
  catch (error) { return { error, file, fs }; }
  finally { globalThis.fetch = originalFetch; }
}

test('mixed old hist is rebuilt without DBR rows', async () => {
  const previous = [histRow(1), histRow(-10)];
  const incoming = [histRow(1)];
  const { result, file, fs } = await runHistUpdate(previous, incoming);
  assert.equal(result.rebuilt, true);
  assert.deepEqual(JSON.parse(fs.readFileSync(file, 'utf8')), incoming);
});

test('DBR-only previous hist may transition to an empty array', async () => {
  const { result, file, fs } = await runHistUpdate([histRow(-10)], []);
  assert.equal(result.rows, 0);
  assert.deepEqual(JSON.parse(fs.readFileSync(file, 'utf8')), []);
});

test('previous non-DBR hist still rejects a drop to zero rows', async () => {
  const { error } = await runHistUpdate([histRow(1)], []);
  assert.match(error.message, /hist 급감/);
});

const scoreRestRow = {
  score_id: 101, song_id: 1000, diff: 3, lamp: 4, ex_score: 1234, played_version: 33,
  date: '2026-10-22T01:02:03.123456+00:00', date_kst: '2026-10-22', play_style: 1, bp: null, note_count: 1500,
};
const scoreHistRow = [1000, 3, 4, 1234, 33, scoreRestRow.date, '2026-10-22', 1, null, 1500];

async function withPrepare(value, fn) {
  const oldValue = process.env.SCORE_BUFFER_PREPARE;
  if (value === undefined) delete process.env.SCORE_BUFFER_PREPARE;
  else process.env.SCORE_BUFFER_PREPARE = value;
  try { return await fn(); }
  finally {
    if (oldValue === undefined) delete process.env.SCORE_BUFFER_PREPARE;
    else process.env.SCORE_BUFFER_PREPARE = oldValue;
  }
}

async function withHistFile(initial, fn) {
  const fs = await import('node:fs');
  const os = await import('node:os');
  const path = await import('node:path');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'prepared-hist-'));
  const file = path.join(dir, 'hist.json');
  if (initial !== undefined) fs.writeFileSync(file, JSON.stringify(initial));
  try { return await fn({ fs, file }); }
  finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

test('default mode skips full score fetch when probe matches', async () => withPrepare(undefined, async () => {
  const originalFetch = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (url, options = {}) => {
    const target = String(url); calls.push({ target, options });
    if (options.headers?.Prefer) return response([], { 'content-range': '0-0/1' });
    if (target.includes('select=date')) return response([{ date: scoreRestRow.date }]);
    throw new Error(`Unexpected request: ${target}`);
  };
  try {
    await withHistFile([scoreHistRow], async ({ file }) => {
      const result = await updateHistFile('tester', file);
      assert.equal(result.rebuilt, false);
    });
    assert.equal(calls.some(({ target }) => /select=score_id,/.test(target)), false);
    assert.equal(calls.filter(({ target }) => target.includes('/r2/')).length, 0);
  } finally { globalThis.fetch = originalFetch; }
}));

test('prepare mode fetches score ids and writes ten-column hist rows', async () => withPrepare('1', async () => {
  const originalFetch = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (url) => {
    const target = String(url); calls.push(target);
    if (target.includes('/rest/v1/scores?')) return response([{ ...scoreRestRow, iidx_id: 'tester' }]);
    throw new Error(`Unexpected request: ${target}`);
  };
  try {
    await withHistFile(undefined, async ({ fs, file }) => {
      const r2 = r2Mock({ existingHistBytes: Buffer.from('[]') });
      const result = await prepareOfficialHistory('tester', undefined, { histFile: file, r2 });
      assert.deepEqual(result.restRows, [{ ...scoreRestRow, iidx_id: 'tester' }]);
      assert.deepEqual(JSON.parse(fs.readFileSync(file, 'utf8')), [scoreHistRow]);
      assert.equal(calls.length, 1);
      assert.match(calls[0], /select=score_id,iidx_id,song_id,diff,lamp,ex_score,played_version,date,date_kst,play_style,bp,note_count/);
      assert.match(calls[0], /played_version=neq\.\-10/);
    });
  } finally { globalThis.fetch = originalFetch; }
}));

function r2Mock({ downloadedBytes, existingHistBytes = Buffer.from(JSON.stringify([scoreHistRow])) } = {}) {
  const calls = [];
  let histReads = 0;
  return {
    calls,
    read: async (key) => {
      calls.push(['read', key]);
      if (key === 'songs.json') {
        const body = Buffer.from(JSON.stringify([{ song_id: 1000 }]));
        return { body, bytes: body };
      }
      if (key === 'meta/song-aliases.json') {
        const body = Buffer.from('{"v":1,"rules":[]}');
        return { body, bytes: body };
      }
      if (key === 'hist/tester.json') {
        histReads += 1;
        const bytes = histReads === 1 ? existingHistBytes : downloadedBytes;
        if (histReads === 2 && bytes === null) return null;
        const body = bytes === undefined ? Buffer.from(JSON.stringify([scoreHistRow])) : bytes;
        return { body, etag: '"abc"', bytes: Buffer.from(body) };
      }
      if (key === 'meta/scores-delete-tester.json') return null;
      throw new Error(`Unexpected R2 read: ${key}`);
    },
    put: async (key, body, etag) => { calls.push(['put', key, Buffer.from(body), etag]); },
  };
}

test('prepareOfficialHistory publishes hist then a candidate hashed from re-downloaded bytes', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url) => String(url).includes('/rest/v1/scores?') ? response([{ ...scoreRestRow, iidx_id: 'tester' }]) : Promise.reject(new Error(`Unexpected request: ${url}`));
  const r2 = r2Mock();
  let result;
  try { result = await withHistFile(undefined, ({ file }) => prepareOfficialHistory('tester', undefined, { histFile: file, r2 })); }
  finally { globalThis.fetch = originalFetch; }
  assert.deepEqual(r2.calls.map(([kind, key]) => [kind, key]), [
    ['read', 'hist/tester.json'], ['read', 'songs.json'], ['read', 'meta/song-aliases.json'], ['put', 'hist/tester.json'], ['read', 'hist/tester.json'],
    ['read', 'meta/scores-delete-tester.json'], ['put', 'meta/scores-delete-tester.json'],
  ]);
  assert.deepEqual(result.histRows, [scoreHistRow]);
  const candidate = JSON.parse(r2.calls[6][2].toString('utf8'));
  assert.deepEqual(candidate.score_ids, [101]);
  assert.deepEqual(candidate.rows.map(({ score_id }) => score_id), [101]);
  assert.equal(candidate.hist.key, 'hist/tester.json');
  assert.equal(candidate.hist.sha256, (await import('node:crypto')).createHash('sha256').update(JSON.stringify([scoreHistRow])).digest('hex'));
});

test('prepareOfficialHistory rejects changed re-download bytes before candidate put', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url) => String(url).includes('/rest/v1/scores?') ? response([{ ...scoreRestRow, iidx_id: 'tester' }]) : Promise.reject(new Error(String(url)));
  const r2 = r2Mock({ downloadedBytes: Buffer.from('[]') });
  try { await withHistFile(undefined, ({ file }) => assert.rejects(prepareOfficialHistory('tester', undefined, { histFile: file, r2 }))); }
  finally { globalThis.fetch = originalFetch; }
  assert.equal(r2.calls.filter(([kind, key]) => kind === 'put' && key.startsWith('meta/')).length, 0);
});

test('prepareOfficialHistory rejects missing re-download before candidate put', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url) => String(url).includes('/rest/v1/scores?') ? response([{ ...scoreRestRow, iidx_id: 'tester' }]) : Promise.reject(new Error(String(url)));
  const r2 = r2Mock({ downloadedBytes: null });
  try { await withHistFile(undefined, ({ file }) => assert.rejects(prepareOfficialHistory('tester', undefined, { histFile: file, r2 }))); }
  finally { globalThis.fetch = originalFetch; }
  assert.equal(r2.calls.filter(([kind, key]) => kind === 'put' && key.startsWith('meta/')).length, 0);
});
