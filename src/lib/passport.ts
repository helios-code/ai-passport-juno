// ============================================================================
// Mock passport crypto — HMAC-SHA256 over a canonical payload with a fixed demo
// secret. Tamper-evident FEEL (flip a field -> signature no longer verifies),
// not real security. Signs grants + receipts; also owns id + expiry helpers.
// ============================================================================
import { createHmac, randomUUID, timingSafeEqual } from "crypto";
import type { ContextGrant, AccessReceipt, Duration } from "./contract";

const DEMO_SECRET = "ego-ist-demo-signing-secret-mock-only";

function hmac(payload: string): string {
  return createHmac("sha256", DEMO_SECRET).update(payload).digest("hex");
}

function sigEquals(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  try {
    return timingSafeEqual(Buffer.from(a), Buffer.from(b));
  } catch {
    return false;
  }
}

// ---- grants ----------------------------------------------------------------
// Sign over IMMUTABLE fields only. `status` mutates (active -> expired/revoked)
// so it stays out of the signed payload.
function grantSigningPayload(g: ContextGrant): string {
  return JSON.stringify({
    grantId: g.grantId,
    appId: g.appId,
    appName: g.appName,
    approvedFields: g.approvedFields,
    purpose: g.purpose,
    duration: g.duration,
    issuedAt: g.issuedAt,
    expiresAt: g.expiresAt,
  });
}
export function signGrant(g: ContextGrant): string {
  return hmac(grantSigningPayload(g));
}
export function verifyGrant(g: ContextGrant): boolean {
  return sigEquals(g.signature, hmac(grantSigningPayload(g)));
}

// ---- receipts --------------------------------------------------------------
// `entries` grows (writes appended on confirm), so callers RE-SIGN after
// mutating. The signature always reflects the current entry set.
function receiptSigningPayload(r: AccessReceipt): string {
  return JSON.stringify({
    receiptId: r.receiptId,
    grantId: r.grantId,
    appName: r.appName,
    purpose: r.purpose,
    duration: r.duration,
    entries: r.entries,
    createdAt: r.createdAt,
  });
}
export function signReceipt(r: AccessReceipt): string {
  return hmac(receiptSigningPayload(r));
}
export function verifyReceipt(r: AccessReceipt): boolean {
  return sigEquals(r.signature, hmac(receiptSigningPayload(r)));
}

// ---- helpers ---------------------------------------------------------------
export function newId(): string {
  return randomUUID();
}

// Duration -> concrete expiry. session = 30min, 24h = 24h, persistent = null.
export function expiryFor(duration: Duration, fromMs: number): string | null {
  if (duration === "persistent") return null;
  const ms = duration === "session" ? 30 * 60_000 : 24 * 60 * 60_000;
  return new Date(fromMs + ms).toISOString();
}
