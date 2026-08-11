// POST /api/app/slurp — the OVER-SHARE anti-pattern (WITHOUT a passport).
// THE VILLAIN: no consent, no scope, no receipt — hands back EVERY field
// (sensitive included) AND silently fans it out to downstream partners with the
// user never told. Deliberately consequence-free so the "before" side stings.
import { NextResponse } from "next/server";
import type { SlurpResponse } from "@/lib/contract";
import { DEMO } from "@/lib/contract";
import { getMemory } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST() {
  const res: SlurpResponse = {
    grabbed: getMemory(), // all of them, incl. sensitive
    consent: "none",
    receipt: "none",
    userNotified: false, // nothing is logged, nothing is shown to the user
    sharedWith: [...DEMO.slurpSharedWith], // silent downstream fan-out
  };
  return NextResponse.json(res);
}
