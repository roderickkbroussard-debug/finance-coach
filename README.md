# FinanceCoach

Values-based money coaching for building habits around who you want to be with money — not just budgets and numbers.

This repo includes:

- A **web app** (Next.js) you can run in the browser
- An **iOS app** (SwiftUI + SwiftData) under `FinanceCoach/`

Both share the same flow: pick a core value, write an identity statement, set a first goal, then use Home / Habits / Coach to stay on track.

## Web app

### Requirements

- Node.js 20+

### Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3847](http://localhost:3847).

Progress is stored in your browser (`localStorage`). Clearing site data resets onboarding.

### What you can do

1. **Onboarding** — choose Security / Freedom / Generosity / Growth, write “I am someone who…”, create a first goal.
2. **Home** — see your identity, goal progress, and next micro-action; open a goal to add money or edit your if-then plan.
3. **Habits** — check off daily money habits and track streaks.
4. **Coach** — one focused prompt linking your identity to today’s next action.

## iOS app

Open `FinanceCoach.xcodeproj` in Xcode 15+ (iOS 17+) and run on a simulator or device. Data is stored on-device with SwiftData.
