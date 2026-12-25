import { historyInputs } from './persona-lib.mjs';
import { calculateOfficialScores } from './official-score.mjs';
import { gridFromHistory } from './score-history.mjs';
import { createHash } from 'node:crypto';

export const GROWTH_FORMULA = 'dp-star+sp-star-v2';
export const INITIAL_LOAD_DEFAULTS = Object.freeze({ minCharts: 20, ratio: 0.2, maxCharts: 100, windowDays: 28, guardDays: 30 });

const MODES = [{ style: 1, slot: 0 }, { style: 0, slot: 1 }];
export const dateNumber = (value) => {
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
  const rows = validRows(histRows).filter(({ row }) => row[4] !== -10);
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
      if (dayNumber(bulkStart) - dayNumber(firstDate) < settings.guardDays) {
        startDate = lastBulk;
        foldedDates = dates.filter((date) => date <= startDate);
      }
    }
    starts.push(startDate);
    details.push({ totalCharts, threshold, firstDate, startDate, foldedDates, bulkStart: bulkDates[0] ?? null });
  }
  return { start: starts, details };
}

// 단건 갱신용: 비어 있던 모드는 새로 정하고, 첫 대량 적재 28일 안에는 뒤로만 옮기며, 그 뒤에는 고정한다.
export function advanceInitialStart({ histRows, saved }) {
  const { details } = findInitialLoad({ histRows });
  const lastDate = validRows(histRows).filter(({ row }) => row[4] !== -10).reduce((last, { date }) => Math.max(last, date), 0);
  return saved.map((value, slot) => {
    const { startDate, bulkStart } = details[slot];
    if (value == null) return startDate;
    const open = bulkStart != null && dayNumber(lastDate) - dayNumber(bulkStart) <= INITIAL_LOAD_DEFAULTS.windowDays;
    return open && startDate > value ? startDate : value;
  });
}

export function appendGrowthPoint({ points, month, values }) {
  if (!Array.isArray(points) || !Array.isArray(values) || values.length !== 2) throw new TypeError('points and two values are required');
  if (!Number.isInteger(month) || !/^\d{6}$/.test(String(month))) throw new TypeError('month must be YYYYMM');
  const next = points.map((point) => [...point]);
  const lastMonth = next.at(-1)?.[0];
  if (lastMonth != null && month < lastMonth) throw new RangeError('growth month cannot move backwards');
  if (lastMonth === month) next.pop();
  next.push([month, ...values]);
  return next;
}

export function alignGrowthPoints({ points, star, spStar }) {
  if (!Array.isArray(points)) throw new TypeError('points must be an array');
  const next = points.map(point => [...point]);
  for (const [slot, official] of [[1, star], [2, spStar]]) {
    if (!validNumber(official)) continue;
    const indexes = next.map((point, index) => validNumber(point[slot]) ? index : -1).filter(index => index >= 0);
    if (!indexes.length) continue;
    next[indexes.at(-1)][slot] = official;
  }
  return next;
}

export function prepareFreshGrowth({ id, histRows, start, shelf, songs, points, targetMonths = null, mode = 'sp' }) {
  if (mode !== 'sp' && mode !== 'dp') throw new TypeError('mode must be sp or dp');
  if (!Array.isArray(points) || !Array.isArray(songs)) throw new TypeError('points and songs are required');
  const rows = validRows(histRows).filter(({ row }) => row[4] !== -10).sort((a, b) => a.date - b.date);
  const allowed = Array.isArray(targetMonths) ? new Set(targetMonths) : null;
  const style = mode === 'dp' ? 1 : 0;
  const spec = shelf[mode];
  const startDate = start?.[mode === 'dp' ? 0 : 1] == null ? null : dateNumber(start[mode === 'dp' ? 0 : 1]);
  const firstByChart = new Map();
  for (const item of rows) {
    const row = item.row;
    if (row[7] !== style) continue;
    const key = `${row[0]}|${row[1]}`;
    if (!firstByChart.has(key)) firstByChart.set(key, item);
  }
  const firstCounts = new Map();
  for (const [key, item] of firstByChart) {
    if (startDate != null && item.date <= startDate) continue;
    const tier = spec.tiers[key];
    if (!tier) continue;
    const month = Math.floor(item.date / 100);
    if (allowed && !allowed.has(month)) continue;
    const bucket = firstCounts.get(month) || new Map();
    bucket.set(key, tier);
    firstCounts.set(month, bucket);
  }
  const prepared = [];
  for (const [month, charts] of [...firstCounts].sort(([a], [b]) => a - b)) {
    const dateLimit = month * 100 + 31;
    const prefixRows = rows.filter(item => item.date <= dateLimit).map(({ row }) => row);
    const gridRows = gridFromHistory(id, prefixRows, songs, style);
    const highest = new Map();
    for (const item of rows) {
      if (item.date > dateLimit || item.row[7] !== style) continue;
      const key = `${item.row[0]}|${item.row[1]}`;
      highest.set(key, Math.max(highest.get(key) || 0, Number(item.row[2]) || 0));
    }
    const grouped = new Map();
    for (const [key, tier] of charts) {
      const lamp = highest.get(key) || 0;
      if (lamp < 1 || lamp > 7) continue;
      const groupKey = `${tier}|${lamp}`;
      const group = grouped.get(groupKey) || { tier, lamp, count: 0, denominator: Number(spec.totals[tier]) || 0, chartKeys: [] };
      group.count += 1;
      group.chartKeys.push(key);
      grouped.set(groupKey, group);
    }
    const order = spec.order;
    const groups = [...grouped.values()].sort((a, b) => order.indexOf(a.tier) - order.indexOf(b.tier) || a.lamp - b.lamp);
    if (groups.length) prepared.push(mode === 'dp' ? { month, dpGridRows: gridRows, groups } : { month, spGridRows: gridRows, groups });
  }
  return prepared;
}

