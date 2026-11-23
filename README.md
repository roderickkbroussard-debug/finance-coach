# FinanceCoach

Values-based money coaching for building habits around who you want to be with money — not just budgets and numbers.

This repo includes:

- A **web app** (Next.js) you can run in the browser
- An **iOS app** (SwiftUI + SwiftData) under `FinanceCoach/`

## Web app

### Requirements

- Node.js 20+

### Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3847](http://localhost:3847).

Coach defaults to the preview stub at `POST /api/coach` (CORS allowlist + optional
`X-FinanceCoach-Key`). Offline/client fallback still applies if the request fails.

Deploy the Cloudflare Worker when you have account auth:

```bash
cd workers/coach
npx wrangler login
npx wrangler secret put OPENAI_API_KEY
npx wrangler secret put COACH_CLIENT_KEY
npx wrangler deploy
```

Then paste the Worker URL + client key in **Settings**. Progress is stored under `financecoach-v1`.

### Features

1. **Onboarding** — value → identity → first goal (unchanged).
2. **Home** — goals, bucket balances, **+ New Goal**, countdown on goal cards/detail.
3. **Split** — 3-bucket payout splitter (W-2 / side-hustle / storefront) with history.
4. **Habits** — streaks + **+ New Habit** + longest streak.
5. **Coach** — interactive chat to Worker API with offline/local fallback + advice disclaimer.
6. **Settings** — Export JSON, Import JSON, Export CSV ledger, Coach API URL.

### Payout math

| Income | Allocation |
|--------|------------|
| W-2 Paycheck | 100% → Personal Safe-to-Spend |
| Side-Hustle / Storefront | Net = Gross − Direct Costs; **28% of Net** → Tax Vault (Locked); **12% of Gross** → Business Ops; remainder → Personal (or a chosen Goal) |

### Coach Worker contract

`POST` JSON body:

```json
{
  "question": "string",
  "summary": {
    "identityValue": "Security",
    "identityStatement": "I am someone who [redacted identity]",
    "personalBalance": 0,
    "opsBalance": 0,
    "taxVaultBalance": 0,
    "goals": [],
    "habits": []
  }
}
```

Expected JSON response: `{ "reply": "..." }` (or `{ "message": "..." }`).

## iOS app

Open `FinanceCoach.xcodeproj` in Xcode 15+ (iOS 17+) and run on a simulator or device. Export JSON from the web app when you are ready to migrate data.

See **[docs/ios-handoff.md](docs/ios-handoff.md)** for the `financecoach-v1` schema, Split math, Coach Worker contract, and remaining Mac-only items (StoreKit 2, Vision OCR, CloudKit).
