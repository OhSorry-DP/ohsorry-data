// BEGIN SCORE_HISTORY_UPLOAD_FILTER_SYNC
// Canonical source: D:/work/ohsorry-data/.github/scripts/score-history.mjs
// Pure score history merge helpers. Date parsing follows dbr-history.mjs day()/instant().

const COLS = 10;
const fail = (message) => { throw new TypeError(message); };
const DATE_PARSE_MEMO_LIMIT = 32768;
const dayMemo = new Map();
const instantMemo = new Map();

function day(value) {
  if (typeof value === 'string' && dayMemo.has(value)) return value;
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)
    || !Number.isFinite(Date.parse(`${value}T00:00:00Z`))
    || new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) !== value) fail('invalid date_kst');
  if (dayMemo.size >= DATE_PARSE_MEMO_LIMIT) dayMemo.clear();
  dayMemo.set(value, value);
  return value;
}

// PostgreSQL timestamptz 비교를 위해 원문 표기는 보존하고 마이크로초 BigInt로 변환한다.
function instant(value) {
  const cached = typeof value === 'string' ? instantMemo.get(value) : undefined;
  if (cached !== undefined) return cached;
  const m = typeof value === 'string' && value.match(
    /^(\d{4}-\d{2}-\d{2})[T ](\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,6}))?(Z|[+-]\d{2}(?::?\d{2})?)$/,
  );
  if (!m) fail('date requires a timestamp with timezone (up to 6 fractional digits)');
  day(m[1]);
  if (+m[2] > 23 || +m[3] > 59 || +m[4] > 59) fail('invalid timestamp time');
  const zone = m[6] === 'Z' ? 'Z' : m[6].length === 3 ? `${m[6]}:00`
    : m[6].includes(':') ? m[6] : `${m[6].slice(0, 3)}:${m[6].slice(3)}`;
  const ms = Date.parse(`${m[1]}T${m[2]}:${m[3]}:${m[4]}${zone}`);
  if (!Number.isFinite(ms)) fail('invalid timestamp timezone');
  const result = BigInt(ms) * 1000n + BigInt((m[5] || '').padEnd(6, '0'));
  if (instantMemo.size >= DATE_PARSE_MEMO_LIMIT) instantMemo.clear();
  instantMemo.set(value, result);
  return result;
}

function integer(value, label, nullable = false) {
  if (nullable && value === null) return;
  if (!Number.isFinite(value) || !Number.isInteger(value)) fail(`${label} must be a finite integer${nullable ? ' or null' : ''}`);
}

function normalize(row, kind, index) {
  if (!Array.isArray(row) || (row.length !== 8 && row.length !== COLS)) {
    fail(`${kind} row at index ${index} must have 8 or 10 columns`);
  }
  const r = row.length === 8 ? [...row, null, null] : [...row];
  for (const i of [0, 1, 4, 7]) integer(r[i], `column ${i}`);
  if (r[4] === -10 && kind === 'incoming') fail(`incoming row at index ${index} cannot be DBR (-10)`);
  if (r[7] !== 0 && r[7] !== 1) fail(`column 7 at ${kind} row ${index} must be 0 or 1`);
  for (const i of [2, 3, 8, 9]) integer(r[i], `column ${i}`, true);
  const time = instant(r[5]);
  day(r[6]);
  const kst = new Date(Number(time / 1000n) + 9 * 3600000).toISOString().slice(0, 10);
  if (kst !== r[6]) fail(`${kind} row at index ${index}: date_kst does not match date in KST`);
  return { row: r, time };
}

const chartKey = (r) => JSON.stringify([r[0], r[1], r[4], r[7]]);
const naturalKey = (r) => JSON.stringify([r[0], r[1], r[4], r[7], r[6]]);
const ex = (r) => r[3] ?? -1;
const lamp = (r) => r[2] ?? 0;

