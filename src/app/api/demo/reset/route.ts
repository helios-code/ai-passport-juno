// POST /api/demo/reset — wipe requests/grants/proposals/receipts + any writes
// back to seed (re-seeds Aria's pending request so the UI has a gate to show).
import { NextResponse } from "next/server";
import { reset } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST() {
  reset();
  return NextResponse.json({ ok: true });
}
