export type GoalStatus = "active" | "paused" | "completed";

export type CoreValueId = "Security" | "Freedom" | "Generosity" | "Growth";

export interface CoreValue {
  id: CoreValueId;
  blurb: string;
  icon: "shield" | "bird" | "heart" | "leaf";
}

export const CORE_VALUES: CoreValue[] = [
  {
    id: "Security",
    blurb: "Peace of mind and protection",
    icon: "shield",
  },
  {
    id: "Freedom",
    blurb: "Options and independence",
    icon: "bird",
  },
  {
    id: "Generosity",
    blurb: "Give and support others",
    icon: "heart",
  },
  {
    id: "Growth",
    blurb: "Build and improve over time",
    icon: "leaf",
  },
];

export interface UserProfile {
  selectedValue: string;
  identityStatement: string;
  hasCompletedOnboarding: boolean;
}

export interface FinanceGoal {
  id: string;
  title: string;
  targetAmount: number | null;
  currentAmount: number;
  targetDate: string;
  valuesTag: string;
  status: GoalStatus;
  streakDays: number;
  nextMicroAction: string;
  implementationIntention: string;
  ownerIdentityStatement: string;
}

export interface MoneyHabit {
  id: string;
  name: string;
  cue: string;
  currentStreak: number;
  longestStreak: number;
  lastCompleted: string | null;
  isActive: boolean;
}

export interface AppState {
  profile: UserProfile;
  goals: FinanceGoal[];
  habits: MoneyHabit[];
}

export function goalProgress(goal: FinanceGoal): number {
  if (!goal.targetAmount || goal.targetAmount <= 0) return 0;
  return Math.min(1, Math.max(0, goal.currentAmount / goal.targetAmount));
}

export function isCompletedToday(habit: MoneyHabit): boolean {
  if (!habit.lastCompleted) return false;
  const last = new Date(habit.lastCompleted);
  const now = new Date();
  return (
    last.getFullYear() === now.getFullYear() &&
    last.getMonth() === now.getMonth() &&
    last.getDate() === now.getDate()
  );
}

export function createGoal(
  title: string,
  targetAmount: number | null,
  valuesTag: string,
  identity: string
): FinanceGoal {
  const target = new Date();
  target.setDate(target.getDate() + 90);
  return {
    id: crypto.randomUUID(),
    title,
    targetAmount,
    currentAmount: 0,
    targetDate: target.toISOString(),
    valuesTag,
    status: "active",
    streakDays: 0,
    nextMicroAction: "Open the app tomorrow and review this goal",
    implementationIntention:
      "If it is morning, then I open FinanceCoach and check my next action",
    ownerIdentityStatement: identity,
  };
}

export function createHabit(name: string, cue: string): MoneyHabit {
  return {
    id: crypto.randomUUID(),
    name,
    cue,
    currentStreak: 0,
    longestStreak: 0,
    lastCompleted: null,
    isActive: true,
  };
}

export const defaultState = (): AppState => ({
  profile: {
    selectedValue: "",
    identityStatement: "",
    hasCompletedOnboarding: false,
  },
  goals: [],
  habits: [],
});
