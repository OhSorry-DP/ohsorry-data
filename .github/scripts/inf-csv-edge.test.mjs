import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { createHash } from 'node:crypto';

let serves = 0;
globalThis.Deno = { serve() { serves += 1; }, env: { get() { throw Error('unexpected environment read'); } } };
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === 'aws4fetch') return { url: 'test:aws', shortCircuit: true };
    return nextResolve(specifier, context);
  },
  load(url, context, nextLoad) {
    if (url === 'test:aws') return { format: 'module', shortCircuit: true, source: 'export class AwsClient {}' };
    return nextLoad(url, context);
  },
});

const moduleUrl = new URL('../../supabase/functions/inf-csv/index.ts', import.meta.url);
const { createInfCsvHandler } = await import(moduleUrl.href);
assert.equal(serves, 0);

const id = 'A123456789012';
const fileName = 'A-1234-5678-9012_sp_score.csv';
const csvBytes = new TextEncoder().encode('small fixture');
const csvBase64 = Buffer.from(csvBytes).toString('base64');
const summary = {
  deletedRecords: 1,
  correctedCharts: 2,
  addedOrRaised: 3,
  conflictCharts: 4,
  skippedSongNames: ['샘플 곡'],
  firstDate: '2026-01-02 03:04',
  lastDate: '2026-01-03 04:05',
  deletionExamples: [{ title: '샘플 곡', difficulty: 2, storedScore: 900, csvScore: 800, date: '2026-01-02 03:04' }],
  noChanges: false,
};
const originalHist = new TextEncoder().encode('[[1,2,3,900,0,"2026-01-02T00:00:00Z","2026-01-02",0,4,100]]');
const correctedHist = new TextEncoder().encode('[[1,2,3,800,0,"2026-01-03T00:00:00Z","2026-01-03",0,4,100]]');
const bufferRow = { score_id: 8, iidx_id: id, song_id: 1, diff: 2, lamp: 3, ex_score: 900, played_version: 0, date: '2026-01-02T00:00:00Z', date_kst: '2026-01-02', play_style: 0, bp: 4, note_count: 100 };
const encode = (value) => new TextEncoder().encode(JSON.stringify(value));

function fixture({ partialDelete = false, histPutFailure = false, compute } = {}) {
  let etagNumber = 0;
  const objects = new Map([
    [`hist/${id}.json`, { bytes: originalHist, etag: '"hist-1"' }],
    ['songs.json', { bytes: encode([{ song_id: 1, title: '샘플 곡', ac: 2 }]), etag: '"songs-1"' }],
    ['meta/song-aliases.json', { bytes: encode({ v: 1, rules: [] }), etag: '"aliases-1"' }],
  ]);
  let bufferRows = [bufferRow];
  const calls = [];
  const deps = {
    getEnv: (key) => key === 'INF_CSV_SECRET' ? 'edge-secret' : undefined,
    now: () => Date.parse('2026-01-04T00:00:00Z'),
    selectBuffer: async (_, offset) => ({ rows: bufferRows.slice(offset, offset + 1000), total: bufferRows.length }),
    getR2: async (key) => {
      calls.push(['GET', key]);
      const value = objects.get(key);
      if (!value) throw Object.assign(Error('missing'), { status: 404 });
      return value;
    },
    putR2: async (key, bytes, condition = {}) => {
      calls.push(['PUT', key]);
      if (key === `hist/${id}.json` && histPutFailure) throw Error('storage failure');
      const current = objects.get(key);
      if (condition.ifNoneMatch === '*' && current) throw Object.assign(Error('conflict'), { status: 412 });
      if (condition.ifMatch !== undefined && (!current || current.etag !== condition.ifMatch)) throw Object.assign(Error('conflict'), { status: 412 });
      objects.set(key, { bytes: new Uint8Array(bytes), etag: `"v${++etagNumber}"` });
    },
    deleteBufferRows: async (deleteId, rows) => {
      assert.equal(deleteId, id);
      calls.push(['DELETE', rows.map((row) => row.score_id)]);
      const deletedIds = partialDelete ? [] : rows.map((row) => row.score_id);
      bufferRows = bufferRows.filter((row) => !deletedIds.includes(row.score_id));
      return { deleted_ids: deletedIds, kept_ids: partialDelete ? rows.map((row) => row.score_id) : [] };
    },
    compute: compute ?? (() => ({ histRows: [[2]], deleteBufferRows: [bufferRow], summary })),
  };
  const handler = createInfCsvHandler(deps);
  const request = (body) => new Request('https://edge.invalid/inf-csv', {
    method: 'POST',
    headers: { authorization: 'Bearer gateway-token', 'x-inf-csv-secret': 'edge-secret', 'content-type': 'application/json' },
    body: JSON.stringify({ ...body, iidxId: id }),
  });
  const preview = async () => {
    const response = await handler(request({ op: 'preview', fileName, mode: 'sp', csvBase64 }));
    return response.json();
  };
  const apply = async (planHash) => handler(request({ op: 'apply', fileName, mode: 'sp', csvBase64, planHash }));
  return { handler, request, preview, apply, calls, objects, get bufferRows() { return bufferRows; } };
}