/** Merge one SQL-request batch into score history without mutating input arrays. */
export function mergeScoreHistory(histRows, incomingRows) {
  if (!Array.isArray(histRows) || !Array.isArray(incomingRows)) fail('histRows and incomingRows must be arrays');
  const hist = histRows.map((r, i) => normalize(r, 'hist', i));
  const incoming = incomingRows.map((r, i) => normalize(r, 'incoming', i));

  const keys = new Set();
  for (let i = 0; i < hist.length; i += 1) {
    const r = hist[i].row;
    if (r[4] === -10) continue;
    const key = naturalKey(r);
    if (keys.has(key)) fail(`duplicate natural key in hist at row ${i}: ${key}`);
    keys.add(key);
  }
  const incomingKeys = new Set();
  for (let i = 0; i < incoming.length; i += 1) {
    const key = chartKey(incoming[i].row);
    if (incomingKeys.has(key)) fail(`duplicate incoming chart key at row ${i}: ${key}`);
    incomingKeys.add(key);
  }

  const result = hist.map(({ row }) => [...row]);
  for (const item of incoming) {
    const row = item.row;
    if (row[4] === -10) continue;
    const ck = chartKey(row);
    const matches = result.map((r, i) => ({ r, i })).filter(({ r }) => r[4] !== -10 && chartKey(r) === ck);
    if (!matches.some(({ r }) => ex(r) > ex(row) || (ex(r) === ex(row) && lamp(r) >= lamp(row)))) {
      const nk = naturalKey(row);
      const slot = result.findIndex((r) => r[4] !== -10 && naturalKey(r) === nk);
      if (slot < 0) result.push([...row]);
      else {
        const old = result[slot];
        const replacement = [...row];
        replacement[8] = row[8] ?? (row[3] !== null && row[3] === old[3] ? old[8] : null);
        replacement[9] = row[9] ?? old[9];
        result[slot] = replacement;
      }
    }

    for (const old of result) {
      if (old[4] === -10 || chartKey(old) !== ck) continue;
      if (old[9] === null && row[9] !== null) old[9] = row[9];
      if (old[8] === null && row[8] !== null && row[3] !== null && old[3] === row[3]) old[8] = row[8];
    }
  }
  return result;
}

/** Return original incoming rows whose canonical merge changes history. */
export function filterScoreHistoryRows(histRows, incomingRows) {
  if (!Array.isArray(histRows) || !Array.isArray(incomingRows)) fail('histRows and incomingRows must be arrays');
  const baseline = mergeScoreHistory(histRows, []);
  // Validate all incoming rows and request uniqueness through the canonical validator.
  const normalizedIncoming = incomingRows.map((r, i) => normalize(r, 'incoming', i));
  const normalizedRequest = mergeScoreHistory([], incomingRows);
  void normalizedRequest;

  const byChart = new Map();
  for (const row of baseline) {
    if (row[4] === -10) continue;
    const key = chartKey(row);
    const group = byChart.get(key) ?? [];
    group.push(row);
    byChart.set(key, group);
  }

  const changed = [];
  for (let i = 0; i < normalizedIncoming.length; i += 1) {
    const item = normalizedIncoming[i];
    const group = byChart.get(chartKey(item.row)) ?? [];
    const merged = mergeScoreHistory(group, [incomingRows[i]]);
    if (JSON.stringify(merged) !== JSON.stringify(group)) changed.push(incomingRows[i]);
  }
  return changed;
}
// END SCORE_HISTORY_UPLOAD_FILTER_SYNC

