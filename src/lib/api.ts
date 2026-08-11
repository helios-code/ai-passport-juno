// ============================================================================
// Passport API client. Prefers the real /api routes (fullstack-lead owns them);
// if the backend is not up yet, transparently falls back to the in-memory mock
// so the demo always runs. Backend availability is probed exactly ONCE and the
// mode is then sticky — no mixing real + mock mid-session.
// ============================================================================

import {
  type ApproveResponse,
  type ConfirmWriteResponse,
  type Duration,
  type PassportStateResponse,
  type ProposeWriteResponse,
  type RevokeResponse,
  type SlurpResponse,
} from "./contract";
import * as mock from "./mock";

type Mode = "real" | "mock";
let modePromise: Promise<Mode> | null = null;

async function resolveMode(): Promise<Mode> {
  try {
    const res = await fetch("/api/passport/state", { cache: "no-store" });
    if (res.ok) return "real";
    return "mock";
  } catch {
    return "mock";
  }
}

function mode(): Promise<Mode> {
  if (!modePromise) modePromise = resolveMode();
  return modePromise;
}

/** True once the mock is in use — surfaced in the UI as a small "demo (mock)" tag. */
export async function usingMock(): Promise<boolean> {
  return (await mode()) === "mock";
}

async function post<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`${url} -> ${res.status}`);
  return (await res.json()) as T;
}

export async function getState(): Promise<PassportStateResponse> {
  if ((await mode()) === "mock") return mock.getState();
  // Real backend can 500 after the one-time probe succeeded — a bad response must
  // not throw a JSON-parse into setState and white-screen the live demo. Gate on
  // res.ok and degrade to the contract-faithful mock rather than crashing on stage.
  try {
    const res = await fetch("/api/passport/state", { cache: "no-store" });
    if (!res.ok) return mock.getState();
    return (await res.json()) as PassportStateResponse;
  } catch {
    return mock.getState();
  }
}

export async function approve(
  requestId: string,
  approvedFields: string[],
  duration: Duration,
): Promise<ApproveResponse> {
  if ((await mode()) === "mock") return mock.approve(requestId, approvedFields, duration);
  return post<ApproveResponse>("/api/passport/approve", { requestId, approvedFields, duration });
}

export async function proposeWrite(
  grantId: string,
  path: string,
  value: string,
  rationale: string,
): Promise<ProposeWriteResponse> {
  if ((await mode()) === "mock") return mock.proposeWrite(grantId, path, value, rationale);
  return post<ProposeWriteResponse>("/api/app/propose-write", { grantId, path, value, rationale });
}

export async function confirmWrite(
  proposalId: string,
  accept: boolean,
): Promise<ConfirmWriteResponse> {
  if ((await mode()) === "mock") return mock.confirmWrite(proposalId, accept);
  return post<ConfirmWriteResponse>("/api/passport/confirm-write", { proposalId, accept });
}

export async function slurp(): Promise<SlurpResponse> {
  if ((await mode()) === "mock") return mock.slurp();
  return post<SlurpResponse>("/api/app/slurp", {});
}

export async function revoke(grantId: string): Promise<RevokeResponse> {
  if ((await mode()) === "mock") return mock.revoke(grantId);
  return post<RevokeResponse>("/api/passport/revoke", { grantId });
}

export async function reset(): Promise<void> {
  if ((await mode()) === "mock") {
    mock.reset();
    return;
  }
  await post("/api/demo/reset", {});
}
