import {
  historyInstant,
  mergeScoreHistory,
  replayScoreBuffer,
} from '../../../.github/scripts/score-history.mjs';
import { normalizeAliasInputs } from '../../../.github/scripts/song-aliases.mjs';
import normalizer from './normTitle.mjs';

export const CORRECTION_RULE_VERSION = '2';

const CSV_DIFFICULTIES = ['BEGINNER', 'NORMAL', 'HYPER', 'ANOTHER', 'LEGGENDARIA'];
const LAMPS = new Map([
  ['NO PLAY', 0],
  ['FAILED', 1],
  ['ASSIST CLEAR', 2],
  ['EASY CLEAR', 3],
  ['CLEAR', 4],
  ['HARD CLEAR', 5],
  ['EX HARD CLEAR', 6],
  ['FULLCOMBO CLEAR', 7],
]);
const KST_OFFSET_MS = 9 * 60 * 60 * 1000;
const SAFE_CSV_DATE = Date.parse('2020-07-01T00:00:00+09:00');
const chartKey = (row) => JSON.stringify([row[0], row[1], row[7]]);
const naturalKey = (row) => JSON.stringify([row[0], row[1], row[4], row[7], row[6]]);
const rowInstant = (row) => historyInstant(row[5]);
const toReplayRows = (rows) => rows.map((row) => ({
  score_id: row.score_id,
  song_id: row.song_id,
  diff: row.diff,
  lamp: row.lamp,
  ex_score: row.ex_score,
  played_version: row.played_version,
  date: row.date,
  date_kst: row.date_kst,
  play_style: row.play_style,
  bp: row.bp ?? null,
  note_count: row.note_count ?? null,
}));
const kstDate = (ms) => new Date(ms + KST_OFFSET_MS).toISOString().slice(0, 10);
const kstDateTime = (ms) => new Date(ms + KST_OFFSET_MS).toISOString().slice(0, 16).replace('T', ' ');
const utcTimestamp = (ms) => `${new Date(ms).toISOString().slice(0, 19)}+00:00`;

function reject(code, message) {
  const error = new Error(message);
  error.code = code;
  throw error;
}

function expectedHeader() {
  return [
    'バージョン',
    'タイトル',
    'アーティスト',
    ...CSV_DIFFICULTIES.flatMap((difficulty) => [
      `${difficulty} スコア`,
      `${difficulty} 最終スコア更新時刻`,
      `${difficulty} ミスカウント`,
      `${difficulty} クリアタイプ`,
      `${difficulty} プレー回数`,
      `${difficulty} 最終プレー日時`,
    ]),
  ];
}

function parseRecords(text) {
  // 공식 CSV는 이름의 따옴표를 그대로 쓰고 이름의 쉼표는 전각으로 쓴다.
  return text.split(/\r?\n/).filter((line) => line !== '').map((line) => line.split(','));
}

function parseCsvTimestamp(value) {
  if (value === '' || value === '---') return null;
  const match = /^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2})$/.exec(value);
  if (!match) reject('INVALID_CSV', 'CSV 시각 형식이 잘못되었습니다.');

  const milliseconds = Date.parse(
    `${match[1]}-${match[2]}-${match[3]}T${match[4]}:${match[5]}:00+09:00`,
  );
  if (!Number.isFinite(milliseconds)
    || kstDateTime(milliseconds) !== value) {
    reject('INVALID_CSV', 'CSV 시각 값이 올바르지 않습니다.');
  }
  return milliseconds;
}

function parseCsvInteger(value) {
  if (value === '' || value === '---') return null;
  if (!/^\d+$/.test(value)) reject('INVALID_CSV', 'CSV 숫자 형식이 잘못되었습니다.');
  const number = Number(value);
  if (!Number.isSafeInteger(number)) reject('INVALID_CSV', 'CSV 숫자 값이 올바르지 않습니다.');
  return number;
}

