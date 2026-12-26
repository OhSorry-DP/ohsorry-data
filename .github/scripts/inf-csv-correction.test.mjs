import test from 'node:test';
import assert from 'node:assert/strict';
import { computeCorrection } from '../../supabase/functions/inf-csv/correction.mjs';

const songs = [
  { song_id: 1, title: 'Song One', ac: 2 },
  { song_id: 2, title: 'Song Two', ac: 2 },
];
const difficulties = ['BEGINNER', 'NORMAL', 'HYPER', 'ANOTHER', 'LEGGENDARIA'];
const nowMs = Date.parse('2024-01-03T00:00:00+09:00');
const aliases = { v: 1, rules: [] };

function header(title = 'タイトル') {
  return [
    'バージョン',
    title,
    'アーティスト',
    ...difficulties.flatMap((level) => [
      `${level} スコア`,
      `${level} 最終スコア更新時刻`,
      `${level} ミスカウント`,
      `${level} クリアタイプ`,
      `${level} プレー回数`,
      `${level} 最終プレー日時`,
    ]),
  ];
}

function csvRow(title, score = 100, updated = '2024-01-02 10:00', played = updated) {
  const row = [
    '1st&substream',
    title,
    'dj nagureo',
  ];
  for (let diff = 0; diff < 5; diff += 1) {
    row.push('---', '---', '---', '', '---', '---');
  }
  row[3] = String(score);
  row[4] = updated;
  row[5] = '4';
  row[6] = '';
  row[7] = '1';
  row[8] = played;
  return row;
}

function csv(rows = [csvRow('Song One')], title = 'タイトル', trailingHeader = false) {
  const columns = header(title);
  if (trailingHeader) columns.push('');
  const text = [columns, ...rows].map((row) => row.join(',')).join('\r\n');
  return new TextEncoder().encode(text);
}

function historyRow(songId, exScore, date = '2024-01-01T10:00:00+00:00', options = {}) {
  return [
    songId,
    options.diff ?? 0,
    options.lamp ?? 4,
    exScore,
    options.version ?? 0,
    date,
    options.day ?? new Date(Date.parse(date) + 9 * 60 * 60 * 1000).toISOString().slice(0, 10),
    options.style ?? 0,
    options.bp ?? 2,
    options.noteCount ?? 100,
  ];
}

function compute(csvBytes, histRows = [], options = {}) {
  return computeCorrection({
    csvBytes,
    mode: 'sp',
    histRows,
    bufferRows: [],
    songs,
    aliases,
    nowMs,
    ...options,
  });
}

test('R4 점수 추가와 요약 형식을 확인하고 입력을 보존한다', () => {
  const bytes = csv();
  const before = [...bytes];
  const result = compute(bytes);
  assert.deepEqual(result.histRows[0], [
    1, 0, 0, 100, 0, '2024-01-02T01:00:00+00:00', '2024-01-02', 0, 4, null,
  ]);
  assert.equal(result.summary.addedOrRaised, 1);
  assert.equal(result.summary.correctedCharts, 0);
  assert.equal(result.summary.firstDate, '2024-01-02 10:00');
  assert.deepEqual(Object.keys(result.summary), [
    'deletedRecords', 'correctedCharts', 'addedOrRaised', 'conflictCharts',
    'skippedSongNames', 'firstDate', 'lastDate', 'deletionExamples', 'noChanges',
  ]);
  assert.deepEqual([...bytes], before);
});

test('공식 헤더와 빈칸 및 --- 값을 파싱하고 잘못된 입력을 거부한다', () => {
  const extraSong = [...songs, { song_id: 3, title: 'Song "Three" A', ac: 2 }];
  const bytes = csv([csvRow('Song "Three" A')], 'タイトル', true);
  const bomBytes = new Uint8Array([0xef, 0xbb, 0xbf, ...bytes]);
  const result = computeCorrection({
    csvBytes: bomBytes, mode: 'sp', histRows: [], bufferRows: [],
    songs: extraSong, aliases, nowMs,
  });
  assert.equal(result.histRows[0][0], 3);
  assert.equal(result.histRows[0][2], 0);
  assert.equal(result.histRows[0][8], 4);

  const malformedNumber = csv([(() => {
    const row = csvRow('Song One');
    row[3] = '1x';
    return row;
  })()]);
  const malformedTime = csv([(() => {
    const row = csvRow('Song One');
    row[4] = '2024-02-31 10:00';
    return row;
  })()]);
  assert.throws(() => compute(csv([csvRow('Song One')], 'Title')), (error) => error.code === 'INVALID_CSV');
  assert.throws(() => compute(malformedNumber), (error) => error.code === 'INVALID_CSV');
  assert.throws(() => compute(malformedTime), (error) => error.code === 'INVALID_CSV');
});

