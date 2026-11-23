import { NextResponse } from "next/server";
import { buildLiveCoachReply } from "@/lib/coach-server";
import { assertCoachClientKey, buildCorsHeaders } from "@/lib/coach-cors";
import type { AnonymizedSummary } from "@/lib/types";

export const runtime = "nodejs";

type CoachBody = {
  question?: string;
  userMessage?: string;
  summary?: AnonymizedSummary;
  snapshot?: AnonymizedSummary;
  ledgerSnapshot?: AnonymizedSummary;
};

export async function OPTIONS(request: Request) {
  return new NextResponse(null, {
    status: 204,
    headers: buildCorsHeaders(request),
  });
}

export async function POST(request: Request) {
  const cors = buildCorsHeaders(request);
  const unauthorized = assertCoachClientKey(request);
  if (unauthorized) return unauthorized;

  let body: CoachBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload" },
      { status: 400, headers: cors }
    );
  }

  const question = String(body.question ?? body.userMessage ?? "").trim();
  const snapshot =
    body.snapshot ?? body.ledgerSnapshot ?? body.summary ?? ({} as AnonymizedSummary);

  if (!question) {
    return NextResponse.json(
      { error: "Question is required" },
      { status: 400, headers: cors }
    );
  }

  // Optional: forward to Cloudflare Worker when COACH_API_URL is bound.
  const upstream = process.env.COACH_API_URL?.trim() || "";
  if (upstream) {
    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      const key =
        request.headers.get("X-FinanceCoach-Key") ||
        process.env.COACH_CLIENT_KEY ||
        "";
      if (key) headers["X-FinanceCoach-Key"] = key;

      const res = await fetch(upstream.replace(/\/$/, ""), {
        method: "POST",
        headers,
        body: JSON.stringify({
          question,
          snapshot,
          summary: snapshot,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { reply?: string; message?: string };
        const text = (data.reply || data.message || "").trim();
        if (text) {
          return NextResponse.json(
            { reply: text, source: "upstream-worker" },
            { headers: cors }
          );
        }
      }
    } catch {
      // fall through to local stub
    }
  }

  // Preview stub: same contract as Worker, no OpenAI required on this machine.
  const reply = buildLiveCoachReply(question, snapshot);
  return NextResponse.json(
    { reply, source: "preview-stub" },
    { headers: cors }
  );
}
