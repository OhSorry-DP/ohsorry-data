import { pathToFileURL } from 'node:url';
import { findInitialLoad } from './growth-lib.mjs';
import { getText, putText, createRequestGate } from './r2-client.mjs';

const MODES = ['dp', 'sp'];
const ALL_MODE = 'all';
const PERIODS = ['day', 'week', 'month'];
const cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;
const dateText = (date) => `${date.slice(0, 4)}-${date.slice(4, 6)}-${date.slice(6, 8)}`;
const dateNumber = (date) => Number(date.replaceAll('-', ''));
const addDays = (date, count) => new Date(Date.parse(`${date}T00:00:00Z`) + count * 86400000).toISOString().slice(0, 10);
const monday = (date) => addDays(date, -((new Date(`${date}T00:00:00Z`).getUTCDay() + 6) % 7));
const monthStart = (date) => `${date.slice(0, 7)}-01`;
const monthEnd = (date) => addDays(`${date.slice(0, 7)}-01`, 32).slice(0, 7) + '-01';
const shiftMonth = (date, count) => {
  const [year, month] = date.slice(0, 7).split('-').map(Number);
  return new Date(Date.UTC(year, month - 1 + count, 1)).toISOString().slice(0, 10);
};
// 마지막 하나는 웹에서 가장 먼 표시 기간의 등락 비교에만 사용한다.
const archiveDays = { day: 8, week: 5, month: 13 };

function bounds(type, date) {
  if (type === 'day') return { key: date, from: date, to: date };
  if (type === 'week') { const from = monday(date); return { key: from, from, to: addDays(from, 6) }; }
  const from = monthStart(date), next = monthEnd(date);
  return { key: from.slice(0, 7), from, to: addDays(next, -1) };
}

function confirmed({ type, period, nowMs }) {
  const next = addDays(period.to, 1);
  return nowMs >= Date.parse(`${addDays(next, -1)}T21:00:00Z`);
}

export function parseMusicRecompute(value, now = new Date()) {
  if (value == null || value === '') return [];
  if (typeof value !== 'string') throw new TypeError('music_recompute must be a string');
  const nowMs = new Date(now).getTime();
  if (!Number.isFinite(nowMs)) throw new TypeError('invalid current time');
  const entries = value.split(',');
  const selected = [], seen = new Set();
  for (const item of entries) {
    const match = /^(dp|sp|all)-(day|week|month):(.+)$/.exec(item);
    if (!match) throw new Error(`잘못된 music_recompute 항목: ${item}`);
    const [, mode, type, key] = match;
    let period;
    if (type === 'month') {
      if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(key)) throw new Error(`잘못된 월: ${key}`);
      period = bounds(type, `${key}-01`);
    } else {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(key) || dateText(key.replaceAll('-', '')) !== key) throw new Error(`잘못된 날짜: ${key}`);
      period = bounds(type, key);
      if (type === 'week' && period.key !== key) throw new Error(`주간 key는 월요일이어야 함: ${key}`);
    }
    if (!confirmed({ type, period, nowMs })) throw new Error(`미확정 기간: ${item}`);
    if ((mode === 'sp' || mode === ALL_MODE) && type === 'month' && period.key < '2026-07') throw new Error(`${mode.toUpperCase()} 월별 시작 전 기간: ${item}`);
    const archive = archiveBounds(type, nowMs, mode);
    if (!archive.some((candidate) => candidate.key === period.key)) throw new Error(`보관 범위 밖 기간: ${item}`);
    const id = `${mode}-${type}-${period.key}`;
    if (seen.has(id)) throw new Error(`중복 재계산 기간: ${item}`);
    seen.add(id); selected.push({ mode, type, period });
  }
  return selected;
}

function archiveBounds(type, nowMs, mode) {
  const today = new Date(nowMs + 9 * 3600000).toISOString().slice(0, 10);
  let anchor = addDays(today, -1);
  // 아직 끝나지 않은 일·주·월은 건너뛰고 바로 앞 기간부터 시작한다.
  const latest = bounds(type, anchor);
  if (!confirmed({ type, period: latest, nowMs })) anchor = addDays(latest.from, -1);
  const count = archiveDays[type];
  const result = [];
  for (let index = 0; index < count; index += 1) {
    const period = bounds(type, type === 'day' ? addDays(anchor, -index)
      : type === 'week' ? addDays(monday(anchor), -7 * index) : shiftMonth(monthStart(anchor), -index));
    if ((mode === 'sp' || mode === ALL_MODE) && type === 'month' && period.key < '2026-07') break;
    result.push(period);
  }
  return result;
}

