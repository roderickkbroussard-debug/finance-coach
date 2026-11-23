"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  calculatePayoutSplit,
  createGoal,
  createHabit,
  defaultState,
  isCompletedToday,
  normalizeState,
  type AppState,
  type CoreValueId,
  type FinanceGoal,
  type IncomeType,
  type MoneyHabit,
  type PayoutRecord,
} from "./types";

export const STORAGE_KEY = "financecoach-v1";
export const COACH_API_URL_KEY = "financecoach-api-url";

type FinanceStore = {
  ready: boolean;
  state: AppState;
  completeOnboarding: (input: {
    value: CoreValueId;
    identity: string;
    goalTitle: string;
    amount: number | null;
  }) => void;
  addGoal: (input: {
    title: string;
    targetAmount: number | null;
    targetDate?: string;
  }) => void;
  addHabit: (input: { name: string; cue: string }) => void;
  addToGoal: (goalId: string, amount: number) => void;
  updateGoal: (
    goalId: string,
    patch: Partial<
      Pick<FinanceGoal, "nextMicroAction" | "implementationIntention">
    >
  ) => void;
  toggleHabit: (habitId: string) => void;
  applyPayout: (input: {
    incomeType: IncomeType;
    grossAmount: number;
    directCosts: number;
    destination: "personal" | string;
  }) => PayoutRecord | null;
  setCoachApiUrl: (url: string) => void;
  replaceState: (next: AppState) => void;
  reloadFromStorage: () => void;
};

const FinanceContext = createContext<FinanceStore | null>(null);

function loadState(): AppState {
  if (typeof window === "undefined") return defaultState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    return normalizeState(JSON.parse(raw));
  } catch {
    return defaultState();
  }
}

