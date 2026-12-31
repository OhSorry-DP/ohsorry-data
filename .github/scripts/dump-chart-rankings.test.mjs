import test from 'node:test';
import assert from 'node:assert/strict';
import { exitCodeForResult, run, serializeRows } from './dump-chart-rankings.mjs';
import { md5 } from './r2-client.mjs';
import { buildHistoryRankings } from './ranking-from-history.mjs';
import { buildMusicPeriods, parseMusicRecompute, publishMusicRankings } from './music-ranking.mjs';

const quiet = { log() {}, error() {} };
const users = [{ iidx_id: 'a', dj_name: null }, { iidx_id: 'b', dj_name: 'Bee' }];
const ranking = (song, diff, rows) => ({ song_id: song, diff, rows });
const publicRow = (id, ex = 100, date = '2026-10-24T00:00:00.000000+00:00', rank = 1) => ({
  rank, iidx_id: id, dj_name: null, ex_score: ex, lamp: 4, played_version: 34, date, bp: 2, note_count: 10,
});
function fixture({ charts = [ranking(1, 2, [publicRow('a')])], winners = [{ song_id: 1, diff: 2, iidx_id: 'a' }],
  remote = [], texts = {}, putText, del, loadInputs, buildRankings, mode = 'publish' } = {}) {
  const calls = { put: [], del: [], gets: [], lists: [], loads: 0 };
  const deps = {
    mode, log: quiet,
    loadInputs: loadInputs ?? (async () => { calls.loads++; return { users, histories: new Map([['a', []], ['b', []]]), fingerprint: {}, diagnostics: {} }; }),
    buildRankings: buildRankings ?? (async () => ({ charts, winners })),
    getText: async (key) => { calls.gets.push(key); return texts[key] ?? null; },
    listEntries: async (prefix) => { calls.lists.push(prefix); return remote; },
    putText: async (key, body) => { calls.put.push([key, body]); return putText ? putText(key, body) : { ok: true }; },
    del: async (key) => { calls.del.push(key); return del ? del(key) : true; },
  };
  return { calls, deps };
}
const go = (options) => { const f = fixture(options); return { ...f, promise: run(f.deps) }; };

test('serializeRows is deterministic and compares microsecond instants, then ID', () => {
  const later = publicRow('a', 200, '2026-10-24T01:02:03.123457+00:00');
  const earlier = publicRow('z', 200, '2026-10-24T01:02:03.123456+00:00');
  const sameDateLowId = publicRow('a', 200, earlier.date);
  const expected = JSON.stringify([sameDateLowId, earlier, later]);
  assert.equal(serializeRows([later, sameDateLowId, earlier]), expected);
  assert.equal(serializeRows([earlier, later, sameDateLowId]), expected);
});

test('history ranking includes current user history, competition ranks, exact 100 row cut, and late uploads', async () => {
  const mk = (ex, day, id, version = 34) => [10, 2, 4, ex, version,
    `2026-10-${day}T00:00:00.000000+00:00`, `2026-10-${day}`, 1, 2, 10];
  const histories = new Map([
    ['a', [mk(300, '24', 'a'), mk(350, '23', 'a')]],
    ['b', [mk(350, '24', 'b')]],
  ]);
  let first = buildHistoryRankings({ users, histories });
  assert.deepEqual(first.charts[0].rows.map((r) => [r.iidx_id, r.rank]), [['a', 1], ['b', 1]]);
  assert.equal(first.charts[0].rows.length, 2);
  // Add a 33 season upload after the first calculation: each calculation consumes its fresh full map.
  histories.get('b').push(mk(250, '22', 'b', 33));
  first = buildHistoryRankings({ users, histories });
  assert.deepEqual(first.charts[0].rows.map((r) => [r.iidx_id, r.rank]), [['a', 1], ['b', 1]]);
  assert.equal(first.winners[0].iidx_id, 'a');
  const many = new Map(Array.from({ length: 101 }, (_, i) => [String(i).padStart(3, '0'), [mk(1000 - i, '24', 'x')]]));
  const allUsers = [...many.keys()].map((iidx_id) => ({ iidx_id, dj_name: null }));
  assert.equal(buildHistoryRankings({ users: allUsers, histories: many }).charts[0].rows.length, 100);
});