function parseLamp(value) {
  const text = value.trim().toUpperCase();
  if (text === '' || text === '---') return 0;
  if (!LAMPS.has(text)) reject('INVALID_CSV', 'CSV 클리어 타입이 올바르지 않습니다.');
  return LAMPS.get(text);
}

function validateHeader(header) {
  const expected = expectedHeader();
  const normalized = [...header];
  if (normalized.length === expected.length + 1 && normalized.at(-1) === '') normalized.pop();
  if (normalized.length !== expected.length
    || normalized.some((value, index) => value !== expected[index])) {
    reject('INVALID_CSV', '공식 INF CSV 헤더와 일치하지 않습니다.');
  }
}

function parseCsvRow(cells, firstTimestamp, lastTimestamp) {
  let row = [...cells];
  if (row.length === 32) row.push('');
  if (row.length === 34 && row.at(-1) === '') row.pop();
  if (row.length !== 33 || row[1] === '') reject('INVALID_CSV', 'CSV 데이터 열 수가 올바르지 않습니다.');

  const charts = CSV_DIFFICULTIES.map((_, diff) => {
    const start = 3 + diff * 6;
    const score = parseCsvInteger(row[start]);
    const scoreMs = parseCsvTimestamp(row[start + 1]);
    const bp = parseCsvInteger(row[start + 2]);
    const lamp = parseLamp(row[start + 3]);
    parseCsvInteger(row[start + 4]);
    const playedMs = parseCsvTimestamp(row[start + 5]);

    for (const milliseconds of [scoreMs, playedMs]) {
      if (milliseconds !== null) {
        firstTimestamp.value = Math.min(firstTimestamp.value, milliseconds);
        lastTimestamp.value = Math.max(lastTimestamp.value, milliseconds);
      }
    }
    return { diff, score, scoreMs, bp, lamp, playedMs };
  });

  return { title: row[1], charts };
}

function readCsv(csvBytes) {
  if (!(csvBytes instanceof Uint8Array)) reject('INVALID_CSV', 'CSV 바이트 형식이 올바르지 않습니다.');
  let text;
  try {
    text = new TextDecoder('utf-8', { fatal: true }).decode(csvBytes);
  } catch {
    reject('INVALID_CSV', 'CSV가 UTF-8 형식이 아닙니다.');
  }
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);

  const records = parseRecords(text);
  if (records.length < 2) reject('INVALID_CSV', 'CSV 데이터 행이 없습니다.');
  validateHeader(records[0]);

  const firstTimestamp = { value: Infinity };
  const lastTimestamp = { value: -Infinity };
  const entries = records.slice(1).map((row) => {
    if (row.length < 32 || row.length > 34) reject('INVALID_CSV', 'CSV 데이터 열 수가 올바르지 않습니다.');
    if (row.length === 34 && row.at(-1) !== '') reject('INVALID_CSV', 'CSV 끝의 빈 열이 아닙니다.');
    return parseCsvRow(row, firstTimestamp, lastTimestamp);
  });
  if (!Number.isFinite(lastTimestamp.value)) reject('INVALID_CSV', 'CSV에 유효한 시각이 없습니다.');

  return {
    entries,
    firstTimestamp: firstTimestamp.value,
    lastTimestamp: lastTimestamp.value,
    safeCutoff: lastTimestamp.value + 59999,
  };
}

function matchCsvSongs(csvEntries, songs) {
  const songsByTitle = new Map();
  for (const song of songs) {
    const normalizedTitle = normalizer.norm(song.title);
    const matches = songsByTitle.get(normalizedTitle) ?? [];
    matches.push(song);
    songsByTitle.set(normalizedTitle, matches);
  }

  const csvBySong = new Map();
  const skippedSongNames = new Set();
  for (const entry of csvEntries) {
    let matches = songsByTitle.get(normalizer.norm(entry.title)) ?? [];
    if (matches.length > 1) matches = matches.filter((song) => (song.ac & 2) !== 0);
    if (matches.length !== 1) {
      skippedSongNames.add(entry.title);
      continue;
    }
    if (csvBySong.has(matches[0].song_id)) {
      reject('INVALID_CSV', '정규화 뒤 CSV 곡이 중복되었습니다.');
    }
    csvBySong.set(matches[0].song_id, entry.charts);
  }
  return { csvBySong, skippedSongNames: [...skippedSongNames].sort() };
}

