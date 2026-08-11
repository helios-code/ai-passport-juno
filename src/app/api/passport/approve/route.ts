// POST /api/passport/approve — user approves an access request PER-FIELD.
// Mints a scoped grant, resolves ONLY the approved fields into a scoped JSON,
// and logs each resolved read into a signed receipt.
import { NextResponse } from "next/server";
import type {
  ApproveBody,
  ApproveResponse,
  ContextGrant,
  ScopedContext,
  ReceiptEntry,
  AccessReceipt,
} from "@/lib/contract";
import { getRequest, getField, addGrant, addReceipt } from "@/lib/store";
import { signGrant, signReceipt, newId, expiryFor } from "@/lib/passport";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DURATIONS = ["session", "24h", "persistent"] as const;

export async function POST(req: Request) {
  let body: ApproveBody;
  try {
    body = (await req.json()) as ApproveBody;
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const { requestId, approvedFields, duration } = body ?? {};

  const request = getRequest(requestId);
  if (!request) {
    return NextResponse.json({ error: "unknown_request" }, { status: 404 });
  }
  if (request.status !== "pending") {
    return NextResponse.json({ error: "request_already_decided" }, { status: 409 });
  }
  if (!Array.isArray(approvedFields)) {
    return NextResponse.json({ error: "invalid_approved_fields" }, { status: 400 });
  }
  if (!DURATIONS.includes(duration)) {
    return NextResponse.json({ error: "invalid_duration" }, { status: 400 });
  }

  // The user can only approve fields the app actually requested (subset guard).
  const allowed = approvedFields.filter((f) => request.reads.includes(f));

  // Per-field denial: user approved nothing -> request denied, no grant/receipt.
  if (allowed.length === 0) {
    request.status = "denied";
    return NextResponse.json({ error: "no_fields_approved" }, { status: 400 });
  }

  const now = Date.now();
  const nowIso = new Date(now).toISOString();

  const grant: ContextGrant = {
    grantId: newId(),
    appId: request.appId,
    appName: request.appName,
    approvedFields: allowed,
    purpose: request.purpose,
    duration,
    issuedAt: nowIso,
    expiresAt: expiryFor(duration, now),
    signature: "",
    status: "active",
  };
  grant.signature = signGrant(grant);
  addGrant(grant);

  // Resolve ONLY the approved fields (skip any the passport doesn't hold).
  const scoped: ScopedContext = {};
  const entries: ReceiptEntry[] = [];
  for (const path of allowed) {
    const field = getField(path);
    if (!field) continue;
    scoped[path] = field.value;
    entries.push({ kind: "read", path, value: field.value, timestamp: nowIso });
  }

  const receipt: AccessReceipt = {
    receiptId: newId(),
    grantId: grant.grantId,
    appName: grant.appName,
    purpose: grant.purpose,
    duration: grant.duration,
    entries,
    signature: "",
    createdAt: nowIso,
  };
  receipt.signature = signReceipt(receipt);
  addReceipt(receipt);

  request.status = "approved";

  const res: ApproveResponse = { grant, scoped, receipt };
  return NextResponse.json(res, { status: 201 });
}