test('whole input is loaded on every run; new charts are discovered without existing ranking keys', async () => {
  let historyGeneration = 0;
  const loadInputs = async () => {
    historyGeneration++;
    return { users, histories: new Map([['a', [[20, 3, 4, 100, 33, `2026-10-2${historyGeneration}T00:00:00.123456+00:00`, '2026-10-24', 1, null, null]]]]), fingerprint: {}, diagnostics: {} };
  };
  const buildRankings = async ({ histories }) => ({ charts: [ranking(20, 3, [publicRow('a', histories.get('a')[0][3])])], winners: [{ song_id: 20, diff: 3, iidx_id: 'a' }] });
  const f = fixture({ remote: [], loadInputs, buildRankings });
  const first = await run(f.deps), second = await run(f.deps);
  assert.equal(first.charts.some(([s, d]) => s === 20 && d === 3), true);
  assert.equal(second.charts.some(([s, d]) => s === 20 && d === 3), true);
  assert.equal(historyGeneration, 2);
});

test('preflight failures never PUT or DELETE; empty valid history remains allowed', async (t) => {
  const failures = [
    ['hist GET', async () => { throw Error('hist GET'); }],
    ['users', async () => { throw Error('users'); }],
    ['aliases', async () => { throw Error('aliases'); }],
    ['concurrent change', async () => { throw Error('changed'); }],
  ];
  for (const [label, loadInputs] of failures) await t.test(label, async () => {
    const f = fixture({ loadInputs }); await assert.rejects(run(f.deps));
    assert.equal(f.calls.put.filter(([key]) => key.startsWith('ranking/')).length + f.calls.del.length, 0);
  });
  for (const [label, mutate] of [
    ['null output', (x) => { x.charts = [ranking(1, 2, [publicRow('a', null)])]; }],
    ['empty winners', (x) => { x.winners = []; }],
  ]) await t.test(label, async () => {
    const opts = { charts: [ranking(1, 2, [publicRow('a')])], winners: [{ song_id: 1, diff: 2, iidx_id: 'a' }] }; mutate(opts);
    const f = fixture({ ...opts, remote: [{ key: 'ranking/9-9.json', etag: 'x' }] });
    await assert.rejects(run(f.deps)); assert.equal(f.calls.put.filter(([key]) => key.startsWith('ranking/')).length + f.calls.del.length, 0);
  });
  const badList = fixture({ remote: [{ key: 'ranking/1-2.json', etag: 'x' }], });
  badList.deps.listEntries = async (prefix) => { if (prefix === 'ranking/') throw Error('list failure'); return []; };
  await assert.rejects(run(badList.deps)); assert.equal(badList.calls.put.filter(([key]) => key.startsWith('ranking/')).length + badList.calls.del.length, 0);
  const badGet = fixture({ remote: [{ key: 'ranking/1-2.json', etag: 'unknown' }] });
  badGet.deps.getText = async () => { throw Error('existing GET failure'); };
  await assert.rejects(run(badGet.deps)); assert.equal(badGet.calls.put.filter(([key]) => key.startsWith('ranking/')).length + badGet.calls.del.length, 0);
  const empty = fixture({ charts: [ranking(1, 2, [])] });
  const result = await run(empty.deps); assert.equal(result.failures, 0);
});

