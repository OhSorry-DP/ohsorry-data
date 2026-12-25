import test from 'node:test';
import assert from 'node:assert/strict';
import { mergeEreterHistory, parseEreterHtml, assertBackupMatches, assertNoUnapprovedBpLoss, EXTERNAL_SONGS } from './import-ereter-history.mjs';

const aliases = { v: 1, rules: [] };
const songs = [
  { song_id: 100, title: 'Alpha', ac: 1, legen: null, textage_song_id: 'alpha', series_no: 34 },
  { song_id: 101, title: 'Beta', ac: 1, legen: null, textage_song_id: 'beta', series_no: 34 },
  { song_id: 102, title: 'Gamma', ac: 1, legen: null, textage_song_id: 'gamma', series_no: 34 },
  { song_id: 103, title: 'Delta', ac: 1, legen: null, textage_song_id: 'delta', series_no: 34 },
];
const row = (song, date, { version = 34, lamp = 3, ex = 900, bp = 10, note = 1000 } = {}) =>
  [song, 3, lamp, ex, version, `${date}T12:00:00+09:00`, date, 1, bp, note];
const entry = ({ externalId, title, date, version = 34, ex = 900, lamp = 3, scoreUpdated = true }) => ({
  index: 0, externalId, title, diff: 3, date, version, scoreUpdated, score: { arrow: scoreUpdated }, finalEx: ex, finalLamp: lamp,
});

test('낮은 옛 점수도 추가하고 기존 행 바이트 내용과 순서를 보존한다', () => {
  const old = row(100, '2024-01-02', { version: 32, ex: 1200 });
  const parsedRows = [entry({ externalId: 1, title: 'Alpha', date: '2024-02-03', version: 32, ex: 700 })];
  const result = mergeEreterHistory({ id: 'u1', parsedRows, histRows: [old], songs, aliases });
  assert.equal(result.additions.length, 1);
  assert.equal(result.merged[1][3], 700);
  assert.deepEqual(result.merged[0], old);
});

test('별칭 적용 뒤 같은 날짜의 같은 채보는 새 행만 버린다', () => {
  const old = row(100, '2025-01-02', { version: 33, ex: 700 });
  const result = mergeEreterHistory({ id: 'u1', parsedRows: [entry({ externalId: 1, title: 'Alpha', date: '2025-01-02', version: 33, ex: 800 })], histRows: [old], songs, aliases });
  assert.equal(result.additions.length, 0);
  assert.equal(result.report.sameDayDiscarded, 1);
  assert.deepEqual(result.merged, [old]);
});

test('램프 단독 행을 같은 작품·이전 작품·출처 없음으로 나눈다', () => {
  const html = '<main>/iidxplayerdata/12345678/recent/</main><table><tbody><tr><td>☆12</td><td><a href="/iidxranking/2143/12345678/">A &amp; B <span>(ANOTHER)</span></a></td><td colspan="3">-</td><td>1000</td><td>→</td><td>1200</td><td sort-value="7"><span>NO PLAY</span></td><td>→</td><td><span>FULLCOMBO</span></td><td>2026-10-01</td></tr></tbody></table>';
  const [parsed] = parseEreterHtml(html, '12345678');
  assert.equal(parsed.title, 'A & B');
  assert.equal(parsed.finalLamp, 7);
  assert.equal(parsed.finalEx, 1200);
  const parsedRows = [
    entry({ externalId: 11, title: 'Alpha', date: '2025-10-01', version: 33, ex: 500 }),
    entry({ externalId: 11, title: 'Alpha', date: '2025-10-02', version: 33, ex: 500, lamp: 5, scoreUpdated: false }),
    entry({ externalId: 12, title: 'Beta', date: '2025-10-01', version: 33, ex: 400 }),
    entry({ externalId: 12, title: 'Beta', date: '2026-10-01', version: 34, ex: 400, lamp: 5, scoreUpdated: false }),
    entry({ externalId: 13, title: 'Gamma', date: '2026-10-02', version: 34, ex: 600, lamp: 3, scoreUpdated: false }),
  ];
  const result = mergeEreterHistory({ id: 'u1', parsedRows, histRows: [row(101, '2026-09-30', { version: 34, lamp: 3, ex: 300 })], songs, aliases });
  assert.deepEqual(result.report.lampSources, { sameVersion: 1, previousVersion: 1, unknown: 1 });
  const previousWorkLamp = result.additions.find((item) => item[0] === 101 && item[6] === '2026-10-01');
  const unknownLamp = result.additions.find((item) => item[0] === 102);
  assert.equal(previousWorkLamp[3], null);
  assert.equal(unknownLamp[3], null);
  assert.equal(result.additions.find((item) => item[0] === 100 && item[6] === '2025-10-02')[3], 500);
});

test('동일 입력 재실행은 hist 추가를 만들지 않는다', () => {
  const parsedRows = [entry({ externalId: 1, title: 'Alpha', date: '2025-03-04', version: 33, ex: 800 })];
  const first = mergeEreterHistory({ id: 'u1', parsedRows, histRows: [], songs, aliases });
  const second = mergeEreterHistory({ id: 'u1', parsedRows, histRows: first.merged, songs, aliases });
  assert.equal(second.additions.length, 0);
  assert.deepEqual(second.merged, first.merged);
});

