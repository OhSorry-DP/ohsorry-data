import test from 'node:test';
import assert from 'node:assert/strict';
import { personaFor, spPersonaFor } from './persona-lib.mjs';

const SP_AXES = [
  ['DELAY', '딜레이'],
  ['ZURE', '즈레'],
  ['GACHI', '가치오시'],
  ['DOUBLE_TRILL', '이중트릴'],
  ['DENIM', '데님'],
  ['CN_MULTI', '다중차지'],
  ['CN_OFFSET', '시간차차지'],
];

function spFixture(count, scoreFor = () => ({})) {
  const ownSp = Array.from({ length: count }, (_, i) => ({
    title: `song${i}`, textageSongId: `tx${i}`,
    diff: 'ANOTHER',
    exScore: 2 * (i + 1),
    gameLevel: 12,
  }));
  const noteByKey = new Map();
  const scoresByKey = new Map();
  for (let i = 0; i < count; i++) {
    const key = `${ownSp[i].textageSongId}|${ownSp[i].diff}`;
    noteByKey.set(key, 100);
    scoresByKey.set(key, {
      NOTES: 100,
      SARA_RHYTHM: {},
      KEY_RHYTHM: {},
      ...scoreFor(i),
    });
  }
  const calls = [];
  const R = {
    norm: (value) => value,
    textageMeta: { songs: Object.fromEntries(ownSp.map(chart => [chart.textageSongId, { title: chart.title }])) },
    spKeymaps: {
      noteByKey,
      scoresByKey,
      bpmById: new Map(),
      offByKey: new Map(),
    },
    spRateRef: null,
    personaLib: {
      richReportOf: (profile, lang = 'ko') => {
        calls.push(profile);
        return {
          head: lang,
          report: 'report',
          persona: {
            oneLiner: 'summary',
            prose: 'prose',
            tags: [],
            rel: { NOTES: 1, CHORD: 2 },
          },
        };
      },
    },
  };
  return { ownSp, R, calls };
}

function axisProfile(calls) {
  return calls[0].layoutProfile;
}

test('SP serving persona supplies seven layout axes', () => {
  const { ownSp, R, calls } = spFixture(70, (i) => {
    const scores = {};
    for (let axis = 0; axis < SP_AXES.length; axis++) {
      const start = axis * 10;
      if (i >= start && i < start + 10) scores[SP_AXES[axis][0]] = 40 + (i - start) * 4;
    }
    return scores;
  });

  spPersonaFor(ownSp, R);

  const layout = axisProfile(calls);
  assert.deepEqual(layout.slice(-7).map(({ key, label }) => [key, label]), SP_AXES);
  for (let axis = 0; axis < SP_AXES.length; axis++) {
    const [key] = SP_AXES[axis];
    const start = axis * 10;
    const selected = Array.from({ length: 10 }, (_, offset) => ({
      resid: start + offset - 34.5,
      weight: (40 + offset * 4) / 100,
    }));
    const weightedMean = selected.reduce((sum, row) => sum + row.resid * row.weight, 0)
      / selected.reduce((sum, row) => sum + row.weight, 0);
    assert.deepEqual(layout.find((item) => item.key === key), {
      key,
      label: SP_AXES[axis][1],
      mean: weightedMean,
      n: 10,
    });
  }
});

test('SP serving persona checks score and chart thresholds', () => {
  let scores = Array.from({ length: 30 }, (_, i) => ({ DELAY: i < 9 ? 40 : (i === 9 ? 39 : 0) }));
  let fixture = spFixture(30, (i) => scores[i]);
  spPersonaFor(fixture.ownSp, fixture.R);
  assert.equal(axisProfile(fixture.calls)?.some((item) => item.key === 'DELAY') ?? false, false);

  scores = Array.from({ length: 30 }, (_, i) => ({ DELAY: i < 9 ? 40 : (i === 9 ? 40 : 0) }));
  fixture = spFixture(30, (i) => scores[i]);
  spPersonaFor(fixture.ownSp, fixture.R);
  const ready = axisProfile(fixture.calls).find((item) => item.key === 'DELAY');
  assert.equal(ready.label, '딜레이');
  assert.ok(Math.abs(ready.mean + 10) < 1e-12);
  assert.equal(ready.n, 10);
});

