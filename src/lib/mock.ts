// ============================================================================
// In-memory passport engine — a faithful mock of contract v2.
// Lets the split-screen demo run end-to-end even before /api is live.
// api.ts probes the real backend once; if absent, every call falls here.
// State lives in module scope (client-side only) and is coherent across calls.
// ============================================================================

import {
  DEMO,
  type AccessReceipt,
  type AccessRequest,
  type ApproveResponse,
  type ConfirmWriteResponse,
  type ContextGrant,
  type MemoryField,
  type PassportIdentity,
  type PassportStateResponse,
  type ProposeWriteResponse,
  type ReceiptEntry,
  type RevokeResponse,
  type ScopedContext,
  type SlurpResponse,
  type WriteProposal,
} from "./contract";

const IDENTITY: PassportIdentity = {
  userId: "u_alex",
  displayName: "Alex Rivera",
  handle: "alex.ego.ist",
};

// Seed memory — the fields Juno asks for (normal) + sensitive fields the
// "slurp everything" path exposes without consent. Sensitivity drives the alarm.
// goals.mobility is the write target (consent-as-value: "unspecified" -> validated).
const SEED_MEMORY: MemoryField[] = [
  { path: "work.skills", value: "React, TypeScript, distributed systems", sensitivity: "normal", updatedAt: "2026-07-30T10:12:00Z" },
  { path: "work.history", value: "6 yrs — 2 startups, 1 scale-up", sensitivity: "normal", updatedAt: "2026-07-28T09:00:00Z" },
  { path: "goals.target_role", value: "Senior/Staff frontend, product-led", sensitivity: "normal", updatedAt: "2026-08-01T18:40:00Z" },
  { path: "goals.mobility", value: "unspecified", sensitivity: "normal", updatedAt: "2026-07-22T14:05:00Z" },
  // sensitive — never needed to shortlist; slurp grabs them anyway. Salary is the refused (money-shot) field:
  { path: "profile.current_salary", value: "$148,000", sensitivity: "sensitive", updatedAt: "2026-08-06T16:22:00Z" },
  { path: "profile.employer", value: "Northwind Labs", sensitivity: "sensitive", updatedAt: "2026-03-19T11:00:00Z" },
  { path: "profile.dob", value: "1994-03-08", sensitivity: "sensitive", updatedAt: "2026-01-04T00:00:00Z" },
  { path: "work.cv", value: "full CV — 4 pages (PDF)", sensitivity: "sensitive", updatedAt: "2026-06-11T08:20:00Z" },
  { path: "work.references", value: "3 named referees + phone numbers", sensitivity: "sensitive", updatedAt: "2026-07-02T07:30:00Z" },
];

interface Store {
  memory: MemoryField[];
  requests: AccessRequest[];
  grants: ContextGrant[];
  proposals: WriteProposal[];
  receipts: AccessReceipt[];
}

function seedRequest(): AccessRequest {
  return {
    requestId: "req_juno",
    appId: DEMO.app.appId,
    appName: DEMO.app.appName,
    // Juno over-asks per contract: DEMO.app.reads carries the 4th field
    // (DEMO.refusableField) the user visibly REFUSES on screen — the money-shot.
    reads: [...DEMO.app.reads],
    purpose: DEMO.app.purpose,
    duration: DEMO.app.duration,
    createdAt: "2026-08-11T09:00:00Z",
    status: "pending",
  };
}

function freshStore(): Store {
  return {
    memory: SEED_MEMORY.map((m) => ({ ...m })),
    requests: [seedRequest()],
    grants: [],
    proposals: [],
    receipts: [],
  };
}

let store: Store = freshStore();

// ---- helpers ---------------------------------------------------------------

let seq = 0;
function id(prefix: string): string {
  seq += 1;
  return `${prefix}_${seq.toString(36)}${(seq * 2654435761 % 46656).toString(36)}`;
}

function nowIso(): string {
  return new Date().toISOString();
}

// A deterministic-ish mock signature so "proof" reads as cryptographic.
function sign(payload: unknown): string {
  const s = JSON.stringify(payload);
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  const hex = (h >>> 0).toString(16).padStart(8, "0");
  return `ed25519:mock:${hex}${(s.length * 40503 % 0xffff).toString(16).padStart(4, "0")}`;
}

