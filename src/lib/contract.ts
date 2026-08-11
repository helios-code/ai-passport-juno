// ============================================================================
// EGO.IST — Consent-Gated Agent Context — SHARED CONTRACT  (v2, founder recal)
// SSOT for the passport layer. Frontend + backend build to this.
// Passport is MOCKED (no public SDK). Three primitives: context / permissions / proof.
//
// CONCEPT: an app/agent needs to know things ABOUT the user to act well.
//   WITHOUT a passport -> cold-start (re-quiz the user) OR slurp everything (over-share).
//   WITH ego.ist      -> app requests SPECIFIC fields + purpose + duration;
//                        user approves PER-FIELD; a scoped JSON returns; the app
//                        proposes ONE memory write the user validates; every read
//                        and write lands in a signed receipt the user can see.
//
// VERTICAL (demo): "Juno", an AI recruitment agent, wants to shortlist the user for a role.
// ============================================================================

// ---- Namespaces the passport owns (founder's real set) ---------------------
export type Namespace =
  | "goals"
  | "knowledge"
  | "purchases"
  | "preferences"
  | "taste"
  | "apps"
  | "style"
  | "profile"
  | "commerce";

export type Sensitivity = "normal" | "sensitive";

// ---- Primitive 1: CONTEXT — the user's owned, namespaced memory -------------
export interface MemoryField {
  path: string; // dotted, e.g. "style.preferences", "profile.sizes", "commerce.budget"
  value: string;
  sensitivity: Sensitivity; // sensitive fields make "slurp everything" feel bad
  updatedAt: string; // ISO
}

export interface PassportIdentity {
  userId: string;
  displayName: string;
  handle: string; // e.g. "alex.ego.ist"
}

// ---- Primitive 2: PERMISSIONS — a per-field consent grant -------------------
export type Duration = "session" | "24h" | "persistent";

// What an app asks for BEFORE it can read anything.
export interface AccessRequest {
  requestId: string;
  appId: string;
  appName: string;
  appIcon?: string; // emoji or short label for the UI
  reads: string[]; // requested field paths, e.g. ["style.preferences","profile.sizes","commerce.budget"]
  purpose: string; // human sentence: why it wants them
  duration: Duration;
  createdAt: string;
  status: "pending" | "approved" | "denied";
}

// The user's per-field decision on a request.
export interface ApprovalDecision {
  requestId: string;
  approvedFields: string[]; // subset of AccessRequest.reads the user allowed
  duration: Duration; // user may downgrade (e.g. persistent -> session)
}

// The minted grant = the scoped, time-boxed key the app holds afterwards.
export interface ContextGrant {
  grantId: string;
  appId: string;
  appName: string;
  approvedFields: string[];
  purpose: string;
  duration: Duration;
  issuedAt: string;
  expiresAt: string | null; // null when persistent
  signature: string; // MOCK signature over the grant payload
  status: "active" | "expired" | "revoked";
}

// The scoped JSON the app actually receives — ONLY approved fields resolved.
export type ScopedContext = Record<string, string>; // { "style.preferences": "classic minimal", ... }

// ---- Primitive 2b: proposed memory WRITE (app gives back, user validates) ---
export interface WriteProposal {
  proposalId: string;
  grantId: string;
  path: string; // field to write, e.g. "style.preferences"
  value: string; // e.g. "prefers navy over black"
  rationale: string; // why the app learned this
  createdAt: string;
  status: "pending" | "accepted" | "rejected";
}

// ---- Primitive 3: PROOF — signed receipt of every read + write -------------
export interface ReceiptEntry {
  kind: "read" | "write";
  path: string;
  value?: string; // resolved value for reads, written value for writes
  timestamp: string;
}

export interface AccessReceipt {
  receiptId: string;
  grantId: string;
  appName: string;
  purpose: string;
  duration: Duration;
  entries: ReceiptEntry[]; // the reads (on approve) + writes (on confirm)
  signature: string; // MOCK signature over the receipt
  createdAt: string;
}

// ============================================================================
// API SURFACE (route handlers under /api). Request/response shapes.
// ============================================================================

