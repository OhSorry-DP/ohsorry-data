import { historyInputs } from './persona-lib.mjs';
import { calculateOfficialScores } from './official-score.mjs';

export const GROWTH_FORMULA = 'dp-star-rstar+sp-star-rstar-v1';
export const INITIAL_LOAD_DEFAULTS = Object.freeze({ minCharts: 20, ratio: 0.2, maxCharts: 100, windowDays: 28 });
export const COMPRESSED_THROUGH = 20260930;

const MODES = [{ style: 1, slot: 0 }, { style: 0, slot: 1 }];
const dateNumber = (value) => {
  if (typeof value === 'number' && Number.isInteger(value) && /^\d{8}$/.test(String(value))) return value;
  if (typeof value !== 'string') return null;
  const match = value.match(/^(\d{4})[-/]?(\d{2})[-/]?(\d{2})/);
  if (!match) return null;
  const result = Number(match.slice(1).join(''));
  const date = new Date(`${match[1]}-${match[2]}-${match[3]}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === `${match[1]}-${match[2]}-${match[3]}` ? result : null;
};
const dateText = (value) => String(value).padStart(8, '0');
const dayNumber = (value) => Date.parse(`${dateText(value).slice(0, 4)}-${dateText(value).slice(4, 6)}-${dateText(value).slice(6, 8)}T00:00:00Z`) / 86400000;
const rowValues = (row) => row.length === 8 ? [...row, null, null] : row;
const validRows = (rows) => {
  if (!Array.isArray(rows)) throw new TypeError('histRows must be an array');
  return rows.map((row, index) => {
    if (!Array.isArray(row) || (row.length !== 8 && row.length !== 10)) throw new TypeError(`hist row at index ${index} must have 8 or 10 columns`);
    const values = rowValues(row);
    const date = dateNumber(values[6] ?? values[5]);
    return { row: values, date };
  }).filter((item) => item.date !== null);
};
const modeRows = (rows, style) => rows.filter(({ row }) => row[7] === style && row[4] !== -10);
const chartKey = (row) => `${row[0]}|${row[1]}|${row[7]}`;
const compareDate = (a, b) => a.date - b.date || Number(a.row[4] || 0) - Number(b.row[4] || 0);

export function findInitialLoad({ histRows, options = INITIAL_LOAD_DEFAULTS }) {
  const settings = { ...INITIAL_LOAD_DEFAULTS, ...options };
  for (const [key, value] of Object.entries(settings)) {
    const valid = key === 'ratio' ? typeof value === 'number' && Number.isFinite(value) && value > 0 && value <= 1
      : Number.isInteger(value) && value > 0;
    if (!valid) throw new TypeError(`invalid initial load option: ${key}`);
  }
  if (settings.minCharts > settings.maxCharts) throw new TypeError('minCharts must not exceed maxCharts');
  const rows = validRows(histRows);
  const starts = [], details = [];
  for (const { style } of MODES) {
    const firstByChart = new Map();
    for (const item of modeRows(rows, style).sort(compareDate)) {
      const key = chartKey(item.row);
      if (!firstByChart.has(key)) firstByChart.set(key, item.date);
    }
    const byDate = new Map();
    for (const date of firstByChart.values()) byDate.set(date, (byDate.get(date) || 0) + 1);
    const dates = [...byDate.keys()].sort((a, b) => a - b);
    const totalCharts = firstByChart.size;
    const threshold = Math.max(settings.minCharts, Math.min(settings.maxCharts, Math.ceil(totalCharts * settings.ratio)));
    const firstDate = dates[0] ?? null;
    const bulkDates = dates.filter((date) => byDate.get(date) >= threshold);
    let startDate = firstDate;
    let foldedDates = firstDate == null ? [] : [firstDate];
    if (bulkDates.length) {
      const bulkStart = bulkDates[0];
      const lastBulk = bulkDates.filter((date) => dayNumber(date) - dayNumber(bulkStart) <= settings.windowDays).at(-1);
      startDate = lastBulk;
      foldedDates = dates.filter((date) => date <= startDate);
    }
    starts.push(startDate);
    details.push({ totalCharts, threshold, firstDate, startDate, foldedDates });
  }
  return { start: starts, details };
}

export function appendGrowthPoint({ points, date, values }) {
  if (!Array.isArray(points) || !Array.isArray(values) || values.length !== 4) throw new TypeError('points and four values are required');
  const day = dateNumber(date);
  if (day === null) throw new TypeError('date must be YYYYMMDD');
  const next = points.map((point) => [...point]);
  const lastDate = next.at(-1)?.[0];
  if (lastDate != null && day < lastDate) throw new RangeError('growth date cannot move backwards');
  if (lastDate === day) next.pop();
  const previous = next.at(-1);
  const normalized = values.map((value) => value == null ? null : value);
  if (!previous || previous.slice(1).some((value, index) => !Object.is(value, normalized[index]))) next.push([day, ...normalized]);
  return next;
}

const chartIdentity = (row) => `${row[0]}|${row[1]}|${row[7]}`;
const noteKey = (style, diff) => ({ 1: style === 1 ? 'DN' : 'SN', 2: style === 1 ? 'DH' : 'SH', 3: style === 1 ? 'DA' : 'SA', 4: style === 1 ? 'DX' : 'SX' })[diff];
const validNumber = (value) => typeof value === 'number' && Number.isFinite(value);
const cloneState = (state) => state ? { ...state } : null;

export function aggregateGrowthMonths({ histRows, songs, start, textageMeta }) {
  if (!Array.isArray(songs) || !Array.isArray(start) || start.length !== 2) throw new TypeError('songs and start are required');
  const rows = validRows(histRows).filter(({ row }) => row[4] !== -10).sort((a, b) => a.date - b.date);
  const songById = new Map(songs.map((song) => [song.song_id, song]));
  const noteCache = new Map();
  const noteCount = (row) => {
    if (validNumber(row[9]) && row[9] > 0) return row[9];
    const key = `${row[7]}|${row[0]}|${row[1]}`;
    if (noteCache.has(key)) return noteCache.get(key);
    const song = songById.get(row[0]);
    const textageSong = song?.textage_song_id == null ? null : textageMeta?.songs?.[song.textage_song_id];
    const value = textageSong?.notes?.[noteKey(row[7], row[1])];
    const result = validNumber(value) && value > 0 ? value : null;
    noteCache.set(key, result);
    return result;
  };
  const months = new Map();
  const getMonth = (month) => {
    if (!months.has(month)) months.set(month, [month, null, null, null, null, null, null]);
    return months.get(month);
  };
  const monthStarts = start.map((value) => value == null ? null : dateNumber(value));

  for (const { style, slot } of MODES) {
    const states = new Map();
    let activeMonth = null;
    let baselines = new Map();
    const finishMonth = (month) => {
      if (month == null) return;
      const values = getMonth(month);
      const offset = slot === 0 ? 1 : 4;
      for (const [key, baseline] of baselines) {
        const current = states.get(key);
        if (!baseline || !current) continue;
        if (validNumber(baseline.lamp) && validNumber(current.lamp)) {
          values[offset] ??= 0;
          if (current.lamp > baseline.lamp) values[offset] += 1;
        }
        if (validNumber(baseline.ex) && validNumber(current.ex) && baseline.notes && current.notes) {
          values[offset + 1] ??= 0;
          const wasAaa = baseline.ex / (2 * baseline.notes) >= 8 / 9;
          const isAaa = current.ex / (2 * current.notes) >= 8 / 9;
          if (!wasAaa && isAaa) values[offset + 1] += 1;
        }
        if (validNumber(baseline.bp) && validNumber(current.bp)) {
          values[offset + 2] ??= 0;
          if (current.bp < baseline.bp) values[offset + 2] += 1;
        }
      }
    };
    for (const item of rows) {
      const row = item.row;
      if (row[7] !== style) continue;
      const month = Math.floor(item.date / 100);
      if (activeMonth !== month) {
        finishMonth(activeMonth);
        activeMonth = month;
        baselines = new Map();
      }
      const key = chartIdentity(row);
      const initial = monthStarts[slot];
      const eligible = initial == null || item.date > initial;
      if (eligible && !baselines.has(key)) baselines.set(key, cloneState(states.get(key)));
      let state = states.get(key);
      if (!state) state = { lamp: null, ex: null, bp: null, notes: null };
      if (validNumber(row[2])) state.lamp = state.lamp == null ? row[2] : Math.max(state.lamp, row[2]);
      if (validNumber(row[3])) state.ex = state.ex == null ? row[3] : Math.max(state.ex, row[3]);
      if (validNumber(row[8]) && !(row[8] === 0 && (!validNumber(row[2]) || row[2] <= 1))) {
        state.bp = state.bp == null ? row[8] : Math.min(state.bp, row[8]);
      }
      const notes = noteCount(row);
      if (notes != null) state.notes = notes;
      states.set(key, state);
    }
    finishMonth(activeMonth);
  }
  return [...months.values()].filter((values) => values.slice(1).some((value) => value != null)).sort((a, b) => a[0] - b[0]);
}

export function replayGrowth({ id, histRows, songs, arrange, R, revision, initialOptions = INITIAL_LOAD_DEFAULTS, compressedThrough = COMPRESSED_THROUGH, historyInputsFn = historyInputs, calculateFn = calculateOfficialScores }) {
  const rows = validRows(histRows);
  const orderedRows = [...rows].sort((a, b) => a.date - b.date);
  const initial = findInitialLoad({ histRows: rows.map(({ row }) => row), options: initialOptions });
  const last = [null, null];
  for (const { style, slot } of MODES) {
    const dates = modeRows(orderedRows, style).map((item) => item.date);
    last[slot] = dates.at(-1) ?? null;
  }
  let points = [];
  let previousUser = null;
  let calculationCount = 0;
  const daily = new Map();
  for (const item of orderedRows) {
    const day = item.date;
    const values = daily.get(day) || [];
    values.push(item);
    daily.set(day, values);
  }
  const dates = [...daily.keys()].sort((a, b) => a - b);
  const compressed = new Map();
  for (const day of dates) {
    const month = Math.floor(day / 100);
    const bucket = day <= compressedThrough ? `m${month}` : `d${day}`;
    compressed.set(bucket, day);
  }
  const endpoints = [...compressed.values()].sort((a, b) => a - b);
  for (const endpoint of endpoints) {
    const prefixRows = rows.filter((item) => item.date <= endpoint).map(({ row }) => row);
    const inputs = historyInputsFn(id, prefixRows, songs, arrange, R);
    const result = calculateFn({ id, inputs, R, previousUser, previousOsPattern: undefined, includeOsPattern: false });
    previousUser = result.userFields;
    calculationCount += 1;
    const values = [result.userFields.star, result.userFields.r_star, result.userFields.sp_star, result.userFields.sp_r_star];
    const active = values.map((value, index) => initial.start[index < 2 ? 0 : 1] == null || endpoint >= initial.start[index < 2 ? 0 : 1] ? value : null);
    if (initial.start.every((startDate, slot) => startDate == null || endpoint < startDate)) continue;
    points = appendGrowthPoint({ points, date: endpoint, values: active });
  }
  const growth = { v: 1, formula: GROWTH_FORMULA, rev: revision, start: initial.start, last, points,
    months: aggregateGrowthMonths({ histRows: rows.map(({ row }) => row), songs, start: initial.start, textageMeta: R?.textageMeta }) };
  return { growth, calculationCount, initial };
}