/** 웹 크롤 비교: EX와 lamp를 서로 독립된 최고 기록으로 판정한다. */
export function filterWebCrawlHistoryRows(histRows, incomingRows) {
  if (!Array.isArray(histRows) || !Array.isArray(incomingRows)) fail('histRows and incomingRows must be arrays');
  const baseline = mergeScoreHistory(histRows, []);
  const normalizedIncoming = incomingRows.map((r, i) => normalize(r, 'incoming', i));
  mergeScoreHistory([], incomingRows);
  const bestByChart = new Map();
  for (const r of baseline) {
    if (r[4] === -10) continue;
    const key = chartKey(r);
    const best = bestByChart.get(key) ?? { ex: -1, lamp: 0 };
    best.ex = Math.max(best.ex, ex(r));
    best.lamp = Math.max(best.lamp, lamp(r));
    bestByChart.set(key, best);
  }
  const selected = [];
  for (let i = 0; i < normalizedIncoming.length; i += 1) {
    const { row } = normalizedIncoming[i];
    if (row[4] === -10) continue;
    const key = chartKey(row);
    const best = bestByChart.get(key);
    if (!best) {
      bestByChart.set(key, { ex: ex(row), lamp: lamp(row) });
      selected.push(incomingRows[i]);
      continue;
    }
    const accepted = ex(row) > best.ex || lamp(row) > best.lamp
      || (row[3] !== null && row[3] === best.ex && row[8] !== null
        && baseline.some((old) => old[4] !== -10 && chartKey(old) === key
          && old[3] === row[3] && old[8] === null))
      || (row[9] !== null && baseline.some((old) => old[4] !== -10
        && chartKey(old) === key && old[9] === null));
    if (accepted) {
      best.ex = Math.max(best.ex, ex(row));
      best.lamp = Math.max(best.lamp, lamp(row));
      selected.push(incomingRows[i]);
    }
  }
  return selected;
}

/** Filter web crawl rows against the published best snapshot, preserving input references. */
export function filterWebCrawlBestRows(best, incomingRows) {
  if (best === null || typeof best !== 'object' || Array.isArray(best)
    || !Array.isArray(best.dp) || !Array.isArray(best.sp) || !best.flags || typeof best.flags !== 'object'
    || Array.isArray(best.flags)) fail('best must contain dp, sp, and flags');
  if (!Array.isArray(incomingRows)) fail('incomingRows must be an array');
  const requestKeys = new Set();
  const normalized = incomingRows.map((r, i) => {
    if (Array.isArray(r) && r.length >= 5 && r[4] === -10) return { row: r };
    const item = normalize(r, 'incoming', i);
    const key = chartKey(item.row);
    if (requestKeys.has(key)) fail(`duplicate incoming chart key at row ${i}: ${key}`);
    requestKeys.add(key);
    return item;
  });
  const bestByChart = new Map();
  for (const [style, rows] of [[1, best.dp], [0, best.sp]]) {
    for (const r of rows) {
      if (!r || typeof r !== 'object' || Array.isArray(r)) fail('best row must be an object');
      for (const [value, label, nullable] of [[r.song_id, 'song_id', false], [r.diff, 'diff', false],
        [r.played_version, 'played_version', false], [r.ex_score, 'ex_score', true], [r.lamp, 'lamp', true]]) {
        integer(value, `best ${label}`, nullable);
      }
      if (r.played_version === -10) continue;
      const row = [r.song_id, r.diff, r.lamp, r.ex_score, r.played_version, null, null, style];
      const key = chartKey(row);
      const old = bestByChart.get(key) ?? { ex: -1, lamp: 0 };
      old.ex = Math.max(old.ex, ex(row)); old.lamp = Math.max(old.lamp, lamp(row));
      bestByChart.set(key, old);
    }
  }
  const selected = [];
  for (let i = 0; i < normalized.length; i += 1) {
    const r = normalized[i].row;
    if (r[4] === -10) continue;
    const key = chartKey(r), current = bestByChart.get(key);
    const flagsKey = `${r[0]}:${r[1]}:${r[4]}:${r[7]}`;
    const flags = best.flags[flagsKey] ?? [0, 0];
    if (!Array.isArray(flags) || flags.length < 2) fail(`invalid best flags for ${key}`);
    const accepted = !current || ex(r) > current.ex || lamp(r) > current.lamp
      || (r[3] !== null && r[3] === current.ex && r[8] !== null && flags[0] === 1)
      || (r[9] !== null && flags[1] === 1);
    if (accepted) selected.push(incomingRows[i]);
    // Under normal accumulation, a stale best has lower EX/lamp, so improvements are never suppressed.
    // A delayed supplement can be recovered when the same candidate recurs after best is updated.
    // This assumption does not apply to deletions or downward corrections.
  }
  return selected;
}

export { instant as historyInstant };

