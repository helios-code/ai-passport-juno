// GET /api/passport/state — full passport snapshot for the UI.
import { NextResponse } from "next/server";
import type { PassportStateResponse } from "@/lib/contract";
import {
  getIdentity,
  getMemory,
  getRequests,
  getGrants,
  getProposals,
  getReceipts,
} from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const res: PassportStateResponse = {
    identity: getIdentity(),
    memory: getMemory(),
    requests: getRequests(),
    grants: getGrants(),
    proposals: getProposals(),
    receipts: getReceipts(),
  };
  return NextResponse.json(res);
}
