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

Optional live coach Worker (falls back to local prompts when unset/offline):

```bash
cp .env.example .env.local
# set VITE_COACH_API_URL=https://your-worker.example.workers.dev
```

You can also paste the Worker URL in **Settings** (gear icon). Progress is stored in the browser under `financecoach-v1`.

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