test('preview preserves L1 summary and KST deletion example without regeneration', async () => {
  const f = fixture();
  const result = await f.preview();
  assert.equal(result.ok, true);
  assert.deepEqual(result.summary, summary);
  assert.equal(result.summary.deletionExamples[0].date, '2026-01-02 03:04');
  assert.match(result.planHash, /^[a-f0-9]{64}$/);
});

test('apply confirms backup before exact buffer deletion and hist PUT', async () => {
  const f = fixture();
  const { planHash } = await f.preview();
  const response = await f.apply(planHash);
  const result = await response.json();
  assert.equal(response.status, 200);
  assert.deepEqual(result, { ok: true, summary });
  assert.equal(Object.hasOwn(result, 'regeneration'), false);
  const backupRead = f.calls.findIndex(([method, key]) => method === 'GET' && key.startsWith(`backup/inf-csv/${id}/`) && !key.endsWith('/latest.json'));
  const deletion = f.calls.findIndex(([method]) => method === 'DELETE');
  const histPut = f.calls.findIndex(([method, key]) => method === 'PUT' && key === `hist/${id}.json`);
  assert.ok(backupRead >= 0 && backupRead < deletion && deletion < histPut);
});

test('plan hash mismatch stops before writing a backup', async () => {
  const f = fixture();
  const response = await f.apply('0'.repeat(64));
  assert.equal(response.status, 409);
  assert.deepEqual(await response.json(), { ok: false, error: 'PLAN_MISMATCH' });
  assert.equal(f.calls.some(([method, key]) => method === 'PUT' && key.startsWith(`backup/inf-csv/${id}/`)), false);
});

test('partial exact deletion does not update history', async () => {
  const f = fixture({ partialDelete: true });
  const { planHash } = await f.preview();
  const response = await f.apply(planHash);
  assert.equal(response.status, 500);
  assert.deepEqual(await response.json(), { ok: false, error: 'STORAGE_FAILED' });
  assert.equal(f.calls.some(([method, key]) => method === 'PUT' && key === `hist/${id}.json`), false);
});

test('undo rejects a changed current history hash', async () => {
  const f = fixture();
  const backup = {
    iidxId: id,
    originalHistBase64: Buffer.from(originalHist).toString('base64'),
    originalHistSha256: createHash('sha256').update(originalHist).digest('hex'),
    correctedHistSha256: 'f'.repeat(64),
  };
  f.objects.set(`backup/inf-csv/${id}/latest.json`, { bytes: encode({ key: `backup/inf-csv/${id}/prior.json` }), etag: '"latest"' });
  f.objects.set(`backup/inf-csv/${id}/prior.json`, { bytes: encode(backup), etag: '"backup"' });
  const response = await f.handler(f.request({ op: 'undo' }));
  assert.equal(response.status, 409);
  assert.deepEqual(await response.json(), { ok: false, error: 'UNDO_CONFLICT' });
});

test('after buffer deletion and hist write failure a new preview still runs', async () => {
  const f = fixture({ histPutFailure: true });
  const { planHash } = await f.preview();
  const response = await f.apply(planHash);
  assert.equal(response.status, 500);
  assert.deepEqual(f.bufferRows, []);
  const preview = await f.preview();
  assert.equal(preview.ok, true);
});

test('uncoded compute TypeError maps to STORAGE_FAILED and undo response omits regeneration', async () => {
  const broken = fixture({ compute: () => { throw new TypeError('private detail'); } });
  const response = await broken.preview();
  assert.deepEqual(response, { ok: false, error: 'STORAGE_FAILED' });
  const empty = fixture();
  const undoResponse = await empty.handler(empty.request({ op: 'undo' }));
  assert.equal(undoResponse.status, 404);
  assert.equal(Object.hasOwn(await undoResponse.json(), 'regeneration'), false);
});
