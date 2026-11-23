"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useFinance } from "@/lib/store";
import {
  calculatePayoutSplit,
  INCOME_TYPE_LABELS,
  type IncomeType,
} from "@/lib/types";
import { cn, formatMoney } from "@/lib/utils";

const TYPES: IncomeType[] = ["w2", "side_hustle", "storefront"];

export function SplitPayoutView() {
  const { state, applyPayout } = useFinance();
  const [incomeType, setIncomeType] = useState<IncomeType>("side_hustle");
  const [grossText, setGrossText] = useState("");
  const [costsText, setCostsText] = useState("");
  const [destination, setDestination] = useState<"personal" | string>("personal");
  const [error, setError] = useState("");
  const [flash, setFlash] = useState("");

  const gross = Number(grossText) || 0;
  const costs = Number(costsText) || 0;
  const isBusiness = incomeType !== "w2";

  const preview = useMemo(
    () => calculatePayoutSplit(incomeType, gross, costs),
    [incomeType, gross, costs]
  );

  function submit() {
    if (!Number.isFinite(gross) || gross <= 0) {
      setError("Enter a positive gross amount.");
      return;
    }
    if (isBusiness && costs < 0) {
      setError("Direct costs cannot be negative.");
      return;
    }
    const record = applyPayout({
      incomeType,
      grossAmount: gross,
      directCosts: isBusiness ? costs : 0,
      destination,
    });
    if (!record) {
      setError("Could not apply payout.");
      return;
    }
    setError("");
    setFlash("Payout split applied.");
    setGrossText("");
    setCostsText("");
    setTimeout(() => setFlash(""), 2500);
  }

  return (
    <div className="space-y-5 animate-rise">
      <header>
        <h1 className="font-display text-3xl text-ink">Split Payout</h1>
        <p className="mt-1 text-sm text-muted">
          Route hybrid income into Personal, Ops, and a locked Tax Vault.
        </p>
      </header>

      <div className="grid grid-cols-3 gap-2">
        <Balance label="Personal" value={state.personalBalance} />
        <Balance label="Ops" value={state.opsBalance} />
        <Balance label="Tax Vault" value={state.taxVaultBalance} locked />
      </div>

      <section className="space-y-2">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">
          Income type
        </h2>
        <div className="space-y-2">
          {TYPES.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setIncomeType(t)}
              className={cn(
                "w-full rounded-2xl border px-4 py-3 text-left text-sm font-medium transition",
                incomeType === t
                  ? "border-moss-700 bg-moss-700 text-white"
                  : "border-line bg-surface text-ink hover:border-moss-300"
              )}
            >
              {INCOME_TYPE_LABELS[t]}
            </button>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <Input
          value={grossText}
          onChange={(e) => setGrossText(e.target.value)}
          placeholder="Gross amount ($)"
          inputMode="decimal"
        />
        {isBusiness ? (
          <Input
            value={costsText}
            onChange={(e) => setCostsText(e.target.value)}
            placeholder="Direct job/material costs ($)"
            inputMode="decimal"
          />
        ) : null}
      </section>

      <section className="space-y-2 rounded-2xl border border-line bg-surface px-4 py-4">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">
          Preview
        </h2>
        {isBusiness ? (
          <p className="text-sm text-muted">
            Net profit {formatMoney(preview.netProfit)} · Tax 28% of net · Ops
            12% of gross
          </p>
        ) : (
          <p className="text-sm text-muted">W-2: 100% Personal Safe-to-Spend</p>
        )}
        <ul className="mt-2 space-y-1 text-sm text-ink">
          <li className="flex justify-between gap-2">
            <span>Personal Safe-to-Spend</span>
            <span className="font-semibold">{formatMoney(preview.personal)}</span>
          </li>
          <li className="flex justify-between gap-2">
            <span>Business Ops</span>
            <span className="font-semibold">{formatMoney(preview.ops)}</span>
          </li>
          <li className="flex justify-between gap-2">
            <span>Tax Vault (Locked)</span>
            <span className="font-semibold">
              {formatMoney(preview.taxVault)}
            </span>
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">
          Send personal share to
        </h2>
        <select
          className="h-12 w-full rounded-xl border border-line bg-surface px-4 text-base text-ink outline-none focus:border-moss-500 focus:ring-2 focus:ring-moss-200"
          value={destination}
          onChange={(e) => setDestination(e.target.value)}
        >
          <option value="personal">Personal Safe-to-Spend</option>
          {state.goals.map((g) => (
            <option key={g.id} value={g.id}>
              Goal: {g.title}
            </option>
          ))}
        </select>
      </section>

      {error ? <p className="text-sm text-red-700">{error}</p> : null}
      {flash ? <p className="text-sm text-moss-800">{flash}</p> : null}

      <Button size="full" onClick={submit}>
        Apply Split
      </Button>

      {state.payoutHistory.length > 0 ? (
        <section className="space-y-2">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">
            Recent payouts
          </h2>
          <ul className="space-y-2">
            {state.payoutHistory.slice(0, 5).map((p) => (
              <li
                key={p.id}
                className="rounded-2xl border border-line bg-surface px-4 py-3 text-sm"
              >
                <div className="flex justify-between gap-2 font-medium text-ink">
                  <span>{INCOME_TYPE_LABELS[p.incomeType]}</span>
                  <span>{formatMoney(p.grossAmount)}</span>
                </div>
                <p className="mt-1 text-muted">
                  {new Date(p.createdAt).toLocaleString()} · {p.destinationLabel}
                </p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <p className="text-xs leading-relaxed text-muted">
        Cash-flow planning guidance only—not licensed financial or tax advice.
      </p>
    </div>
  );
}

function Balance({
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