// 별칭 정규화가 원본 기록을 바꾸면 버퍼가 대기 중인 것으로 처리한다.
function normalizeInputs(histRows, bufferRows, aliases, songs) {
  const originalHist = mergeScoreHistory(histRows, []);
  const normalized = normalizeAliasInputs({
    histRows,
    restRows: bufferRows,
    aliases,
    songs,
  });

  if (JSON.stringify(normalized.histRows) !== JSON.stringify(originalHist)) {
    reject('BUFFER_PENDING', '별칭 정규화가 기존 기록을 변경했습니다.');
  }
  const normalizedBuffer = normalized.restRows;
  const replayed = replayScoreBuffer(originalHist, toReplayRows(normalizedBuffer));
  if (JSON.stringify(replayed) !== JSON.stringify(originalHist)) {
    reject('BUFFER_PENDING', '버퍼에 아직 반영되지 않은 기록이 있습니다.');
  }
  return { histRows: originalHist, bufferRows: normalizedBuffer };
}

function targetRows(histRows, style, safeCutoff) {
  return histRows
    .map((row, index) => ({ row, index }))
    .filter(({ row }) => row[7] === style
      && row[4] === 0
      && row[3] !== null
      && row[3] > 0
      && rowInstant(row) <= BigInt(safeCutoff) * 1000n);
}

function groupTargetsByInstant(targets) {
  const groups = new Map();
  for (const target of targets) {
    const key = rowInstant(target.row).toString();
    const group = groups.get(key) ?? [];
    group.push(target);
    groups.set(key, group);
  }
  return groups;
}

// R1 점수 모순을 찾고, 20행 이상 묶음에서 절반 초과면 R2로 전부 지운다.
function findR1AndR2(targets, dateGroups, csvBySong) {
  const csvScore = (row) => csvBySong.get(row[0])?.[row[1]]?.score ?? 0;
  const r1 = new Set();
  for (const { row, index } of targets) {
    if (csvBySong.has(row[0]) && row[3] > csvScore(row)) r1.add(index);
  }

  const r2 = new Set();
  for (const group of dateGroups.values()) {
    const r1Count = group.reduce((count, target) => count + Number(r1.has(target.index)), 0);
    if (group.length >= 20 && r1Count * 2 > group.length) {
      for (const target of group) r2.add(target.index);
    }
  }
  return { r1, r2, csvScore };
}

