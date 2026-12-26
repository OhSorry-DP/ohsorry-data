import { computeCorrection, CORRECTION_RULE_VERSION } from "./correction.mjs";
import { normalizeAliasInputs } from "../../../.github/scripts/song-aliases.mjs";

type Row = Record<string, unknown>;
type ObjectValue = { bytes: Uint8Array; etag: string | null };
type Dependencies = {
  getEnv: (name: string) => string | undefined;
  selectBuffer: (id: string, offset: number) => Promise<{ rows: Row[]; total: number }>;
  getR2: (key: string) => Promise<ObjectValue>;
  putR2: (key: string, bytes: Uint8Array, condition?: { ifMatch?: string; ifNoneMatch?: string }) => Promise<void>;
  deleteBufferRows: (id: string, rows: Row[]) => Promise<{ requested: number; deleted_ids: number[]; kept_ids: number[] }>;
  now: () => number;
  compute: typeof computeCorrection;
};

const noStore = { "Cache-Control": "no-store", "Content-Type": "application/json; charset=utf-8" };
const idPattern = /^[A-Z][0-9]{12}$/;
const modes = new Set(["sp", "dp"]);
const historyColumns = ["song_id", "diff", "lamp", "ex_score", "played_version", "date", "date_kst", "play_style", "bp", "note_count"];
const rateWindows = new Map<string, number[]>();

class Failure extends Error {
  code: string;
  status: number;
  constructor(code: string, status: number) {
    super(code);
    this.code = code;
    this.status = status;
  }
}

function fail(code: string, status: number): never {
  throw new Failure(code, status);
}

