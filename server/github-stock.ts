import type { OrderLine } from "./paypal.js";
import { patchStockQty, readStockQty } from "./stock-patch.js";
import {
  closePaypalHold,
  createHold,
  getHold,
  holdStoreActive,
  listExpiredOpenHolds,
  listOpenBankHolds,
  putHold,
} from "./stock/hold-store.js";
import {
  consumeRuntimeStock,
  restoreRuntimeStock,
  runtimeStockActive,
} from "./stock/runtime-stock.js";

type GhFile = {
  content: string;
  sha: string;
  path: string;
};

export type LedgerStatus = "pending" | "processing" | "done" | "failed";

export type LedgerKind = "capture" | "paypal_hold" | "bank";

export type LedgerRecord = {
  captureId: string;
  lines: OrderLine[];
  status: LedgerStatus;
  at: string;
  stockNotes?: string[];
  /** Keys `id:size:qty` already decremented — resume must not re-apply these. */
  stockAppliedKeys?: string[];
  /** True only after every line is decremented and checkpointed. */
  stockComplete?: boolean;
  emailed?: boolean;
  error?: string;
  expectedTotal?: string;
  paidTotal?: string;
  packlinkRef?: string;
  packlinkLabels?: string[];
  packlinkError?: string;
  packlinkServiceId?: string | number;
  /** paypal_hold | bank | capture (default). */
  kind?: LedgerKind;
  /** Set when a PayPal hold was applied to a capture (no stock restore). */
  consumedBy?: string;
  /** Set when stock was restored after unpaid hold/bank expiry. */
  releasedAt?: string;
};

export function stockLineKey(line: OrderLine): string {
  return `${line.id}:${line.size}:${line.qty}`;
}

/** Lines not yet checkpointed as decremented (supports legacy stockNotes-only ledgers). */
export function remainingStockLines(lines: OrderLine[], ledger: LedgerRecord): OrderLine[] {
  const keys = new Set(ledger.stockAppliedKeys || []);
  if (!keys.size && ledger.stockNotes?.length) {
    for (const line of lines) {
      const prefix = `${line.id} ${line.size} `;
      if (ledger.stockNotes.some((n) => n.startsWith(prefix))) {
        keys.add(stockLineKey(line));
      }
    }
  }
  if (ledger.stockComplete && !keys.size) return [];
  return lines.filter((l) => !keys.has(stockLineKey(l)));
}

/**
 * Lines to put back on abandon/expiry.
 * Explicit `stockAppliedKeys` (even `[]`) wins — empty means every line was a no-op (preorder).
 * Legacy ledgers without the field still restore all completed lines.
 */
export function restoreLinesFromHold(hold: LedgerRecord): OrderLine[] {
  if (Array.isArray(hold.stockAppliedKeys)) {
    const keys = new Set(hold.stockAppliedKeys);
    return (hold.lines || []).filter((l) => keys.has(stockLineKey(l)));
  }
  return hold.stockComplete ? hold.lines || [] : [];
}

/** Another webhook delivery is mid-flight (soft lock via ledger status). */
export class LedgerBusyError extends Error {
  constructor(captureId: string) {
    super(`Ledger busy for capture ${captureId}`);
    this.name = "LedgerBusyError";
  }
}

/** Stock decrement failed after some lines already applied. */
export class StockPartialError extends Error {
  appliedNotes: string[];
  constructor(message: string, appliedNotes: string[]) {
    super(message);
    this.name = "StockPartialError";
    this.appliedNotes = appliedNotes;
  }
}

const PROCESSING_STALE_MS = 120_000;

function repo() {
  const full = process.env.GITHUB_REPO || "ultrastruttura/corpoceleste";
  const [owner, name] = full.split("/");
  if (!owner || !name) throw new Error("GITHUB_REPO must be owner/name");
  return { owner, name, branch: process.env.GITHUB_BRANCH || "main" };
}

function token() {
  const t = process.env.GITHUB_TOKEN;
  if (!t) throw new Error("Missing GITHUB_TOKEN");
  return t;
}

