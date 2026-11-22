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
  createGoal,
  createHabit,
  defaultState,
  isCompletedToday,
  type AppState,
  type CoreValueId,
  type FinanceGoal,
  type MoneyHabit,
} from "./types";

const STORAGE_KEY = "financecoach-v1";

type FinanceStore = {
  ready: boolean;
  state: AppState;
  completeOnboarding: (input: {
    value: CoreValueId;
    identity: string;
    goalTitle: string;
    amount: number | null;
  }) => void;
  addToGoal: (goalId: string, amount: number) => void;
  updateGoal: (
    goalId: string,
    patch: Partial<Pick<FinanceGoal, "nextMicroAction" | "implementationIntention">>
  ) => void;
  toggleHabit: (habitId: string) => void;
};

const FinanceContext = createContext<FinanceStore | null>(null);

function loadState(): AppState {
  if (typeof window === "undefined") return defaultState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    return { ...defaultState(), ...JSON.parse(raw) } as AppState;
  } catch {
    return defaultState();
  }
}

export function FinanceProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [state, setState] = useState<AppState>(defaultState);

  useEffect(() => {
    setState(loadState());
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
      setState({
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
      });
    },
    []
  );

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

  const value = useMemo(
    () => ({
      ready,
      state,
      completeOnboarding,
      addToGoal,
      updateGoal,
      toggleHabit,
    }),
    [ready, state, completeOnboarding, addToGoal, updateGoal, toggleHabit]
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