function aggregatePeriod(validRows, mode, period) {
  const songs = new Map();
  for (const row of validRows) if ((mode === ALL_MODE || row.mode === mode) && row.day >= period.from && row.day <= period.to) {
    const item = songs.get(row.song) ?? { users: new Set(), diffs: new Map(), charts: new Map() };
    item.users.add(row.user);
    if (mode === ALL_MODE) {
      const chartKey = `${row.diff}|${row.mode === 'sp' ? 0 : 1}`;
      const chart = item.charts.get(chartKey) ?? { diff: row.diff, style: row.mode === 'sp' ? 0 : 1, users: new Set(), days: new Set() };
      chart.users.add(row.user); chart.days.add(`${row.user}|${row.day}`);
      item.charts.set(chartKey, chart);
    } else {
      const chart = item.diffs.get(row.diff) ?? { users: new Set(), days: new Set() };
      chart.users.add(row.user); chart.days.add(`${row.user}|${row.day}`); item.diffs.set(row.diff, chart);
    }
    songs.set(row.song, item);
  }
  if (mode === ALL_MODE) {
    const chartRows = [...songs].flatMap(([song, item]) => [...item.charts.values()].map((chart) => ({
      song, users: chart.users.size, updates: chart.days.size, diff: chart.diff, style: chart.style,
    }))).sort((a, b) => b.updates - a.updates || b.users - a.users || a.song - b.song || b.diff - a.diff || b.style - a.style)
      .slice(0, 100).map(({ song, users: userCount, updates, diff, style }) => [song, userCount, updates, diff, style]);
    const ordered = [...songs].map(([song, item]) => {
      const top = [...item.charts.values()].sort((a, b) => b.days.size - a.days.size || b.users.size - a.users.size
        || b.diff - a.diff || b.style - a.style)[0];
      return { song, users: item.users.size, updates: [...item.charts.values()].reduce((sum, chart) => sum + chart.days.size, 0), topDiff: top.diff, topStyle: top.style };
    }).sort((a, b) => b.updates - a.updates || b.users - a.users || a.song - b.song || b.topDiff - a.topDiff || b.topStyle - a.topStyle).slice(0, 100)
      .map(({ song, users: userCount, updates, topDiff, topStyle }) => [song, userCount, updates, topDiff, topStyle]);
    return { key: period.key, from: period.from, to: period.to, all: ordered, charts: chartRows };
  }
  const byDiff = {};
  for (let diff = mode === 'dp' ? 1 : 0; diff <= 4; diff += 1) {
    byDiff[String(diff)] = [...songs].map(([song, item]) => ({ song, users: item.diffs.get(diff)?.users.size ?? 0,
      updates: item.diffs.get(diff)?.days.size ?? 0 })).filter((item) => item.users)
      .sort((a, b) => b.updates - a.updates || b.users - a.users || a.song - b.song)
      .slice(0, 100).map(({ song, users: usersCount, updates }) => [song, usersCount, updates]);
  }
  const ordered = [...songs].map(([song, item]) => ({ song, users: item.users.size,
    updates: [...item.diffs.values()].reduce((sum, chart) => sum + chart.days.size, 0),
    topDiff: [...item.diffs].sort((a, b) => b[1].days.size - a[1].days.size || b[1].users.size - a[1].users.size || b[0] - a[0])[0]?.[0] ?? null }))
    .sort((a, b) => b.updates - a.updates || b.users - a.users || a.song - b.song || (b.topDiff ?? -Infinity) - (a.topDiff ?? -Infinity)).slice(0, 100)
    .map(({ song, users: usersCount, updates, topDiff }) => [song, usersCount, updates, topDiff]);
  return { key: period.key, from: period.from, to: period.to, all: ordered, byDiff };
}

