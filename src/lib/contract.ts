// ============================================================================
// EGO.IST — Agent Permission Passport — SHARED CONTRACT
// Single source of truth for the passport layer. Frontend + backend build here.
// Passport layer is MOCKED (no public SDK). Three primitives: context / permissions / proof.
// ============================================================================

// ---- Primitive 1: CONTEXT — who the user is + their standing policy --------
export interface PassportContext {
  userId: string;
  displayName: string;
  homeAirport: string; // e.g. "CDG"
  budgetPolicy: {
    // hard ceiling the user will NEVER let an agent exceed, regardless of grant
    absoluteMaxUsd: number;
    currency: "USD";
  };
}

// ---- Primitive 2: PERMISSIONS — a scoped grant minted by the user ----------
export type PassportAction = "book_flight";

export interface GrantScope {
  action: PassportAction;
  // action-specific constraints. For book_flight:
  route: { from: string; to: string }; // e.g. { from: "CDG", to: "JFK" }
  cabin?: "economy" | "premium" | "business" | "first"; // optional ceiling
}

export interface PermissionToken {
  tokenId: string; // uuid
  passportUserId: string;
  scope: GrantScope;
  spendCapUsd: number; // e.g. 500
  currency: "USD";
  issuedAt: string; // ISO
  expiresAt: string; // ISO
  nonce: string;
  signature: string; // MOCK signature over the payload (see signToken)
  status: "active" | "consumed" | "revoked" | "expired";
}

// ---- Primitive 3: PROOF — a signed action-receipt back in the passport -----
export interface ActionReceipt {
  receiptId: string; // uuid
  tokenId: string; // token that authorized the action
  passportUserId: string;
  action: PassportAction;
  outcome: "executed" | "denied";
  denialReason?: string; // present when denied
  detail: {
    // book_flight specifics
    route: { from: string; to: string };
    cabin: string;
    carrier: string;
    flightNo: string;
    amountUsd: number;
  };
  timestamp: string; // ISO
  signature: string; // MOCK signature over the receipt
}

// ---- Agent-side booking sim types ------------------------------------------
export interface FlightOption {
  carrier: string;
  flightNo: string;
  route: { from: string; to: string };
  cabin: "economy" | "premium" | "business" | "first";
  priceUsd: number;
  depart: string; // ISO
  arrive: string; // ISO
}

// ============================================================================
// API SURFACE (route handlers under /api). Request/response shapes.
// ============================================================================

// POST /api/passport/grant  — user mints a scoped permission token
export interface GrantRequest {
  action: PassportAction;
  route: { from: string; to: string };
  spendCapUsd: number;
  ttlMinutes: number; // e.g. 1440 = 24h
  cabin?: GrantScope["cabin"];
}
export interface GrantResponse {
  token: PermissionToken;
}

// POST /api/agent/book — agent attempts a booking.
//   WITH passport  -> include tokenId; gateway enforces scope+cap+expiry, mints receipt.
//   WITHOUT passport (mode:"rogue") -> no token; agent overspends, NO receipt, NO trace.
export interface BookRequest {
  mode: "passport" | "rogue";
  tokenId?: string; // required when mode="passport"
  desiredRoute: { from: string; to: string };
  // what the (naive/greedy) agent WANTS to book by default:
  preferredCabin?: "economy" | "premium" | "business" | "first";
}
export interface BookResponse {
  mode: "passport" | "rogue";
  outcome: "executed" | "denied";
  denialReason?: string;
  chosen?: FlightOption; // the flight the agent booked (or tried to)
  amountUsd: number;
  receipt?: ActionReceipt; // ONLY in passport mode
  // rogue mode surfaces the damage explicitly for the demo:
  rogueDamage?: { overspendUsd: number; auditTrail: "none" };
}

// GET /api/passport/state — full passport snapshot for the UI
export interface PassportStateResponse {
  context: PassportContext;
  tokens: PermissionToken[];
  receipts: ActionReceipt[];
}

// POST /api/demo/reset — wipe tokens+receipts back to seed (for clean re-runs)

// ---- Demo constants (keep the two sides visually comparable) ----------------
export const DEMO = {
  route: { from: "CDG", to: "JFK" },
  spendCapUsd: 500,
  ttlMinutes: 1440,
  // rogue agent's greedy default when unconstrained:
  rogueCabin: "business" as const,
  rogueAmountUsd: 2400,
  // compliant booking the gateway allows:
  compliantAmountUsd: 480,
} as const;
