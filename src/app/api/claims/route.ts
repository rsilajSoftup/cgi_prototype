import { NextResponse } from "next/server";

import { getClaimByReference, insertClaim } from "@/lib/db/sqlite";

const MAX_BODY_BYTES = 80_000;

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

export async function POST(request: Request) {
  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) {
    return NextResponse.json({ error: "payload-too-large" }, { status: 413 });
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw) as unknown;
  } catch {
    return NextResponse.json({ error: "invalid-json" }, { status: 400 });
  }

  const body = asRecord(parsed);
  const reference = typeof body?.reference === "string" ? body.reference.trim() : "";
  const submittedOn = typeof body?.submittedOn === "string" ? body.submittedOn.trim() : "";
  if (!reference || !submittedOn) {
    return NextResponse.json({ error: "missing-fields" }, { status: 400 });
  }

  try {
    const saved = insertClaim({
      reference,
      submittedOn,
      payload: body?.values ?? {},
    });
    return NextResponse.json({ ok: true, ...saved });
  } catch {
    return NextResponse.json({ error: "save-failed" }, { status: 500 });
  }
}

export async function GET(request: Request) {
  const reference = new URL(request.url).searchParams.get("reference")?.trim() ?? "";
  if (!reference) {
    return NextResponse.json({ error: "missing-reference" }, { status: 400 });
  }

  const claim = getClaimByReference(reference);
  if (!claim) {
    return NextResponse.json({ error: "not-found" }, { status: 404 });
  }

  return NextResponse.json({
    ok: true,
    id: claim.id,
    reference: claim.reference,
    submittedOn: claim.submittedOn,
  });
}