export function buildMusicPeriods({ users, histories, songIds, now = new Date(), selected = [] }) {
  if (!Array.isArray(users) || !(histories instanceof Map) || !(songIds instanceof Set)) throw new TypeError('music ranking inputs are invalid');
  const nowMs = new Date(now).getTime();
  if (!Number.isFinite(nowMs)) throw new TypeError('invalid current time');
  const initialByUserMode = new Map(), counts = new Map();
  for (const user of users) {
    const rows = histories.get(user.iidx_id) ?? [];
    const nonDbr = rows.filter((row) => row[4] !== -10);
    for (const [mode, style, slot] of [['dp', 1, 0], ['sp', 0, 1]]) {
      const modeRows = nonDbr.filter((row) => row[7] === style);
      const initial = findInitialLoad({ histRows: modeRows });
      initialByUserMode.set(`${user.iidx_id}|${mode}`, initial.start[slot]);
      for (const row of modeRows) {
        const day = row[6];
        const key = `${user.iidx_id}|${mode}|${day}`;
        counts.set(key, (counts.get(key) ?? 0) + 1);
      }
    }
  }
  const blocked = new Set([...counts].filter(([, count]) => count >= 131).map(([key]) => key));
  const validRows = [];
  for (const user of users) for (const row of histories.get(user.iidx_id) ?? []) {
    const mode = row[7] === 1 ? 'dp' : row[7] === 0 ? 'sp' : null;
    if (!mode || row[4] === -10) continue;
    const start = initialByUserMode.get(`${user.iidx_id}|${mode}`);
    const day = dateNumber(row[6]);
    if (start != null && day <= start) continue;
    if (blocked.has(`${user.iidx_id}|${mode}|${row[6]}`)) continue;
    if (!songIds.has(row[0])) continue;
    const minDiff = mode === 'dp' ? 1 : 0;
    if (!Number.isInteger(row[1]) || row[1] < minDiff || row[1] > 4) continue;
    validRows.push({ user: user.iidx_id, mode, song: row[0], diff: row[1], day: row[6] });
  }
  const output = new Map();
  for (const mode of MODES) for (const type of PERIODS) {
    const periods = archiveBounds(type, nowMs, mode);
    for (const period of periods) output.set(`${mode}-${type}-${period.key}`, aggregatePeriod(validRows, mode, period));
  }
  for (const type of PERIODS) for (const period of archiveBounds(type, nowMs, ALL_MODE)) {
    output.set(`${ALL_MODE}-${type}-${period.key}`, aggregatePeriod(validRows, ALL_MODE, period));
  }
  for (const mode of [...MODES, ALL_MODE]) {
    const to = archiveBounds('day', nowMs, mode)[0].key;
    for (const key of ['now', 'prev']) {
      const end = key === 'now' ? to : addDays(to, -1);
      const from = addDays(end, -6);
      output.set(`${mode}-rolling-${key}`, { key, from, to: end, ...aggregatePeriod(validRows, mode, { key, from, to: end }) });
    }
  }
  return output;
}

export function validMusicDocument(value, mode, type) {
  if (!value || value.v !== 1 || !Array.isArray(value.periods)) return false;
  const validDate = (date) => {
    if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
    const parsed = new Date(`${date}T00:00:00Z`);
    return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date;
  };
  const rowsValid = (rows, length) => Array.isArray(rows) && rows.every((row) => Array.isArray(row) && row.length === length
    && Number.isInteger(row[0]) && row[0] > 0 && Number.isInteger(row[1]) && row[1] > 0
    && Number.isInteger(row[2]) && row[2] > 0 && (length === 3 || Number.isInteger(row[3])));
  const keys = new Set();
  let previousKey = null;
  for (const period of value.periods) {
    if (mode === ALL_MODE) {
      if (!period || typeof period.key !== 'string' || !validDate(period.from) || !validDate(period.to)
        || period.from > period.to || !Array.isArray(period.all) || !Array.isArray(period.charts) || 'byDiff' in period
        || keys.has(period.key) || !rowsValid(period.all, 5) || !rowsValid(period.charts, 5)) return false;
      const expectedKey = type === 'month' ? period.from.slice(0, 7) : type === 'week' ? monday(period.from) : period.from;
      if (period.key !== expectedKey || (type === 'day' && period.from !== period.to)
        || (type === 'week' && period.to !== addDays(period.from, 6))
        || (type === 'month' && (period.from !== `${period.key}-01` || period.to !== addDays(monthEnd(period.from), -1)))) return false;
      if (period.all.some((row) => row[3] < (row[4] === 1 ? 1 : 0) || row[3] > 4 || ![0, 1].includes(row[4]))
        || period.charts.some((row) => row[3] < (row[4] === 1 ? 1 : 0) || row[3] > 4 || ![0, 1].includes(row[4]))) return false;
      if (previousKey !== null && previousKey < period.key) return false;
      keys.add(period.key); previousKey = period.key;
      continue;
    }
    if (!period || typeof period.key !== 'string' || !validDate(period.from) || !validDate(period.to)
      || period.from > period.to || !Array.isArray(period.all) || !period.byDiff
      || typeof period.byDiff !== 'object' || Array.isArray(period.byDiff) || keys.has(period.key)
      || !rowsValid(period.all, 4)) return false;
    const expectedKey = type === 'month' ? period.from.slice(0, 7)
      : type === 'week' ? monday(period.from) : period.from;
    if (period.key !== expectedKey || (type === 'day' && period.from !== period.to)
      || (type === 'week' && period.to !== addDays(period.from, 6))
      || (type === 'month' && (period.from !== `${period.key}-01` || period.to !== addDays(monthEnd(period.from), -1)))) return false;
    if (period.all.some((row) => row[3] < (mode === 'dp' ? 1 : 0) || row[3] > 4)) return false;
    const expectedDiffs = Array.from({ length: mode === 'dp' ? 4 : 5 }, (_, index) => String(index + (mode === 'dp' ? 1 : 0)));
    if (JSON.stringify(Object.keys(period.byDiff).sort()) !== JSON.stringify(expectedDiffs.sort())
      || !Object.entries(period.byDiff).every(([diff, rows]) => /^(0|[1-4])$/.test(diff) && rowsValid(rows, 3))) return false;
    if (previousKey !== null && previousKey < period.key) return false;
    keys.add(period.key); previousKey = period.key;
  }
  if ('rolling' in value) {
    if (type !== 'week' || !Array.isArray(value.rolling) || value.rolling.length !== 2
      || value.rolling[0]?.key !== 'now' || value.rolling[1]?.key !== 'prev') return false;
    const [now, prev] = value.rolling;
    for (const period of [now, prev]) {
      if (!period || !validDate(period.from) || !validDate(period.to) || period.to !== addDays(period.from, 6)
        || !validMusicDocument({ v: 1, periods: [{ ...period, key: monday(period.from) }] }, mode, type)) return false;
    }
    if (addDays(prev.to, 1) !== now.to) return false;
  }
  return true;
}