test('ETag and body comparisons skip identical bodies, PUT only changed content, and delete confirmed empty keys', async () => {
  const body = JSON.stringify([publicRow('a')]);
  const f = fixture({ charts: [ranking(1, 2, [publicRow('a')]), ranking(2, 2, [publicRow('a', 99)])],
    winners: [{ song_id: 1, diff: 2, iidx_id: 'a' }, { song_id: 2, diff: 2, iidx_id: 'a' }],
    remote: [{ key: 'ranking/1-2.json', etag: md5(body) }, { key: 'ranking/2-2.json', etag: 'multipart' }, { key: 'ranking/3-3.json', etag: md5('old') }],
    texts: { 'ranking/2-2.json': 'old', 'ranking/3-3.json': 'existing',
      'first-place-winners.json': JSON.stringify({ _v: 'old', n: 2, w: { a: [[1, 2], [2, 2]] } }) } });
  const result = await run(f.deps);
  assert.deepEqual(f.calls.put.map(([key]) => key).filter((key) => key.startsWith('ranking/')), ['ranking/2-2.json']);
  assert.deepEqual(f.calls.del, ['ranking/3-3.json']);
  assert.equal(result.skips, 2);
});

test('same first-place n,w retain _v and exact body without PUT', async () => {
  const old = JSON.stringify({ _v: 'kept', n: 1, w: { a: [[1, 2]] } });
  const f = fixture({ texts: { 'first-place-winners.json': old } });
  const result = await run(f.deps);
  assert.equal(result.firstPlace.body, old);
  assert.equal(f.calls.put.some(([key]) => key === 'first-place-winners.json'), false);
});

test('partial chart failure leaves failed key and winner untouched; successful peers may publish and retry recollects', async () => {
  const charts = [ranking(1, 2, [publicRow('a')]), ranking(2, 2, [publicRow('b', 90)])];
  const winners = [{ song_id: 1, diff: 2, iidx_id: 'a' }, { song_id: 2, diff: 2, iidx_id: 'b' }];
  let fail = true, collections = 0;
  const oldWinners = JSON.stringify({ _v: 'old', n: 2, w: { a: [[1, 2]], b: [[2, 2]] } });
  const saved = new Map([['ranking/1-2.json', 'original-one'], ['ranking/2-2.json', 'original-two'], ['first-place-winners.json', oldWinners]]);
  const f = fixture({ charts, winners, loadInputs: async () => { collections++; return { users, histories: new Map(), fingerprint: {}, diagnostics: {} }; },
    putText: async (key, body) => { if (key === 'ranking/1-2.json' && fail) return { ok: false, msg: 'injected' }; saved.set(key, body); return { ok: true }; } });
  f.deps.getText = async (key) => saved.get(key) ?? null;
  const first = await run(f.deps);
  assert.equal(exitCodeForResult(first), 1);
  assert.equal(first.firstPlaceSkipped, true);
  assert.equal(saved.get('ranking/1-2.json'), 'original-one');
  assert.notEqual(saved.get('ranking/2-2.json'), 'original-two');
  assert.equal(saved.get('first-place-winners.json'), oldWinners);
  fail = false;
  const second = await run(f.deps);
  assert.equal(collections, 2);
  assert.equal(second.failures, 0);
  assert.equal(saved.has('ranking/1-2.json'), true);
  assert.equal(saved.has('ranking/2-2.json'), true);
});

test('observe never mutates; missing or misspelled mode fails', async () => {
  const f = fixture({ mode: 'observe' }); const result = await run(f.deps);
  assert.equal(result.puts + result.deletes, 0); assert.equal(f.calls.put.length + f.calls.del.length, 0);
  for (const mode of [undefined, 'publsh']) { const x = fixture({ mode }); x.deps.mode = mode; await assert.rejects(run(x.deps)); assert.equal(x.calls.put.length + x.calls.del.length, 0); }
});