/** Replay REST score rows in score_id order, preserving the existing history slots. */
export function replayScoreBuffer(histRows, restRows) {
  if (!Array.isArray(histRows) || !Array.isArray(restRows)) fail('histRows and restRows must be arrays');
  const seen = new Set();
  const ordered = restRows.map((row, index) => {
    if (row === null || typeof row !== 'object' || Array.isArray(row)) {
      fail(`REST row at index ${index} must be an object`);
    }
    const id = row.score_id;
    if (!Number.isSafeInteger(id) || id < 0) fail(`REST row at index ${index} score_id must be a safe integer`);
    if (seen.has(id)) fail(`duplicate score_id in REST rows: ${id}`);
    seen.add(id);
    return { id, row: [row.song_id, row.diff, row.lamp, row.ex_score, row.played_version,
      row.date, row.date_kst, row.play_style, row.bp, row.note_count] };
  }).sort((a, b) => a.id - b.id);

  // Preserve the historical empty-REST fast path, including its lack of validation.
  if (ordered.length === 0) return histRows;

  // 첫 입력을 단독 검증해 기존 오류 순서를 유지한 뒤 독립 최고값으로 반영한다.
  mergeScoreHistory([], [ordered[0].row]);
  const normalizedIncoming = ordered.map((item, index) => normalize(item.row, 'incoming', index).row);
  const result = mergeScoreHistory(histRows, []);
  const replayChartKey = (row) => JSON.stringify([row[0], row[1], row[7]]);
  const initialUnknownByChart = new Set();
  const initialBestByChart = new Map();
  for (const row of result) {
    if (row[7] !== 0 && row[7] !== 1) continue;
    const ck = replayChartKey(row);
    if (row[4] === -1) initialUnknownByChart.add(ck);
    if (row[4] === -1 || row[4] === -10 || row[4] === 0) continue;
    const best = initialBestByChart.get(ck) ?? { ex: -1, lamp: 0 };
    best.ex = Math.max(best.ex, ex(row));
    best.lamp = Math.max(best.lamp, lamp(row));
    initialBestByChart.set(ck, best);
  }
  const processable = normalizedIncoming.filter((row) => {
    if (row[4] !== -1) return true;
    const ck = replayChartKey(row);
    if (initialUnknownByChart.has(ck)) return true;
    const best = initialBestByChart.get(ck);
    return !(best && best.ex >= ex(row) && best.lamp >= lamp(row));
  });
  const slotsByNatural = new Map();
  const bestByChart = new Map();
  const notesWaitingByChart = new Map();
  const bpWaitingByChart = new Map();
  const addWaiting = (map, key, slot) => {
    const slots = map.get(key) ?? new Set();
    slots.add(slot);
    map.set(key, slots);
  };
  const removeWaiting = (map, key, slot) => {
    const slots = map.get(key);
    if (!slots) return;
    slots.delete(slot);
    if (slots.size === 0) map.delete(key);
  };
  const register = (slot) => {
    const r = result[slot];
    if (r[4] === -10) return;
    const ck = chartKey(r);
    const nk = naturalKey(r);
    slotsByNatural.set(nk, slot);
    const best = bestByChart.get(ck);
    const current = best ?? { ex: -1, lamp: 0 };
    current.ex = Math.max(current.ex, ex(r));
    current.lamp = Math.max(current.lamp, lamp(r));
    bestByChart.set(ck, current);
    if (r[9] === null) addWaiting(notesWaitingByChart, ck, slot);
    if (r[8] === null && r[3] !== null) addWaiting(bpWaitingByChart, JSON.stringify([ck, r[3]]), slot);
  };
  // Rebuild indices from already canonicalized rows. mergeScoreHistory validated
  // the complete history; its unique non-DBR natural keys make these maps lossless.
  for (let i = 0; i < result.length; i += 1) register(i);

  for (let n = 0; n < processable.length; n += 1) {
    const row = processable[n];
    if (row[4] !== -10) {
      const ck = chartKey(row);
      const best = bestByChart.get(ck);
      const exImproved = !best || ex(row) > best.ex;
      const lampImproved = !best || lamp(row) > best.lamp;
      const nk = naturalKey(row);
      const slot = slotsByNatural.get(nk);
      if (slot === undefined && (exImproved || lampImproved)) {
          const appended = [...row];
          result.push(appended);
          register(result.length - 1);
      } else if (slot !== undefined && (exImproved || lampImproved)) {
          const old = result[slot];
          const dayExImproved = ex(row) > ex(old);
          const dayLampImproved = lamp(row) > lamp(old);
          const fillNote = old[9] === null && row[9] !== null;
          if (dayExImproved || dayLampImproved || fillNote) {
            const oldChart = chartKey(old);
            removeWaiting(notesWaitingByChart, oldChart, slot);
            removeWaiting(bpWaitingByChart, JSON.stringify([oldChart, old[3]]), slot);
            const replacement = [...old];
            if (ex(row) >= ex(old) && (dayExImproved || dayLampImproved)) {
              replacement[3] = row[3];
              replacement[5] = row[5];
              replacement[8] = row[8] ?? (row[3] === old[3] ? old[8] : null);
            }
            if (dayLampImproved) replacement[2] = row[2];
            replacement[9] = row[9] ?? old[9];
            result[slot] = replacement;
            register(slot);
          }
      }
      if (exImproved || lampImproved) {
        const updated = bestByChart.get(ck) ?? { ex: -1, lamp: 0 };
        updated.ex = Math.max(updated.ex, ex(row));
        updated.lamp = Math.max(updated.lamp, lamp(row));
        bestByChart.set(ck, updated);
      }
      const notes = notesWaitingByChart.get(ck);
      if (notes && row[9] !== null) {
        for (const slot of notes) {
          result[slot][9] = row[9];
          notes.delete(slot);
        }
        if (notes.size === 0) notesWaitingByChart.delete(ck);
      }
      if (row[3] !== null && row[8] !== null) {
        const bpKey = JSON.stringify([ck, row[3]]);
        const waiting = bpWaitingByChart.get(bpKey);
        if (waiting) {
          for (const slot of waiting) {
            result[slot][8] = row[8];
            waiting.delete(slot);
          }
          if (waiting.size === 0) bpWaitingByChart.delete(bpKey);
        }
      }
    }
  }

  for (const row of processable) {
    if (row[4] === -10) continue;
    const ck = chartKey(row);
    const notes = notesWaitingByChart.get(ck);
    if (notes && row[9] !== null) {
      for (const slot of notes) {
        result[slot][9] = row[9];
        notes.delete(slot);
      }
      if (notes.size === 0) notesWaitingByChart.delete(ck);
    }
    if (row[3] !== null && row[8] !== null) {
      const bpKey = JSON.stringify([ck, row[3]]);
      const waiting = bpWaitingByChart.get(bpKey);
      if (waiting) {
        for (const slot of waiting) {
          result[slot][8] = row[8];
          waiting.delete(slot);
        }
        if (waiting.size === 0) bpWaitingByChart.delete(bpKey);
      }
    }
  }
  return result;
}

