"use client";

import { useMemo, useState } from "react";
import { Bird, Heart, Leaf, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { CORE_VALUES, type CoreValueId } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useFinance } from "@/lib/store";

const icons = {
  shield: Shield,
  bird: Bird,
  heart: Heart,
  leaf: Leaf,
} as const;

export function OnboardingView() {
  const { completeOnboarding } = useFinance();
  const [step, setStep] = useState(0);
  const [value, setValue] = useState<CoreValueId | null>(null);
  const [identity, setIdentity] = useState("");
  const [goalTitle, setGoalTitle] = useState("");
  const [amountText, setAmountText] = useState("");

  const canContinue = useMemo(() => {
    if (step === 0) return value !== null;
    if (step === 1) return identity.trim().length > 0;
    return goalTitle.trim().length > 0;
  }, [step, value, identity, goalTitle]);

  const titles = ["What matters most?", "Your identity", "Your first goal"];

  function next() {
    if (step < 2) {
      setStep((s) => s + 1);
      return;
    }
    if (!value) return;
    const parsed = amountText.trim() ? Number(amountText) : null;
    completeOnboarding({
      value,
      identity: identity.trim(),
      goalTitle: goalTitle.trim(),
      amount:
        parsed !== null && Number.isFinite(parsed) && parsed >= 0
          ? parsed
          : null,
    });
  }

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-lg flex-col px-4 pb-8 pt-6 sm:px-6">
      <div className="mb-6 space-y-3">
        <p className="font-display text-2xl tracking-tight text-ink">
          FinanceCoach
        </p>
        <Progress value={((step + 1) / 3) * 100} />
        <h1 className="font-display text-3xl text-ink">{titles[step]}</h1>
      </div>

      <div className="flex-1">
        {step === 0 && (
          <div className="space-y-3 animate-rise">
            <p className="text-muted">
              Pick the value that should drive your money decisions.
            </p>
            {CORE_VALUES.map((v) => {
              const Icon = icons[v.icon];
              const selected = value === v.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setValue(v.id)}
                  className={cn(
                    "flex w-full items-start gap-3 rounded-2xl border px-4 py-4 text-left transition",
                    selected
                      ? "border-moss-700 bg-moss-700 text-white shadow-soft"
                      : "border-line bg-surface text-ink hover:border-moss-300"
                  )}
                >
                  <Icon
                    className={cn(
                      "mt-0.5 h-5 w-5 shrink-0",
                      selected ? "text-white" : "text-moss-700"
                    )}
                  />
                  <span>
                    <span className="block font-semibold">{v.id}</span>
                    <span
                      className={cn(
                        "block text-sm",
                        selected ? "text-white/85" : "text-muted"
                      )}
                    >
                      {v.blurb}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4 animate-rise">
            <p className="font-display text-xl text-ink">I am someone who…</p>
            <Textarea
              value={identity}
              onChange={(e) => setIdentity(e.target.value)}
              placeholder="protects my future"
              rows={4}
            />
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4 animate-rise">
            <Input
              value={goalTitle}
              onChange={(e) => setGoalTitle(e.target.value)}
              placeholder="Goal name, e.g. Move-out fund"
            />
            <Input
              value={amountText}
              onChange={(e) => setAmountText(e.target.value)}
              placeholder="Target amount (optional)"
              inputMode="decimal"
            />
          </div>
        )}
      </div>

      <Button
        size="full"
        className="mt-8"
        disabled={!canContinue}
        onClick={next}
      >
        {step === 2 ? "Start My Journey" : "Continue"}
      </Button>
    </div>
  );
}
