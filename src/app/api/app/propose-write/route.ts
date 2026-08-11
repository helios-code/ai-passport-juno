// POST /api/app/propose-write — an app proposes ONE memory write it learned.
// Nothing is written yet; the user validates via /api/passport/confirm-write.
import { NextResponse } from "next/server";
import type { ProposeWriteBody, ProposeWriteResponse, WriteProposal } from "@/lib/contract";
import { getGrant, addProposal } from "@/lib/store";
import { newId } from "@/lib/passport";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  let body: ProposeWriteBody;
  try {
    body = (await req.json()) as ProposeWriteBody;
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const { grantId, path, value, rationale } = body ?? {};

  const grant = getGrant(grantId);
  if (!grant) {
    return NextResponse.json({ error: "unknown_grant" }, { status: 404 });
  }
  if (grant.status !== "active") {
    return NextResponse.json({ error: "grant_not_active" }, { status: 409 });
  }
  if (typeof path !== "string" || !path) {
    return NextResponse.json({ error: "invalid_path" }, { status: 400 });
  }
  if (typeof value !== "string" || !value) {
    return NextResponse.json({ error: "invalid_value" }, { status: 400 });
  }
  if (typeof rationale !== "string" || !rationale) {
    return NextResponse.json({ error: "invalid_rationale" }, { status: 400 });
  }

  const proposal: WriteProposal = {
    proposalId: newId(),
    grantId,
    path,
    value,
    rationale,
    createdAt: new Date().toISOString(),
    status: "pending",
  };
  addProposal(proposal);

  const res: ProposeWriteResponse = { proposal };
  return NextResponse.json(res, { status: 201 });
}