// R3는 대량 묶음의 첫 동점 기록만 옮기며 자연키 충돌은 해당 채보를 건너뛴다.
function resolveConflictsAndMoves(keptRows, dateGroups, csvBySong, style, safeCutoff) {
  const rowsByChart = new Map();
  const rowsByLampChart = new Map();
  for (const row of keptRows) {
    if (row[4] === 0 && row[7] === style) {
      const lampKey = chartKey(row);
      const lampRows = rowsByLampChart.get(lampKey) ?? [];
      lampRows.push(row);
      rowsByLampChart.set(lampKey, lampRows);
    }
    if (row[7] !== style || row[4] !== 0 || row[3] === null || row[3] <= 0
      || rowInstant(row) > BigInt(safeCutoff) * 1000n) continue;
    const key = chartKey(row);
    const rows = rowsByChart.get(key) ?? [];
    rows.push(row);
    rowsByChart.set(key, rows);
  }

  const naturalKeys = new Set(
    keptRows.filter((row) => row[4] !== -10).map(naturalKey),
  );
  const originalGroupSize = new Map(
    [...dateGroups].map(([key, group]) => [key, group.length]),
  );
  const conflicts = new Set();
  const moves = new Map();

  for (const [key, rows] of rowsByChart) {
    const csvChart = csvBySong.get(rows[0][0])?.[rows[0][1]];
    if (!csvChart || csvChart.score === null || csvChart.scoreMs === null) continue;
    const equalRows = rows
      .filter((row) => row[3] === csvChart.score)
      .sort((left, right) => {
        const leftTime = rowInstant(left);
        const rightTime = rowInstant(right);
        return leftTime < rightTime ? -1 : leftTime > rightTime ? 1 : 0;
      });
    const firstEqual = equalRows[0];
    if (!firstEqual
      || csvChart.scoreMs >= Number(rowInstant(firstEqual) / 1000n)
      || (originalGroupSize.get(rowInstant(firstEqual).toString()) ?? 0) < 20) continue;

    const csvDay = kstDate(csvChart.scoreMs);
    if (csvDay >= firstEqual[6]) continue;
    const inheritedLamp = (rowsByLampChart.get(key) ?? [])
      .filter((row) => row[6] <= csvDay)
      .reduce((best, row) => Math.max(best, row[2] ?? 0), 0);
    const lamp = Math.min(firstEqual[2] ?? 0, inheritedLamp);
    const split = (csvChart.playedMs === null || kstDate(csvChart.playedMs) !== csvDay)
      && (firstEqual[2] ?? 0) > 1 && lamp < (firstEqual[2] ?? 0);
    const lampDateMs = csvChart.playedMs === null
      ? Number(rowInstant(firstEqual) / 1000n)
      : Math.min(csvChart.playedMs, Number(rowInstant(firstEqual) / 1000n));
    const lampDate = split && lampDateMs < Number(rowInstant(firstEqual) / 1000n)
      ? utcTimestamp(lampDateMs) : firstEqual[5];
    const lampDay = split && lampDateMs < Number(rowInstant(firstEqual) / 1000n)
      ? kstDate(lampDateMs) : firstEqual[6];
    const destinationKey = JSON.stringify([
      firstEqual[0], firstEqual[1], firstEqual[4], firstEqual[7], csvDay,
    ]);
    const lampDestinationKey = JSON.stringify([
      firstEqual[0], firstEqual[1], firstEqual[4], firstEqual[7], lampDay,
    ]);
    const ownKey = naturalKey(firstEqual);
    if ((naturalKeys.has(destinationKey) && destinationKey !== ownKey)
      || (split && naturalKeys.has(lampDestinationKey) && lampDestinationKey !== ownKey)) {
      conflicts.add(key);
      continue;
    }
    moves.set(key, {
      row: firstEqual,
      date: utcTimestamp(csvChart.scoreMs),
      day: csvDay,
      split,
      lamp,
      lampDate,
      lampDay,
    });
  }
  return { rowsByChart, rowsByLampChart, conflicts, moves };
}

function applyMoves(keptRows, moves) {
  let correctedCharts = 0;
  const rows = [];
  for (const row of keptRows) {
    const move = moves.get(chartKey(row));
    if (!move || move.row !== row) {
      rows.push([...row]);
      continue;
    }
    const moved = [...row];
    moved[5] = move.date;
    moved[6] = move.day;
    correctedCharts += 1;
    if (move.split) {
      moved[2] = move.lamp;
      const lampRow = [...row];
      lampRow[5] = move.lampDate;
      lampRow[6] = move.lampDay;
      rows.push(moved, lampRow);
    } else rows.push(moved);
  }
  return { rows, correctedCharts };
}