/** Build the SQL make_grid_data shape from history rows without mutating inputs. */
export function gridFromHistory(iidxId, histRows, songs, playStyle = 1) {
  if (!Array.isArray(histRows) || !Array.isArray(songs)) fail('histRows and songs must be arrays');
  integer(playStyle, 'playStyle');
  if (playStyle !== 0 && playStyle !== 1) fail('playStyle must be 0 or 1');

  const songById = new Map();
  for (let i = 0; i < songs.length; i += 1) {
    const song = songs[i];
    if (song === null || typeof song !== 'object' || Array.isArray(song)) fail(`song at index ${i} must be an object`);
    integer(song.song_id, `song at index ${i} song_id`);
    if (songById.has(song.song_id)) fail(`duplicate song_id at index ${i}: ${song.song_id}`);
    songById.set(song.song_id, song);
  }

  const groups = new Map();
  for (let i = 0; i < histRows.length; i += 1) {
    const { row, time } = normalize(histRows[i], 'hist', i);
    if (row[7] !== playStyle || row[4] === -10) continue;
    const song = songById.get(row[0]);
    if (song === undefined) continue;
    const key = JSON.stringify([row[0], row[1]]);
    const candidate = { row, time, ordinal: i, song };
    const group = groups.get(key) ?? { ex: null, lamp: null };
    if (group.ex === null || ex(row) > ex(group.ex.row)
      || (ex(row) === ex(group.ex.row) && (time < group.ex.time
        || (time === group.ex.time && i < group.ex.ordinal)))) group.ex = candidate;
    if (group.lamp === null || lamp(row) > lamp(group.lamp.row)
      || (lamp(row) === lamp(group.lamp.row) && (time < group.lamp.time
        || (time === group.lamp.time && i < group.lamp.ordinal)))) group.lamp = candidate;
    groups.set(key, group);
  }

  return [...groups.values()].map(({ ex: exBest, lamp: lampBest }) => {
    const e = exBest.row;
    const l = lampBest.row;
    const latest = exBest.time >= lampBest.time ? exBest : lampBest;
    const song = exBest.song;
    return {
      song_id: e[0], iidx_id: iidxId, diff: e[1], lamp: l[2], ex_score: e[3],
      played_version: latest.row[4], date: latest.row[5], date_kst: latest.row[6],
      textage_song_id: song.textage_song_id, title: song.title, series_no: song.series_no,
      ac: song.ac, legen: song.legen, bp: e[8], note_count: e[9],
    };
  }).sort((a, b) => a.song_id - b.song_id || a.diff - b.diff);
}

