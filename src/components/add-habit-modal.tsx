"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useFinance } from "@/lib/store";

export function AddHabitModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { addHabit } = useFinance();
  const [name, setName] = useState("");
  const [cue, setCue] = useState("");
  const [error, setError] = useState("");

  function reset() {
    setName("");
    setCue("");
    setError("");
  }

  function submit() {
    if (!name.trim()) {
      setError("Name your habit.");
      return;
    }
    addHabit({
      name: name.trim(),
      cue: cue.trim() || "When I think about money",
    });
    reset();
    onClose();
  }

  return (
    <Modal
      open={open}
      title="New Habit"
      onClose={() => {
        reset();
        onClose();
      }}
    >
      <div className="space-y-3">
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Habit name"
        />
        <Input
          value={cue}
          onChange={(e) => setCue(e.target.value)}
          placeholder="Cue, e.g. After I wake up"
        />
        {error ? <p className="text-sm text-red-700">{error}</p> : null}
        <Button size="full" onClick={submit}>
          Add Habit
        </Button>
      </div>
    </Modal>
  );
}
