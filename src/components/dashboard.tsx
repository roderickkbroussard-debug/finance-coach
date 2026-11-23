"use client";

import { useState } from "react";
import { ArrowLeft, Plus } from "lucide-react";
import { AddGoalModal } from "@/components/add-goal-modal";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { useFinance } from "@/lib/store";
import {
  formatDaysLeft,
  goalProgress,
  type FinanceGoal,
} from "@/lib/types";
import { formatMoney } from "@/lib/utils";

export function DashboardView() {
  const { state } = useFinance();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const selected = state.goals.find((g) => g.id === selectedId) ?? null;

  if (selected) {
    return (
      <GoalDetail goal={selected} onBack={() => setSelectedId(null)} />
    );
  }

  return (
    <div className="space-y-5 animate-rise">
      <header className="flex items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl text-ink">Your Plan</h1>
          <p className="mt-1 text-sm text-muted">
            Progress tied to who you are with money.
          </p>
        </div>
        <Button
          size="sm"
          variant="secondary"
          onClick={() => setShowAdd(true)}
          className="shrink-0"
        >
          <Plus className="h-4 w-4" />
          New Goal
        </Button>
      </header>

      <div className="grid grid-cols-3 gap-2">
        <BucketChip label="Personal" value={state.personalBalance} />
        <BucketChip label="Ops" value={state.opsBalance} />
        <BucketChip label="Tax Vault" value={state.taxVaultBalance} locked />
      </div>

      {state.profile.identityStatement ? (
        <p className="rounded-2xl bg-moss-100/80 px-4 py-3 font-medium text-moss-950">
          I am someone who {state.profile.identityStatement}
        </p>
      ) : null}

      {state.goals.length === 0 ? (
        <p className="text-muted">No goals yet. Add one to begin.</p>
      ) : (
        <ul className="space-y-3">
          {state.goals.map((goal) => (
            <li key={goal.id}>
              <button
                type="button"
                onClick={() => setSelectedId(goal.id)}
                className="w-full rounded-2xl border border-line bg-surface px-4 py-4 text-left transition hover:border-moss-300"
              >
                <div className="mb-3 flex items-start justify-between gap-3">
                  <span className="font-semibold text-ink">{goal.title}</span>
                  <span className="text-xs uppercase tracking-wide text-moss-700">
                    {goal.valuesTag}
                  </span>
                </div>
                <Progress value={goalProgress(goal) * 100} className="mb-3" />
                <div className="flex items-center justify-between gap-2 text-sm text-muted">
                  <span className="truncate">{goal.nextMicroAction}</span>
                  <span className="shrink-0 text-moss-800">
                    {formatDaysLeft(goal.targetDate)}
                  </span>
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}

      <AddGoalModal open={showAdd} onClose={() => setShowAdd(false)} />
    </div>
  );
}

function BucketChip({
  label,
  value,
  locked,
}: {
  label: string;
  value: number;
  locked?: boolean;
}) {
  return (
    <div className="rounded-2xl border border-line bg-surface px-3 py-3">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
        {label}
        {locked ? " · Locked" : ""}
      </p>
      <p className="mt-1 font-display text-lg text-ink">{formatMoney(value)}</p>
    </div>
  );
}

function GoalDetail({
  goal,
  onBack,
}: {
  goal: FinanceGoal;
  onBack: () => void;
}) {
  const { addToGoal, updateGoal } = useFinance();
  const [addAmount, setAddAmount] = useState("");
  const [nextAction, setNextAction] = useState(goal.nextMicroAction);
  const [intention, setIntention] = useState(goal.implementationIntention);
  const [error, setError] = useState("");

  function handleAdd() {
    const v = Number(addAmount);
    if (!Number.isFinite(v) || v <= 0) {
      setError("Enter a positive amount.");
      return;
    }
    addToGoal(goal.id, v);
    setAddAmount("");
    setError("");
  }

  return (
    <div className="space-y-5 animate-rise">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-medium text-moss-800"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to plan
      </button>

      <header>
        <h1 className="font-display text-3xl text-ink">{goal.title}</h1>
        <p className="mt-1 text-sm text-muted">
          {goal.valuesTag} · {formatDaysLeft(goal.targetDate)}
        </p>
      </header>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">
          Progress
        </h2>
        <Progress value={goalProgress(goal) * 100} />
        {goal.targetAmount != null ? (
          <p className="text-sm text-ink">
            {formatMoney(goal.currentAmount)} / {formatMoney(goal.targetAmount)}
          </p>
        ) : (
          <p className="text-sm text-ink">
            Saved {formatMoney(goal.currentAmount)}
          </p>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">
          Add money
        </h2>
        <Input
          value={addAmount}
          onChange={(e) => setAddAmount(e.target.value)}
          placeholder="Amount"
          inputMode="decimal"
        />
        {error ? <p className="text-sm text-red-700">{error}</p> : null}
        <Button onClick={handleAdd}>Add to goal</Button>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">
          Next action
        </h2>
        <Textarea
          value={nextAction}
          onChange={(e) => setNextAction(e.target.value)}
          onBlur={() =>
            updateGoal(goal.id, { nextMicroAction: nextAction.trim() })
          }
          placeholder="Next tiny action"
        />
        <Textarea
          value={intention}
          onChange={(e) => setIntention(e.target.value)}
          onBlur={() =>
            updateGoal(goal.id, {
              implementationIntention: intention.trim(),
            })
          }
          placeholder="If-then plan"
        />
      </section>
    </div>
  );
}
