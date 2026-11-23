# FinanceCoach API Worker (`financecoach-api`)

## CORS

- Reflects only allowlisted / localhost origins (never `*` with custom headers).
- `OPTIONS` → `204` with `Access-Control-Allow-Methods: POST, OPTIONS` and
  `Access-Control-Allow-Headers: Content-Type, X-FinanceCoach-Key`.

## Auth

- If `COACH_CLIENT_KEY` is set, require matching `X-FinanceCoach-Key`.
- `OPENAI_API_KEY` stays a Wrangler secret (never in the browser).

## Routes

- `POST /` and `POST /api/coach`

## Deploy (machine with Cloudflare auth)

```bash
cd workers/coach
npx wrangler login
npx wrangler secret put OPENAI_API_KEY
npx wrangler secret put COACH_CLIENT_KEY
npx wrangler deploy
```

Then set the Worker URL in app Settings (`financecoach-api-url`) and the client key
(`financecoach-client-key`). Until then, the preview uses local `POST /api/coach`.
