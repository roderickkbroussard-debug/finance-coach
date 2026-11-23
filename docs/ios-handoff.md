# FinanceCoach — Pre-Mac / iOS Handoff Spec

Repo: `roderick-broussard/finance-coach`  
Browser store key: **`financecoach-v1`**  
Default Coach path on web: **`POST /api/coach`** (preview stub).  
Optional Cloudflare Worker URL goes in Settings (`financecoach-api-url`); if that host fails (expired temp Workers account, bot challenge, etc.), the web client retries `/api/coach` before the offline template.

This document is the contract for importing web backups into a future SwiftUI + SwiftData iOS app and for keeping Split / Coach behavior identical across platforms.

---

## 1. `financecoach-v1` JSON schema

Export writes the raw object stored under `localStorage["financecoach-v1"]`.  
Import accepts either that object or a wrapper `{ "version": 1, "exportedAt": "...", "data": { ... } }`.

### Top-level `AppState`

| Field | Type | Notes |
|-------|------|--------|
| `profile` | `UserProfile` | Onboarding + identity |
| `goals` | `FinanceGoal[]` | Savings goals |
| `habits` | `MoneyHabit[]` | Daily habits + streaks |
| `personalBalance` | `number` | Personal Safe-to-Spend bucket |
| `opsBalance` | `number` | Business Ops bucket |
| `taxVaultBalance` | `number` | Locked tax reserve (never treat as spendable) |
| `payoutHistory` | `PayoutRecord[]` | Newest-first ledger (capped ~200 in web) |
| `settings` | `{ coachApiUrl: string }` | Optional; Coach URL may also live in `financecoach-api-url` |

### `profile` (`UserProfile`)

```json
{
  "selectedValue": "Security",
  "identityStatement": "plans ahead and builds financial security",
  "hasCompletedOnboarding": true
}
```

`selectedValue` is one of: `Security` | `Freedom` | `Generosity` | `Growth`.

### `goals[]` (`FinanceGoal`)

```json
{
  "id": "uuid",
  "title": "Emergency Fund",
  "targetAmount": 5000,
  "currentAmount": 50,
  "targetDate": "2026-02-20T00:00:00.000Z",
  "valuesTag": "Security",
  "status": "active",
  "streakDays": 0,
  "nextMicroAction": "Transfer $25",
  "implementationIntention": "If it is morning, then I open FinanceCoach…",
  "ownerIdentityStatement": "plans ahead…"
}
```

- `targetAmount` may be `null` (no dollar target).
- `status`: `active` | `paused` | `completed`.
- Progress (derived, not stored): `min(1, max(0, currentAmount / targetAmount))` when target &gt; 0.

### `habits[]` (`MoneyHabit`)

```json
{
  "id": "uuid",
  "name": "Check my next money action",
  "cue": "After I wake up",
  "currentStreak": 1,
  "longestStreak": 1,
  "lastCompleted": "2026-11-23T04:00:00.000Z",
  "isActive": true
}
```

- “Completed today” is derived from calendar-day equality on `lastCompleted`.

### `payoutHistory[]` (`PayoutRecord`)

```json
{
  "id": "uuid",
  "createdAt": "2026-11-23T04:00:00.000Z",
  "incomeType": "side_hustle",
  "grossAmount": 1000,
  "directCosts": 100,
  "personal": 528,
  "ops": 120,
  "taxVault": 252,
  "destination": "personal",
  "destinationLabel": "Personal Safe-to-Spend"
}
```

- `incomeType`: `w2` | `side_hustle` | `storefront`.
- `destination`: `"personal"` or a goal `id`.

### Related localStorage keys (web only)

| Key | Purpose |
|-----|---------|
| `financecoach-v1` | Full app state (above) |
| `financecoach-api-url` | Coach endpoint override |
| `financecoach-client-key` | Value sent as `X-FinanceCoach-Key` |

SwiftData models should map 1:1 to `UserProfile`, `FinanceGoal`, `MoneyHabit`, bucket balances, and `PayoutRecord`. Prefer importing the JSON backup over scraping UI.

---

## 2. Three-bucket payout split rules

Shared by web Split tab and any future iOS Split screen.

| Income type | Allocation |
|-------------|------------|
| **W-2 Paycheck** (`w2`) | **100%** → Personal Safe-to-Spend. Direct costs ignored / treated as 0. Ops = 0, Tax Vault = 0. |
| **Side-Hustle / Trade** (`side_hustle`) or **Storefront** (`storefront`) | `Net = Gross − Direct Costs` (costs clamped to `[0, Gross]`). **Tax Vault** = `28% × Net`. **Business Ops** = `12% × Gross`. **Personal** = `max(0, Net − TaxVault − Ops)`. |