// R4는 안전 범위에 남은 기록보다 높은 CSV 점수만 추가한다.
function addCsvScores(rows, rowsByChart, rowsByLampChart, csvBySong, conflicts, style, safeCutoff) {
  const corrected = [...rows];
  const naturalKeys = new Set(
    corrected.filter((row) => row[4] !== -10).map(naturalKey),
  );
  let addedOrRaised = 0;

  for (const [songId, charts] of csvBySong) {
    for (const chart of charts) {
      if (chart.score === null || chart.score <= 0) continue;
      const key = JSON.stringify([songId, chart.diff, style]);
      if (conflicts.has(key)) continue;

      const existing = (rowsByChart.get(key) ?? []).filter((row) =>
        row[4] === 0 && row[7] === style
        && rowInstant(row) <= BigInt(safeCutoff) * 1000n);
      if (existing.some((row) => row[3] !== null && row[3] >= chart.score)) continue;

      const timestamp = chart.scoreMs ?? chart.playedMs;
      if (timestamp === null) continue;
      const inheritedLamp = (rowsByLampChart.get(key) ?? [])
        .filter((row) => row[4] === 0 && row[7] === style && row[6] <= kstDate(timestamp))
        .reduce((best, row) => Math.max(best, row[2] ?? 0), 0);
      const split = chart.lamp >= 2 && chart.playedMs !== null
        && kstDate(chart.playedMs) > kstDate(timestamp) && inheritedLamp < chart.lamp;
      const added = [
        songId,
        chart.diff,
        split ? inheritedLamp : chart.lamp,
        chart.score,
        0,
        utcTimestamp(timestamp),
        kstDate(timestamp),
        style,
        chart.bp,
        existing.find((row) => row[9] !== null)?.[9] ?? null,
      ];
      if (naturalKeys.has(naturalKey(added))) {
        conflicts.add(key);
        continue;
      }
      let lampAdded = null;
      if (split) {
        lampAdded = [
          songId, chart.diff, chart.lamp, chart.score, 0,
          utcTimestamp(chart.playedMs), kstDate(chart.playedMs), style,
          chart.bp, added[9],
        ];
        if (naturalKeys.has(naturalKey(lampAdded))) {
          conflicts.add(key);
          continue;
        }
      }
      corrected.push(added);
      naturalKeys.add(naturalKey(added));
      if (lampAdded) {
        corrected.push(lampAdded);
        naturalKeys.add(naturalKey(lampAdded));
      }
      addedOrRaised += 1;
    }
  }
  return { rows: corrected, addedOrRaised };
}

function commonScoreMatchRate(targets, csvBySong) {
  const oldScoreByChart = new Map();
  for (const { row } of targets) {
    const csvChart = csvBySong.get(row[0])?.[row[1]];
    if (!csvChart || csvChart.score === null || csvChart.score <= 0) continue;
    const key = JSON.stringify([row[0], row[1]]);
    oldScoreByChart.set(key, Math.max(oldScoreByChart.get(key) ?? -1, row[3]));
  }
  let matches = 0;
  for (const [key, oldScore] of oldScoreByChart) {
    const [songId, diff] = JSON.parse(key);
    if (oldScore === csvBySong.get(songId)[diff].score) matches += 1;
  }
  return { charts: oldScoreByChart.size, matches };
}

// 공통 채보 일치율과 대상 행 삭제율이 위험 기준이면 계산을 거부한다.
function rejectUnsafeCorrection(targets, deletedIndexes, csvBySong) {
  const match = commonScoreMatchRate(targets, csvBySong);
  if (match.charts >= 20 && match.matches / match.charts < 0.5) {
    reject('EX_MATCH_REJECTED', 'EX 점수 일치율이 기준보다 낮습니다.');
  }
  const deletionRate = targets.length === 0 ? 0 : deletedIndexes.size / targets.length;
  if (deletionRate >= 0.7) reject('DELETE_RATE_REJECTED', '삭제율이 기준 이상입니다.');
}

function rowMatchesCsvR1(row, csvBySong) {
  const chart = csvBySong.get(row.song_id)?.[row.diff];
  return chart !== undefined && row.ex_score !== null && row.ex_score > (chart.score ?? 0);
}