test('SP serving persona maps and serializes all seven pattern axes', () => {
  const patternAxes = {
    DELAY: 0.75,
    ZURE: null,
    GACHI: -0.5,
    DOUBLE_TRILL: null,
    DENIM: 1.25,
    CN_MULTI: null,
    CN_OFFSET: -0.25,
  };
  const { ownSp, R } = spFixture(30);
  const richReportOf = R.personaLib.richReportOf;
  R.personaLib.richReportOf = (profile, lang = 'ko') => {
    const report = richReportOf(profile, lang);
    report.persona.patternAxes = structuredClone(patternAxes);
    return report;
  };

  const result = spPersonaFor(ownSp, R);
  const stored = JSON.parse(JSON.stringify(result));
  assert.deepEqual(Object.keys(stored.patternAxes), SP_AXES.map(([key]) => key));
  assert.deepEqual(stored.patternAxes, patternAxes);
});

test('SP serving persona preserves rel and DP', (t) => {
  const legacyAxes = [
    'DOUBLE_STAIR', 'AXIS_SPEED', 'SPIRAL_UP', 'SPIRAL_DN', 'TRILL_K4', 'TRILL_K35',
    'TRILL_K24', 'JUMP_WIDE', 'PHRASE_LOOP_FAST', 'PEAK_CHORD_SIZE', 'CN_SOLO',
    'CN_CHORD', 'CN_MIX', 'CN_REPEAT', 'CN_SHAPE', 'CN_HOLD',
  ];
  const { ownSp, R, calls } = spFixture(70, (i) => ({
    ...Object.fromEntries([...legacyAxes, ...SP_AXES.map(([key]) => key)]
      .map((key) => [key, i < 10 ? 80 : 0])),
  }));
  const result = spPersonaFor(ownSp, R);
  assert.deepEqual(Object.keys(result), [
    'head', 'oneLiner', 'prose', 'report', 'tags', 'rel', 'nCharts', '_v', 'i18n',
  ]);
  assert.deepEqual(result.rel, {
    NOTES: 1, CHORD: 2, PEAK: null, CHARGE: null, SCRATCH: null,
    'SOF-LAN': null, PHRASE: null, JACK: null, TRILL: null, RAND: null,
  });
  const layout = axisProfile(calls);
  assert.equal(layout.length, 23);
  assert.deepEqual(layout.slice(0, 16).map(({ key }) => key), legacyAxes);
  assert.deepEqual(calls[0].muriProfile, null);

  const dpCharts = Array.from({ length: 30 }, (_, i) => ({
    title: `dp${i}`, textageSongId: `tx${i}`, diff: 'ANOTHER', exScore: 100,
    noteCount: 100, gameLevel: 12, lamp: 5, lampNum: 5, missCount: i,
  }));
  const dpR = {
    patternsMap: {}, ratingData: {}, zasaData: [], rateRef: {}, featScores: {},
    norm: (value) => value,
    textageMeta: { songs: Object.fromEntries(ownSp.map(chart => [chart.textageSongId, { title: chart.title }])) },
    weaknessLib: {
      FEATS: ['NOTES'],
      calcUserWeakness: ({ allCharts }) => ({
        NOTES: 0.25,
        __entries: allCharts.map((chart) => ({ chartId: `${chart.textageSongId}|DP_ANO`, residual: 1 })),
      }),
    },
    personaLib: {
      richReportOf: (profile, lang = 'ko') => ({
        head: lang,
        report: JSON.stringify(profile),
        persona: { oneLiner: 'summary', prose: 'prose', tags: [], rel: { NOTES: 1 } },
      }),
    },
  };
  for (const chart of dpCharts) dpR.featScores[chart.textageSongId] = { DP_ANO: { HANDS_LHAND: 80 } };
  t.mock.method(Date.prototype, 'toISOString', () => '2026-09-30T00:00:00.000Z');
  assert.deepEqual(personaFor(dpCharts, dpR), personaFor(dpCharts, dpR));
  assert.equal(personaFor(dpCharts, dpR).layoutProfile.length, 18);
});