test('백업 SHA와 현재본이 다르면 쓰기 준비를 중단한다', () => {
  assert.throws(() => assertBackupMatches('0'.repeat(64), Buffer.from('current')), /백업 SHA 불일치/);
});

test('통산 최고 EX 동점 BP 소실은 명시 승인 없이 거부한다', () => {
  const losses = [{ tied: true, song_id: 100, diff: 3, lost: ['bp'] }];
  assert.throws(() => assertNoUnapprovedBpLoss(losses, false), /--allow-bp-loss/);
  assert.doesNotThrow(() => assertNoUnapprovedBpLoss(losses, true));
});

test('같은 이레터 채보·날짜의 중복 행은 EX와 램프 최댓값으로 합친다', () => {
  const parsedRows = [
    entry({ externalId: 1, title: 'Alpha', date: '2025-03-04', version: 33, ex: 2070, lamp: 4 }),
    entry({ externalId: 1, title: 'Alpha', date: '2025-03-04', version: 33, ex: 2093, lamp: 7 }),
  ];
  const result = mergeEreterHistory({ id: 'u1', parsedRows, histRows: [], songs, aliases });
  assert.equal(result.additions.length, 1);
  assert.deepEqual(result.additions[0].slice(2, 4), [7, 2093]);
  assert.deepEqual([result.report.combinedGroups, result.report.combinedRows], [1, 1]);
});

test('확정 외부 번호를 연결하고 제목 번호끼리의 같은 채보 충돌은 모두 보류한다', () => {
  for (const externalId of [5110, 5111, 5112]) assert.equal(EXTERNAL_SONGS.get(externalId), 1677);
  const parsedRows = [
    entry({ externalId: 9001, title: 'Alpha', date: '2025-03-04', version: 33, ex: 800 }),
    { ...entry({ externalId: 9002, title: 'Alpha', date: '2025-03-05', version: 33, ex: 810 }), index: 1 },
  ];
  const result = mergeEreterHistory({ id: 'u1', parsedRows, histRows: [], songs, aliases });
  assert.equal(result.additions.length, 0);
  assert.deepEqual(result.report.decisions.map(({ externalId, status, reason }) => ({ externalId, status, reason })), [
    { externalId: 9001, status: 'held', reason: 'external-id-collision' },
    { externalId: 9002, status: 'held', reason: 'external-id-collision' },
  ]);
});

test('삽입 근거로 DP -1을 삭제·날짜 작품으로 변경하고 충돌과 기존 행을 보존한다', () => {
  const known = row(100, '2024-01-01', { version: 32, ex: 300, lamp: 4 });
  const deleteUnknown = row(101, '2025-01-01', { version: -1, ex: 100, lamp: 3 });
  const changeUnknown = row(102, '2025-02-01', { version: -1, ex: 900, lamp: 7 });
  const conflictUnknown = row(103, '2025-03-01', { version: -1, ex: 900, lamp: 7 });
  const conflictKnown = row(103, '2025-03-01', { version: 32, ex: 100, lamp: 2 });
  const parsedRows = [
    entry({ externalId: 1, title: 'Beta', date: '2025-01-05', version: 32, ex: 120, lamp: 4 }),
    entry({ externalId: 2, title: 'Gamma', date: '2025-02-05', version: 32, ex: 850, lamp: 6 }),
    entry({ externalId: 3, title: 'Delta', date: '2025-03-05', version: 32, ex: 500, lamp: 4 }),
  ];
  const result = mergeEreterHistory({ id: 'u1', parsedRows, histRows: [known, deleteUnknown, changeUnknown, conflictUnknown, conflictKnown], songs, aliases });
  assert.deepEqual([result.report.unknownDeleted, result.report.unknownChanged, result.report.unknownConflicts], [1, 1, 1]);
  assert.deepEqual(result.merged[0], known);
  assert.equal(result.merged.find((item) => item[0] === 102 && item[5] === changeUnknown[5])[4], 32);
  assert.equal(result.merged.find((item) => item[0] === 103 && item[5] === conflictUnknown[5])[4], -1);
  assert.ok(result.report.unknownRepairs.some((item) => item.action === 'deleted' && item.before[0] === 101));
});

test('버전 -1 교체를 반영한 이레터 입력 재실행은 변화가 없다', () => {
  const unknown = row(102, '2025-02-01', { version: -1, ex: 900, lamp: 7 });
  const parsedRows = [entry({ externalId: 2, title: 'Gamma', date: '2025-02-05', version: 32, ex: 850, lamp: 6 })];
  const first = mergeEreterHistory({ id: 'u1', parsedRows, histRows: [unknown], songs, aliases });
  const second = mergeEreterHistory({ id: 'u1', parsedRows, histRows: first.merged, songs, aliases });
  assert.equal(second.additions.length, 0);
  assert.equal(second.report.unknownChanged, 0);
  assert.deepEqual(second.merged, first.merged);
});