// 버퍼 R1은 점수로, R2는 원래 시각 묶음으로 삭제 대상을 정한다.
function bufferDeletionIndexes(bufferRows, r2Dates, csvBySong, style, safeCutoff) {
  const deleted = new Set();
  for (let index = 0; index < bufferRows.length; index += 1) {
    const row = bufferRows[index];
    if (row.play_style !== style || row.played_version !== 0
      || row.ex_score === null || row.ex_score <= 0
      || historyInstant(row.date) > BigInt(safeCutoff) * 1000n) continue;

    // R2는 곡 매칭 여부와 무관하게 같은 원래 시각의 버퍼 묶음을 모두 지운다.
    if (r2Dates.has(historyInstant(row.date).toString())) {
      deleted.add(index);
      continue;
    }
    if (rowMatchesCsvR1(row, csvBySong)) deleted.add(index);
  }
  return deleted;
}

function changedReplayRows(replayRows, correctedRows) {
  const correctedByNaturalKey = new Map(
    correctedRows.map((row) => [naturalKey(row), JSON.stringify(row)]),
  );
  const changed = [];
  for (const row of replayRows) {
    const expected = correctedByNaturalKey.get(naturalKey(row));
    if (expected === undefined || expected !== JSON.stringify(row)) changed.push(row);
  }
  return changed;
}

function bufferByScoreId(bufferRows) {
  return new Map(bufferRows.map((row, index) => [row.score_id, { row, index }]));
}

function replayBufferKey(songId, diff, date, exScore, lamp) {
  return JSON.stringify([songId, diff, historyInstant(date).toString(), exScore, lamp]);
}

// 교정 기록과 재생 결과를 비교해 재생 쪽에만 남은 버퍼를 반복해서 제거한다.
function calculateBufferDeletions({
  bufferRows,
  normalizedBufferRows,
  initialIndexes,
  correctedRows,
  style,
  safeCutoff,
}) {
  const byId = bufferByScoreId(normalizedBufferRows);
  let remaining = bufferRows
    .map((source, index) => ({ source, normalized: byId.get(source.score_id)?.row, index }))
    .filter((item) => !initialIndexes.has(item.index));
  const deletedIndexes = new Set(initialIndexes);
  const replayBufferByKey = new Map();
  for (const item of remaining) {
    const source = item.source;
    if (source.play_style !== style || source.played_version !== 0
      || source.ex_score === null || source.ex_score <= 0
      || historyInstant(source.date) > BigInt(safeCutoff) * 1000n) continue;
    const key = replayBufferKey(
      item.normalized.song_id, source.diff, source.date, source.ex_score, source.lamp,
    );
    const matches = replayBufferByKey.get(key) ?? [];
    matches.push(item);
    replayBufferByKey.set(key, matches);
  }

  for (let attempt = 0; attempt <= bufferRows.length; attempt += 1) {
    const replay = replayScoreBuffer(
      correctedRows,
      toReplayRows(remaining.map((item) => item.normalized)),
    );
    const expected = mergeScoreHistory(correctedRows, []);
    if (JSON.stringify(replay) === JSON.stringify(expected)) {
      return [...deletedIndexes];
    }

    const changedRows = changedReplayRows(replay, expected);
    const newlyDeleted = new Set();
    for (const changedRow of changedRows) {
      const key = replayBufferKey(
        changedRow[0], changedRow[1], changedRow[5], changedRow[3], changedRow[2],
      );
      for (const item of replayBufferByKey.get(key) ?? []) {
        newlyDeleted.add(item.index);
      }
    }
    if (newlyDeleted.size === 0) reject('REPLAY_UNSAFE', '남은 버퍼로 교정 기록을 재생할 수 없습니다.');
    for (const index of newlyDeleted) deletedIndexes.add(index);
    remaining = remaining.filter((item) => !newlyDeleted.has(item.index));
  }
  reject('REPLAY_UNSAFE', '버퍼 재생 비교가 반복 한도를 초과했습니다.');
}

