"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useFinance } from "@/lib/store";

export function AddGoalModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { addGoal } = useFinance();
  const [title, setTitle] = useState("");
  const [amountText, setAmountText] = useState("");
  const [dateText, setDateText] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 90);
    return d.toISOString().slice(0, 10);
  });
  const [error, setError] = useState("");

  function reset() {
    setTitle("");
    setAmountText("");
    const d = new Date();
    d.setDate(d.getDate() + 90);
    setDateText(d.toISOString().slice(0, 10));
    setError("");
  }

  function submit() {
    if (!title.trim()) {
      setError("Give your goal a name.");
      return;
    }
    const parsed = amountText.trim() ? Number(amountText) : null;
    if (parsed !== null && (!Number.isFinite(parsed) || parsed < 0)) {
      setError("Target amount must be a valid number.");
      return;
    }
    addGoal({
      title: title.trim(),
      targetAmount: parsed,
      targetDate: dateText ? new Date(dateText).toISOString() : undefined,
    });
    reset();
    onClose();
  }

  return (
    <Modal
      open={open}
      title="New Goal"
      onClose={() => {
        reset();
        onClose();
      }}
    >
      <div className="space-y-3">
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Goal name, e.g. Move-out fund"
        />
        <Input
          value={amountText}
          onChange={(e) => setAmountText(e.target.value)}
          placeholder="Target amount (optional)"
          inputMode="decimal"
        />
        <label className="block space-y-1.5 text-sm text-muted">
          Target date
          <Input
            type="date"
            value={dateText}
            onChange={(e) => setDateText(e.target.value)}
          />
        </label>
        {error ? <p className="text-sm text-red-700">{error}</p> : null}
        <Button size="full" onClick={submit}>
          Add Goal
        </Button>
      </div>
    </Modal>
  );
}
