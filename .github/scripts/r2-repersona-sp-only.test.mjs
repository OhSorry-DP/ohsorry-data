import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { parseArgs, personaFields, runCoachOnly, runSpOnlyBatch, updateSinglePersona } from './r2-repersona.mjs';

const id = '12345678';
const songs = [{ song_id: 101, title: 'TEST', textage_song_id: 'test' }];
const original = () => ({
  user: { iidx_id: id, star: 8, native_star: 9, r_star: 10, sp_cpi: 11, sp_star: 12, sp_r_star: 13 },
  dp: [{ song_id: 202, old: 'dp row' }], sp: [{ song_id: 101, diff: 3, ex_score: 1900, lamp: 6 }],
  persona: { dp: 'keep' }, spPersona: { sp: 'old' }, reachNps: { dpNps: 'keep' },
  spReachNps: { spNps: 'keep' }, nested: { keep: [1, { value: true }] }, plays: 19,
});

function clientFor(initial = original(), onPut) {
  let data = structuredClone(initial);
  const puts = [];
  return {
    puts,
    async read(key) {
      if (key !== `user/${id}.json`) return null;
      return { body: JSON.stringify(data), etag: '"etag-1"' };
    },
    async put(key, body, condition) {
      puts.push({ key, data: JSON.parse(body), condition });
      await onPut?.(puts.length);
      data = JSON.parse(body);
    },
    current: () => structuredClone(data),
  };
}

function resources() {
  return {
    norm: value => value,
    textageMeta: { songs: { test: { title: 'TEST', levels: { SA: 12 }, notes: { SA: 1000 } } } },
    spKeymaps: {
      scoresByKey: new Map([['test|ANOTHER', {}]]),
      noteByKey: new Map([['test|ANOTHER', 1000]]),
      bpmByNorm: new Map([['test', 180]]),
      offByKey: new Map(),
    },
    popmeanSp: { axes: { layout: { DOUBLE_STAIR: { mu: 0, sd: 1 } } }, derived: { sample: { mu: 0, sd: 1 } } },
    pop: { sp: { NOTES: { mean: 0, sd: 1 } } },
    personaLib: { richReportOf() {} },
  };
}

function engineFor(calculate = () => ({ generated: 'sp' })) {
  return {
    spChartsFromGridRows(rows) { return rows.map(row => ({ title: row.title, diff: 'ANOTHER', exScore: row.ex_score, lampNum: row.lamp })); },
    spPersonaFor(charts) { return charts.length ? calculate(charts) : null; },
  };
}

test('SP only updates persona and preserves all other fields', async () => {
  const client = clientFor();
  const before = original();
  const patternAxes = {
    DELAY: 0.75, ZURE: null, GACHI: -0.5, DOUBLE_TRILL: null,
    DENIM: 1.25, CN_MULTI: null, CN_OFFSET: -0.25,
  };
  const results = await runSpOnlyBatch({ ids: [id], client, R: resources(),
    engine: engineFor(() => ({ generated: 'sp', patternAxes })), songs });
  assert.deepEqual(results, [{ id, updated: true }]);
  assert.equal(client.puts.length, 1);
  const written = client.puts[0].data;
  assert.deepEqual(written.spPersona, { generated: 'sp', patternAxes });
  assert.deepEqual(Object.keys(written.spPersona.patternAxes), [
    'DELAY', 'ZURE', 'GACHI', 'DOUBLE_TRILL', 'DENIM', 'CN_MULTI', 'CN_OFFSET',
  ]);
  for (const key of ['user', 'dp', 'sp', 'persona', 'reachNps', 'spReachNps', 'nested', 'plays']) {
    assert.deepEqual(written[key], before[key]);
    assert.equal(Object.hasOwn(written, key), Object.hasOwn(before, key));
  }
});

test('SP only skips writes when resources are missing', async () => {
  const cases = [
    ['SP slim', R => { R.spKeymaps = null; }],
    ['metadata', R => { R.textageMeta = null; }],
    ['engine', R => { R.personaLib = null; }],
    ['population statistics', R => { R.popmeanSp = null; }],
  ];
  for (const [, remove] of cases) {
    const R = resources(); remove(R);
    const client = clientFor();
    const result = await runSpOnlyBatch({ ids: [id], client, R, engine: engineFor(), songs });
    assert.equal(result[0].skipped, true);
    assert.equal(client.puts.length, 0);
  }
});

test('SP only skips writes when population statistics mismatch', async () => {
  const R = resources();
  R.populationNormStatus = { present: true, mismatches: ['persona-popmean-sp.json'] };
  const client = clientFor();
  const result = await runSpOnlyBatch({ ids: [id], client, R, engine: engineFor(), songs });
  assert.equal(result[0].skipped, true);
  assert.equal(client.puts.length, 0);
});

test('SP only dry run never writes', async () => {
  const client = clientFor();
  const result = await runSpOnlyBatch({ ids: [id], client, R: resources(), engine: engineFor(), songs, dry: true });
  assert.deepEqual(result, [{ id, dry: true, changed: true }]);
  assert.equal(client.puts.length, 0);
});

test('SP only preserves concurrency and conflicts', async () => {
  const conflictClient = clientFor(original(), count => {
    if (count === 1) throw new Error('HTTP 412');
  });
  const result = await updateSinglePersona(id, { client: conflictClient, spOnly: true,
    calculate: async () => ({ spPersona: { next: true } }) });
  assert.deepEqual(result, { updated: true });
  assert.equal(conflictClient.puts.length, 2);
  assert.deepEqual(conflictClient.puts.map(put => put.condition), ['"etag-1"', '"etag-1"']);
  assert.match(fs.readFileSync('.github/workflows/repersona-r2.yml', 'utf8'), /concurrency:\s*\n\s+group: repersona-r2\s*\n\s+cancel-in-progress: false/);
});

test('SP only keeps default and coach mode', async () => {
  assert.deepEqual(parseArgs([]), { dry: false, coachOnly: false, spOnly: false, limit: Infinity, concurrency: 4 });
  assert.equal(parseArgs(['--coach-only']).coachOnly, true);
  assert.throws(() => parseArgs(['--coach-only', '--sp-only']), /cannot be used together/);

  const data = original();
  const legacy = personaFields(data, {}, new Map(), [], {
    chartsFromGridRows: () => [], attachArrange: rows => rows,
    spChartsFromGridRows: () => [], personaFor: () => ({ dp: 'legacy' }),
    spPersonaFor: () => ({ sp: 'legacy' }), spReachNpsFor: () => ({ ok: true, value: { refreshed: true } }),
  }, []);
  const defaultClient = clientFor(data);
  assert.deepEqual(await updateSinglePersona(id, { client: defaultClient, calculate: async () => legacy }), { updated: true });
  assert.deepEqual(defaultClient.current().persona, { dp: 'legacy' });
  assert.deepEqual(defaultClient.current().spReachNps, { refreshed: true });

  let coachArgs;
  const coachResults = await runCoachOnly({ ids: [id], options: parseArgs(['--coach-only']), client: {},
    producerMain: async args => { coachArgs = args; return [{ ok: true, puts: 0 }]; } });
  assert.equal(coachResults.length, 1);
  assert.deepEqual(coachArgs.slice(0, 3), ['--only', id, '--concurrency']);
});