function deletionExamples(deletedIndexes, histRows, songs, csvBySong) {
  return [...deletedIndexes].slice(0, 20).map((index) => {
    const row = histRows[index];
    return {
      title: songs.find((song) => song.song_id === row[0])?.title ?? String(row[0]),
      difficulty: row[1],
      storedScore: row[3],
      csvScore: csvBySong.get(row[0])?.[row[1]]?.score ?? 0,
      date: kstDateTime(Number(rowInstant(row) / 1000n)),
    };
  });
}

export function computeCorrection({
  csvBytes,
  mode,
  histRows,
  bufferRows,
  songs,
  aliases,
  nowMs,
}) {
  if (!['sp', 'dp'].includes(mode)) throw new TypeError('mode는 sp 또는 dp여야 합니다.');
  if (!Array.isArray(histRows) || !Array.isArray(bufferRows) || !Array.isArray(songs)) {
    throw new TypeError('기록, 버퍼, 곡 자료는 배열이어야 합니다.');
  }
  if (!Number.isFinite(nowMs)) throw new TypeError('nowMs는 유한한 epoch ms여야 합니다.');

  const style = mode === 'dp' ? 1 : 0;
  const csv = readCsv(csvBytes);
  if (csv.firstTimestamp < SAFE_CSV_DATE || csv.lastTimestamp > nowMs + 86400000) {
    reject('TIME_REJECTED', 'CSV 기록 시각이 허용 범위를 벗어났습니다.');
  }

  const matched = matchCsvSongs(csv.entries, songs);
  const normalized = normalizeInputs(histRows, bufferRows, aliases, songs);
  const targets = targetRows(normalized.histRows, style, csv.safeCutoff);
  const dateGroups = groupTargetsByInstant(targets);
  const { r1, r2 } = findR1AndR2(targets, dateGroups, matched.csvBySong);
  const deletedRows = new Set([...r1, ...r2]);
  rejectUnsafeCorrection(targets, deletedRows, matched.csvBySong);

  const keptRows = normalized.histRows.filter((_, index) => !deletedRows.has(index));
  const { rowsByChart, rowsByLampChart, conflicts, moves } = resolveConflictsAndMoves(
    keptRows,
    dateGroups,
    matched.csvBySong,
    style,
    csv.safeCutoff,
  );
  const moved = applyMoves(keptRows, moves);
  const added = addCsvScores(
    moved.rows,
    rowsByChart,
    rowsByLampChart,
    matched.csvBySong,
    conflicts,
    style,
    csv.safeCutoff,
  );

  const initialBufferDeletions = bufferDeletionIndexes(
    normalized.bufferRows,
    new Set([...r2].map((index) => rowInstant(normalized.histRows[index]).toString())),
    matched.csvBySong,
    style,
    csv.safeCutoff,
  );
  const deletedBufferIndexes = calculateBufferDeletions({
    bufferRows,
    normalizedBufferRows: normalized.bufferRows,
    initialIndexes: initialBufferDeletions,
    correctedRows: added.rows,
    style,
    safeCutoff: csv.safeCutoff,
  });
  const deleteBufferRows = deletedBufferIndexes.map((index) => bufferRows[index]);

  const summary = {
    deletedRecords: deletedRows.size,
    correctedCharts: moved.correctedCharts,
    addedOrRaised: added.addedOrRaised,
    conflictCharts: conflicts.size,
    skippedSongNames: matched.skippedSongNames,
    firstDate: kstDateTime(csv.firstTimestamp),
    lastDate: kstDateTime(csv.lastTimestamp),
    deletionExamples: deletionExamples(
      deletedRows,
      normalized.histRows,
      songs,
      matched.csvBySong,
    ),
    noChanges: deletedRows.size === 0
      && moved.correctedCharts === 0
      && added.addedOrRaised === 0
      && deleteBufferRows.length === 0,
  };
  return { histRows: added.rows, deleteBufferRows, summary };
}