export function applyFreshGrowth({ months, prepared, starOf, targetMonths, mode = 'sp' }) {
  if (mode !== 'sp' && mode !== 'dp') throw new TypeError('mode must be sp or dp');
  if (!Array.isArray(months) || !Array.isArray(prepared) || !Array.isArray(targetMonths)) throw new TypeError('months, prepared, and targetMonths are required');
  const targets = new Set(targetMonths);
  const byMonth = new Map(prepared.map(item => [item.month, item]));
  const slot = mode === 'dp' ? 1 : 2;
  const next = months.map(old => {
    if (!targets.has(old[0])) return [...old];
    const copy = [...old];
    copy[slot] = Array.isArray(old[slot]) ? old[slot].slice(0, 3) : old[slot];
    const item = byMonth.get(old[0]);
    if (!item) return copy;
    const gridRows = mode === 'dp' ? item.dpGridRows : item.spGridRows;
    const base = starOf(gridRows);
    if (!validNumber(base)) throw new TypeError(`${mode.toUpperCase()} starOf returned an invalid full-grid value`);
    const ranked = item.groups.map((group, index) => {
      const keys = new Set(group.chartKeys);
      const reduced = gridRows.filter(row => !keys.has(`${row.song_id}|${row.diff}`));
      const score = starOf(reduced);
      return { group, index, impact: validNumber(score) ? score - base : null };
    }).filter(item => validNumber(item.impact) && item.impact > 0).sort((a, b) => {
      return b.impact - a.impact || a.index - b.index;
    });
    const selected = ranked.slice(0, 3).map(({ group }) => [group.tier, group.lamp, group.count, group.denominator]);
    if (selected.length) copy[slot][3] = selected;
    else copy[slot] = copy[slot].slice(0, 3);
    return copy;
  });
  return next;
}

const chartIdentity = (row) => `${row[0]}|${row[1]}|${row[7]}`;
const validNumber = (value) => typeof value === 'number' && Number.isFinite(value);

export function shelfRevision(shelf) {
  const normalized = ['dp', 'sp'].map(mode => {
    const value = shelf?.[mode];
    if (!value || !Array.isArray(value.order) || !value.totals || !value.tiers) throw new TypeError(`invalid ${mode} shelf`);
    return [mode, value.order, Object.entries(value.totals).sort(([a], [b]) => a.localeCompare(b)), Object.entries(value.tiers).sort(([a], [b]) => a.localeCompare(b))];
  });
  return createHash('sha256').update(JSON.stringify(normalized)).digest('hex');
}