function resolve(paths: string[]): ScopedContext {
  const out: ScopedContext = {};
  for (const p of paths) {
    const field = store.memory.find((m) => m.path === p);
    if (field) out[p] = field.value;
  }
  return out;
}

// ---- engine (mirrors the API surface) --------------------------------------

export function getState(): PassportStateResponse {
  return {
    identity: IDENTITY,
    memory: store.memory.map((m) => ({ ...m })),
    requests: store.requests.map((r) => ({ ...r })),
    grants: store.grants.map((g) => ({ ...g })),
    proposals: store.proposals.map((p) => ({ ...p })),
    receipts: store.receipts.map((r) => ({ ...r, entries: r.entries.map((e) => ({ ...e })) })),
  };
}

export function approve(
  requestId: string,
  approvedFields: string[],
  duration: AccessRequest["duration"],
): ApproveResponse {
  const req = store.requests.find((r) => r.requestId === requestId);
  if (!req) throw new Error("request not found");

  const issuedAt = nowIso();
  const expiresAt =
    duration === "persistent"
      ? null
      : new Date(Date.now() + (duration === "24h" ? 86_400_000 : 3_600_000)).toISOString();

  const grant: ContextGrant = {
    grantId: id("grant"),
    appId: req.appId,
    appName: req.appName,
    approvedFields: [...approvedFields],
    purpose: req.purpose,
    duration,
    issuedAt,
    expiresAt,
    signature: "",
    status: "active",
  };
  grant.signature = sign({ g: grant.grantId, f: approvedFields, p: req.purpose, d: duration });

  const scoped = resolve(approvedFields);

  const entries: ReceiptEntry[] = approvedFields.map((path) => ({
    kind: "read",
    path,
    value: scoped[path],
    timestamp: nowIso(),
  }));
  const receipt: AccessReceipt = {
    receiptId: id("rcpt"),
    grantId: grant.grantId,
    appName: req.appName,
    purpose: req.purpose,
    duration,
    entries,
    signature: sign({ g: grant.grantId, e: entries.length, k: "reads" }),
    createdAt: nowIso(),
  };

  req.status = "approved";
  store.grants.push(grant);
  store.receipts.push(receipt);

  return { grant, scoped, receipt };
}

export function proposeWrite(
  grantId: string,
  path: string,
  value: string,
  rationale: string,
): ProposeWriteResponse {
  const proposal: WriteProposal = {
    proposalId: id("prop"),
    grantId,
    path,
    value,
    rationale,
    createdAt: nowIso(),
    status: "pending",
  };
  store.proposals.push(proposal);
  return { proposal };
}

export function confirmWrite(proposalId: string, accept: boolean): ConfirmWriteResponse {
  const proposal = store.proposals.find((p) => p.proposalId === proposalId);
  if (!proposal) throw new Error("proposal not found");
  proposal.status = accept ? "accepted" : "rejected";

  if (!accept) return { proposal, receipt: null };

  // apply the write to owned memory
  const existing = store.memory.find((m) => m.path === proposal.path);
  if (existing) {
    existing.value = proposal.value;
    existing.updatedAt = nowIso();
  } else {
    store.memory.push({
      path: proposal.path,
      value: proposal.value,
      sensitivity: "normal",
      updatedAt: nowIso(),
    });
  }

  // append the write entry to that grant's receipt
  const receipt = store.receipts.find((r) => r.grantId === proposal.grantId);
  if (receipt) {
    receipt.entries.push({
      kind: "write",
      path: proposal.path,
      value: proposal.value,
      timestamp: nowIso(),
    });
    receipt.signature = sign({ g: receipt.grantId, e: receipt.entries.length, k: "reads+write" });
    receipt.createdAt = nowIso();
    return { proposal, receipt: { ...receipt, entries: receipt.entries.map((e) => ({ ...e })) } };
  }
  return { proposal, receipt: null };
}

export function slurp(): SlurpResponse {
  // the villain: everything, no consent, no receipt, silent downstream fan-out
  return {
    grabbed: store.memory.map((m) => ({ ...m })),
    consent: "none",
    receipt: "none",
    userNotified: false,
    sharedWith: [...DEMO.slurpSharedWith],
  };
}

export function revoke(grantId: string): RevokeResponse {
  const grant = store.grants.find((g) => g.grantId === grantId);
  if (!grant) throw new Error("grant not found");
  grant.status = "revoked";
  return { grant: { ...grant } };
}

export function reset(): void {
  store = freshStore();
  seq = 0;
}
