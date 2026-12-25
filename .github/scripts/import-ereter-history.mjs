import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';
import { mergeScoreHistory, gridFromHistory } from './score-history.mjs';
import { normalizeAliasInputs, resolveSongId } from './song-aliases.mjs';

const VERSION_STARTS = [[20260916, 34], [20250917, 33], [20241009, 32], [20231018, 31],
  [20221019, 30], [20211013, 29], [20201028, 28], [20191016, 27], [20181107, 26], [20171221, 25], [20161026, 24]];
const LAMPS = new Map([['FAILED', 1], ['ASSIST', 2], ['EASY', 3], ['CLEAR', 4], ['HARD', 5], ['EX-HARD', 6], ['FULLCOMBO', 7], ['NO PLAY', null]]);
const DIFFS = new Map([['NORMAL', 1], ['HYPER', 2], ['ANOTHER', 3], ['LEGGENDARIA', 4]]);
const EXTERNAL_SONGS = new Map([[6257,4114],[5958,65],[5019,1657],[5018,1657],[5910,1866],[5949,1861],[5233,3819],[5255,1009],[2100,1009],[5382,3417],[3784,3417],[3785,3417],[3719,1404],[3718,1404],[4506,3621],[2319,982],[915,512],[4186,3535],[4187,3535],[3734,1407],[3733,1407],[3512,558],[1130,558],[3728,3398],[3788,1420],[1950,887],
  [1396,706],[4979,1649],[4980,1649],[6060,4049],[6061,4049],[5580,1775],[3125,1231],[4285,1509],[5063,1663],[3210,1295],[3623,1385],[4481,3613],
  [6120,1649],[6119,1509],[5062,1663],[3622,1385],[5110,1677],[5111,1677],[5112,1677],[5608,229],[5609,229],[5610,229]]);