export function aggregateGrowthMonths({ histRows, start, shelf }) {
  if (!Array.isArray(start) || start.length !== 2 || !shelf) throw new TypeError('start and shelf are required');
  const rows = validRows(histRows).filter(({ row }) => row[4] !== -10).sort((a, b) => a.date - b.date);
  const monthMap = new Map();
  const limits = start.map(value => value == null ? null : dateNumber(value));
  for (const [slot, mode] of ['dp', 'sp'].entries()) {
    const style = slot === 0 ? 1 : 0;
    const spec = shelf[mode];
    const tiers = new Map(Object.entries(spec.tiers).map(([key, tier]) => [key, String(tier)]));
    const totals = spec.totals;
    const states = new Map();
    const counts = new Map();
    const modeItems = rows.filter(item => item.row[7] === style);
    const grouped = new Map();
    for (const item of modeItems) {
      const month = Math.floor(item.date / 100);
      if (!grouped.has(month)) grouped.set(month, []);
      grouped.get(month).push(item);
    }
    for (const [month, items] of grouped) {
      const raised = new Set();
      const eligibleRows = items.filter(item => limits[slot] == null || item.date > limits[slot]);
      if (!eligibleRows.length) {
        for (const item of items) updateState(item.row, states, counts, tiers);
        continue;
      }
      for (const item of items.filter(item => limits[slot] != null && item.date <= limits[slot])) {
        updateState(item.row, states, counts, tiers);
      }
      const baseline = new Map(counts);
      for (const item of eligibleRows) {
        const row = item.row;
        const key = `${row[0]}|${row[1]}`;
        const old = states.get(key) || 0;
        const lamp = Math.max(old, Number(row[2]) || 0);
        if (old > 0 && lamp > old) raised.add(key);
        updateState(row, states, counts, tiers);
      }
      const hasComparison = eligibleRows.length > 0;
      const increases = [];
      const firsts = [];
      for (const tier of spec.order) {
        for (const lamp of [3, 5, 6, 7]) {
          const key = `${tier}|${lamp}`;
          const previous = baseline.get(key) || 0;
          const current = counts.get(key) || 0;
          if (previous === 0 && current > 0) firsts.push([tier, lamp]);
          else if (current > previous && Number(totals[tier] || 0) >= 10) increases.push([tier, lamp, previous, current, Number(totals[tier])]);
        }
      }
      increases.sort((a, b) => (b[3] - b[2]) / b[4] - (a[3] - a[2]) / a[4]
        || (b[3] - b[2]) - (a[3] - a[2])
        || spec.order.indexOf(a[0]) - spec.order.indexOf(b[0])
        || [3, 5, 6, 7].indexOf(a[1]) - [3, 5, 6, 7].indexOf(b[1]));
      const distinctIncreases = increases.filter((item, index) => !increases.some((other, otherIndex) =>
        otherIndex !== index && other[0] === item[0] && other[2] === item[2] && other[3] === item[3] && other[1] > item[1]));
      const target = monthMap.get(month) || [month, null, null];
      target[slot + 1] = hasComparison ? [raised.size, distinctIncreases.slice(0, 3), firsts] : null;
      monthMap.set(month, target);
    }
  }
  return [...monthMap.values()].filter(month => month[1] != null || month[2] != null).sort((a, b) => a[0] - b[0]);
}

function updateState(row, states, counts, tiers) {
  const chartKey = `${row[0]}|${row[1]}`;
  const previous = states.get(chartKey) || 0;
  const current = Math.max(previous, Number(row[2]) || 0);
  if (current === previous) return;
  states.set(chartKey, current);
  const tier = tiers.get(chartKey);
  if (!tier) return;
  for (const lamp of [3, 5, 6, 7]) {
    if (previous < lamp && current >= lamp) {
      const key = `${tier}|${lamp}`;
      counts.set(key, (counts.get(key) || 0) + 1);
    }
  }
}

export function replayGrowth({ id, histRows, songs, arrange, R, revision, shelf, initialOptions = INITIAL_LOAD_DEFAULTS, historyInputsFn = historyInputs, calculateFn = calculateOfficialScores }) {
  const rows = validRows(histRows);
  const orderedRows = [...rows].sort((a, b) => a.date - b.date);
  const initial = findInitialLoad({ histRows: rows.map(({ row }) => row), options: initialOptions });
  let points = [];
  let previousUser = null;
  let calculationCount = 0;
  const endpoints = new Map();
  for (const { date } of orderedRows) endpoints.set(Math.floor(date / 100), date);
  for (const [month, day] of endpoints) {
    const prefixRows = rows.filter((item) => item.date <= day).map(({ row }) => row);
    const inputs = historyInputsFn(id, prefixRows, songs, arrange, R);
    const result = calculateFn({ id, inputs, R, previousUser, previousOsPattern: undefined, includeOsPattern: false });
    previousUser = result.userFields;
    calculationCount += 1;
    const monthRows = orderedRows.filter(item => Math.floor(item.date / 100) === month);
    const hasDp = modeRows(monthRows, 1).some(item => initial.start[0] == null || item.date >= initial.start[0]);
    const hasSp = modeRows(monthRows, 0).some(item => initial.start[1] == null || item.date >= initial.start[1]);
    if (!hasDp && !hasSp) continue;
    const dpRawStar = validNumber(result.dpRawStar) ? Math.round(result.dpRawStar * 100) / 100 : null;
    points = appendGrowthPoint({ points, month, values: [hasDp ? dpRawStar : null, hasSp ? result.userFields.sp_star : null] });
  }
  const growth = { v: 1, formula: GROWTH_FORMULA, rev: revision, shelfRev: shelfRevision(shelf), start: initial.start, points,
    months: aggregateGrowthMonths({ histRows: rows.map(({ row }) => row), start: initial.start, shelf }) };
  return { growth, calculationCount, initial };
}