test('점수 단계 실패 뒤에도 뮤직 observe 파일을 끝까지 읽고 어느 단계 실패든 종료 코드 1', async () => {
  const f = fixture({ mode: 'observe', buildRankings: async () => { throw new Error('score failed'); } });
  f.deps.loadInputs = async () => ({ users, histories: new Map(), songIds: new Set([1]), fingerprint: {}, diagnostics: {} });
  let reads = 0;
  f.deps.getText = async () => { reads++; return null; };
  await assert.rejects(run(f.deps), /score failed/);
  assert.equal(reads, 9);
  assert.equal(f.calls.put.length + f.calls.del.length, 0);
  assert.equal(exitCodeForResult({ failures: 1 }), 1);
});

test('뮤직 기존 JSON 읽기 오류는 해당 파일 쓰기를 차단하고 점수 반환 계약을 보존한다', async () => {
  const f = fixture({ mode: 'publish' });
  f.deps.loadInputs = async () => ({ users, histories: new Map(), songIds: new Set([1]), fingerprint: {}, diagnostics: {} });
  f.deps.getText = async (key) => { if (key === 'data/music-ranking-dp-day.json') throw new Error('read failed'); return null; };
  const result = await run(f.deps);
  assert.equal(result.charts.length, 1);
  assert.equal(result.music.failures, 1);
  assert.equal(f.calls.put.some(([key]) => key === 'data/music-ranking-dp-day.json'), false);
  assert.equal(exitCodeForResult(result), 1);
});

test('뮤직 130행 포함, 131행 제외와 AC·INF 중복 제거 및 null/0점 입력 포함', () => {
  const row = (song, diff, date, style = 1, version = 34, ex = null) =>
    [song, diff, 1, ex, version, `${date}T12:00:00.000000+00:00`, date, style, 0, 100];
  const rows = Array.from({ length: 20 }, (_, index) => row(index + 1, 1, '2026-10-08'));
  rows.push(...Array.from({ length: 20 }, (_, index) => row(index + 101, 0, '2026-10-08', 0)));
  rows.push(...Array.from({ length: 130 }, () => row(50, 1, '2026-10-09')));
  rows.push(...Array.from({ length: 131 }, () => row(51, 1, '2026-10-10')));
  rows.push(row(60, 3, '2026-10-11', 1, 33, null), row(60, 3, '2026-10-11', 1, 34, 0));
  rows.push(row(61, 0, '2026-10-11', 0, 33, null));
  const result = buildMusicPeriods({ users: [{ iidx_id: 'a', dj_name: null }],
    histories: new Map([['a', rows]]), songIds: new Set(rows.map((item) => item[0])), now: '2026-10-12T22:00:00Z' });
  assert.deepEqual(result.get('dp-day-2026-10-09').all, [[50, 1, 1, 1]]);
  assert.deepEqual(result.get('dp-day-2026-10-10').all, []);
  assert.deepEqual(result.get('dp-day-2026-10-11').all, [[60, 1, 1, 3]]);
  assert.deepEqual(result.get('sp-day-2026-10-11').all, [[61, 1, 1, 0]]);
  assert.deepEqual(result.get('dp-day-2026-10-08').all, []);
});