const VERIFIED_TITLES = new Map([["Raison d'etre～交差する宿命～",706],['≡+≡',1649],['Space Battleship S4TO',4049],['ACT0',1775],['火影',1231],['POLKAMANIA',1509],['Ou Legends',1663],['Amor De Verao',1295],['Xlo',1385],['Parvati',3613],['Τeλοs',4114],['RINNE',1657],['Flamingo',1866],['uen',65],['Uaigh Gealai',1861],['VOID',3819],['ATHER',1009],['CODE:0',3417],['X-DEN',1404],['Ignis†Irae',3621],['旋律のドグマ～Miserables～',982],['CROSSROAD ～Left Story～',512],["Dans la nuit de l'eternite",3535],['Macho Monky',1407],['Ubertreffen',558],['BLOSSOM',3398],['Geirskogul',1420],['Praludium',887],['FiZZλ_POT!0N',1917]]);
const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');
const text = (value) => decodeEntities(String(value).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim());
function decodeEntities(value) {
  return value.replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi, (all, entity) => {
    const named = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
    if (entity[0] !== '#') return named[entity.toLowerCase()];
    const code = entity[1].toLowerCase() === 'x' ? parseInt(entity.slice(2), 16) : Number(entity.slice(1));
    if (!Number.isInteger(code) || code <= 0 || code > 0x10ffff || (code >= 0xd800 && code <= 0xdfff)) throw new Error('잘못된 HTML 엔티티');
    return String.fromCodePoint(code);
  });
}
function plainCell(html) {
  const value = text(html.replace(/<br\s*\/?>/gi, ' '));
  return value;
}
function logicalCells(rowHtml) {
  const cells = [...rowHtml.matchAll(/<td\b([^>]*)>([\s\S]*?)<\/td\s*>/gi)].map((match) => {
    const colspan = Number(match[1].match(/\bcolspan\s*=\s*["']?(\d+)/i)?.[1] || 1);
    if (!Number.isInteger(colspan) || colspan < 1 || colspan > 3) throw new Error('열 구조의 colspan이 잘못됨');
    return { value: plainCell(match[2]), colspan, html: match[2] };
  });
  const expanded = [];
  for (const cell of cells) for (let i = 0; i < cell.colspan; i++) expanded.push(cell);
  if (expanded.length !== 12) throw new Error(`열 구조가 12열이 아님 (${expanded.length})`);
  return { cells, expanded };
}
function transition(group, label, numeric = true) {
  if (group.length === 3 && group.every((cell) => cell === group[0])) group = [group[0]];
  if (group.length === 1) return { before: null, after: parseValue(group[0].value, label, numeric), arrow: false };
  if (group.length !== 3 || group[1].value !== '→') throw new Error(`${label} 열의 전/후 구조가 잘못됨`);
  return { before: parseValue(group[0].value, label, numeric), after: parseValue(group[2].value, label, numeric), arrow: true };
}
function parseValue(value, label, numeric) {
  if (value === '-') return null;
  if (!numeric) {
    const key = value.toUpperCase();
    if (!LAMPS.has(key)) throw new Error(`알 수 없는 램프: ${value}`);
    return LAMPS.get(key);
  }
  if (!/^\d+$/.test(value)) throw new Error(`${label} 값이 숫자가 아님: ${value}`);
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed < 0) throw new Error(`${label} 값 범위 오류`);
  return parsed;
}
function versionFor(date) {
  const number = Number(date.replaceAll('-', ''));
  return VERSION_STARTS.find(([start]) => number >= start)?.[1] ?? null;
}
function normalizedTitle(value) { return value.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, ''); }
function parseEreterHtml(html, id) {
  const pageIds = [...html.matchAll(/\/iidxplayerdata\/(\d+)\//g)].map((m) => m[1]);
  if (pageIds.length && !pageIds.includes(id)) throw new Error('저장본 페이지의 유저 ID가 요청 ID와 다름');
  const tbodyMatches = [...html.matchAll(/<tbody\b[^>]*>([\s\S]*?)<\/tbody\s*>/gi)];
  if (tbodyMatches.length !== 1) throw new Error(`tbody 개수가 1이 아님 (${tbodyMatches.length})`);
  const htmlRows = [...tbodyMatches[0][1].matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr\s*>/gi)].map((m) => m[1]);
  const rows = htmlRows.map((rowHtml, index) => {
    try {
      const { cells, expanded } = logicalCells(rowHtml);
      const linkMatches = [...cells[1].html.matchAll(/<a\b[^>]*href\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a\s*>/gi)];
      if (linkMatches.length !== 1) throw new Error('곡 링크 개수가 1이 아님');
      const url = new URL(linkMatches[0][1], 'https://ereter.net');
      const link = url.pathname.match(/^\/iidxranking\/(\d+)\/(\d+)\/$/);
      if (!link) throw new Error('곡 링크 경로가 잘못됨');
      if (link[2] !== id) throw new Error(`곡 링크 유저 ID 불일치: ${link[2]}`);
      const titleRaw = plainCell(linkMatches[0][2]);
      const diffMatch = titleRaw.match(/\((NORMAL|HYPER|ANOTHER|LEGGENDARIA)\)\s*$/i);
      if (!diffMatch) throw new Error('난이도 표기가 잘못됨');
      const diff = DIFFS.get(diffMatch[1].toUpperCase());
      const title = titleRaw.slice(0, diffMatch.index).trim();
      if (!title) throw new Error('곡명이 비어 있음');
      const rank = transition(expanded.slice(2, 5), '순위');
      const score = transition(expanded.slice(5, 8), '점수');
      const lamp = transition(expanded.slice(8, 11), '램프', false);
      const date = expanded[11].value;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(Date.parse(`${date}T00:00:00Z`))
        || new Date(`${date}T00:00:00Z`).toISOString().slice(0, 10) !== date) throw new Error(`날짜 형식/값 오류: ${date}`);
      const version = versionFor(date);
      return { index, externalId: Number(link[1]), title, diff, rank, score, lamp, date, version,
        scoreUpdated: score.arrow, finalEx: score.after, finalLamp: lamp.after };
    } catch (error) { throw new Error(`행 ${index + 1}: ${error.message}`); }
  });
  if (rows.length !== htmlRows.length) throw new Error(`tbody 행 수(${htmlRows.length})와 파싱 수(${rows.length}) 불일치`);
  return rows;
}
function chooseSong(row, songs) {
  const acSongs = songs.filter((song) => song.ac != null && (Number(song.ac) & 1) === 1);
  const fixed = EXTERNAL_SONGS.get(row.externalId);
  const named = VERIFIED_TITLES.get(row.title);
  if (fixed !== undefined && named !== undefined && fixed !== named) return { song: null, reason: 'external-title-constant-conflict' };
  const confirmed = fixed ?? named;
  if (confirmed !== undefined) {
    const song = acSongs.find((item) => item.song_id === confirmed);
    return song ? { song, reason: fixed !== undefined ? 'external-constant' : 'title-constant' }
      : { song: null, reason: 'constant-target-not-ac' };
  }
  const exact = acSongs.filter((song) => song.title === row.title);
  if (exact.length === 1) return { song: exact[0], reason: 'title-exact' };
  if (exact.length > 1) return { song: null, reason: 'title-exact-ambiguous' };
  const key = normalizedTitle(row.title);
  if (!key) return { song: null, reason: 'empty-normalized-title' };
  const normalized = acSongs.filter((song) => normalizedTitle(song.title) === key);
  return normalized.length === 1 ? { song: normalized[0], reason: 'title-normalized' }
    : { song: null, reason: normalized.length ? 'title-normalized-ambiguous' : 'song-not-found' };
}
function sourceForLamp(row, rows) {
  const candidates = rows.filter((candidate) => candidate.externalId === row.externalId && candidate.scoreUpdated
    && candidate.finalEx === row.finalEx && candidate.date <= row.date).sort((a, b) => b.date.localeCompare(a.date) || b.index - a.index);
  return candidates[0] ?? null;
}
function gridMap(rows, songs, id) {
  return new Map(gridFromHistory(id, rows, songs, 1).map((item) => [`${item.song_id}|${item.diff}`, item]));
}
function assertBackupMatches(backupSha, currentBytes) {
  const currentSha = sha256(currentBytes);
  if (currentSha !== backupSha) throw new Error(`백업 SHA 불일치: backup=${backupSha} current=${currentSha}`);
  return currentSha;
}
function assertNoUnapprovedBpLoss(losses, allowBpLoss) {
  if (losses.some((item) => item.tied) && !allowBpLoss) throw new Error('통산 EX 동점으로 기존 BP/note가 사라짐. --allow-bp-loss 필요');
}
function mergeEreterHistory({ id, parsedRows, histRows, songs, aliases }) {
  const normalized = normalizeAliasInputs({ histRows, restRows: [], aliases, songs }).histRows;
  const sameDayKey = (row) => JSON.stringify([row[0], row[1], row[7], row[6]]);
  const existingKeys = new Set(normalized.filter((row) => row[7] === 1 && ![0, -1, -10].includes(row[4])).map(sameDayKey));
  const decisions = [];
  const lampSources = { sameVersion: 0, previousVersion: 0, unknown: 0 };
  const lampDuplicates = [];
  const grouped = new Map();
  const resolvedRows = [];
  for (const source of parsedRows) {
    if (source.version == null) {
      decisions.push({ sourceIndex: source.index, externalId: source.externalId, title: source.title, date: source.date, status: 'held', reason: 'before-version-24-start' });
      continue;
    }
    const chosen = chooseSong(source, songs);
    if (!chosen.song) { decisions.push({ sourceIndex: source.index, externalId: source.externalId, title: source.title, date: source.date, status: 'held', reason: chosen.reason }); continue; }
    const songId = resolveSongId(chosen.song.song_id, source.diff, source.version ?? 0, aliases, `${source.date}T12:00:00+09:00`);
    resolvedRows.push({ source, chosen, songId });
  }
  const titleExternalIdsByChart = new Map();
  const externalIdsByChart = new Map();
  for (const { source, chosen, songId } of resolvedRows) {
    const chartKey = JSON.stringify([songId, source.diff]);
    const externalIds = externalIdsByChart.get(chartKey) ?? new Set();
    externalIds.add(source.externalId);
    externalIdsByChart.set(chartKey, externalIds);
    if (chosen.reason !== 'external-constant' && !EXTERNAL_SONGS.has(source.externalId)) {
      const titleExternalIds = titleExternalIdsByChart.get(chartKey) ?? new Set();
      titleExternalIds.add(source.externalId);
      titleExternalIdsByChart.set(chartKey, titleExternalIds);
    }
  }
  const collidingTitleIds = new Set();
  for (const [chartKey, titleExternalIds] of titleExternalIdsByChart) {
    if ((externalIdsByChart.get(chartKey)?.size ?? 0) > 1) {
      for (const externalId of titleExternalIds) collidingTitleIds.add(`${chartKey}|${externalId}`);
    }
  }
  for (const { source, chosen, songId } of resolvedRows) {
    const chartKey = JSON.stringify([songId, source.diff]);
    if (collidingTitleIds.has(`${chartKey}|${source.externalId}`)) {
      decisions.push({ sourceIndex: source.index, externalId: source.externalId, title: source.title, date: source.date,
        songId, diff: source.diff, status: 'held', reason: 'external-id-collision' });
      continue;
    }
    let ex = source.finalEx;
    const lamp = source.finalLamp;
    let sourceClass = null;
    let duplicateLamp = false;
    if (!source.scoreUpdated) {
      const evidence = sourceForLamp(source, parsedRows);
      if (evidence?.version === source.version) sourceClass = 'sameVersion';
      else if (evidence?.version != null && source.version != null && evidence.version < source.version) sourceClass = 'previousVersion';
      else sourceClass = 'unknown';
      lampSources[sourceClass]++;
      const existingSameVersion = normalized.filter((old) => old[0] === songId && old[1] === source.diff && old[4] === source.version && old[7] === 1);
      duplicateLamp = sourceClass === 'previousVersion' && existingSameVersion.some((old) => (old[2] ?? 0) >= (lamp ?? 0));
      if (sourceClass === 'previousVersion' || sourceClass === 'unknown' && source.version === 34) ex = null;
    }
    const key = JSON.stringify([songId, source.diff, source.date]);
    const group = grouped.get(key) ?? { songId, diff: source.diff, date: source.date, items: [] };
    group.items.push({ source, ex, lamp, sourceClass, duplicateLamp, matchReason: chosen.reason });
    grouped.set(key, group);
  }

  const additions = [];
  let combinedGroups = 0;
  let combinedRows = 0;
  for (const group of grouped.values()) {
    if (group.items.length > 1) { combinedGroups++; combinedRows += group.items.length - 1; }
    const existingKey = sameDayKey([group.songId, group.diff, null, 0, 0, '', group.date, 1]);
    const sourceIndexes = group.items.map((item) => item.source.index);
    const sources = group.items.map((item) => ({ externalId: item.source.externalId, title: item.source.title,
      matchReason: item.matchReason, scoreUpdated: item.source.scoreUpdated, sourceClass: item.sourceClass, ex: item.ex, lamp: item.lamp }));
    if (existingKeys.has(existingKey)) {
      decisions.push({ sourceIndexes, songId: group.songId, diff: group.diff, date: group.date, status: 'same-day-discarded',
        reason: 'existing-song-chart-date', combined: group.items.length > 1, sources });
      continue;
    }
    const remaining = group.items.filter((item) => {
      if (!item.duplicateLamp) return true;
      const decision = { sourceIndex: item.source.index, externalId: item.source.externalId, title: item.source.title,
        songId: group.songId, diff: group.diff, date: group.date, status: 'lamp-duplicate-discarded',
        reason: 'same-version-existing-lamp-at-least-as-high', sourceClass: item.sourceClass };
      decisions.push(decision);
      lampDuplicates.push(decision);
      return false;
    });
    if (remaining.length === 0) continue;
    const exValues = remaining.map((item) => item.ex).filter((value) => value != null);
    const lampValues = remaining.map((item) => item.lamp).filter((value) => value != null);
    const ex = exValues.length ? Math.max(...exValues) : null;
    const lamp = lampValues.length ? Math.max(...lampValues) : null;
    const version = group.items[0].source.version;
    const candidates = normalized.filter((old) => old[0] === group.songId && old[1] === group.diff && old[4] === version && old[7] === 1);
    const bpValues = [...new Set(candidates.filter((old) => old[3] === ex && old[8] != null).map((old) => old[8]))];
    const noteValues = [...new Set(candidates.filter((old) => old[9] != null).map((old) => old[9]))];
    const bp = bpValues.length === 1 ? bpValues[0] : null;
    const note = noteValues.length === 1 ? noteValues[0] : null;
    const row = [group.songId, group.diff, lamp, ex, version, `${group.date}T12:00:00+09:00`, group.date, 1, bp, note];
    additions.push(row);
    existingKeys.add(existingKey);
    decisions.push({ sourceIndexes, externalIds: group.items.map((item) => item.source.externalId), title: group.items[0].source.title,
      songId: group.songId, diff: group.diff, date: group.date, status: 'added', reason: group.items.length > 1 ? 'same-chart-date-merged' : (group.items[0].source.scoreUpdated ? 'score-update' : `lamp-only-${group.items[0].sourceClass}`),
      combined: group.items.length > 1, version, ex, lamp, bp, note, sources });
  }

  const unknownRepairs = [];
  const addedBest = new Map();
  for (const row of additions) {
    const key = JSON.stringify([row[0], row[1], row[7]]);
    const best = addedBest.get(key) ?? { ex: null, lamp: null };
    if (row[3] != null) best.ex = best.ex == null ? row[3] : Math.max(best.ex, row[3]);
    if (row[2] != null) best.lamp = best.lamp == null ? row[2] : Math.max(best.lamp, row[2]);
    addedBest.set(key, best);
  }
  const reservedNatural = new Set(normalized.filter((row) => row[4] !== -1)
    .map((row) => JSON.stringify([row[0], row[1], row[4], row[7], row[6]])));
  for (const row of additions) reservedNatural.add(JSON.stringify([row[0], row[1], row[4], row[7], row[6]]));
  const beforeKnownRows = histRows.filter((row) => row[4] !== -1).map((row) => [...row]);
  const repairedBase = [];
  const preservedKnownAfter = [];
  for (const original of histRows) {
    if (original[4] !== -1 || original[7] !== 1) {
      repairedBase.push([...original]);
      if (original[4] !== -1) preservedKnownAfter.push([...original]);
      continue;
    }
    const songId = resolveSongId(original[0], original[1], -1, aliases, original[5]);
    const chartKey = JSON.stringify([songId, original[1], 1]);
    const best = addedBest.get(chartKey);
    const exCovered = original[3] == null || (best?.ex != null && best.ex >= original[3]);
    const lampCovered = original[2] == null || (best?.lamp != null && best.lamp >= original[2]);
    if (best && exCovered && lampCovered) {
      unknownRepairs.push({ action: 'deleted', before: [...original], after: null, reason: 'inserted-ereter-best-covers-ex-and-lamp' });
      continue;
    }
    const version = versionFor(original[6]);
    if (version == null) {
      repairedBase.push([...original]);
      unknownRepairs.push({ action: 'unchanged', before: [...original], after: [...original], reason: 'unknown-date-version' });
      continue;
    }
    const targetKey = JSON.stringify([songId, original[1], version, 1, original[6]]);
    if (reservedNatural.has(targetKey)) {
      repairedBase.push([...original]);
      unknownRepairs.push({ action: 'conflict', before: [...original], after: [...original], attemptedVersion: version, reason: 'natural-key-conflict' });
      continue;
    }
    const changed = [...original];
    changed[4] = version;
    repairedBase.push(changed);
    reservedNatural.add(targetKey);
    unknownRepairs.push({ action: 'changed', before: [...original], after: [...changed], reason: 'historical-version-from-date' });
  }
  if (JSON.stringify(preservedKnownAfter) !== JSON.stringify(beforeKnownRows)) {
    throw new Error('기존 -1 외 행의 내용 또는 순서가 변경됨');
  }
  const merged = [...repairedBase, ...additions];
  mergeScoreHistory(merged, []);
  const comparisonRows = normalizeAliasInputs({ histRows: merged, restRows: [], aliases, songs }).histRows;
  const before = gridMap(normalized, songs, id), after = gridMap(comparisonRows, songs, id);
  const losses = [];
  const scoreRises = [];
  for (const [key, previous] of before) {
    const current = after.get(key);
    if (!current) continue;
    const lost = ['bp', 'note_count'].filter((field) => previous[field] != null && current[field] == null);
    if (!lost.length) continue;
    const tied = previous.ex_score === current.ex_score;
    losses.push({ key, song_id: previous.song_id, diff: previous.diff, lost, oldEx: previous.ex_score, newEx: current.ex_score, tied });
  }
  for (const [key, current] of after) {
    const previous = before.get(key);
    if (previous && current.ex_score != null && (previous.ex_score == null || current.ex_score > previous.ex_score)) scoreRises.push({ key, song_id: current.song_id, diff: current.diff, oldEx: previous.ex_score, newEx: current.ex_score });
  }
  const before34 = gridMap(normalized.filter((row) => row[4] === 34 && row[7] === 1), songs, id);
  const after34 = gridMap(comparisonRows.filter((row) => row[4] === 34 && row[7] === 1), songs, id);
  let version34ExRises = 0;
  let version34NewCharts = 0;
  for (const [key, current] of after34) {
    const previous = before34.get(key);
    if (!previous) version34NewCharts++;
    else if (current.ex_score != null && previous.ex_score != null && current.ex_score > previous.ex_score) version34ExRises++;
  }
  const heldCount = decisions.filter((item) => item.status === 'held').length;
  const report = { id, parsed: parsedRows.length, additions: additions.length,
    combinedGroups, combinedRows,
    sameDayDiscarded: decisions.filter((item) => item.status === 'same-day-discarded').length,
    lampDuplicateDiscarded: lampDuplicates.length, held: heldCount, lampSources,
    additionsByVersion: Object.fromEntries([...new Set(additions.map((row) => row[4]))].sort((a, b) => a - b).map((version) => [version, additions.filter((row) => row[4] === version).length])),
    scoreRises: scoreRises.length, version34ExRises, version34NewCharts,
    unknownDeleted: unknownRepairs.filter((item) => item.action === 'deleted').length,
    unknownChanged: unknownRepairs.filter((item) => item.action === 'changed').length,
    unknownConflicts: unknownRepairs.filter((item) => item.action === 'conflict').length,
    unknownRepairs, bpLosses: losses, decisions };
  return { merged, additions, report, losses, scoreRises };
}
function parseArgs(argv) {
  const result = { write: false, allowBpLoss: false, replaceUnknown: false };
  for (const arg of argv) {
    if (arg === '--write') result.write = true;
    else if (arg === '--allow-bp-loss') result.allowBpLoss = true;
    else if (arg === '--replace-unknown') result.replaceUnknown = true;
    else {
      const match = arg.match(/^--(id|out|html|hist|songs|aliases)=(.+)$/);
      if (!match) throw new Error(`알 수 없는 인자: ${arg}`);
      if (result[match[1]] !== undefined) throw new Error(`중복 인자: --${match[1]}`);
      result[match[1]] = match[2];
    }
  }
  if (!result.id || !/^[A-Za-z0-9]+$/.test(result.id) || !result.out) throw new Error('--id와 --out이 필요함');
  if (result.write && ['hist', 'songs', 'aliases'].some((key) => result[key])) throw new Error('--write와 로컬 hist/songs/aliases는 함께 사용할 수 없음');
  return result;
}
async function readJsonFile(file) { return JSON.parse(await fs.promises.readFile(file, 'utf8')); }
function backupBytes(out, id, bytes, etag) {
  fs.mkdirSync(out, { recursive: true });
  const digest = sha256(bytes);
  const file = path.join(out, `hist-${id}-${digest}.backup`);
  if (fs.existsSync(file)) {
    if (!fs.readFileSync(file).equals(bytes)) throw new Error('기존 백업 파일의 바이트가 다름');
  } else fs.writeFileSync(file, bytes, { flag: 'wx' });
  fs.writeFileSync(path.join(out, 'backup.json'), JSON.stringify({ key: `hist/${id}.json`, file: path.basename(file), etag, sha256: digest }, null, 2));
  return digest;
}
function saveReport(out, report, merged) {
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, 'report.json'), JSON.stringify(report, null, 2));
  fs.writeFileSync(path.join(out, 'hist-merged.json'), JSON.stringify(merged));
}
function summary(report) {
  return { parsed: report.parsed, additions: report.additions, combinedGroups: report.combinedGroups, combinedRows: report.combinedRows,
    sameDayDiscarded: report.sameDayDiscarded,
    lampDuplicateDiscarded: report.lampDuplicateDiscarded, held: report.held, lampSources: report.lampSources,
    additionsByVersion: report.additionsByVersion, lifetimeHighCharts: report.scoreRises,
    version34ExRises: report.version34ExRises, version34NewCharts: report.version34NewCharts,
    unknownDeleted: report.unknownDeleted, unknownChanged: report.unknownChanged, unknownConflicts: report.unknownConflicts,
    bpLosses: report.bpLosses };
}
function printSummary(report, out, writeResult = null) {
  console.log(JSON.stringify({ summary: summary(report), output: out, writeResult,
    followUp: ['dump-user --id=<ID>', 'revision 및 uslice 확인', 'backfill-growth fetch → dry → write 확인'] }, null, 2));
}
async function main() {
  const args = parseArgs(process.argv.slice(2));
  const out = path.resolve(args.out);
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  let html;
  if (args.html) html = await fs.promises.readFile(args.html, 'utf8');
  else {
    const response = await fetch(`https://ereter.net/iidxplayerdata/${args.id}/recent/2015-01-01/${today}/`);
    if (!response.ok) throw new Error(`이레터 GET 실패: HTTP ${response.status}`);
    const bytes = Buffer.from(await response.arrayBuffer());
    fs.mkdirSync(out, { recursive: true });
    fs.writeFileSync(path.join(out, 'ereter-original.html'), bytes);
    html = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  }
  const parsedRows = parseEreterHtml(html, args.id);
  if (parsedRows.length === 0) { console.log(JSON.stringify({ parsed: 0, message: '이레터 기록 없음' })); return; }
  let r2 = null, histSource = null;
  if (args.write || !args.hist || !args.songs || !args.aliases) {
    const { s3R2Client } = await import('./r2-client.mjs');
    const client = s3R2Client({ account: process.env.CLOUDFLARE_ACCOUNT_ID, retries: 0 });
    r2 = {
      async read(key) {
        const response = await client.request(key);
        if (response.status === 404) return null;
        if (!response.ok) throw new Error(`R2 GET ${key} HTTP ${response.status}`);
        const bytes = Buffer.from(await response.arrayBuffer());
        return { bytes, body: new TextDecoder('utf-8', { fatal: true }).decode(bytes), etag: response.headers.get('etag') };
      },
      async put(key, body, etag) {
        const response = await client.request(key, { method: 'PUT', body, headers: { 'Content-Type': 'application/json', ...(etag === null ? { 'If-None-Match': '*' } : { 'If-Match': etag }) } });
        if (!response.ok) throw Object.assign(new Error(`R2 PUT ${key} HTTP ${response.status}`), { status: response.status });
      },
    };
  }
  const loadR2Json = async (key) => { const source = await r2.read(key); if (!source) throw new Error(`R2 객체 없음: ${key}`); return JSON.parse(source.body); };
  let histRows, songs, aliases;
  if (args.hist) histRows = await readJsonFile(args.hist);
  else {
    histSource = await r2.read(`hist/${args.id}.json`);
    if (!histSource) throw new Error(`R2 hist/${args.id}.json 없음`);
    histRows = JSON.parse(histSource.body);
  }
  if (!Array.isArray(histRows)) throw new Error('hist는 배열이어야 함');
  songs = args.songs ? await readJsonFile(args.songs) : await loadR2Json('songs.json');
  aliases = args.aliases ? await readJsonFile(args.aliases) : await loadR2Json('meta/song-aliases.json');
  const planned = mergeEreterHistory({ id: args.id, parsedRows, histRows, songs, aliases });
  if (args.write && (planned.report.unknownDeleted || planned.report.unknownChanged) && !args.replaceUnknown) {
    throw new Error('--replace-unknown 없이 기존 played_version=-1 행을 삭제/변경할 수 없음');
  }
  if (args.write) assertNoUnapprovedBpLoss(planned.losses, args.allowBpLoss);
  saveReport(out, planned.report, planned.merged);
  let writeResult = null;
  if (args.write) {
    const originalBytes = Buffer.from(histSource.bytes ?? histSource.body, 'utf8');
    const originalSha = backupBytes(out, args.id, originalBytes, histSource.etag);
    const { publishHistWithLease, releaseHistLease, publishBest } = await import('./dump-fast-publish.mjs');
    const published = await publishHistWithLease({ r2, id: args.id, restRows: [], enabled: true,
      prepare: async ({ previousHistRows }) => {
        const current = await r2.read(`hist/${args.id}.json`);
        if (!current) throw new Error('hist가 백업 이후 사라짐');
        const currentBytes = Buffer.from(current.bytes ?? current.body);
        assertBackupMatches(originalSha, currentBytes);
        const recomputed = mergeEreterHistory({ id: args.id, parsedRows, histRows: previousHistRows, songs, aliases });
        assertNoUnapprovedBpLoss(recomputed.losses, args.allowBpLoss);
        return { histRows: recomputed.merged, histBytes: Buffer.from(JSON.stringify(recomputed.merged)) };
      } });
    if (!published.ok) {
      const current = await r2.read(`hist/${args.id}.json`).catch(() => null);
      const currentSha = current ? sha256(current.bytes ?? Buffer.from(current.body)) : null;
      writeResult = { ok: false, reason: published.reason, originalSha, plannedSha: sha256(Buffer.from(JSON.stringify(planned.merged))), currentSha,
        message: '자동 복원하지 않았음' };
      throw Object.assign(new Error(`R2 쓰기 중단: ${JSON.stringify(writeResult)}`), { writeResult });
    }
    const released = await releaseHistLease({ r2, id: args.id, lease: published.lease });
    if (!released.ok) throw new Error('hist lease 해제 실패. lease 만료 후 확인 필요');
    const best = await publishBest({ r2, id: args.id, histRows: published.histRows, songs, histRevision: published.histRevision });
    writeResult = { ok: true, histChanged: published.changed, histRevision: published.histRevision, best };
  }
  printSummary(planned.report, out, writeResult);
}

export { parseEreterHtml, mergeEreterHistory, normalizedTitle, versionFor, assertBackupMatches, assertNoUnapprovedBpLoss, EXTERNAL_SONGS };
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch((error) => { console.error(error.message); process.exitCode = 1; });
}
