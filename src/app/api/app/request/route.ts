// POST /api/app/request — an app asks the passport for specific fields.
import { NextResponse } from "next/server";
import type { AppRequestBody, AppRequestResponse, AccessRequest } from "@/lib/contract";
import { addRequest } from "@/lib/store";
import { newId } from "@/lib/passport";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DURATIONS = ["session", "24h", "persistent"] as const;

export async function POST(req: Request) {
  let body: AppRequestBody;
  try {
    body = (await req.json()) as AppRequestBody;
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const { appId, appName, appIcon, reads, purpose, duration } = body ?? {};

  if (typeof appId !== "string" || !appId) {
    return NextResponse.json({ error: "invalid_app_id" }, { status: 400 });
  }
  if (typeof appName !== "string" || !appName) {
    return NextResponse.json({ error: "invalid_app_name" }, { status: 400 });
  }
  if (!Array.isArray(reads) || reads.length === 0 || !reads.every((r) => typeof r === "string")) {
    return NextResponse.json({ error: "invalid_reads" }, { status: 400 });
  }
  if (typeof purpose !== "string" || !purpose) {
    return NextResponse.json({ error: "invalid_purpose" }, { status: 400 });
  }
  if (!DURATIONS.includes(duration)) {
    return NextResponse.json({ error: "invalid_duration" }, { status: 400 });
  }

  const request: AccessRequest = {
    requestId: newId(),
    appId,
    appName,
    appIcon,
    reads: [...reads],
    purpose,
    duration,
    createdAt: new Date().toISOString(),
    status: "pending",
  };
  addRequest(request);

  const res: AppRequestResponse = { request };
  return NextResponse.json(res, { status: 201 });
}