test('R1은 CSV보다 높은 기존 점수만 지우고 CSV 점수를 다시 추가한다', () => {
  const history = [
    historyRow(1, 120),
    historyRow(2, 100, '2024-01-01T11:00:00+00:00'),
  ];
  const result = compute(csv([csvRow('Song One'), csvRow('Song Two')]), history);
  assert.equal(result.summary.deletedRecords, 1);
  assert.deepEqual(compute(csv([csvRow('Song One', '---'), csvRow('Song Two')]), history).summary.deletionExamples, [{ title: 'Song One', difficulty: 0, storedScore: 120, csvScore: 0, date: '2024-01-01 19:00' }]);
  assert.equal(result.histRows.some((row) => row[0] === 1 && row[3] === 100), true);
  assert.equal(result.histRows.some((row) => row[0] === 2), true);
});

test('자연키 충돌은 R4를 건너뛰고 채보 충돌로 센다', () => {
  const history = [historyRow(1, 80, '2024-01-02T01:00:00+00:00')];
  const result = compute(csv(), history);
  assert.equal(result.summary.conflictCharts, 1);
  assert.equal(result.summary.addedOrRaised, 0);
  assert.equal(result.histRows.length, 1);
});

test('미반영 버퍼는 BUFFER_PENDING으로 거부한다', () => {
  const bufferRows = [{
    score_id: 1, song_id: 1, diff: 0, lamp: 4, ex_score: 90, played_version: 0,
    date: '2024-01-01T10:00:00+00:00', date_kst: '2024-01-01',
    play_style: 0, bp: 2, note_count: 100,
  }];
  assert.throws(
    () => compute(csv(), [], { bufferRows }),
    (error) => error.code === 'BUFFER_PENDING',
  );
});

test('R2는 19행·20행과 절반·절반 초과를 구분한다', () => {
  for (const [groupSize, badCount, expectedDeleted] of [
    [19, 11, 11],
    [20, 10, 10],
    [20, 11, 20],
  ]) {
    const count = groupSize + 40;
    const localSongs = Array.from({ length: count }, (_, index) => ({
      song_id: 100 + index,
      title: `Bulk ${index}`,
      ac: 2,
    }));
    const histories = localSongs.map((song, index) => historyRow(
      song.song_id,
      index < badCount ? 120 : 100,
      index < groupSize
        ? '2024-01-01T10:00:00+00:00'
        : `2024-01-01T${String(11 + Math.floor((index - groupSize) / 60)).padStart(2, '0')}:${String((index - groupSize) % 60).padStart(2, '0')}:00+00:00`,
    ));
    const result = compute(
      csv(localSongs.map((song) => csvRow(song.title))),
      histories,
      { songs: localSongs },
    );
    assert.equal(result.summary.deletedRecords, expectedDeleted);
  }
});

test('R2 날짜 묶음에 CSV 미등록 곡이 있어도 해당 버퍼 원본을 지운다', () => {
  const localSongs = Array.from({ length: 60 }, (_, index) => ({
    song_id: 200 + index,
    title: `Group ${index}`,
    ac: 2,
  }));
  const histories = localSongs.map((song, index) => historyRow(
    song.song_id,
    index < 11 ? 120 : 100,
    index < 20
      ? '2024-01-01T10:00:00+00:00'
      : `2024-01-01T${String(11 + Math.floor((index - 20) / 60)).padStart(2, '0')}:${String((index - 20) % 60).padStart(2, '0')}:00+00:00`,
  ));
  const unmatchedBuffer = {
    score_id: 700, song_id: 999, diff: 0, lamp: 4, ex_score: 100, played_version: 0,
    date: '2024-01-01T10:00:00+00:00', date_kst: '2024-01-01',
    play_style: 0, bp: 2, note_count: 100,
  };
  histories[19] = historyRow(999, 100, unmatchedBuffer.date);
  const csvRows = localSongs.slice(0, 19).map((song) => csvRow(song.title));
  const result = compute(csv(csvRows), histories, {
    songs: localSongs,
    bufferRows: [unmatchedBuffer],
  });
  assert.deepEqual(result.deleteBufferRows, [unmatchedBuffer]);
});

