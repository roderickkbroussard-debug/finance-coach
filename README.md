# FinanceCoach

An iOS app that helps you build money habits around your core values — not just budgets and numbers.

FinanceCoach walks you through a short onboarding (value → identity → first goal), then keeps you focused with a daily plan, habit streaks, and a simple coach prompt tied to who you say you are with money.

## Requirements

- macOS with Xcode 15 or later
- iOS 17.0+ (SwiftData)

## Open & run

1. Open `FinanceCoach.xcodeproj` in Xcode.
2. Select an iPhone simulator (or a connected device).
3. Press **Run** (⌘R).

If you use a physical device, set your **Team** under the FinanceCoach target → Signing & Capabilities.

## What’s inside

| Area | What it does |
|------|----------------|
| **Onboarding** | Pick a core value (Security, Freedom, Generosity, Growth), write an identity statement (“I am someone who…”), and create your first goal. |
| **Home** | Identity reminder, goal progress, and the next micro-action for each goal. Tap a goal to add money or edit your if-then plan. |
| **Habits** | Check off daily money habits and track streaks. |
| **Coach** | One focused message linking your identity to today’s next action. |

## Project layout

```
FinanceCoach/
├── FinanceCoachApp.swift      # App entry + SwiftData container
├── Models/                    # UserProfile, FinanceGoal, MoneyHabit, enums
├── Views/                     # Onboarding, tabs, dashboard, habits, coach
└── Assets.xcassets
FinanceCoach.xcodeproj/
```

Data is stored on-device with **SwiftData** (`UserProfile`, `FinanceGoal`, `MoneyHabit`).