async function gh(path: string, init?: RequestInit) {
  const res = await fetch(`https://api.github.com${path}`, {
    ...init,
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${token()}`,
      "X-GitHub-Api-Version": "2022-11-28",
      "Content-Type": "application/json",
      ...(init?.headers || {}),
    },
  });
  return res;
}

function safeId(id: string) {
  return id.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 120);
}

function ledgerPath(captureId: string) {
  return `stock-ledger/${safeId(captureId)}.json`;
}

function normalizeRepoPath(path: string) {
  const p = path.replace(/^\/+/, "");
  if (p.includes("..") || p.includes("\\")) {
    throw new Error(`Refusing unsafe GitHub path: ${path}`);
  }
  return p;
}

/** Read: stock-ledger, products, site settings. */
function assertReadableRepoPath(path: string) {
  const p = normalizeRepoPath(path);
  if (p.startsWith("stock-ledger/") && p.endsWith(".json")) return;
  if (p.startsWith("content/products/") && p.endsWith(".md")) return;
  if (p === "content/settings/site.md") return;
  throw new Error(`Refusing GitHub read outside allowlist: ${path}`);
}

/** Write: stock-ledger + product markdown — never arbitrary repo paths. */
function assertWritableRepoPath(path: string) {
  const p = normalizeRepoPath(path);
  if (p.startsWith("stock-ledger/") && p.endsWith(".json")) return;
  if (p.startsWith("content/products/") && p.endsWith(".md")) return;
  throw new Error(`Refusing GitHub write outside allowlist: ${path}`);
}

export function paypalHoldId(paypalOrderId: string) {
  return `hold_${safeId(paypalOrderId)}`;
}

export async function getRepoFile(path: string): Promise<GhFile | null> {
  assertReadableRepoPath(path);
  const { owner, name, branch } = repo();
  const res = await gh(`/repos/${owner}/${name}/contents/${path}?ref=${encodeURIComponent(branch)}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`GitHub get ${path}: ${res.status}`);
  const data = (await res.json()) as { content?: string; encoding?: string; sha?: string; path?: string };
  if (!data.content || !data.sha) return null;
  const content = Buffer.from(data.content, (data.encoding as BufferEncoding) || "base64").toString("utf8");
  return { content, sha: data.sha, path: data.path || path };
}

async function putRepoFile(path: string, sha: string | undefined, content: string, message: string) {
  assertWritableRepoPath(path);
  const { owner, name, branch } = repo();
  const body: Record<string, unknown> = {
    message,
    content: Buffer.from(content, "utf8").toString("base64"),
    branch,
  };
  if (sha) body.sha = sha;
  const res = await gh(`/repos/${owner}/${name}/contents/${path}`, {
    method: "PUT",
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const text = await res.text();
    const brief = text.replace(/\s+/g, " ").slice(0, 180);
    const hint =
      res.status === 401 || res.status === 403
        ? " — GITHUB_TOKEN needs Contents: Read and write on this repo"
        : res.status === 422
          ? " — branch protection or invalid sha?"
          : "";
    const err = new Error(`GitHub put ${path}: ${res.status} ${brief}${hint}`) as Error & {
      status?: number;
    };
    err.status = res.status;
    throw err;
  }
}

/**
 * Fail fast when the Vercel GITHUB_TOKEN cannot push (stock holds need Contents write).
 * Classic PATs may omit `permissions`; then the real PUT error still surfaces.
 */
export async function assertGithubStockAccess(): Promise<void> {
  const { owner, name } = repo();
  const res = await gh(`/repos/${owner}/${name}`);
  if (res.status === 401 || res.status === 403) {
    throw new Error(
      `GITHUB_AUTH ${res.status}: token cannot access ${owner}/${name} (Contents Read and write)`,
    );
  }
  if (!res.ok) {
    throw new Error(`GitHub repo ${owner}/${name}: ${res.status}`);
  }
  const data = (await res.json()) as {
    permissions?: { push?: boolean; maintain?: boolean; admin?: boolean };
  };
  const p = data.permissions;
  if (
    p &&
    p.push !== true &&
    p.maintain !== true &&
    p.admin !== true
  ) {
    throw new Error(
      `GITHUB_AUTH 403: GITHUB_TOKEN has no push on ${owner}/${name} — set Contents: Read and write`,
    );
  }
}

async function readGithubLedger(captureId: string): Promise<LedgerRecord | null> {
  const file = await getRepoFile(ledgerPath(captureId));
  if (!file) return null;
  try {
    const data = JSON.parse(file.content) as LedgerRecord;
    if (!data.status) data.status = "done";
    return data;
  } catch {
    return { captureId, lines: [], status: "done", at: new Date().toISOString() };
  }
}

export async function getLedger(captureId: string): Promise<LedgerRecord | null> {
  if (holdStoreActive(captureId)) {
    const fromTurso = await getHold(captureId);
    if (fromTurso) return fromTurso;
    // Historical captures/holds written to GitHub before Turso-only path.
    return readGithubLedger(captureId);
  }
  return readGithubLedger(captureId);
}

/** True when a stock note actually changed on-hand qty (skip no-op preorder rows on restore). */
export function stockNoteMutated(note: string) {
  if (/\bnon scalato\b/i.test(note)) return false;
  const m = note.match(/(\d+)\s*→\s*(\d+)/);
  if (m) return Number(m[1]) !== Number(m[2]);
  return true;
}

function ledgerAgeMs(ledger: LedgerRecord) {
  const t = Date.parse(ledger.at);
  return Number.isFinite(t) ? Date.now() - t : Number.POSITIVE_INFINITY;
}

/**
 * Claim idempotency slot or resume incomplete work.
 * - done (and not released) → skip
 * - done + releasedAt → re-claim (bank paid after unpaid soft-hold restore)
 * - young processing → busy (caller should 5xx so PayPal retries)
 * - pending/failed/stale processing → mark processing and continue
 * - missing → create processing
 */
export async function claimOrResumeLedger(
  captureId: string,
  lines: OrderLine[],
  meta?: { expectedTotal?: string; paidTotal?: string },
): Promise<{ action: "skip" | "process"; ledger: LedgerRecord }> {
  const existing = await getLedger(captureId);
  if (existing?.status === "done" && !existing.releasedAt) {
    return { action: "skip", ledger: existing };
  }
  if (existing?.status === "processing" && ledgerAgeMs(existing) < PROCESSING_STALE_MS) {
    throw new LedgerBusyError(captureId);
  }

  const path = ledgerPath(captureId);
  const reclaimed = Boolean(existing?.releasedAt);
  const ledger: LedgerRecord = {
    ...(existing || { captureId, lines, emailed: false }),
    captureId,
    lines: !reclaimed && existing?.lines?.length ? existing.lines : lines,
    status: "processing",
    at: new Date().toISOString(),
    ...meta,
  };
  if (reclaimed) {
    // Unpaid hold was restored — must decrement again on mark-paid / capture.
    delete ledger.releasedAt;
    delete ledger.stockComplete;
    delete ledger.stockAppliedKeys;
    delete ledger.stockNotes;
    delete ledger.error;
    delete ledger.consumedBy;
  } else {
    // Keep progress fields from existing resume.
    if (existing?.stockNotes?.length) ledger.stockNotes = existing.stockNotes;
    if (existing?.stockAppliedKeys?.length) ledger.stockAppliedKeys = existing.stockAppliedKeys;
    if (existing?.stockComplete) ledger.stockComplete = existing.stockComplete;
    if (existing?.packlinkRef) ledger.packlinkRef = existing.packlinkRef;
    if (existing?.packlinkLabels) ledger.packlinkLabels = existing.packlinkLabels;
    if (existing?.packlinkError) ledger.packlinkError = existing.packlinkError;
    if (existing?.packlinkServiceId != null) ledger.packlinkServiceId = existing.packlinkServiceId;
    if (existing?.emailed) ledger.emailed = existing.emailed;
  }

  if (holdStoreActive(captureId)) {
    if (existing) {
      await putHold(ledger);
      return { action: "process", ledger };
    }
    if (await createHold(ledger)) return { action: "process", ledger };
    const again = await getHold(captureId);
    if (again?.status === "done" && !again.releasedAt) return { action: "skip", ledger: again };
    if (again?.status === "processing" && ledgerAgeMs(again) < PROCESSING_STALE_MS) {
      throw new LedgerBusyError(captureId);
    }
    // Prefer our claim payload (clears releasedAt on reclaim); don't reuse a stale released row.
    if (again) return { action: "process", ledger };
    throw new Error(`Hold claim failed ${captureId}`);
  }

  const body = JSON.stringify(ledger, null, 2) + "\n";
  try {
    const file = existing ? await getRepoFile(path) : null;
    await putRepoFile(
      path,
      file?.sha,
      body,
      `stock: claim processing ${safeId(captureId)}`,
    );
    return { action: "process", ledger };
  } catch (err) {
    const status = (err as { status?: number }).status;
    if (status === 409 || status === 422) {
      const again = await getLedger(captureId);
      if (again?.status === "done" && !again.releasedAt) return { action: "skip", ledger: again };
      if (again?.status === "processing" && ledgerAgeMs(again) < PROCESSING_STALE_MS) {
        throw new LedgerBusyError(captureId);
      }
      if (again) return { action: "process", ledger };
    }
    throw err;
  }
}

export async function writeLedger(ledger: LedgerRecord): Promise<void> {
  if (holdStoreActive(ledger.captureId)) return putHold(ledger);
  const path = ledgerPath(ledger.captureId);
  let lastErr: unknown;
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const file = await getRepoFile(path);
      const body = JSON.stringify(ledger, null, 2) + "\n";
      await putRepoFile(
        path,
        file?.sha,
        body,
        `stock: ${ledger.status} capture ${safeId(ledger.captureId)}`,
      );
      return;
    } catch (err) {
      lastErr = err;
      const status = (err as { status?: number }).status;
      if (status === 409) {
        await sleep(100 * (attempt + 1));
        continue;
      }
      throw err;
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error(String(lastErr));
}

export async function applyStockDecrement(lines: OrderLine[]): Promise<string[]> {
  const notes: string[] = [];
  try {
    for (const line of lines) {
      const note = await decrementProduct(line);
      notes.push(note);
    }
    return notes;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    throw new StockPartialError(msg, notes);
  }
}

/**
 * Decrement remaining lines with a ledger checkpoint after each line so PayPal
 * retries never re-decrement applied keys and can finish partial carts.
 */
export async function applyStockDecrementCheckpointed(
  ledger: LedgerRecord,
  lines: OrderLine[],
  persist: (next: LedgerRecord) => Promise<void>,
): Promise<LedgerRecord> {
  let working: LedgerRecord = {
    ...ledger,
    stockNotes: [...(ledger.stockNotes || [])],
    stockAppliedKeys: [...(ledger.stockAppliedKeys || [])],
  };

  // Hydrate keys from legacy notes-only ledgers.
  if (!working.stockAppliedKeys?.length && working.stockNotes?.length) {
    const keys: string[] = [];
    for (const line of lines) {
      const prefix = `${line.id} ${line.size} `;
      if (working.stockNotes.some((n) => n.startsWith(prefix))) {
        keys.push(stockLineKey(line));
      }
    }
    working.stockAppliedKeys = keys;
  }

  if (working.stockComplete) return working;

  const remaining = remainingStockLines(lines, working);
  if (!remaining.length) {
    working = {
      ...working,
      stockComplete: true,
      status: "processing",
      at: new Date().toISOString(),
    };
    await persist(working);
    return working;
  }

  for (const line of remaining) {
    try {
      const note = await decrementProduct(line);
      const stockNotes = [...(working.stockNotes || []), note];
      // Preorder no-ops (0→0 / non scalato) must not be restored later as +qty.
      const stockAppliedKeys = stockNoteMutated(note)
        ? [...(working.stockAppliedKeys || []), stockLineKey(line)]
        : [...(working.stockAppliedKeys || [])];
      working = {
        ...working,
        status: "processing",
        stockNotes,
        stockAppliedKeys,
        error: undefined,
        at: new Date().toISOString(),
      };
      await persist(working);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      working = {
        ...working,
        status: "failed",
        error: msg,
        at: new Date().toISOString(),
      };
      await persist(working);
      throw new StockPartialError(msg, working.stockNotes || []);
    }
  }

  working = {
    ...working,
    stockComplete: true,
    status: "processing",
    error: undefined,
    at: new Date().toISOString(),
  };
  await persist(working);
  return working;
}

function isPreorderMarkdown(content: string) {
  return /^status:\s*preorder\s*$/m.test(content);
}

/**
 * Prefer Turso runtime stock (portal) — GitHub main is PR-only and blocks Contents PUTs.
 * Fallback: GitHub PUT when Turso is not configured (local/dev).
 */
async function decrementProduct(line: OrderLine): Promise<string> {
  const filePath = `content/products/${line.id}.md`;
  let lastErr: unknown;
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const file = await getRepoFile(filePath);
      if (!file) {
        throw new Error(`missing product ${line.id}`);
      }

      const tinaQty = readStockQty(file.content, line.size);
      if (tinaQty == null) {
        throw new Error(`no stock line ${line.id} ${line.size}`);
      }
      const preorder = isPreorderMarkdown(file.content);

      if (runtimeStockActive()) {
        const { before, after } = await consumeRuntimeStock(
          line.id,
          line.size,
          line.qty,
          tinaQty,
          { allowOversell: preorder },
        );
        return preorder
          ? `${line.id} ${line.size} preorder ${before}→${after} (turso)`
          : `${line.id} ${line.size} ${before}→${after}`;
      }

      if (preorder) {
        return `${line.id} ${line.size} preorder (magazzino ${tinaQty}, non scalato)`;
      }
      if (tinaQty < line.qty) {
        throw new Error(
          `INSUFFICIENT_STOCK ${line.id} ${line.size}: aveva ${tinaQty}, ordine ×${line.qty}`,
        );
      }
      const after = tinaQty - line.qty;
      const patched = patchStockQty(file.content, line.size, after);
      if (!patched) {
        throw new Error(`patch failed ${line.id} ${line.size}`);
      }
      if (patched.content !== file.content) {
        await putRepoFile(
          filePath,
          file.sha,
          patched.content,
          `stock: ${line.id} ${line.size} ${tinaQty}→${after} (−${line.qty})`,
        );
      }
      return `${line.id} ${line.size} ${tinaQty}→${after}`;
    } catch (err) {
      lastErr = err;
      const status = (err as { status?: number }).status;
      const msg = err instanceof Error ? err.message : String(err);
      if (
        msg.startsWith("INSUFFICIENT_STOCK") ||
        msg.startsWith("missing product") ||
        msg.startsWith("no stock") ||
        msg.startsWith("patch failed") ||
        msg.startsWith("stock race")
      ) {
        throw err;
      }
      if (/Repository rule violations|Changes must be made through a pull request/i.test(msg)) {
        throw err;
      }
      if (status === 409 || /409/.test(msg)) {
        await sleep(150 * (attempt + 1));
        continue;
      }
      throw err;
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error(String(lastErr));
}

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

async function incrementProduct(line: OrderLine): Promise<string> {
  const filePath = `content/products/${line.id}.md`;
  let lastErr: unknown;
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      const file = await getRepoFile(filePath);
      if (!file) {
        throw new Error(`missing product ${line.id}`);
      }

      const tinaQty = readStockQty(file.content, line.size);
      if (tinaQty == null) {
        throw new Error(`no stock line ${line.id} ${line.size}`);
      }

      if (runtimeStockActive()) {
        const { before, after } = await restoreRuntimeStock(
          line.id,
          line.size,
          line.qty,
          tinaQty,
        );
        return `${line.id} ${line.size} ${before}→${after} (+${line.qty})`;
      }

      if (isPreorderMarkdown(file.content)) {
        return `${line.id} ${line.size} preorder restore skipped (non scalato)`;
      }
      const after = tinaQty + line.qty;
      const patched = patchStockQty(file.content, line.size, after);
      if (!patched) {
        throw new Error(`patch failed ${line.id} ${line.size}`);
      }
      if (patched.content !== file.content) {
        await putRepoFile(
          filePath,
          file.sha,
          patched.content,
          `stock: restore ${line.id} ${line.size} ${tinaQty}→${after} (+${line.qty})`,
        );
      }
      return `${line.id} ${line.size} ${tinaQty}→${after} (+${line.qty})`;
    } catch (err) {
      lastErr = err;
      const status = (err as { status?: number }).status;
      const msg = err instanceof Error ? err.message : String(err);
      if (
        msg.startsWith("missing product") ||
        msg.startsWith("no stock") ||
        msg.startsWith("patch failed") ||
        msg.startsWith("stock race")
      ) {
        throw err;
      }
      if (/Repository rule violations|Changes must be made through a pull request/i.test(msg)) {
        throw err;
      }
      if (status === 409 || /409/.test(msg)) {
        await sleep(150 * (attempt + 1));
        continue;
      }
      throw err;
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error(String(lastErr));
}

/** Restore stock previously decremented for the given lines (unpaid hold / bank expiry). */
export async function applyStockIncrement(lines: OrderLine[]): Promise<string[]> {
  const notes: string[] = [];
  for (const line of lines) {
    notes.push(await incrementProduct(line));
  }
  return notes;
}

export async function listLedgerSummaries(): Promise<
  Array<{ id: string; path: string }>
> {
  const { owner, name, branch } = repo();
  const res = await gh(
    `/repos/${owner}/${name}/contents/stock-ledger?ref=${encodeURIComponent(branch)}`,
  );
  if (res.status === 404) return [];
  if (!res.ok) throw new Error(`GitHub list stock-ledger: ${res.status}`);
  const data = (await res.json()) as Array<{ name?: string; path?: string; type?: string }>;
  if (!Array.isArray(data)) return [];
  return data
    .filter((f) => f.type === "file" && f.name?.endsWith(".json") && f.name !== "_index.json")
    .map((f) => ({
      id: String(f.name || "").replace(/\.json$/, ""),
      path: String(f.path || `stock-ledger/${f.name}`),
    }));
}

/**
 * Reserve stock under a temporary hold id (before PayPal order exists).
 * Throws LedgerBusyError / INSUFFICIENT_STOCK / StockPartialError.
 */
export async function reservePaypalHold(
  holdId: string,
  lines: OrderLine[],
  meta?: { expectedTotal?: string },
): Promise<LedgerRecord> {
  const claim = await claimOrResumeLedger(holdId, lines, meta);
  if (claim.action === "skip" && claim.ledger.stockComplete && !claim.ledger.releasedAt) {
    return { ...claim.ledger, kind: "paypal_hold" };
  }
  if (claim.action === "skip") {
    throw new Error(`Hold ${holdId} not reusable (${claim.ledger.status})`);
  }
  let held = claim.ledger;
  if (!held.stockComplete) {
    held = await applyStockDecrementCheckpointed(held, lines, writeLedger);
  }
  const done: LedgerRecord = {
    ...held,
    kind: "paypal_hold",
    status: "done",
    stockComplete: true,
    at: new Date().toISOString(),
  };
  await writeLedger(done);
  return done;
}

/** Restore units from a hold that never became a PayPal order (create failed). */
export async function abandonPaypalHold(holdId: string): Promise<void> {
  const hold = await getLedger(holdId);
  if (!hold || hold.kind !== "paypal_hold") return;
  if (hold.releasedAt || hold.consumedBy) return;
  const lines = restoreLinesFromHold(hold);
  if (lines.length) await applyStockIncrement(lines);
  await writeLedger({
    ...hold,
    releasedAt: new Date().toISOString(),
    status: "done",
    error: "abandoned before PayPal order",
    at: new Date().toISOString(),
  });
}

/** Rename tmp hold → hold_<paypalOrderId> after PayPal create succeeds. */
export async function bindPaypalHold(
  tmpHoldId: string,
  paypalOrderId: string,
): Promise<LedgerRecord | null> {
  const tmp = await getLedger(tmpHoldId);
  if (!tmp || tmp.kind !== "paypal_hold" || tmp.releasedAt) return null;
  const finalId = paypalHoldId(paypalOrderId);
  const finalLedger: LedgerRecord = {
    ...tmp,
    captureId: finalId,
    kind: "paypal_hold",
    status: "done",
    at: new Date().toISOString(),
  };
  // Close the temporary hold first. If creating the final hold then fails,
  // cron must not restore units that may already be represented by finalId.
  await writeLedger({
    ...tmp,
    consumedBy: finalId,
    at: new Date().toISOString(),
    error: "bound to paypal order",
  });
  try {
    await writeLedger(finalLedger);
  } catch (err) {
    // If the final hold is absent, put the units back. An uncertain write stays
    // closed so units already represented by the final hold are not restored twice.
    try {
      if (!(await getLedger(finalId))) {
        const lines = restoreLinesFromHold(tmp);
        if (lines.length) await applyStockIncrement(lines);
        await writeLedger({
          ...tmp,
          releasedAt: new Date().toISOString(),
          status: "done",
          error: "bind failed; stock restored",
          at: new Date().toISOString(),
        });
      }
    } catch (recoveryErr) {
      console.error("stock: PayPal hold bind recovery failed", recoveryErr);
    }
    throw err;
  }
  return finalLedger;
}

/** Put units back when a shop order is deleted and its ledger still holds them. */
export async function restoreDeletedOrderStock(externalId: string): Promise<void> {
  const id = String(externalId || "").trim();
  if (!id) return;
  const ledger = await getLedger(id);
  if (!ledger || ledger.releasedAt || ledger.consumedBy) return;
  if (ledger.kind === "paypal_hold") return;
  const lines = restoreLinesFromHold(ledger);
  if (lines.length) await applyStockIncrement(lines);
  await writeLedger({
    ...ledger,
    releasedAt: new Date().toISOString(),
    status: "done",
    error: "released after order delete",
    at: new Date().toISOString(),
  });
}

/**
 * Mark hold consumed by a capture — stock stays decremented.
 * Works for complete or partial holds (partial: capture must finish remaining lines).
 */
export async function consumePaypalHold(
  paypalOrderId: string,
  captureId: string,
): Promise<LedgerRecord | null> {
  const holdId = paypalHoldId(paypalOrderId);
  const hold = await getLedger(holdId);
  if (!hold || hold.kind !== "paypal_hold") return null;
  if (hold.releasedAt) return null;
  if (hold.consumedBy) return hold;
  const next: LedgerRecord = {
    ...hold,
    consumedBy: captureId,
    at: new Date().toISOString(),
  };
  if (holdStoreActive(holdId)) {
    if (!await closePaypalHold(hold, next) && !await createHold(next)) {
      throw new LedgerBusyError(holdId);
    }
  } else {
    await closeGithubHold(hold, next);
  }
  return next;
}

async function closeGithubHold(before: LedgerRecord, next: LedgerRecord) {
  const path = ledgerPath(before.captureId);
  const file = await getRepoFile(path);
  if (!file || JSON.stringify(JSON.parse(file.content)) !== JSON.stringify(before)) {
    throw new LedgerBusyError(before.captureId);
  }
  await putRepoFile(path, file.sha, JSON.stringify(next, null, 2) + "\n", "stock: close PayPal hold");
}

/** Put units back when a capture is rejected after the hold was consumed. */
export async function restoreConsumedPaypalHold(
  hold: LedgerRecord,
  captureId: string,
): Promise<void> {
  if (hold.kind !== "paypal_hold" || hold.releasedAt) return;
  if (hold.consumedBy && hold.consumedBy !== captureId) return;
  const toRestore = restoreLinesFromHold(hold);
  if (toRestore.length) await applyStockIncrement(toRestore);
  await writeLedger({
    ...hold,
    releasedAt: new Date().toISOString(),
    status: "done",
    error: `released after rejected capture ${captureId}`,
    at: new Date().toISOString(),
  });
}

const PAYPAL_HOLD_TTL_MS = 30 * 60 * 1000;
/** Legacy bank holds that decremented stock before soft-hold; unpaid release after 48h. */
const BANK_HOLD_TTL_MS = 2 * 24 * 60 * 60 * 1000;

/** Restore stock for abandoned PayPal create-order holds (30 min). */
export async function releaseExpiredPaypalHolds(now = Date.now()): Promise<string[]> {
  const out: string[] = [];
  const candidates = holdStoreActive("hold_")
    ? (await listExpiredOpenHolds(now - PAYPAL_HOLD_TTL_MS)).map((l) => l.captureId)
    : (await listLedgerSummaries()).map((f) => f.id).filter((id) => id.startsWith("hold_"));
  for (const id of candidates) {
    const ledger = await getLedger(id);
    if (!ledger || ledger.kind !== "paypal_hold") continue;
    if (ledger.releasedAt || ledger.consumedBy) continue;
    if (ledgerAgeMs(ledger) < PAYPAL_HOLD_TTL_MS) continue;
    const toRestore = restoreLinesFromHold(ledger);
    if (!toRestore.length && !ledger.stockComplete) continue;
    const at = new Date(now).toISOString();
    const released: LedgerRecord = {
      ...ledger, releasedAt: at, at, status: "done", error: "released unpaid paypal hold",
    };
    if (holdStoreActive(id)) {
      if (!await closePaypalHold(ledger, released, toRestore)) continue;
    } else {
      // GitHub has no multi-file transaction. Claim by SHA before touching products.
      await closeGithubHold(ledger, { ...released, status: "pending", error: "verify stock restoration" });
      await applyStockIncrement(toRestore);
      await writeLedger(released);
    }
    out.push(id);
  }
  return out;
}

/**
 * Soft-hold stock for a bonifico order (ledger id = bank_* external_id).
 * Released by cron after BANK_HOLD_TTL if still unpaid; kept if admin marks paid.
 */
export async function reserveBankHold(
  bankExternalId: string,
  lines: OrderLine[],
  meta?: { expectedTotal?: string },
): Promise<LedgerRecord> {
  const holdId = String(bankExternalId || "").trim();
  if (!holdId.startsWith("bank_")) {
    throw new Error(`Invalid bank hold id ${holdId}`);
  }
  const claim = await claimOrResumeLedger(holdId, lines, meta);
  if (claim.action === "skip" && claim.ledger.stockComplete && !claim.ledger.releasedAt) {
    return { ...claim.ledger, kind: "bank" };
  }
  if (claim.action === "skip") {
    throw new Error(`Bank hold ${holdId} not reusable (${claim.ledger.status})`);
  }
  let held = claim.ledger;
  if (!held.stockComplete) {
    held = await applyStockDecrementCheckpointed(held, lines, writeLedger);
  }
  const done: LedgerRecord = {
    ...held,
    kind: "bank",
    status: "done",
    stockComplete: true,
    at: new Date().toISOString(),
  };
  await writeLedger(done);
  return done;
}

/** Restore units if the shop order could not be saved after the hold. */
export async function abandonBankHold(bankExternalId: string): Promise<void> {
  const hold = await getLedger(bankExternalId);
  if (!hold || hold.kind !== "bank") return;
  if (hold.releasedAt || hold.consumedBy) return;
  const lines = restoreLinesFromHold(hold);
  if (lines.length) await applyStockIncrement(lines);
  await writeLedger({
    ...hold,
    releasedAt: new Date().toISOString(),
    status: "done",
    error: "abandoned before shop order saved",
    at: new Date().toISOString(),
  });
}

/**
 * Restore stock for unpaid bank holds older than BANK_HOLD_TTL (48h).
 * Soft-holds created at bonifico checkout and any legacy bank decrements.
 * `isPaid(externalId)` should return true when Andrea confirmed the transfer.
 */
export async function releaseExpiredBankHolds(
  isPaid: (externalId: string) => Promise<boolean>,
  now = Date.now(),
): Promise<string[]> {
  const out: string[] = [];
  const candidates = holdStoreActive()
    ? (await listOpenBankHolds()).map((l) => l.captureId)
    : (await listLedgerSummaries()).map((f) => f.id).filter((id) => id.startsWith("bank_"));
  for (const id of candidates) {
    const ledger = await getLedger(id);
    if (!ledger) continue;
    if (ledger.kind && ledger.kind !== "bank") continue;
    if (ledger.releasedAt) continue;
    if (!ledger.stockComplete) continue;
    if (ledgerAgeMs(ledger) < BANK_HOLD_TTL_MS) continue;
    if (await isPaid(id)) continue;
    const toRestore = restoreLinesFromHold(ledger);
    const notes = toRestore.length ? await applyStockIncrement(toRestore) : [];
    await writeLedger({
      ...ledger,
      kind: "bank",
      releasedAt: new Date(now).toISOString(),
      status: "done",
      error: `released unpaid bank hold after 48h; ${notes.join("; ")}`,
      at: new Date(now).toISOString(),
    });
    out.push(id);
  }
  return out;
}

/** @deprecated use getLedger / claimOrResumeLedger */
export async function ledgerExists(captureId: string): Promise<boolean> {
  return Boolean(await getLedger(captureId));
}

/** @deprecated use claimOrResumeLedger */
export async function createLedger(captureId: string, lines: OrderLine[]): Promise<boolean> {
  const result = await claimOrResumeLedger(captureId, lines);
  return result.action === "process" && result.ledger.status === "processing" && !result.ledger.stockNotes;
}