test('EX 일치율 50%는 통과하고 50% 미만은 거부한다', () => {
  for (const equalCount of [10, 9]) {
    const localSongs = Array.from({ length: 20 }, (_, index) => ({
      song_id: 300 + index,
      title: `Match ${index}`,
      ac: 2,
    }));
    const histories = localSongs.map((song, index) => historyRow(
      song.song_id,
      index < equalCount ? 100 : 90,
      `2024-01-01T${String(10 + Math.floor(index / 60)).padStart(2, '0')}:${String(index % 60).padStart(2, '0')}:00+00:00`,
    ));
    const input = {
      csvBytes: csv(localSongs.map((song) => csvRow(song.title))),
      mode: 'sp', histRows: histories, bufferRows: [], songs: localSongs, aliases, nowMs,
    };
    if (equalCount === 10) assert.doesNotThrow(() => computeCorrection(input));
    else assert.throws(() => computeCorrection(input), (error) => error.code === 'EX_MATCH_REJECTED');
  }
});

test('삭제율 70%는 거부하고 60%는 허용한다', () => {
  for (const badCount of [7, 6]) {
    const localSongs = Array.from({ length: 10 }, (_, index) => ({
      song_id: 400 + index,
      title: `Delete ${index}`,
      ac: 2,
    }));
    const histories = localSongs.map((song, index) => historyRow(
      song.song_id,
      index < badCount ? 120 : 100,
      `2024-01-01T${String(10 + index).padStart(2, '0')}:00:00+00:00`,
    ));
    const input = {
      csvBytes: csv(localSongs.map((song) => csvRow(song.title))),
      mode: 'sp', histRows: histories, bufferRows: [], songs: localSongs, aliases, nowMs,
    };
    if (badCount === 7) assert.throws(() => computeCorrection(input), (error) => error.code === 'DELETE_RATE_REJECTED');
    else assert.doesNotThrow(() => computeCorrection(input));
  }
});

test('EX 0·null과 안전 시각 뒤의 행은 삭제 대상에서 제외한다', () => {
  const histories = [
    historyRow(1, 0),
    historyRow(1, null, '2024-01-03T11:00:00+00:00'),
    historyRow(1, 120, '2024-01-04T10:00:00+00:00'),
  ];
  const result = compute(csv(), histories);
  assert.equal(result.summary.deletedRecords, 0);
  assert.equal(result.summary.addedOrRaised, 1);
  assert.equal(result.histRows.some((row) => row[3] === 120), true);
});

test('R3만 correctedCharts를 올리고 같은 날은 이동하지 않는다', () => {
  const localSongs = Array.from({ length: 20 }, (_, index) => ({
    song_id: 500 + index, title: `Move ${index}`, ac: 2,
  }));
  const histories = localSongs.map((song) => historyRow(
    song.song_id, 100, '2024-01-02T00:00:00+00:00',
  ));
  const earlierRows = localSongs.map((song, index) =>
    csvRow(song.title, 100, index === 0 ? '2024-01-01 09:00' : '2024-01-02 09:00', '2024-01-02 12:00'));
  const earlier = compute(csv(earlierRows), histories, { songs: localSongs });
  assert.equal(earlier.histRows.find((row) => row[0] === 500 && row[3] === 100)[5], '2024-01-01T00:00:00+00:00');
  assert.equal(earlier.histRows.find((row) => row[0] === 500 && row[2] === 4)[5], '2024-01-02T00:00:00+00:00');
  assert.equal(earlier.summary.correctedCharts, 1);
  assert.equal(earlier.summary.addedOrRaised, 0);

  const sameDayRows = localSongs.map((song) =>
    csvRow(song.title, 100, '2024-01-02 09:00', '2024-01-02 12:00'));
  const sameDay = compute(csv(sameDayRows), histories, { songs: localSongs });
  assert.equal(sameDay.histRows.find((row) => row[0] === 500)[5], '2024-01-02T00:00:00+00:00');
});
test('R1 뒤 재생에 되살아나는 숨은 버퍼 행을 반복 검사에서 삭제한다', () => {
  const histories = [
    historyRow(1, 120, '2024-01-01T00:00:00+00:00', { lamp: 7 }),
    historyRow(2, 100, '2024-01-01T01:00:00+00:00'),
  ];
  const hiddenBuffer = {
    score_id: 801, song_id: 1, diff: 0, lamp: 6, ex_score: 100, played_version: 0,
    date: '2024-01-01T00:00:00+00:00', date_kst: '2024-01-01',
    play_style: 0, bp: 2, note_count: 100,
  };
  const result = compute(csv([csvRow('Song One', 100), csvRow('Song Two', 100)]), histories, {
    bufferRows: [hiddenBuffer],
  });
  assert.deepEqual(result.deleteBufferRows, [hiddenBuffer]);
});
test('R1 버퍼 삭제는 변환 전 DB 객체를 반환하고 noChanges에 반영한다', () => {
  const histories = [
    historyRow(1, 120),
    historyRow(2, 100, '2024-01-01T11:00:00+00:00'),
  ];
  const bufferRow = {
    score_id: 70, song_id: 1, diff: 0, lamp: 4, ex_score: 120, played_version: 0,
    date: '2024-01-01T10:00:00+00:00', date_kst: '2024-01-01',
    play_style: 0, bp: 2, note_count: 100,
  };
  const result = compute(csv([csvRow('Song One'), csvRow('Song Two')]), histories, {
    bufferRows: [bufferRow],
  });
  assert.deepEqual(result.deleteBufferRows, [bufferRow]);
  assert.equal(result.summary.noChanges, false);
});

