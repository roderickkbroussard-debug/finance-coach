"use client";

import { useRef, useState } from "react";
import { Settings } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useFinance } from "@/lib/store";
import { normalizeState, type AppState } from "@/lib/types";
import {
  downloadText,
  exportLedgerCsv,
  exportStateJson,
  resolveCoachApiUrl,
} from "@/lib/utils";

export function SettingsDrawer() {
  const { state, setCoachApiUrl, replaceState } = useFinance();
  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState(state.settings.coachApiUrl);
  const [message, setMessage] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  function openDrawer() {
    setUrl(state.settings.coachApiUrl);
    setMessage("");
    setOpen(true);
  }

  function saveUrl() {
    setCoachApiUrl(url);
    setMessage("Coach API URL saved in financecoach-v1.");
  }

  function exportJson() {
    downloadText(
      `financecoach-backup-${new Date().toISOString().slice(0, 10)}.json`,
      exportStateJson(state),
      "application/json"
    );
    setMessage("JSON backup downloaded.");
  }

  function exportCsv() {
    downloadText(
      `financecoach-ledger-${new Date().toISOString().slice(0, 10)}.csv`,
      exportLedgerCsv(state.payoutHistory),
      "text/csv"
    );
    setMessage("CSV ledger downloaded.");
  }

  async function onImportFile(file: File | null) {
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as { data?: AppState } | AppState;
      const payload =
        parsed && typeof parsed === "object" && "data" in parsed && parsed.data
          ? parsed.data
          : (parsed as AppState);
      replaceState(normalizeState(payload));
      setMessage("Import complete. Local state updated.");
    } catch {
      setMessage("Import failed. Use a FinanceCoach JSON backup.");
    } finally {
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  const effectiveUrl = resolveCoachApiUrl(url || state.settings.coachApiUrl);

  return (
    <>
      <button
        type="button"
        onClick={openDrawer}
        className="fixed right-3 top-3 z-40 rounded-full border border-line bg-canvas/95 p-2.5 text-moss-800 shadow-soft backdrop-blur sm:right-[max(0.75rem,calc(50%-20rem))]"
        aria-label="Open settings"
      >
        <Settings className="h-5 w-5" />
      </button>

      <Modal open={open} title="Settings & Data" onClose={() => setOpen(false)}>
        <div className="space-y-5">
          <section className="space-y-2">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-muted">
              Coach API
            </h3>
            <p className="text-sm text-muted">
              Cloudflare Worker URL (`VITE_COACH_API_URL` / Settings). Leave blank
              to use the local offline coach.
            </p>
            <Input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://your-worker.example.workers.dev"
            />
            <Button variant="secondary" size="full" onClick={saveUrl}>
              Save Coach URL
            </Button>
            <p className="text-xs text-muted">
              Active: {effectiveUrl || "local fallback only"}
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-muted">
              Backup
            </h3>
            <Button size="full" onClick={exportJson}>
              Export JSON Backup
            </Button>
            <Button
              size="full"
              variant="secondary"
              onClick={() => fileRef.current?.click()}
            >
              Import JSON
            </Button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(e) => void onImportFile(e.target.files?.[0] ?? null)}
            />
            <Button size="full" variant="secondary" onClick={exportCsv}>
              Export CSV Ledger
            </Button>
          </section>

          {message ? (
            <p className="text-sm text-moss-800">{message}</p>
          ) : null}

          <p className="text-xs leading-relaxed text-muted">
            Cash-flow planning guidance only—not licensed financial or tax
            advice. Data stays in this browser until you export it.
          </p>
        </div>
      </Modal>
    </>
  );
}
