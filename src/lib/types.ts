export type GoalStatus = "active" | "paused" | "completed";

export type CoreValueId = "Security" | "Freedom" | "Generosity" | "Growth";

export type IncomeType =
  | "w2"
  | "side_hustle"
  | "storefront";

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

export const INCOME_TYPE_LABELS: Record<IncomeType, string> = {
  w2: "W-2 Paycheck",
  side_hustle: "Side-Hustle / Trade Job",
  storefront: "Storefront Payout",
};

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

export interface PayoutSplit {
  personal: number;
  ops: number;
  taxVault: number;
  netProfit: number;
}

export interface PayoutRecord {
  id: string;
  createdAt: string;
  incomeType: IncomeType;
  grossAmount: number;
  directCosts: number;
  personal: number;
  ops: number;
  taxVault: number;
  destination: "personal" | string; // "personal" or goal id
  destinationLabel: string;
}

export interface AppSettings {
  coachApiUrl: string;
}

export interface AppState {
  profile: UserProfile;
  goals: FinanceGoal[];
  habits: MoneyHabit[];
  personalBalance: number;
  opsBalance: number;
  taxVaultBalance: number;
  payoutHistory: PayoutRecord[];
  settings: AppSettings;
}

export function goalProgress(goal: FinanceGoal): number {
  if (!goal.targetAmount || goal.targetAmount <= 0) return 0;
  return Math.min(1, Math.max(0, goal.currentAmount / goal.targetAmount));
}

export function daysLeft(targetDate: string): number {
  const target = new Date(targetDate);
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const end = new Date(
    target.getFullYear(),
    target.getMonth(),
    target.getDate()
  );
  return Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
}

export function formatDaysLeft(targetDate: string): string {
  const days = daysLeft(targetDate);
  if (days > 1) return `${days} days left`;
  if (days === 1) return "1 day left";
  if (days === 0) return "Due today";
  if (days === -1) return "1 day overdue";
  return `${Math.abs(days)} days overdue`;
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
  identity: string,
  targetDate?: string
): FinanceGoal {
  const target = targetDate
    ? new Date(targetDate)
    : (() => {
        const d = new Date();
        d.setDate(d.getDate() + 90);
        return d;
      })();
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

/** W-2: 100% personal. Business: tax 28% of net, ops 12% of gross, rest personal. */
export function calculatePayoutSplit(
  incomeType: IncomeType,
  grossAmount: number,
  directCosts: number
): PayoutSplit {
  const gross = Math.max(0, grossAmount);
  const costs = Math.max(0, Math.min(directCosts, gross));

  if (incomeType === "w2") {
    return {
      personal: roundMoney(gross),
      ops: 0,
      taxVault: 0,
      netProfit: roundMoney(gross),
    };
  }

  const netProfit = roundMoney(gross - costs);
  const taxVault = roundMoney(netProfit * 0.28);
  const ops = roundMoney(gross * 0.12);
  const personal = roundMoney(Math.max(0, netProfit - taxVault - ops));

  return { personal, ops, taxVault, netProfit };
}

function roundMoney(n: number): number {
  return Math.round(n * 100) / 100;
}

export function defaultState(): AppState {
  return {
    profile: {
      selectedValue: "",
      identityStatement: "",
      hasCompletedOnboarding: false,
    },
    goals: [],
    habits: [],
    personalBalance: 0,
    opsBalance: 0,
    taxVaultBalance: 0,
    payoutHistory: [],
    settings: {
      coachApiUrl: "",
    },
  };
}

/** Migrate older financecoach-v1 payloads that lack bucket fields. */
export function normalizeState(raw: unknown): AppState {
  const base = defaultState();
  if (!raw || typeof raw !== "object") return base;
  const data = raw as Partial<AppState>;
  return {
    ...base,
    ...data,
    profile: { ...base.profile, ...(data.profile ?? {}) },
    goals: Array.isArray(data.goals) ? data.goals : [],
    habits: Array.isArray(data.habits) ? data.habits : [],
    personalBalance: Number(data.personalBalance) || 0,
    opsBalance: Number(data.opsBalance) || 0,
    taxVaultBalance: Number(data.taxVaultBalance) || 0,
    payoutHistory: Array.isArray(data.payoutHistory) ? data.payoutHistory : [],
    settings: {
      ...base.settings,
      ...(data.settings ?? {}),
      coachApiUrl: data.settings?.coachApiUrl ?? "",
    },
  };
}

export type AnonymizedSummary = {
  identityValue: string;
  identityStatement: string;
  personalBalance: number;
  opsBalance: number;
  taxVaultBalance: number;
  goals: Array<{
    title: string;
    progress: number;
    daysLeft: number;
    nextMicroAction: string;
  }>;
  habits: Array<{
    name: string;
    currentStreak: number;
    longestStreak: number;
    completedToday: boolean;
  }>;
};

export function buildAnonymizedSummary(state: AppState): AnonymizedSummary {
  return {
    identityValue: state.profile.selectedValue || "unspecified",
    identityStatement: state.profile.identityStatement
      ? "I am someone who [redacted identity]"
      : "",
    personalBalance: state.personalBalance,
    opsBalance: state.opsBalance,
    taxVaultBalance: state.taxVaultBalance,
    goals: state.goals.map((g) => ({
      title: g.title,
      progress: goalProgress(g),
      daysLeft: daysLeft(g.targetDate),
      nextMicroAction: g.nextMicroAction,
    })),
    habits: state.habits.map((h) => ({
      name: h.name,
      currentStreak: h.currentStreak,
      longestStreak: h.longestStreak,
      completedToday: isCompletedToday(h),
    })),
  };
}

export function localCoachReply(state: AppState, question?: string): string {
  const identity = state.profile.identityStatement || "builds security";
  const action =
    state.goals[0]?.nextMicroAction ||
    "pick one tiny money action and do it";
  const base = `You are someone who ${identity}. Today the only thing that matters is this: ${action}.`;
  if (!question?.trim()) return base;

  const q = question.trim().toLowerCase();
  if (q.includes("tax") || q.includes("vault")) {
    return `${base} Your Tax Vault holds $${state.taxVaultBalance.toFixed(2)} (locked for estimated taxes)—guidance only, not tax advice.`;
  }
  if (q.includes("split") || q.includes("payout") || q.includes("income")) {
    return `${base} When money comes in, use Split Payout: W-2 goes fully to Personal Safe-to-Spend; side hustle/storefront nets after costs, then 28% of profit to Tax Vault and 12% of gross to Business Ops.`;
  }
  if (q.includes("habit") || q.includes("streak")) {
    const top = [...state.habits].sort(
      (a, b) => b.currentStreak - a.currentStreak
    )[0];
    return top
      ? `${base} Keep your "${top.name}" streak alive (${top.currentStreak} day${top.currentStreak === 1 ? "" : "s"}).`
      : base;
  }
  return `${base} Personal $${state.personalBalance.toFixed(2)} · Ops $${state.opsBalance.toFixed(2)} · Tax Vault $${state.taxVaultBalance.toFixed(2)}.`;
}
