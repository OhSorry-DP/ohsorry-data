import assert from 'node:assert/strict';
import test from 'node:test';
import { producePhysUser, sha256 } from '../phys-lib.mjs';
import { projectFeatureNps } from '../feature-nps.mjs';

const vendor = (await import('../vendor/physLine.js')).default;
const versions = vendor.CONFIG_SP;
const axes = vendor.AXES_SP;
const featureSet = (meanNps = 2) => Object.fromEntries(axes.map(axis => [axis, { meanNps, duration: 5, notes: 10 }]));
const chart = (songId, extra = {}) => ({ chartKey: `${songId}|ANOTHER`, songId, diff: 'ANOTHER', textage_song_id: songId,
  arrange: 'OFF', notes: 20, duration: 10, features: featureSet(), content_hash: sha256(songId), ...extra });
const manifest = { publishable: true };
const fixtureAssets = () => ({ status: 'ready', model: { content_hash: 'a'.repeat(64), line_config: { ...versions, content_hash: 'b'.repeat(64) } },
  charts: new Map([chart('tx-a'), chart('tx-b')].map(row => [row.chartKey, row])) });
const dump = () => ({ sp: [{ song_id: 11, diff: 3, lamp: 7 }, { song_id: 12, diff: 3, lamp: 5 }],
  dp: [{ song_id: 11, diff: 3, lamp: 7 }], songMap: { 11: 'tx-a', 12: 'tx-b' },
  chart_arrange: [{ song_id: 11, diff: 3, play_style: 1, arrange: 'RANDOM' }] });
const ioOf = initial => { const state = { value: initial ?? null, reads: [], writes: [], failPut: null };
  return { state, async read(key) { state.reads.push(key); return state.value?.[key] ?? null; }, async put(key, body, etag) {
    state.writes.push({ key, body, etag }); if (state.failPut) throw state.failPut;
    state.value ||= {}; state.value[key] = { body, etag: 'next' };
  } };
};
const run = (io, extra = {}) => producePhysUser({ id: 'U 1', dump: dump(), versions, manifest, io, assets: fixtureAssets(), playStyle: 'SP', ...extra });

test('sp-phys-producer/1 — sp-join=정확identity', async () => {
  const io = ioOf(); let seen;
  const result = await run(io, { computePhysLine: input => { seen = input; return vendor.computePhysLine(input); } });
  assert.equal(result.status, 'ready');
  assert.deepEqual(seen.rows.map(row => row.chartKey), ['tx-a|ANOTHER', 'tx-b|ANOTHER']);
  assert.ok(seen.rows.every(row => row.arrange === 'OFF' && row.arrange_assumed === 'OFF' && row.arrangeAssumed === true));
  assert.equal(io.state.writes[0].key, 'phys/user-sp/U%201.json');
});

test('sp-phys-producer/2 — maxima=직접계산과동일', async () => {
  const io = ioOf(); let inputRows;
  await run(io, { computePhysLine: input => { inputRows = input.rows; return vendor.computePhysLine(input); } });
  const direct = vendor.computePhysLine({ rows: inputRows, config: vendor.CONFIG_SP });
  const saved = JSON.parse(io.state.writes[0].body).absolute;
  for (const axis of axes) {
    assert.equal(saved.axes[axis].line, direct.axes[axis].line);
    assert.deepEqual(saved.axes[axis].max_by_lamp, direct.axes[axis].max_by_lamp);
    assert.equal(saved.axes[axis].unit, 'notes/s/side');
  }
  assert.equal(saved.axes.NOTES.max_by_lamp.fc.chartKey, 'tx-a|ANOTHER');
  assert.equal(saved.unit, 'notes/s/side');
});

test('sp-phys-producer/3 — isolation=DP유저GET/PUT0', async () => {
  const io = ioOf(); await run(io);
  assert.deepEqual(io.state.reads, ['phys/user-sp/U%201.json']);
  assert.ok(io.state.writes.every(write => write.key.startsWith('phys/user-sp/')));
});

test('sp-phys-producer/4 — idempotent=PUT0', async () => {
  const io = ioOf(); const first = await run(io);
  const stored = io.state.value['phys/user-sp/U%201.json'];
  const record = JSON.parse(stored.body); record.absolute.source_revision = first.source_revision;
  io.state.value['phys/user-sp/U%201.json'] = { body: JSON.stringify(record), etag: 'saved' };
  const second = await run(io);
  assert.equal(second.changed, false); assert.equal(io.state.writes.length, 1);
});

test('sp-phys-producer/5 — failure-cas=stale/412', async () => {
  const io = ioOf(); const ready = await run(io); const key = 'phys/user-sp/U%201.json';
  const saved = io.state.value[key]; const record = JSON.parse(saved.body); record.absolute.source_revision = ready.source_revision;
  io.state.value[key] = { body: JSON.stringify(record), etag: 'old' };
  const failed = await producePhysUser({ id: 'U 1', dump: dump(), versions, manifest, io, playStyle: 'SP', assets: async () => { throw Error('fixture'); } });
  assert.equal(failed.status, 'stale'); assert.equal(JSON.parse(io.state.writes.at(-1).body).absolute.status, 'stale');
  const conflict = ioOf(); conflict.state.failPut = Object.assign(Error('HTTP 412'), { status: 412 });
  const result = await producePhysUser({ id: 'U 1', dump: dump(), versions, manifest, io: conflict, playStyle: 'SP', assets: async () => { throw Error('fixture'); } });
  assert.equal(result.status, 'conflict');
});