test('뮤직 KST 확정 시각, 재계산 전체 검증과 기존 기간 고정', async () => {
  assert.throws(() => parseMusicRecompute('dp-day:2026-12-30', '2026-12-30T20:59:59Z'), /미확정/);
  assert.equal(parseMusicRecompute('dp-day:2026-12-30', '2026-12-30T21:00:00Z').length, 1);
  assert.throws(() => parseMusicRecompute('dp-month:2026-11,sp-week:2026-12-15', '2026-12-31T00:00:00Z'), /주간 key/);
  assert.throws(() => parseMusicRecompute('sp-month:2026-06', '2026-12-31T00:00:00Z'), /SP 월별 시작 전/);
  // 안 끝난 주·월이 들어가면 그대로 고정되므로 가장 최근 기간이 끝난 것인지 본다(2026-12-31 목요일).
  const keys = [...buildMusicPeriods({ users: [], histories: new Map(), songIds: new Set([1]), now: '2026-12-31T12:00:00Z' }).keys()];
  assert.deepEqual(['dp-day', 'dp-week', 'dp-month'].map((type) => keys.find((key) => key.startsWith(type))),
    ['dp-day-2026-12-30', 'dp-week-2026-12-21', 'dp-month-2026-11']);
  const old = { v: 1, periods: [{ key: '2026-12-30', from: '2026-12-30', to: '2026-12-30', all: [], byDiff: { 1: [], 2: [], 3: [], 4: [] } }] };
  const writes = [];
  const result = await publishMusicRankings({ mode: 'observe', selected: [], periods: new Map([
    ['dp-day-2026-12-30', { key: '2026-12-30', from: '2026-12-30', to: '2026-12-30', all: [[1, 1, 1, 1]], byDiff: { 1: [[1, 1, 1]], 2: [], 3: [], 4: [] } }],
  ]), getText: async (key) => key === 'data/music-ranking-dp-day.json' ? JSON.stringify(old) : null,
  putText: async (...args) => { writes.push(args); return { ok: true }; }, log: quiet });
  assert.equal(result.files.find((item) => item.key === 'data/music-ranking-dp-day.json').action, 'skip');
  assert.equal(writes.length, 0);
});

test('뮤직 all은 같은 유저의 SP·DP를 곡에서 합치고 all 단독 재계산은 기존 6개 파일을 제외한다', async () => {
  const row = (song, diff, date, style) => [song, diff, 1, 100, 34,
    `${date}T12:00:00.000000+00:00`, date, style, 0, 10];
  const histories = new Map([['a', [row(1, 1, '2026-08-01', 1), row(2, 0, '2026-08-01', 0),
    row(10, 3, '2026-09-15', 1), row(10, 2, '2026-09-15', 0),
    row(10, 3, '2026-10-11', 1), row(10, 2, '2026-10-11', 0)]]]);
  const periods = buildMusicPeriods({ users: [{ iidx_id: 'a', dj_name: null }], histories,
    songIds: new Set([1, 2, 10]), now: '2026-10-12T21:00:00Z' });
  for (const [mode, diff, style, byDiff] of [
    ['dp', 3, 1, { 1: [], 2: [], 3: [[10, 1, 1]], 4: [] }],
    ['sp', 2, 0, { 0: [], 1: [], 2: [[10, 1, 1]], 3: [], 4: [] }],
  ]) for (const [type, key] of [['day', '2026-10-11'], ['week', '2026-10-05'], ['month', '2026-09']]) {
    const actual = periods.get(`${mode}-${type}-${key}`);
    assert.deepEqual(actual.all, [[10, 1, 1, diff]]);
    assert.deepEqual(actual.byDiff, byDiff);
  }
  const combined = periods.get('all-day-2026-10-11');
  assert.deepEqual(combined.all, [[10, 1, 1, 3, 1]]);
  assert.deepEqual(combined.charts, [[10, 1, 1, 3, 1], [10, 1, 1, 2, 0]]);
  const selected = parseMusicRecompute('all-day:2026-10-11', '2026-10-12T21:00:00Z');
  const reads = [], puts = [];
  const published = await publishMusicRankings({ mode: 'publish', selected, periods,
    getText: async (key) => { reads.push(key); return null; },
    putText: async (key) => { puts.push(key); return { ok: true }; }, log: quiet });
  assert.equal(published.failures, 0);
  assert.equal(reads.length, 3);
  assert.deepEqual(puts, ['data/music-ranking-all-day.json', 'data/music-ranking-all-week.json', 'data/music-ranking-all-month.json']);
});

