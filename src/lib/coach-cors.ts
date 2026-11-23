/** Shared CORS helpers for local /api/coach stub (mirrors Worker policy). */

const DEFAULT_ALLOWLIST = [
  "http://127.0.0.1:3000",
  "http://127.0.0.1:3847",
  "http://127.0.0.1:5173",
  "http://127.0.0.1:8080",
  "http://localhost:3000",
  "http://localhost:3847",
  "http://localhost:5173",
  "http://localhost:8080",
];

function getAllowedOrigins(): string[] {
  const raw = process.env.ALLOWED_ORIGINS || "";
  const fromEnv = raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  return fromEnv.length ? fromEnv : DEFAULT_ALLOWLIST;
}

function isLocalhostOrigin(origin: string): boolean {
  return /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin || "");
}

export function buildCorsHeaders(request: Request): Record<string, string> {
  const origin = request.headers.get("Origin") || "";
  const allowlist = getAllowedOrigins();
  const allowedOrigin =
    allowlist.includes(origin) || isLocalhostOrigin(origin)
      ? origin
      : allowlist[0] || "http://127.0.0.1:3847";

  return {
    "Access-Control-Allow-Origin": allowedOrigin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, X-FinanceCoach-Key",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}

export function assertCoachClientKey(request: Request): Response | null {
  const expected = process.env.COACH_CLIENT_KEY?.trim();
  // Local-dev bypass when the secret is not configured on this machine.
  if (!expected) return null;
  const provided = request.headers.get("X-FinanceCoach-Key") || "";
  if (provided === expected) return null;
  return new Response(JSON.stringify({ error: "Unauthorized" }), {
    status: 401,
    headers: {
      "Content-Type": "application/json",
      ...buildCorsHeaders(request),
    },
  });
}