test('sp-phys-producer/6 — dp-envelope=JSON/hash동일', async () => {
  const io = ioOf(); await producePhysUser({ id: 'U 1', dump: dump(), versions: { ...versions, model_version: 'phys-line-v2' }, manifest, io, playStyle: 'SP' });
  assert.equal(io.state.reads.length, 0); assert.equal(io.state.writes.length, 0);
  const dpIo = ioOf();
  const dpVersions = { model_version: 'phys-line-v1', line_version: 'phys-line-v1', mean_version: 'mean-feature-span-v1', q_version: 'q-samehand-2s-v1', time_axis_version: 'ta-20261004' };
  const dpChart = { chartKey: 'tx-a|ANOTHER', songId: 'tx-a', diff: 'ANOTHER', notes: 20, duration: 10,
    features: { STAIR_UP: { maxQ: 2 } }, content_hash: 'tx-a' };
  const dpAssets = { status: 'ready', model: { content_hash: 'c'.repeat(64), line_config: { model_version: 'phys-line-v1', line_version: 'phys-line-v1', mean_version: 'mean-feature-span-v1', content_hash: 'd'.repeat(64) } },
    charts: new Map([['tx-a|ANOTHER', dpChart]]) };
  await producePhysUser({ id: 'U 1', dump: dump(), versions: dpVersions, manifest, io: dpIo, assets: dpAssets, computePhysLine: () => ({ model_version: 'phys-line-v1', line_version: 'phys-line-v1', mean_version: 'mean-feature-span-v1', axes: {} }) });
  const written = JSON.parse(dpIo.state.writes[0].body);
  assert.equal(written.play_style, 'DP'); assert.deepEqual(Object.keys(written), ['schema_version', 'iidx_id', 'play_style', 'absolute']);
  assert.match(written.absolute.source_revision, /^[a-f0-9]{64}$/);
});

const dpVersionsV2 = { model_version: 'phys-line-v2', line_version: 'phys-line-v2', mean_version: 'mean-os-pattern-span-v2', q_version: 'q-samehand-2s-v1', time_axis_version: 'ta-20261004' };
const dpVersionsV3 = { ...dpVersionsV2, model_version: 'phys-line-v3', line_version: 'phys-line-v3', mean_version: 'mean-os-pattern-span-v3' };
const dpFixtureAssets = (config = vendor.CONFIG_V2) => {
  const features = Object.fromEntries(config.axes.map(axis => [axis, { meanNps: 3, duration: 5, notes: 10 }]));
  const row = chart('tx-a', { features });
  return { status: 'ready', model: { content_hash: 'c'.repeat(64), line_config: { ...config, content_hash: 'd'.repeat(64) } }, charts: new Map([[row.chartKey, row]]) };
};
const runDp = (io, dpVersions, config = dpVersions.model_version === 'phys-line-v3' ? vendor.CONFIG_V3 : vendor.CONFIG_V2, extra = {}) =>
  producePhysUser({ id: 'U 1', dump: dump(), versions: dpVersions, manifest, io, assets: dpFixtureAssets(config), ...extra });

test('v3 사용자 생성과 NPS', async () => {
  const io = ioOf();
  const result = await runDp(io, dpVersionsV3, vendor.CONFIG_V3, { computePhysLine: input => vendor.computePhysLine(input) });
  assert.equal(result.status, 'ready');
  const saved = JSON.parse(io.state.writes[0].body);
  assert.equal(saved.schema_version, 'coach-skill-evidence/1');
  assert.equal(saved.absolute.model_version, 'phys-line-v3');
  assert.equal(saved.absolute.line_version, 'phys-line-v3');
  assert.equal(saved.absolute.mean_version, 'mean-os-pattern-span-v3');
  assert.equal(Object.keys(saved.absolute.axes).length, 37);
  assert.equal(saved.absolute.axes.HSTAIR_ONEHAND_L.unit, 'notes/s/hand');
  assert.equal(saved.absolute.axes.HSTAIR_ONEHAND_R.unit, 'notes/s/hand');
  assert.deepEqual(Object.keys(projectFeatureNps(saved, 'U 1', 'DP')), ['NOTES', 'CHORD', 'PEAK', 'CHARGE', 'SCRATCH', 'PHRASE', 'JACK', 'TRILL', 'RAND']);
});