export function FinanceProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [state, setState] = useState<AppState>(defaultState);

  useEffect(() => {
    const loaded = loadState();
    try {
      const apiUrl = localStorage.getItem(COACH_API_URL_KEY)?.trim() ?? "";
      if (apiUrl) {
        loaded.settings.coachApiUrl = apiUrl;
      }
    } catch {
      // ignore
    }
    setState(loaded);
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [ready, state]);

  const completeOnboarding = useCallback(
    (input: {
      value: CoreValueId;
      identity: string;
      goalTitle: string;
      amount: number | null;
    }) => {
      setState((prev) => ({
        ...prev,
        profile: {
          selectedValue: input.value,
          identityStatement: input.identity,
          hasCompletedOnboarding: true,
        },
        goals: [
          createGoal(
            input.goalTitle,
            input.amount,
            input.value,
            input.identity
          ),
        ],
        habits: [
          createHabit("Check my next money action", "After I wake up"),
        ],
      }));
    },
    []
  );

  const addGoal = useCallback(
    (input: {
      title: string;
      targetAmount: number | null;
      targetDate?: string;
    }) => {
      setState((prev) => ({
        ...prev,
        goals: [
          ...prev.goals,
          createGoal(
            input.title,
            input.targetAmount,
            prev.profile.selectedValue || "Growth",
            prev.profile.identityStatement,
            input.targetDate
          ),
        ],
      }));
    },
    []
  );

  const addHabit = useCallback((input: { name: string; cue: string }) => {
    setState((prev) => ({
      ...prev,
      habits: [...prev.habits, createHabit(input.name, input.cue)],
    }));
  }, []);

  const addToGoal = useCallback((goalId: string, amount: number) => {
    setState((prev) => ({
      ...prev,
      goals: prev.goals.map((g) =>
        g.id === goalId
          ? { ...g, currentAmount: g.currentAmount + amount }
          : g
      ),
    }));
  }, []);

  const updateGoal = useCallback(
    (
      goalId: string,
      patch: Partial<
        Pick<FinanceGoal, "nextMicroAction" | "implementationIntention">
      >
    ) => {
      setState((prev) => ({
        ...prev,
        goals: prev.goals.map((g) =>
          g.id === goalId ? { ...g, ...patch } : g
        ),
      }));
    },
    []
  );

  const toggleHabit = useCallback((habitId: string) => {
    setState((prev) => ({
      ...prev,
      habits: prev.habits.map((habit: MoneyHabit) => {
        if (habit.id !== habitId) return habit;
        if (isCompletedToday(habit)) {
          return {
            ...habit,
            lastCompleted: null,
            currentStreak: Math.max(0, habit.currentStreak - 1),
          };
        }
        const nextStreak = habit.currentStreak + 1;
        return {
          ...habit,
          lastCompleted: new Date().toISOString(),
          currentStreak: nextStreak,
          longestStreak: Math.max(habit.longestStreak, nextStreak),
        };
      }),
    }));
  }, []);

  const applyPayout = useCallback(
    (input: {
      incomeType: IncomeType;
      grossAmount: number;
      directCosts: number;
      destination: "personal" | string;
    }): PayoutRecord | null => {
      if (!Number.isFinite(input.grossAmount) || input.grossAmount <= 0) {
        return null;
      }
      const split = calculatePayoutSplit(
        input.incomeType,
        input.grossAmount,
        input.directCosts || 0
      );
      const recordId = crypto.randomUUID();
      const createdAt = new Date().toISOString();
      const directCosts =
        input.incomeType === "w2" ? 0 : Math.max(0, input.directCosts || 0);

      setState((prev) => {
        const goal =
          input.destination !== "personal"
            ? prev.goals.find((g) => g.id === input.destination)
            : undefined;
        const record: PayoutRecord = {
          id: recordId,
          createdAt,
          incomeType: input.incomeType,
          grossAmount: input.grossAmount,
          directCosts,
          personal: split.personal,
          ops: split.ops,
          taxVault: split.taxVault,
          destination: goal ? goal.id : "personal",
          destinationLabel: goal
            ? `Goal: ${goal.title}`
            : "Personal Safe-to-Spend",
        };

        return {
          ...prev,
          personalBalance:
            prev.personalBalance + (goal ? 0 : split.personal),
          opsBalance: prev.opsBalance + split.ops,
          taxVaultBalance: prev.taxVaultBalance + split.taxVault,
          goals: goal
            ? prev.goals.map((g) =>
                g.id === goal.id
                  ? { ...g, currentAmount: g.currentAmount + split.personal }
                  : g
              )
            : prev.goals,
          payoutHistory: [record, ...prev.payoutHistory].slice(0, 200),
        };
      });

      return {
        id: recordId,
        createdAt,
        incomeType: input.incomeType,
        grossAmount: input.grossAmount,
        directCosts,
        personal: split.personal,
        ops: split.ops,
        taxVault: split.taxVault,
        destination: input.destination,
        destinationLabel:
          input.destination === "personal"
            ? "Personal Safe-to-Spend"
            : `Goal: ${input.destination}`,
      };
    },
    []
  );

  const setCoachApiUrl = useCallback((url: string) => {
    const trimmed = url.trim();
    try {
      localStorage.setItem(COACH_API_URL_KEY, trimmed);
    } catch {
      // ignore
    }
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, coachApiUrl: trimmed },
    }));
  }, []);

  const replaceState = useCallback((next: AppState) => {
    setState(normalizeState(next));
  }, []);

  const reloadFromStorage = useCallback(() => {
    setState(loadState());
  }, []);

  const value = useMemo(
    () => ({
      ready,
      state,
      completeOnboarding,
      addGoal,
      addHabit,
      addToGoal,
      updateGoal,
      toggleHabit,
      applyPayout,
      setCoachApiUrl,
      replaceState,
      reloadFromStorage,
    }),
    [
      ready,
      state,
      completeOnboarding,
      addGoal,
      addHabit,
      addToGoal,
      updateGoal,
      toggleHabit,
      applyPayout,
      setCoachApiUrl,
      replaceState,
      reloadFromStorage,
    ]
  );

  return (
    <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>
  );
}

export function useFinance() {
  const ctx = useContext(FinanceContext);
  if (!ctx) throw new Error("useFinance must be used within FinanceProvider");
  return ctx;
}
