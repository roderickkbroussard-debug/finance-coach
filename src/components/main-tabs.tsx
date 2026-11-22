"use client";

import { useState } from "react";
import { CheckCircle2, Home, MessagesSquare } from "lucide-react";
import { DashboardView } from "@/components/dashboard";
import { HabitsView } from "@/components/habits";
import { CoachView } from "@/components/coach";
import { cn } from "@/lib/utils";

const tabs = [
  { id: "home", label: "Home", icon: Home, view: DashboardView },
  { id: "habits", label: "Habits", icon: CheckCircle2, view: HabitsView },
  { id: "coach", label: "Coach", icon: MessagesSquare, view: CoachView },
] as const;

export function MainTabs() {
  const [tab, setTab] = useState<(typeof tabs)[number]["id"]>("home");
  const Active = tabs.find((t) => t.id === tab)?.view ?? DashboardView;

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-lg flex-col">
      <main className="flex-1 px-4 pb-28 pt-8 sm:px-6">
        <Active />
      </main>
      <nav className="fixed inset-x-0 bottom-0 border-t border-line bg-canvas/95 backdrop-blur">
        <div className="mx-auto grid max-w-lg grid-cols-3 px-2 py-2">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={cn(
                  "flex flex-col items-center gap-1 rounded-xl px-2 py-2 text-xs font-medium transition",
                  active ? "text-moss-800" : "text-muted hover:text-ink"
                )}
              >
                <Icon className={cn("h-5 w-5", active && "scale-110")} />
                {t.label}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
