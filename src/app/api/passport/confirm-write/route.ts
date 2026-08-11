// POST /api/passport/confirm-write — user validates (or rejects) a proposed
// write. On accept: apply it to memory and append a signed write entry to the
// grant's receipt. On reject: mark rejected, touch nothing.
import { NextResponse } from "next/server";
import type { ConfirmWriteBody, ConfirmWriteResponse, ReceiptEntry } from "@/lib/contract";
import { getProposal, writeField, getReceiptByGrant } from "@/lib/store";
import { signReceipt } from "@/lib/passport";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  let body: ConfirmWriteBody;
  try {
    body = (await req.json()) as ConfirmWriteBody;
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const { proposalId, accept } = body ?? {};

  const proposal = getProposal(proposalId);
  if (!proposal) {
    return NextResponse.json({ error: "unknown_proposal" }, { status: 404 });
  }
  if (proposal.status !== "pending") {
    return NextResponse.json({ error: "proposal_already_decided" }, { status: 409 });
  }
  if (typeof accept !== "boolean") {
    return NextResponse.json({ error: "invalid_accept" }, { status: 400 });
  }

  if (!accept) {
    proposal.status = "rejected";
    const res: ConfirmWriteResponse = { proposal, receipt: null };
    return NextResponse.json(res);
  }

  // Apply the write, then append a write entry to the grant's receipt + re-sign.
  writeField(proposal.path, proposal.value);
  proposal.status = "accepted";

  const receipt = getReceiptByGrant(proposal.grantId);
  if (receipt) {
    const entry: ReceiptEntry = {
      kind: "write",
      path: proposal.path,
      value: proposal.value,
      timestamp: new Date().toISOString(),
    };
    receipt.entries.push(entry);
    receipt.signature = signReceipt(receipt);
  }

  const res: ConfirmWriteResponse = { proposal, receipt: receipt ?? null };
  return NextResponse.json(res);
}
