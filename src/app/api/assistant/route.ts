import { NextResponse } from "next/server";

import { generateAssistantResponse } from "@/lib/ai/engine";
import { sanitizeAssistantRequest } from "@/lib/ai/sanitize";

const MAX_BODY_BYTES = 40_000;

/**
 * Local simulated assistant. Does not call an external model and does not
 * require an API key. Request bodies are not logged.
 */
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

  const payload = sanitizeAssistantRequest(parsed);
  const response = generateAssistantResponse(payload);
  return NextResponse.json(response);
}