// GET /api/passport/state — full snapshot for the UI
export interface PassportStateResponse {
  identity: PassportIdentity;
  memory: MemoryField[]; // everything the passport holds (approved or not)
  requests: AccessRequest[];
  grants: ContextGrant[];
  proposals: WriteProposal[];
  receipts: AccessReceipt[];
}

// POST /api/app/request — an app asks for fields. (Demo seeds Juno's request.)
export interface AppRequestBody {
  appId: string;
  appName: string;
  appIcon?: string;
  reads: string[];
  purpose: string;
  duration: Duration;
}
export interface AppRequestResponse {
  request: AccessRequest;
}

// POST /api/passport/approve — user approves per-field -> mint grant + scoped JSON + read receipt
export interface ApproveBody {
  requestId: string;
  approvedFields: string[];
  duration: Duration;
}
export interface ApproveResponse {
  grant: ContextGrant;
  scoped: ScopedContext; // exactly the approved fields, resolved
  receipt: AccessReceipt; // read entries logged
}

// POST /api/app/propose-write — app proposes ONE memory write it learned
export interface ProposeWriteBody {
  grantId: string;
  path: string;
  value: string;
  rationale: string;
}
export interface ProposeWriteResponse {
  proposal: WriteProposal;
}

// POST /api/passport/confirm-write — user validates (or rejects) the write
export interface ConfirmWriteBody {
  proposalId: string;
  accept: boolean;
}
export interface ConfirmWriteResponse {
  proposal: WriteProposal;
  receipt: AccessReceipt | null; // updated receipt with the write entry when accepted
}

// POST /api/app/slurp — the OVER-SHARE anti-pattern (WITHOUT passport, "slurp" mode)
//   No consent, no scope, no receipt: returns EVERY field incl. sensitive ones,
//   and silently fans it out to downstream partners. THE VILLAIN of the demo.
export interface SlurpResponse {
  grabbed: MemoryField[]; // all of them, incl. sensitive (dob, card, employer, savings)
  consent: "none";
  receipt: "none";
  userNotified: false; // the user is never told this happened
  sharedWith: string[]; // downstream fan-out, e.g. ["Adfinity","DataMesh Partners","Lookalike Co"]
}

// POST /api/passport/revoke — user kills an active grant (proof primitive = control)
export interface RevokeBody {
  grantId: string;
}
export interface RevokeResponse {
  grant: ContextGrant; // status -> "revoked"
}

// POST /api/demo/reset — wipe requests/grants/proposals/receipts + writes back to seed

// ---- Demo constants (keep both sides comparable) ---------------------------
export const DEMO = {
  app: {
    appId: "juno-recruiter",
    appName: "Juno",
    appIcon: "", // ZERO emoji — Juno is a recruitment agent, no icon. Kept as "" so
    //             components referencing DEMO.app.appIcon still compile (frontend owns those).
    purpose: "Shortlist you for a Senior Frontend role and brief the hiring team",
    // Juno asks for FOUR fields — the user grants 3 and DENIES one on screen.
    // The per-field refusal is the money-shot: proof of control. The receipt
    // then proves ONLY the approved fields were ever read.
    reads: [
      "work.skills",
      "work.history",
      "goals.target_role",
      "profile.current_salary", // <- the field the user refuses in the demo (money-shot)
    ],
    duration: "session" as Duration,
  },
  // the field the demo user denies to prove per-field control (sensitive salary):
  refusableField: "profile.current_salary",
  // the write Juno proposes after screening:
  proposedWrite: {
    path: "goals.mobility",
    value: "open to remote, not relocation",
    rationale: "You told Juno remote-first and declined the two relocation roles.",
  },
  // cold-start pain: how many quiz questions the app asks with no passport
  coldStartQuestions: 12,
  // slurp villain: silent downstream fan-out shown scrolling in the LEFT panel
  slurpSharedWith: [
    "TalentVault",
    "RecruitMesh",
    "HireLoop",
    "CandidatePool Co",
    "SourceStream",
    "ProspectIQ",
    "OpenReq Partners",
    "PipelineX",
  ],
} as const;
