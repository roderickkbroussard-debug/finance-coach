"use client";

import { useFinance } from "@/lib/store";

export function CoachView() {
  const { state } = useFinance();
  const identity = state.profile.identityStatement || "builds security";
  const action =
    state.goals[0]?.nextMicroAction ||
    "pick one tiny money action and do it";

  return (
    <div className="space-y-5 animate-rise">
      <header>
        <h1 className="font-display text-3xl text-ink">Coach</h1>
        <p className="mt-1 text-sm text-muted">
          One clear prompt for today — nothing more.
        </p>
      </header>

      <p className="rounded-2xl bg-moss-100/80 px-5 py-5 text-lg leading-relaxed text-moss-950">
        You are someone who {identity}. Today the only thing that matters is
        this: {action}.
      </p>
    </div>
  );
}