test('v2 사용자 결과 유지', async () => {
  const io = ioOf();
  const result = await runDp(io, dpVersionsV2, vendor.CONFIG_V2, { computePhysLine: input => vendor.computePhysLine(input) });
  assert.equal(result.status, 'ready');
  const saved = JSON.parse(io.state.writes[0].body);
  assert.equal(saved.absolute.model_version, 'phys-line-v2');
  assert.equal(saved.absolute.mean_version, 'mean-os-pattern-span-v2');
  assert.equal(Object.keys(saved.absolute.axes).length, 35);
  assert.deepEqual(Object.keys(projectFeatureNps(saved, 'U 1', 'DP')), ['NOTES', 'CHORD', 'PEAK', 'CHARGE', 'SCRATCH', 'PHRASE', 'JACK', 'TRILL', 'RAND']);
});

test('v3 사용자에 v2 tuple 거절', async () => {
  const preview = await runDp(ioOf(), dpVersionsV3, vendor.CONFIG_V3, { dryRun: true });
  const previousV2 = { schema_version: 'coach-skill-evidence/1', iidx_id: 'U 1', play_style: 'DP', absolute: {
    status: 'ready', stale: false, source_revision: preview.source_revision, model_version: 'phys-line-v2', line_version: 'phys-line-v2',
    mean_version: 'mean-os-pattern-span-v2', q_version: 'q-samehand-2s-v1', time_axis_version: 'ta-20261004', axes: {} } };
  const io = ioOf({ 'phys/user/U%201.json': { body: JSON.stringify(previousV2), etag: 'saved-v2' } });
  const generated = await runDp(io, dpVersionsV3, vendor.CONFIG_V3, { computePhysLine: input => vendor.computePhysLine(input) });
  assert.equal(generated.status, 'ready');
  assert.equal(generated.changed, true);
  assert.equal(JSON.parse(io.state.writes[0].body).absolute.model_version, 'phys-line-v3');
  const recordV3 = { schema_version: 'coach-skill-evidence/1', iidx_id: 'U 1', play_style: 'DP', absolute: {
    status: 'ready', stale: false, model_version: 'phys-line-v3', line_version: 'phys-line-v3', mean_version: 'mean-os-pattern-span-v3',
    q_version: 'q-samehand-2s-v1', time_axis_version: 'ta-20261004',
    axes: Object.fromEntries(vendor.AXES_V3.map(axis => [axis, { line: 1, unit: vendor.UNIT_V3[axis] }])) } };
  assert.equal(projectFeatureNps(recordV3, 'U 1', 'DP').NOTES, 1);
  recordV3.absolute.mean_version = 'mean-os-pattern-span-v2';
  assert.equal(projectFeatureNps(recordV3, 'U 1', 'DP'), null);
  const mixedIo = ioOf();
  const result = await runDp(mixedIo, { ...dpVersionsV3, mean_version: 'mean-os-pattern-span-v2' }, vendor.CONFIG_V3);
  assert.equal(result.status, 'skipped');
  assert.equal(result.reason, 'versions_mismatch');
  assert.equal(mixedIo.state.reads.length, 0);
  assert.equal(mixedIo.state.writes.length, 0);
});

test('SP 사용자 결과 유지', async () => {
  const io = ioOf();
  const result = await run(io, { computePhysLine: input => vendor.computePhysLine(input) });
  assert.equal(result.status, 'ready');
  const saved = JSON.parse(io.state.writes[0].body);
  assert.equal(saved.play_style, 'SP');
  assert.equal(saved.absolute.model_version, 'phys-line-sp-v1');
  assert.equal(Object.keys(saved.absolute.axes).length, 19);
  assert.ok(Object.values(saved.absolute.axes).every(axis => axis.unit === 'notes/s/side'));
});

test('v2 workflow 기본 env의 tuple로 사용자 생성', async () => {
  const fixtureEnv = { PHYS_MODEL_VERSION: 'phys-line-v2', PHYS_LINE_VERSION: 'phys-line-v2', PHYS_MEAN_VERSION: 'mean-os-pattern-span-v2',
    PHYS_Q_VERSION: 'q-samehand-2s-v1', PHYS_TIME_AXIS_VERSION: 'ta-20261004' };
  const tuple = { model_version: fixtureEnv.PHYS_MODEL_VERSION, line_version: fixtureEnv.PHYS_LINE_VERSION,
    mean_version: fixtureEnv.PHYS_MEAN_VERSION, q_version: fixtureEnv.PHYS_Q_VERSION, time_axis_version: fixtureEnv.PHYS_TIME_AXIS_VERSION };
  const io = ioOf();
  const result = await runDp(io, tuple, vendor.CONFIG_V2, { computePhysLine: input => vendor.computePhysLine(input) });
  assert.equal(result.status, 'ready');
  const saved = JSON.parse(io.state.writes[0].body);
  assert.equal(saved.absolute.model_version, 'phys-line-v2');
  assert.equal(saved.absolute.line_version, 'phys-line-v2');
  assert.equal(saved.absolute.mean_version, 'mean-os-pattern-span-v2');
  assert.equal(saved.absolute.q_version, 'q-samehand-2s-v1');
  assert.equal(saved.absolute.time_axis_version, 'ta-20261004');
  assert.equal(Object.keys(saved.absolute.axes).length, 35);
});
