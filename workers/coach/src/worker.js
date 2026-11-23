const SYSTEM_PROMPT = `
You are Finance Coach, a direct cash-flow and tax-reserve assistant for hybrid W-2, trade/service, and storefront earners.
Rules:
1. Lead with a concrete dollar action or answer in the first sentence.
2. Never count Tax Vault funds as available to spend.
3. Flag margins or buffers that look tight based on the provided snapshot.
4. Keep responses concise (under 140 words, bullets or short lines).
5. End with: "Cash-flow planning guidance only—not licensed financial, tax, or legal advice."
`;

function getAllowedOrigins(env) {
  const raw = env.ALLOWED_ORIGINS || "";
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

function isLocalhostOrigin(origin) {
  return /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin || "");
}

function buildCorsHeaders(request, env) {
  const origin = request.headers.get("Origin") || "";
  const allowlist = getAllowedOrigins(env);
  const allowedOrigin =
    allowlist.includes(origin) || isLocalhostOrigin(origin)
      ? origin
      : allowlist[0] || "http://127.0.0.1:5173";
  return {
    "Access-Control-Allow-Origin": allowedOrigin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, X-FinanceCoach-Key",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}

export default {
  async fetch(request, env) {
    const corsHeaders = buildCorsHeaders(request, env);
    const url = new URL(request.url);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    if (request.method !== "POST") {
      return new Response(JSON.stringify({ error: "Method not allowed" }), {
        status: 405,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (url.pathname !== "/" && url.pathname !== "/api/coach") {
      return new Response(JSON.stringify({ error: "Not found" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (env.COACH_CLIENT_KEY) {
      const providedKey = request.headers.get("X-FinanceCoach-Key") || "";
      if (providedKey !== env.COACH_CLIENT_KEY) {
        return new Response(JSON.stringify({ error: "Unauthorized" }), {
          status: 401,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }

    if (!env.OPENAI_API_KEY) {
      return new Response(
        JSON.stringify({ error: "Missing OPENAI_API_KEY secret on Worker" }),
        {
          status: 503,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    try {
      const body = await request.json();
      const question = String(body?.question ?? body?.userMessage ?? "").trim();
      const snapshot =
        body?.snapshot ?? body?.ledgerSnapshot ?? body?.summary ?? {};
      if (!question) {
        return new Response(JSON.stringify({ error: "Question is required" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const upstream = await fetch(
        "https://api.openai.com/v1/chat/completions",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${env.OPENAI_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: env.OPENAI_MODEL || "gpt-4o-mini",
            temperature: 0.2,
            max_tokens: 280,
            messages: [
              { role: "system", content: SYSTEM_PROMPT },
              {
                role: "user",
                content: `SNAPSHOT:\n${JSON.stringify(snapshot)}\n\nQUESTION:\n${question}`,
              },
            ],
          }),
        }
      );

      if (!upstream.ok) {
        return new Response(
          JSON.stringify({ error: "Upstream model request failed" }),
          {
            status: 502,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      }

      const data = await upstream.json();
      const reply =
        data?.choices?.[0]?.message?.content?.trim() ||
        "No coaching response returned. Cash-flow planning guidance only—not licensed financial, tax, or legal advice.";

      return new Response(JSON.stringify({ reply }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    } catch {
      return new Response(JSON.stringify({ error: "Invalid request payload" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
  },
};