test('JST 하한과 nowMs 이후 24시간 경계를 검사한다', () => {
  assert.throws(
    () => compute(csv([csvRow('Song One', 100, '2020-06-30 23:59')])),
    (error) => error.code === 'TIME_REJECTED',
  );
  assert.throws(
    () => compute(csv([csvRow('Song One', 100, '2024-01-05 00:01')])),
    (error) => error.code === 'TIME_REJECTED',
  );
});

test('CSV와 무관한 곡 자료 형식 오류는 INVALID_CSV로 변환하지 않는다', () => {
  assert.throws(
    () => compute(csv(), [], { songs: [null] }),
    (error) => error instanceof TypeError && error.code === undefined,
  );
});

test('R3 점수일·램프일 분리와 같은 날·FAILED·승계·충돌을 확인한다', () => {
  const localSongs = Array.from({ length: 20 }, (_, index) => ({
    song_id: 900 + index, title: `Split ${index}`, ac: 2,
  }));
  const histories = localSongs.map((song, index) => historyRow(
    song.song_id, 100, '2024-01-02T00:00:00+00:00',
    { lamp: index === 2 ? 1 : index === 3 ? 5 : 4 },
  ));
  histories.push(historyRow(900, null, '2023-12-31T00:00:00+00:00', { lamp: 2 }));
  histories.push(historyRow(904, null, '2024-01-01T00:00:00+00:00', { lamp: 2 }));
  const rows = localSongs.map((song, index) => csvRow(
    song.title, 100, index === 1 ? '2024-01-02 09:00' : '2024-01-01 09:00', '2024-01-02 12:00',
  ));
  rows[0][6] = 'HARD CLEAR';
  rows[2][6] = 'FAILED';
  rows[3][6] = 'EX HARD CLEAR';
  const result = compute(csv(rows), histories, { songs: localSongs });
  const split = result.histRows.filter((row) => row[0] === 900);
  assert.equal(split.length, 3);
  assert.ok(split.some((row) => row[3] === 100 && row[2] === 2 && row[6] === '2024-01-01'));
  assert.ok(split.some((row) => row[3] === 100 && row[2] === 4 && row[6] === '2024-01-02'));
  assert.equal(result.histRows.filter((row) => row[0] === 901 && row[3] === 100).length, 1);
  assert.ok(result.histRows.some((row) => row[0] === 902 && row[2] === 1 && row[6] === '2024-01-01'));
  assert.equal(result.histRows.filter((row) => row[0] === 903 && row[3] === 100).length, 2);
  assert.equal(result.summary.conflictCharts, 1);
  assert.equal(result.summary.correctedCharts, 18);
});

test('R4 분리 결과는 CSV 재업로드와 버퍼 재생 뒤에도 유지된다', () => {
  const row = csvRow('Song One', 100, '2024-01-01 09:00', '2024-01-02 12:00');
  row[6] = 'HARD CLEAR';
  const bytes = csv([row]);
  const bufferRow = {
    score_id: 991, song_id: 2, diff: 0, lamp: 4, ex_score: 100, played_version: 0,
    date: '2024-01-01T02:00:00+00:00', date_kst: '2024-01-01',
    play_style: 0, bp: 2, note_count: 100,
  };
  const original = [historyRow(2, 100, bufferRow.date)];
  const first = compute(bytes, original, { bufferRows: [bufferRow] });
  assert.deepEqual(first.histRows.filter((row) => row[0] === 1).map((row) => [row[2], row[6]]), [
    [0, '2024-01-01'], [5, '2024-01-02'],
  ]);
  const replayed = computeCorrection({
    csvBytes: bytes, mode: 'sp', histRows: first.histRows, bufferRows: [bufferRow],
    songs, aliases, nowMs,
  });
  assert.equal(replayed.summary.noChanges, true);
  assert.deepEqual(replayed.histRows, first.histRows);
});