export function musicKey(mode, type) { return `data/music-ranking-${mode}-${type}.json`; }

export async function publishMusicRankings({ periods, selected = [], mode = 'observe', getText: read = getText,
  putText: put = putText, requestGate = createRequestGate(), r2Options = {}, log = console }) {
  const options = { ...r2Options, requestGate, retry: true };
  const result = { mode, files: [], puts: 0, skips: 0, failures: 0 };
  const allOnly = selected.length > 0 && selected.every((entry) => entry.mode === ALL_MODE);
  const publishModes = selected.length === 0 ? [...MODES, ALL_MODE]
    : allOnly ? [ALL_MODE] : selected.some((entry) => entry.mode === ALL_MODE) ? [...MODES, ALL_MODE] : MODES;
  for (const musicMode of publishModes) for (const type of PERIODS) {
    const key = musicKey(musicMode, type);
    try {
      const oldBody = await read(key, options);
      let old;
      if (oldBody !== null) {
        if (typeof oldBody !== 'string') throw new Error(`invalid existing body: ${key}`);
        try { old = JSON.parse(oldBody); } catch { throw new Error(`invalid JSON: ${key}`); }
        if (!validMusicDocument(old, musicMode, type)) throw new Error(`invalid document: ${key}`);
      }
      const available = [...periods.entries()].filter(([id]) => id.startsWith(`${musicMode}-${type}-`));
      const kept = new Map((old?.periods ?? []).map((period) => [period.key, period]));
      for (const [id, computed] of available) {
        const recompute = selected.some((entry) => id === `${entry.mode}-${entry.type}-${entry.period.key}`);
        if (recompute || (selected.length === 0 && !kept.has(computed.key))) {
          kept.set(computed.key, computed);
        }
      }
      const inRange = new Set(available.map(([, period]) => period.key));
      const document = { v: 1, periods: [...kept.values()].filter((period) => inRange.has(period.key)).sort((a, b) => cmp(b.key, a.key)) };
      if (type === 'week') document.rolling = ['now', 'prev'].map((rollingKey) => {
        const rolling = periods.get(`${musicMode}-rolling-${rollingKey}`);
        if (!rolling) throw new Error(`missing rolling period: ${musicMode}-${rollingKey}`);
        return rolling;
      });
      const body = JSON.stringify(document);
      if (old !== undefined && JSON.stringify(old) === body) { result.skips += 1; result.files.push({ key, action: 'skip' }); continue; }
      if (mode === 'publish') {
        const response = await put(key, body, 'application/json', options);
        if (!response?.ok) throw new Error(response?.msg || `PUT failed: ${key}`);
        result.puts += 1; result.files.push({ key, action: 'put' });
      } else { result.files.push({ key, action: 'would-put' }); }
    } catch (error) {
      result.failures += 1; result.files.push({ key, action: 'failed', error: error.message });
      log.error(`뮤직 랭킹 처리 실패 ${key}: ${error.message}`);
    }
  }
  return result;
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  console.error('music-ranking.mjs는 dump-chart-rankings.mjs에서 실행해야 합니다.');
  process.exitCode = 1;
}