/** Build independent chart grids for each played version and play style. */
export function gridByVersionFromHistory(iidxId, histRows, songs) {
  if (!Array.isArray(histRows) || !Array.isArray(songs)) fail('histRows and songs must be arrays');

  const songIds = new Set();
  for (let i = 0; i < songs.length; i += 1) {
    const song = songs[i];
    if (song === null || typeof song !== 'object' || Array.isArray(song)) fail(`song at index ${i} must be an object`);
    integer(song.song_id, `song at index ${i} song_id`);
    if (songIds.has(song.song_id)) fail(`duplicate song_id at index ${i}: ${song.song_id}`);
    songIds.add(song.song_id);
  }

  const buckets = new Map();
  const flagRows = new Map();
  let missingSongCount = 0;
  for (let i = 0; i < histRows.length; i += 1) {
    const { row } = normalize(histRows[i], 'hist', i);
    if (row[4] === -10) continue;
    if (!songIds.has(row[0])) {
      missingSongCount += 1;
      continue;
    }
    const key = JSON.stringify([row[4], row[7]]);
    const bucket = buckets.get(key) ?? { version: row[4], style: row[7], rows: [] };
    bucket.rows.push(histRows[i]);
    buckets.set(key, bucket);

    const flagKey = JSON.stringify([row[0], row[1], row[4], row[7]]);
    const records = flagRows.get(flagKey) ?? [];
    records.push(row);
    flagRows.set(flagKey, records);
  }

  const dp = [];
  const sp = [];
  for (const bucket of buckets.values()) {
    const rows = gridFromHistory(iidxId, bucket.rows, songs, bucket.style);
    const versionRows = rows.map((item) => ({ ...item, played_version: bucket.version }));
    (bucket.style === 1 ? dp : sp).push(...versionRows);
  }
  const sortRows = (a, b) => a.song_id - b.song_id || a.diff - b.diff
    || a.played_version - b.played_version;
  dp.sort(sortRows);
  sp.sort(sortRows);

  const flags = {};
  for (const [key, rows] of flagRows) {
    const bestEx = Math.max(...rows.map(ex));
    const bestRows = rows.filter((r) => ex(r) === bestEx);
    const bpNullAtBestEx = bestRows.some((r) => r[8] === null);
    const noteNull = rows.some((r) => r[9] === null);
    if (bpNullAtBestEx || noteNull) flags[key.slice(1, -1).replaceAll(',', ':')] = [Number(bpNullAtBestEx), Number(noteNull)];
  }
  return { dp, sp, flags, missingSongCount };
}
