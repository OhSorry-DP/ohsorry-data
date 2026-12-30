import test from 'node:test';
import assert from 'node:assert/strict';
import { spPersonaFor } from './persona-lib.mjs';

function spFixture(delayScores) {
  const ownSp = Array.from({ length: 30 }, (_, i) => ({
    title: `song${i}`, textageSongId: `tx${i}`,
    diff: 'ANOTHER',
    exScore: i < 11 ? (i === 10 ? 100 : 100 + 2 * i) : 0,
    gameLevel: i + 1,
  }));
  const noteByKey = new Map();
  const scoresByKey = new Map();
  const spRateRef = {};

  for (let i = 0; i < ownSp.length; i++) {
    const chart = ownSp[i];
    const key = `${chart.textageSongId}|${chart.diff}`;
    noteByKey.set(key, 100);
    scoresByKey.set(key, {
      DELAY: delayScores[i] ?? 0,
      DOUBLE_STAIR: i < 10 ? 40 : 0,
      SARA_RHYTHM: {},
      KEY_RHYTHM: {},
    });
    if (i < 10) spRateRef[chart.gameLevel] = 50;
    if (i === 10) spRateRef[chart.gameLevel] = -50;
  }

  const profiles = [];
  const R = {
    norm: (value) => value,
    textageMeta: { songs: Object.fromEntries(ownSp.map(chart => [chart.textageSongId, { title: chart.title }])) },
    spKeymaps: {
      noteByKey,
      scoresByKey,
      bpmById: new Map(),
      offByKey: new Map(),
    },
    spRateRef,
    personaLib: {
      richReportOf: (profile, lang = 'ko') => {
        profiles.push(profile);
        return {
          head: lang,
          report: 'report',
          persona: { oneLiner: 'summary', prose: 'prose', tags: [], rel: {} },
        };
      },
    },
  };

  return { ownSp, R, profiles };
}

test('SP serving persona null score preserves overall residual center', () => {
  const delayScores = Array(30).fill(0);
  for (let i = 0; i < 10; i++) delayScores[i] = 40;
  const fixture = spFixture(delayScores);
  spPersonaFor(fixture.ownSp, fixture.R);

  const profile = fixture.profiles[0];
  const layout = Object.fromEntries(profile.layoutProfile.map((item) => [item.key, item]));
  const center = 145 / 11;
  const expectedMean = 4.5 - center;
  assert.equal(profile.overallResid, center);
  assert.equal(layout.DELAY.n, 10);
  assert.ok(Math.abs(layout.DELAY.mean - expectedMean) < 1e-12);
  assert.equal(layout.DOUBLE_STAIR.n, 10);
  assert.ok(Math.abs(layout.DOUBLE_STAIR.mean - expectedMean) < 1e-12);

  delayScores[10] = 40;
  const finalScored = spFixture(delayScores);
  spPersonaFor(finalScored.ownSp, finalScored.R);
  const finalLayout = finalScored.profiles[0].layoutProfile.find((item) => item.key === 'DELAY');
  assert.equal(finalLayout.n, 11);
  assert.ok(Math.abs(finalLayout.mean) < 1e-12);

  const nineSuccesses = Array(30).fill(0);
  for (let i = 0; i < 9; i++) nineSuccesses[i] = 40;
  const belowGate = spFixture(nineSuccesses);
  spPersonaFor(belowGate.ownSp, belowGate.R);
  assert.equal(belowGate.profiles[0].layoutProfile?.some((item) => item.key === 'DELAY') ?? false, false);
});
