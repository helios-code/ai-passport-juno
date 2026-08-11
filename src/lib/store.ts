// ============================================================================
// In-memory passport store — module singleton (pinned to globalThis so Next's
// dev hot-reload doesn't wipe demo state). No DB. Reset via /api/demo/reset.
// ============================================================================
import type {
  PassportIdentity,
  MemoryField,
  AccessRequest,
  ContextGrant,
  WriteProposal,
  AccessReceipt,
} from "./contract";
import { DEMO } from "./contract";

interface StoreState {
  identity: PassportIdentity;
  memory: MemoryField[];
  requests: AccessRequest[];
  grants: ContextGrant[];
  proposals: WriteProposal[];
  receipts: AccessReceipt[];
}

// Fixed timestamp for seed data so a fresh/reset state is deterministic.
const SEED_TS = "2026-08-01T00:00:00.000Z";

function seedMemory(): MemoryField[] {
  const f = (path: string, value: string, sensitivity: MemoryField["sensitivity"]): MemoryField => ({
    path,
    value,
    sensitivity,
    updatedAt: SEED_TS,
  });
  return [
    f("work.skills", "React, TypeScript, distributed systems", "normal"),
    f("work.history", "6 yrs — 2 startups, 1 scale-up", "normal"),
    f("goals.target_role", "Senior/Staff frontend, product-led", "normal"),
    f("goals.mobility", "unspecified", "normal"),
    f("profile.current_salary", "$148,000", "sensitive"),
    f("profile.employer", "Northwind Labs", "sensitive"),
    f("profile.dob", "1994-03-08", "sensitive"),
    f("work.cv", "full CV — 4 pages (PDF)", "sensitive"),
    f("work.references", "3 named referees + phone numbers", "sensitive"),
  ];
}

// Juno's pending access request — re-seeded on reset so the UI always has a
// gate to show.
function seedRequests(): AccessRequest[] {
  return [
    {
      requestId: "req_juno_seed",
      appId: DEMO.app.appId,
      appName: DEMO.app.appName,
      reads: [...DEMO.app.reads],
      purpose: DEMO.app.purpose,
      duration: DEMO.app.duration,
      createdAt: SEED_TS,
      status: "pending",
    },
  ];
}

function seed(): StoreState {
  return {
    identity: { userId: "u_alex", displayName: "Alex Rivera", handle: "alex.ego.ist" },
    memory: seedMemory(),
    requests: seedRequests(),
    grants: [],
    proposals: [],
    receipts: [],
  };
}

const holder = globalThis as unknown as { __egoistStore?: StoreState };
function state(): StoreState {
  if (!holder.__egoistStore) holder.__egoistStore = seed();
  return holder.__egoistStore;
}

// ---- identity + memory -----------------------------------------------------
export function getIdentity(): PassportIdentity {
  return state().identity;
}
export function getMemory(): MemoryField[] {
  return state().memory;
}
export function getField(path: string): MemoryField | undefined {
  return state().memory.find((m) => m.path === path);
}
// Upsert a memory field. New fields default to "normal" sensitivity; existing
// fields keep theirs. Returns the updated/created field.
export function writeField(path: string, value: string): MemoryField {
  const now = new Date().toISOString();
  const existing = getField(path);
  if (existing) {
    existing.value = value;
    existing.updatedAt = now;
    return existing;
  }
  const created: MemoryField = { path, value, sensitivity: "normal", updatedAt: now };
  state().memory.push(created);
  return created;
}

// ---- requests --------------------------------------------------------------
export function getRequests(): AccessRequest[] {
  return state().requests;
}
export function getRequest(requestId: string): AccessRequest | undefined {
  return state().requests.find((r) => r.requestId === requestId);
}
export function addRequest(request: AccessRequest): AccessRequest {
  state().requests.push(request);
  return request;
}

// ---- grants ----------------------------------------------------------------
export function getGrants(): ContextGrant[] {
  return state().grants;
}
export function getGrant(grantId: string): ContextGrant | undefined {
  return state().grants.find((g) => g.grantId === grantId);
}
export function addGrant(grant: ContextGrant): ContextGrant {
  state().grants.push(grant);
  return grant;
}

// ---- proposals -------------------------------------------------------------
export function getProposals(): WriteProposal[] {
  return state().proposals;
}
export function getProposal(proposalId: string): WriteProposal | undefined {
  return state().proposals.find((p) => p.proposalId === proposalId);
}
export function addProposal(proposal: WriteProposal): WriteProposal {
  state().proposals.push(proposal);
  return proposal;
}

// ---- receipts --------------------------------------------------------------
export function getReceipts(): AccessReceipt[] {
  return state().receipts;
}
export function getReceiptByGrant(grantId: string): AccessReceipt | undefined {
  return state().receipts.find((r) => r.grantId === grantId);
}
export function addReceipt(receipt: AccessReceipt): AccessReceipt {
  state().receipts.push(receipt);
  return receipt;
}

// ---- reset -----------------------------------------------------------------
export function reset(): void {
  holder.__egoistStore = seed();
}