Personal share may be routed to **Personal Safe-to-Spend** or added to a chosen **Goal** `currentAmount` (Ops + Tax Vault always credit their buckets).

Amounts are rounded to cents (`round(n * 100) / 100`) on web.

**Invariant:** Tax Vault funds are locked — Coach and UI must never treat `taxVaultBalance` as available spending money.

---

## 3. Live Coach Worker contract

### Endpoint

- Local / published web preview stub (no Cloudflare required):  
  `POST /api/coach` on the Next.js app (same JSON contract).
- Deployed Worker (`workers/coach`, name `financecoach-api`):  
  `POST /` and `POST /api/coach` on your `*.workers.dev` (or custom) host after `wrangler deploy`.  
  Do not rely on temporary Wrangler preview accounts for production.

### Headers

| Header | Required when | Notes |
|--------|---------------|--------|
| `Content-Type: application/json` | Always | |
| `X-FinanceCoach-Key` | When server has `COACH_CLIENT_KEY` | Must match secret; omitted OK in local-dev when secret unset |
| `Origin` | Browser | CORS reflects allowlisted / localhost origins (not `*`) |

Preflight: `OPTIONS` → `204` with  
`Access-Control-Allow-Methods: POST, OPTIONS` and  
`Access-Control-Allow-Headers: Content-Type, X-FinanceCoach-Key`.

### Request body

```json
{
  "question": "How should I protect my tax vault this week?",
  "summary": { "...anonymized..." },
  "snapshot": { "...same as summary preferred..." }
}
```

Also accepted: `userMessage` (alias for question), `ledgerSnapshot` (alias for snapshot).

**Anonymized snapshot** (web builds via `buildAnonymizedSummary`):

```json
{
  "identityValue": "Security",
  "identityStatement": "I am someone who [redacted identity]",
  "personalBalance": 528,
  "opsBalance": 120,
  "taxVaultBalance": 252,
  "goals": [
    {
      "title": "Emergency Fund",
      "progress": 0.05,
      "daysLeft": 84,
      "nextMicroAction": "Transfer $25"
    }
  ],
  "habits": [
    {
      "name": "Check my next money action",
      "currentStreak": 1,
      "longestStreak": 1,
      "completedToday": true
    }
  ]
}
```

Do **not** send raw identity prose or PII beyond what’s already redacted.

### Response

```json
{ "reply": "…coaching text…", "source": "optional" }
```

Also accepted by clients: `{ "message": "…" }`.

### Client fallback

If offline, non-OK response, or missing endpoint, the web Coach uses the **local string-template** generator (`localCoachReply`) and labels the bubble “Offline / local fallback”.

### Advice disclaimer (always)

Responses and UI footers must include:

> Cash-flow planning guidance only—not licensed financial, tax, or legal advice.

Worker system prompt (OpenAI path) also ends with that line. `OPENAI_API_KEY` stays a Wrangler secret — never ship it in the iOS binary or web bundle.

### Deploy (Mac / CI with Cloudflare auth)

```bash
cd workers/coach
npx wrangler login
npx wrangler secret put OPENAI_API_KEY
npx wrangler secret put COACH_CLIENT_KEY
npx wrangler deploy
```

---

## 4. Remaining native iOS-only work (Mac + Xcode)

Existing SwiftUI + SwiftData scaffold under `FinanceCoach/` covers onboarding, goals, habits, and a static coach. After importing `financecoach-v1` JSON, build these on a Mac:

| Item | Why it’s Mac/native |
|------|---------------------|
| **StoreKit 2 subscriptions** | Apple IAP / entitlements; requires Xcode + App Store Connect |
| **Apple Vision receipt OCR** | On-device Vision framework for receipt → Split inputs |
| **SwiftData ↔ CloudKit sync** | Multi-device sync of the same schema; entitlements + CloudKit container |

Also on Mac: wire Coach `URLSession` to the Worker with `X-FinanceCoach-Key`, map buckets/history into SwiftData, and keep Tax Vault non-spendable in UI copy.

---

## 5. Baseline backup checklist

1. Complete onboarding + at least one Split payout on web.  
2. **Settings → Export JSON Backup** → keep as migration seed for iOS.  
3. **Export CSV** → verifies `payoutHistory` (union of keys across rows).  
4. **Import JSON** → confirm UI reloads via `onStateImported` / `reloadFromStorage`.  
5. Coach prompt with Worker or `/api/coach` → “Live API” reply + disclaimer.

Cash-flow planning guidance only—not licensed financial, tax, or legal advice.