function deterministic(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(deterministic).join(",")}]`;
  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    return `{${Object.keys(record).sort().map((key) => `${JSON.stringify(key)}:${deterministic(record[key])}`).join(",")}}`;
  }
  return JSON.stringify(value);
}

async function sha256(bytes: Uint8Array): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

function encode(value: unknown): Uint8Array {
  return new TextEncoder().encode(JSON.stringify(value));
}

function toBase64(bytes: Uint8Array): string {
  let binary = "";
  for (let offset = 0; offset < bytes.length; offset += 16_384) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + 16_384));
  }
  return btoa(binary);
}

function parseObject(bytes: Uint8Array): any {
  return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
}

function response(status: number, body: Record<string, unknown>): Response {
  return new Response(JSON.stringify(body), { status, headers: noStore });
}

function checkRate(id: string, now: number): void {
  const active = (rateWindows.get(id) ?? []).filter((time) => now - time < 600_000);
  if (active.length >= 20) fail("RATE_LIMITED", 429);
  active.push(now);
  rateWindows.set(id, active);
}

async function readBuffer(deps: Dependencies, id: string): Promise<{ rows: Row[]; fingerprint: string }> {
  const selectPage = async (offset: number) => {
    try {
      return await deps.selectBuffer(id, offset);
    } catch (error) {
      if (error instanceof Failure) throw error;
      fail("SERVICE_UNAVAILABLE", 503);
    }
  };
  const firstPage = await selectPage(0);
  if (!firstPage || !Array.isArray(firstPage.rows)
    || !Number.isSafeInteger(firstPage.total) || firstPage.total < 0
    || firstPage.total > 50_000 || firstPage.rows.length > 1_000
    || firstPage.rows.length !== Math.min(1_000, firstPage.total)) fail("BUFFER_CHANGED", 409);
  const total = firstPage.total;
  const offsets: number[] = [];
  for (let nextOffset = 1_000; nextOffset < total; nextOffset += 1_000) offsets.push(nextOffset);
  if (offsets.length + 1 > 51) fail("BUFFER_CHANGED", 409);
  const pages = [firstPage, ...await Promise.all(offsets.map((nextOffset) => selectPage(nextOffset)))];
  let lastId = -1;
  const rows: Row[] = [];
  const seen = new Set<number>();
  for (let pageIndex = 0; pageIndex < pages.length; pageIndex += 1) {
    const page = pages[pageIndex];
    const offset = pageIndex * 1_000;
    if (!page || !Array.isArray(page.rows)) fail("BUFFER_CHANGED", 409);
    const count = page.total;
    if (!Number.isSafeInteger(count) || count !== total) fail("BUFFER_CHANGED", 409);
    if (count > 50_000 || page.rows.length > 1_000 || page.rows.length !== Math.min(1_000, Math.max(0, count - offset))) fail("BUFFER_CHANGED", 409);
    for (const row of page.rows) {
      const scoreId = row?.score_id;
      if (!row || typeof scoreId !== "number" || !Number.isSafeInteger(scoreId) || scoreId <= lastId || seen.has(scoreId)) fail("BUFFER_CHANGED", 409);
      lastId = scoreId;
      seen.add(scoreId);
      rows.push(row);
    }
  }
  if (rows.length !== total) fail("BUFFER_CHANGED", 409);
  const values = rows.map((row) => ["score_id", "iidx_id", ...historyColumns].map((key) => row[key] === undefined ? null : row[key]));
  return { rows, fingerprint: await sha256(new TextEncoder().encode(deterministic(values))) };
}

async function readInputs(deps: Dependencies, id: string) {
  let hist: ObjectValue;
  let buffer: Awaited<ReturnType<typeof readBuffer>>;
  let songsObject: ObjectValue;
  let aliasesObject: ObjectValue;
  try {
    [hist, buffer, songsObject, aliasesObject] = await Promise.all([
      deps.getR2(`hist/${id}.json`),
      readBuffer(deps, id),
      deps.getR2("songs.json"),
      deps.getR2("meta/song-aliases.json"),
    ]);
  } catch (error) {
    if (error instanceof Failure) throw error;
    fail("SERVICE_UNAVAILABLE", 503);
  }
  return {
    hist,
    buffer,
    songsObject,
    aliasesObject,
    histRows: parseObject(hist.bytes),
    songs: parseObject(songsObject.bytes),
    aliases: parseObject(aliasesObject.bytes),
  };
}

async function calculate(deps: Dependencies, id: string, mode: "sp" | "dp", csvBytes: Uint8Array, inputs: Awaited<ReturnType<typeof readInputs>>) {
  const result = deps.compute({
    csvBytes,
    mode,
    histRows: inputs.histRows,
    bufferRows: inputs.buffer.rows,
    songs: inputs.songs,
    aliases: inputs.aliases,
    nowMs: deps.now(),
  });
  const correctedBytes = encode(result.histRows);
  const normalizedCopy = normalizeAliasInputs({
    histRows: inputs.histRows,
    restRows: inputs.buffer.rows,
    aliases: inputs.aliases,
    songs: inputs.songs,
  });
  const deletionRowsFingerprint = await sha256(encode(result.deleteBufferRows));
  const components = [
    id,
    mode,
    await sha256(csvBytes),
    await sha256(inputs.hist.bytes),
    inputs.buffer.fingerprint,
    await sha256(inputs.songsObject.bytes),
    await sha256(inputs.aliasesObject.bytes),
    await sha256(encode(normalizedCopy)),
    await sha256(correctedBytes),
    deletionRowsFingerprint,
    CORRECTION_RULE_VERSION,
  ];
  return { result, correctedBytes, planHash: await sha256(encode(components)) };
}

function parseRequest(body: any): { op: "preview" | "apply" | "undo"; id: string; mode?: "sp" | "dp"; fileName?: string; csvBytes?: Uint8Array; planHash?: string } {
  if (!body || typeof body !== "object" || Array.isArray(body)) fail("INVALID_REQUEST", 400);
  const id = body.iidxId;
  if (typeof id !== "string" || !idPattern.test(id)) fail("INVALID_REQUEST", 400);
  if (body.op === "undo") {
    if (Object.keys(body).some((key) => !["op", "iidxId"].includes(key))) fail("INVALID_REQUEST", 400);
    return { op: "undo", id };
  }
  if (body.op !== "preview" && body.op !== "apply") fail("INVALID_REQUEST", 400);
  if (typeof body.fileName !== "string") fail("INVALID_REQUEST", 400);
  const match = /^([A-Z]-\d{4}-\d{4}-\d{4})_(dp|sp)_score(?: ?\(\d+\))?\.csv$/.exec(body.fileName);
  if (!match || match[1].replaceAll("-", "") !== id) fail("FILE_ID_MISMATCH", 400);
  if (body.mode !== match[2] || !modes.has(body.mode)) fail("INVALID_REQUEST", 400);
  if (typeof body.csvBase64 !== "string" || (body.op === "apply" && !/^[a-f0-9]{64}$/.test(body.planHash))) fail("INVALID_REQUEST", 400);
  let binary: string;
  try { binary = atob(body.csvBase64); } catch { fail("INVALID_CSV", 400); }
  if (binary.length > 1_048_576) fail("PAYLOAD_TOO_LARGE", 413);
  const csvBytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
  return { op: body.op, id, mode: body.mode, fileName: body.fileName, csvBytes, planHash: body.planHash };
}

async function readBodyLimited(request: Request, limit: number): Promise<Uint8Array> {
  if (!request.body) return new Uint8Array();
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let length = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    length += value.byteLength;
    if (length > limit) {
      await reader.cancel();
      fail("PAYLOAD_TOO_LARGE", 413);
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(length);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return bytes;
}

async function acquireLease(deps: Dependencies, id: string) {
  const key = `meta/fast-hist-lease-${id}.json`;
  let current: ObjectValue | null = null;
  try { current = await deps.getR2(key); } catch (error: any) { if (error?.status !== 404) fail("SERVICE_UNAVAILABLE", 503); }
  let marker: any = {};
  if (current) {
    try { marker = parseObject(current.bytes); } catch { fail("LEASE_BUSY", 503); }
    if (!marker || typeof marker.token !== "string" || !Number.isFinite(Date.parse(marker.expiresAt))) fail("LEASE_BUSY", 503);
    if (Date.parse(marker.expiresAt) > deps.now()) fail("LEASE_BUSY", 503);
  }
  const token = crypto.randomUUID();
  const expiresAt = new Date(deps.now() + 15_000).toISOString();
  try {
    await deps.putR2(key, encode({ ...marker, token, expiresAt }), current?.etag ? { ifMatch: current.etag } : { ifNoneMatch: "*" });
  } catch (error: any) {
    if (error?.status === 412) fail("LEASE_BUSY", 503);
    fail("SERVICE_UNAVAILABLE", 503);
  }
  const assertLease = async () => {
    if (deps.now() >= Date.parse(expiresAt)) fail("LEASE_EXPIRED", 503);
    let source: ObjectValue;
    try { source = await deps.getR2(key); } catch { fail("LEASE_EXPIRED", 503); }
    try {
      const value = parseObject(source!.bytes);
      if (value.token !== token || value.expiresAt !== expiresAt || Date.parse(value.expiresAt) <= deps.now()) fail("LEASE_EXPIRED", 503);
    } catch (error) { if (error instanceof Failure) throw error; fail("LEASE_EXPIRED", 503); }
  };
  const release = async () => {
    try {
      const source = await deps.getR2(key);
      const value = parseObject(source.bytes);
      if (value.token === token && value.expiresAt === expiresAt) await deps.putR2(key, encode({ ...value, expiresAt: new Date(deps.now()).toISOString() }), { ifMatch: source.etag! });
    } catch { /* 로그에는 단계와 코드만 남긴다. */ }
  };
  return { assertLease, release };
}

async function deleteExact(deps: Dependencies, id: string, rows: Row[], leaseCheck: () => Promise<void>): Promise<void> {
  for (let offset = 0; offset < rows.length; offset += 200) {
    await leaseCheck();
    const batch = rows.slice(offset, offset + 200);
    let result: { deleted_ids: number[]; kept_ids: number[] };
    try { result = await deps.deleteBufferRows(id, batch); } catch { fail("STORAGE_FAILED", 500); }
    const expected = batch.map((row) => row.score_id).sort((a, b) => Number(a) - Number(b));
    const deleted = [...(result?.deleted_ids ?? [])].sort((a, b) => a - b);
    if (JSON.stringify(deleted) !== JSON.stringify(expected) || (result?.kept_ids?.length ?? 0) !== 0) fail("STORAGE_FAILED", 500);
  }
}

async function applyCorrection(deps: Dependencies, request: ReturnType<typeof parseRequest>) {
  const initialInputs = await readInputs(deps, request.id);
  const initial = await calculate(deps, request.id, request.mode!, request.csvBytes!, initialInputs);
  if (initial.planHash !== request.planHash) fail("PLAN_MISMATCH", 409);
  if (initial.result.summary.noChanges) return response(200, { ok: true, summary: initial.result.summary });

  const timestamp = new Date(deps.now()).toISOString().replaceAll(":", "-").replaceAll(".", "-");
  const backupKey = `backup/inf-csv/${request.id}/${timestamp}.json`;
  const backup = {
    version: 1,
    iidxId: request.id,
    mode: request.mode,
    correctedAt: new Date(deps.now()).toISOString(),
    planHash: initial.planHash,
    originalHistBase64: toBase64(initialInputs.hist.bytes),
    originalHistSha256: await sha256(initialInputs.hist.bytes),
    correctedHistSha256: await sha256(initial.correctedBytes),
    deleteBufferRows: initial.result.deleteBufferRows,
  };
  const backupBytes = encode(backup);
  try { await deps.putR2(backupKey, backupBytes, { ifNoneMatch: "*" }); } catch { fail("STORAGE_FAILED", 500); }
  try {
    const confirmed = await deps.getR2(backupKey);
    if (await sha256(confirmed.bytes) !== await sha256(backupBytes)) fail("STORAGE_FAILED", 500);
  } catch (error) { if (error instanceof Failure) throw error; fail("STORAGE_FAILED", 500); }

  const lease = await acquireLease(deps, request.id);
  try {
    const freshInputs = await readInputs(deps, request.id);
    const fresh = await calculate(deps, request.id, request.mode!, request.csvBytes!, freshInputs);
    if (fresh.planHash !== initial.planHash) fail("PLAN_MISMATCH", 409);
    await lease.assertLease();
    await deleteExact(deps, request.id, fresh.result.deleteBufferRows, lease.assertLease);
    const remaining = await readBuffer(deps, request.id);
    const expectedRows = freshInputs.buffer.rows.filter((row) => !fresh.result.deleteBufferRows.some((deleted) => deleted.score_id === row.score_id));
    const expectedFingerprint = await sha256(new TextEncoder().encode(deterministic(expectedRows.map((row) => ["score_id", "iidx_id", ...historyColumns].map((key) => row[key] === undefined ? null : row[key])))));
    if (remaining.fingerprint !== expectedFingerprint) fail("BUFFER_CHANGED", 409);
    await lease.assertLease();
    try {
      await deps.putR2(`hist/${request.id}.json`, fresh.correctedBytes, { ifMatch: freshInputs.hist.etag! });
    } catch (error: any) {
      if (error?.status === 412) fail("BUFFER_CHANGED", 409);
      const after = await deps.getR2(`hist/${request.id}.json`).catch(() => null);
      if (!after || await sha256(after.bytes) !== await sha256(fresh.correctedBytes)) fail("STORAGE_FAILED", 500);
    }
    const saved = await deps.getR2(`hist/${request.id}.json`).catch(() => null);
    if (!saved || await sha256(saved.bytes) !== await sha256(fresh.correctedBytes)) fail("STORAGE_FAILED", 500);
  } finally {
    await lease.release();
  }

  try {
    await deps.putR2(`backup/inf-csv/${request.id}/latest.json`, encode({ key: backupKey }), { ifNoneMatch: "*" });
  } catch (error: any) {
    if (error?.status === 412) {
      try {
        const current = await deps.getR2(`backup/inf-csv/${request.id}/latest.json`);
        await deps.putR2(`backup/inf-csv/${request.id}/latest.json`, encode({ key: backupKey }), { ifMatch: current.etag! });
      } catch { console.log("inf-csv latest STORAGE_FAILED"); }
    } else console.log("inf-csv latest STORAGE_FAILED");
  }
  return response(200, { ok: true, summary: initial.result.summary });
}

async function undo(deps: Dependencies, id: string) {
  let latest: any;
  try { latest = parseObject((await deps.getR2(`backup/inf-csv/${id}/latest.json`)).bytes); } catch (error: any) {
    if (error?.status === 404) fail("NO_BACKUP", 404);
    fail("STORAGE_FAILED", 500);
  }
  const prefix = `backup/inf-csv/${id}/`;
  if (!latest || typeof latest.key !== "string" || !latest.key.startsWith(prefix) || latest.key.includes("..")) fail("STORAGE_FAILED", 500);
  let backup: any;
  try { backup = parseObject((await deps.getR2(latest.key)).bytes); } catch { fail("STORAGE_FAILED", 500); }
  if (backup?.iidxId !== id || typeof backup.originalHistBase64 !== "string" || !/^[a-f0-9]{64}$/.test(backup.originalHistSha256) || !/^[a-f0-9]{64}$/.test(backup.correctedHistSha256)) fail("STORAGE_FAILED", 500);
  const original = Uint8Array.from(atob(backup.originalHistBase64), (character) => character.charCodeAt(0));
  if (await sha256(original) !== backup.originalHistSha256) fail("STORAGE_FAILED", 500);
  const lease = await acquireLease(deps, id);
  try {
    const current = await deps.getR2(`hist/${id}.json`);
    if (await sha256(current.bytes) !== backup.correctedHistSha256) fail("UNDO_CONFLICT", 409);
    await lease.assertLease();
    try { await deps.putR2(`hist/${id}.json`, original, { ifMatch: current.etag! }); } catch (error: any) {
      if (error?.status === 412) fail("UNDO_CONFLICT", 409);
      const after = await deps.getR2(`hist/${id}.json`).catch(() => null);
      if (!after || await sha256(after.bytes) !== backup.originalHistSha256) fail("STORAGE_FAILED", 500);
    }
    const restored = await deps.getR2(`hist/${id}.json`).catch(() => null);
    if (!restored || await sha256(restored.bytes) !== backup.originalHistSha256) fail("STORAGE_FAILED", 500);
  } finally {
    await lease.release();
  }
  return response(200, { ok: true });
}

export function createInfCsvHandler(options: Partial<Dependencies> & Pick<Dependencies, "getEnv">) {
  return async (request: Request): Promise<Response> => {
    let stage = "request";
    try {
      if (request.method !== "POST") fail("INVALID_REQUEST", 400);
      if (request.headers.get("authorization")?.startsWith("Bearer ") !== true) fail("UNAUTHORIZED", 401);
      const expectedSecret = options.getEnv("INF_CSV_SECRET");
      if (!expectedSecret || request.headers.get("x-inf-csv-secret") !== expectedSecret) fail("FORBIDDEN", 403);
      const declared = Number(request.headers.get("content-length") ?? 0);
      if (declared > 1_572_864) fail("PAYLOAD_TOO_LARGE", 413);
      const bodyBytes = await readBodyLimited(request, 1_572_864);
      let body: any;
      try { body = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bodyBytes)); } catch { fail("INVALID_REQUEST", 400); }
      const parsed = parseRequest(body);
      checkRate(parsed.id, options.now?.() ?? Date.now());
      const deps = await loadDependencies(options);
      stage = parsed.op;
      if (parsed.op === "undo") return await undo(deps, parsed.id);
      if (parsed.op === "preview") {
        const inputs = await readInputs(deps, parsed.id);
        const calculated = await calculate(deps, parsed.id, parsed.mode!, parsed.csvBytes!, inputs);
        return response(200, { ok: true, summary: calculated.result.summary, planHash: calculated.planHash });
      }
      return await applyCorrection(deps, parsed);
    } catch (error) {
      if (error instanceof Failure) {
        console.log(`inf-csv ${stage} ${error.code}`);
        return response(error.status, { ok: false, error: error.code });
      }
      const code = (error as any)?.code;
      const status = typeof code === "string" && ["EX_MATCH_REJECTED", "DELETE_RATE_REJECTED", "TIME_REJECTED", "REPLAY_UNSAFE"].includes(code) ? 422
        : code === "BUFFER_PENDING" ? 409
        : code === "INVALID_CSV" ? 400
        : 500;
      const safeCode = status === 500 ? "STORAGE_FAILED" : String(code);
      console.log(`inf-csv ${stage} ${safeCode}`);
      return response(status, { ok: false, error: safeCode });
    }
  };
}

async function loadDependencies(options: Partial<Dependencies> & Pick<Dependencies, "getEnv">): Promise<Dependencies> {
  if (options.selectBuffer && options.getR2 && options.putR2 && options.deleteBufferRows) {
    return {
      getEnv: options.getEnv,
      selectBuffer: options.selectBuffer,
      getR2: options.getR2,
      putR2: options.putR2,
      deleteBufferRows: options.deleteBufferRows,
      now: options.now ?? Date.now,
      compute: options.compute ?? computeCorrection,
    };
  }
  const { createR2S3Adapter } = await import("../_shared/r2-s3.ts");
  const env = options.getEnv;
  const required = ["SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY", "R2_ACCOUNT_ID", "R2_ACCESS_KEY_ID", "R2_SECRET_ACCESS_KEY", "R2_BUCKET"];
  if (required.some((key) => !env(key))) fail("SERVICE_UNAVAILABLE", 503);
  const r2 = createR2S3Adapter({ accountId: env("R2_ACCOUNT_ID")!, accessKeyId: env("R2_ACCESS_KEY_ID")!, secretAccessKey: env("R2_SECRET_ACCESS_KEY")!, bucket: env("R2_BUCKET")!, fetchImpl: fetch });
  const readR2 = async (key: string): Promise<ObjectValue> => {
    const result = await r2.get(key);
    return { bytes: result.value!, etag: result.etag };
  };
  const selectBuffer = async (id: string, offset: number) => {
    const base = env("SUPABASE_URL")!.replace(/\/$/, "");
    const serviceKey = env("SUPABASE_SERVICE_ROLE_KEY")!;
    const columns = ["score_id", "iidx_id", ...historyColumns].join(",");
    const url = `${base}/rest/v1/scores?iidx_id=eq.${encodeURIComponent(id)}&played_version=neq.-10&select=${columns}&order=score_id.asc&limit=1000&offset=${offset}`;
    const result = await fetch(url, { headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}`, Prefer: "count=exact" } });
    if (!result.ok) throw Object.assign(new Error("buffer read"), { status: result.status });
    const range = result.headers.get("content-range")?.match(/^(?:(\d+)-(\d+)|\*)\/(\d+)$/);
    const rows = await result.json();
    if (!range || !Array.isArray(rows)) fail("BUFFER_CHANGED", 409);
    if (rows.length && (Number(range[1]) !== offset || Number(range[2]) !== offset + rows.length - 1)) fail("BUFFER_CHANGED", 409);
    return { rows, total: Number(range[3]) };
  };
  const deleteBufferRows = async (id: string, rows: Row[]) => {
    const result = await fetch(`${env("SUPABASE_URL")!.replace(/\/$/, "")}/rest/v1/rpc/delete_score_buffer_exact`, {
      method: "POST",
      headers: { apikey: env("SUPABASE_SERVICE_ROLE_KEY")!, Authorization: `Bearer ${env("SUPABASE_SERVICE_ROLE_KEY")!}`, "Content-Type": "application/json" },
      body: JSON.stringify({ p_iidx_id: id, p_rows: rows }),
    });
    if (!result.ok) throw Object.assign(new Error("buffer delete"), { status: result.status });
    return await result.json();
  };
  return {
    getEnv: env,
    selectBuffer,
    getR2: readR2,
    putR2: async (key, bytes, condition) => {
      await r2.put(key, bytes, condition);
    },
    deleteBufferRows,
    now: options.now ?? Date.now,
    compute: options.compute ?? computeCorrection,
  };
}

export function serveInfCsv() {
  const getEnv = (name: string) => Deno.env.get(name);
  Deno.serve(createInfCsvHandler({ getEnv }));
}

if (typeof Deno !== "undefined" && import.meta.main) await serveInfCsv();