test('수동 재계산은 선택한 기존 고정 기간만 교체한다', async () => {
  const oldPeriod = { key: '2026-12-30', from: '2026-12-30', to: '2026-12-30', all: [], byDiff: { 1: [], 2: [], 3: [], 4: [] } };
  const replacement = { ...oldPeriod, all: [[5, 2, 3, 4]], byDiff: { 1: [], 2: [], 3: [], 4: [[5, 2, 3]] } };
  const emptyRolling = (key, from, to) => ({ key, from, to, all: [], byDiff: { 1: [], 2: [], 3: [], 4: [] } });
  let saved;
  const result = await publishMusicRankings({ mode: 'publish', selected: [{ mode: 'dp', type: 'day', period: { key: oldPeriod.key } }],
    periods: new Map([['dp-day-2026-12-30', replacement], ['dp-rolling-now', emptyRolling('now', '2026-12-25', '2026-12-31')],
      ['dp-rolling-prev', emptyRolling('prev', '2026-12-24', '2026-12-30')],
      ['sp-rolling-now', emptyRolling('now', '2026-12-25', '2026-12-31')],
      ['sp-rolling-prev', emptyRolling('prev', '2026-12-24', '2026-12-30')]]), getText: async (key) => key === 'data/music-ranking-dp-day.json'
      ? JSON.stringify({ v: 1, periods: [oldPeriod] }) : null,
    putText: async (key, body) => { if (key === 'data/music-ranking-dp-day.json') saved = JSON.parse(body); return { ok: true }; }, log: quiet });
  assert.equal(result.failures, 0);
  assert.deepEqual(saved.periods[0].all, replacement.all);
});

test('production run uses injected fetch through actual R2/users helpers; forbidden legacy endpoints throw', async () => {
  const seen = [];
  const fakeFetch = async (input, init = {}) => {
    const url = String(input); const method = init.method ?? 'GET'; seen.push([url, method]);
    if (method === 'PUT' || method === 'DELETE') return new Response(null, { status: 200 });
    if (url.includes('/rest/v1/users')) return Response.json([{ iidx_id: 'a', dj_name: null, user_ohsorry_radars: [] }]);
    if (url.includes('/objects/?')) {
      const prefix = new URL(url).searchParams.get('prefix');
      const result = prefix === 'hist/' ? [{ key: 'hist/a.json', etag: '0123456789abcdef0123456789abcdef' }] : [];
      return Response.json({ success: true, result, result_info: { cursor: '' } });
    }
    if (url.includes('/objects/hist/a.json')) return new Response(JSON.stringify([[1, 2, 4, 100, 34, '2026-10-24T00:00:00.123456+00:00', '2026-10-24', 1, 2, 10]]));
    if (url.includes('song-aliases.json')) return new Response(JSON.stringify({ v: 1, rules: [] }));
    if (url.includes('/objects/songs.json')) return new Response('[]');
    if (url.includes('/objects/first-place-winners.json')) return new Response(null, { status: 404 });
    if (url.includes('/objects/ranking/')) return new Response(null, { status: 404 });
    if (/\/scores|rpc|cdn|data\.iidx\.in/.test(url)) throw new Error(`forbidden request ${url}`);
    throw new Error(`unexpected request ${method} ${url}`);
  };
  const result = await run({ mode: 'publish', log: quiet, buildRankings: async () => ({
    charts: [ranking(1, 2, [publicRow('a')])], winners: [{ song_id: 1, diff: 2, iidx_id: 'a' }],
  }), fetchImpl: fakeFetch, supabaseUrl: 'https://db.example', serviceKey: 'secret',
    r2Options: { token: 'token', base: 'https://api.cloudflare.com/client/v4/accounts/acct/r2/buckets/ohsorry-data/objects/' } });
  assert.equal(result.failures, 0);
  assert.ok(seen.some(([url, method]) => url.includes('/rest/v1/users') && method === 'GET'));
  assert.ok(seen.some(([url, method]) => url.includes('/objects/?') && method === 'GET'));
  assert.ok(seen.some(([url, method]) => url.includes('/objects/hist/a.json') && method === 'GET'));
  assert.ok(seen.some(([url, method]) => url.includes('/objects/ranking/1-2.json') && method === 'PUT'));
});
