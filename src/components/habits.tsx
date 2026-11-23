"use client";

import { useState } from "react";
import { CheckCircle2, Circle, Plus } from "lucide-react";
import { AddHabitModal } from "@/components/add-habit-modal";
import { Button } from "@/components/ui/button";
import { useFinance } from "@/lib/store";
import { isCompletedToday } from "@/lib/types";
import { cn } from "@/lib/utils";

export function HabitsView() {
  const { state, toggleHabit } = useFinance();
  const [showAdd, setShowAdd] = useState(false);

  return (
    <div className="space-y-5 animate-rise">
      <header className="flex items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl text-ink">Habits</h1>
          <p className="mt-1 text-sm text-muted">
            Tiny daily actions that keep your money identity alive.
          </p>
        </div>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => setShowAdd(true)}
          className="shrink-0"
        >
          <Plus className="h-4 w-4" />
          New Habit
        </Button>
      </header>

      {state.habits.length === 0 ? (
        <p className="text-muted">No habits yet. Add one to begin.</p>
      ) : (
        <ul className="space-y-2">
          {state.habits.map((habit) => {
            const done = isCompletedToday(habit);
            return (
              <li key={habit.id}>
                <button
                  type="button"
                  onClick={() => toggleHabit(habit.id)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-2xl border px-4 py-4 text-left transition",
                    done
                      ? "border-moss-300 bg-moss-50"
                      : "border-line bg-surface hover:border-moss-300"
                  )}
                >
                  {done ? (
                    <CheckCircle2 className="h-6 w-6 shrink-0 text-moss-700" />
                  ) : (
                    <Circle className="h-6 w-6 shrink-0 text-muted" />
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold text-ink">
                      {habit.name}
                    </span>
                    <span className="block text-sm text-muted">{habit.cue}</span>
                    <span className="mt-1 block text-xs text-moss-800">
                      Best streak: {habit.longestStreak}
                    </span>
                  </span>
                  <span className="text-right">
                    <span className="block font-display text-xl text-moss-800">
                      {habit.currentStreak}
                    </span>
                    <span className="text-[10px] uppercase tracking-wide text-muted">
                      now
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <AddHabitModal open={showAdd} onClose={() => setShowAdd(false)} />
    </div>
  );
}
