// POST /api/passport/revoke — user kills an active grant (control primitive).
// The grant flips to "revoked"; its receipt keeps every field populated so the
// frontend still renders a real, provable artifact of what was shared.
import { NextResponse } from "next/server";
import type { RevokeBody, RevokeResponse } from "@/lib/contract";
import { getGrant } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  let body: RevokeBody;
  try {
    body = (await req.json()) as RevokeBody;
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const grant = getGrant(body?.grantId);
  if (!grant) {
    return NextResponse.json({ error: "unknown_grant" }, { status: 404 });
  }

  grant.status = "revoked";

  const res: RevokeResponse = { grant };
  return NextResponse.json(res);
}
