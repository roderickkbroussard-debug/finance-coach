"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { COACH_API_URL_KEY, STORAGE_KEY } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  COACH_API_TOKEN_KEY,
  COACH_CLIENT_KEY_STORAGE,
  resolveCoachApiUrl,
} from "@/lib/utils";

export interface SettingsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  stateKey?: string;
  onStateImported?: () => void;
}

export function SettingsDrawer({
  isOpen,
  onClose,
  stateKey = STORAGE_KEY,
  onStateImported,
}: SettingsDrawerProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [coachApiUrl, setCoachApiUrl] = useState<string>("");
  const [coachClientKey, setCoachClientKey] = useState<string>("");

  useEffect(() => {
    if (!isOpen) return;
    setStatusMessage(null);
    try {
      setCoachApiUrl(localStorage.getItem(COACH_API_URL_KEY) ?? "");
      setCoachClientKey(
        localStorage.getItem(COACH_CLIENT_KEY_STORAGE) ||
          localStorage.getItem(COACH_API_TOKEN_KEY) ||
          ""
      );
    } catch {
      setCoachApiUrl("");
      setCoachClientKey("");
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleExportJson = () => {
    const raw = localStorage.getItem(stateKey);
    if (!raw) {
      setStatusMessage("No saved state found to export.");
      return;
    }
    const blob = new Blob([raw], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${stateKey}-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMessage("Exported JSON backup.");
  };

  const handleImportJson = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const text = String(reader.result ?? "");
        const parsed = JSON.parse(text);
        if (typeof parsed !== "object" || parsed === null) {
          throw new Error("Invalid JSON structure");
        }
        // Accept either raw AppState or { version, data } wrappers.
        const payload =
          "data" in parsed &&
          parsed.data &&
          typeof parsed.data === "object" &&
          !Array.isArray(parsed.data)
            ? parsed.data
            : parsed;
        localStorage.setItem(stateKey, JSON.stringify(payload));
        setStatusMessage("Imported backup successfully.");
        onStateImported?.();
      } catch {
        setStatusMessage("Invalid JSON file. Nothing was overwritten.");
      } finally {
        event.target.value = "";
      }
    };
    reader.readAsText(file);
  };

  const handleExportCsv = () => {
    const raw = localStorage.getItem(stateKey);
    if (!raw) {
      setStatusMessage("No ledger data available for CSV export.");
      return;
    }
    try {
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      const rows = Array.isArray(parsed.payoutHistory)
        ? (parsed.payoutHistory as Record<string, unknown>[])
        : Array.isArray(parsed.goals)
          ? (parsed.goals as Record<string, unknown>[])
          : [];
      if (rows.length === 0) {
        setStatusMessage("No records found to export as CSV.");
        return;
      }
      const headers = Object.keys(rows[0]);
      const escapeCsv = (val: unknown) =>
        `"${String(val ?? "").replace(/"/g, '""')}"`;
      const csvLines = [
        headers.map(escapeCsv).join(","),
        ...rows.map((row) =>
          headers.map((h) => escapeCsv(row[h])).join(",")
        ),
      ];
      const blob = new Blob([csvLines.join("\n")], {
        type: "text/csv;charset=utf-8;",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${stateKey}-ledger-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      setStatusMessage("Exported CSV.");
    } catch {
      setStatusMessage("Could not generate CSV from current state.");
    }
  };

  const handleSaveApiUrl = () => {
    try {
      localStorage.setItem(COACH_API_URL_KEY, coachApiUrl.trim());
      localStorage.setItem(COACH_CLIENT_KEY_STORAGE, coachClientKey.trim());
      setStatusMessage("Saved Coach URL + X-FinanceCoach-Key.");
    } catch {
      setStatusMessage("Could not save endpoint URL.");
    }
  };

  const activeUrl = resolveCoachApiUrl(coachApiUrl);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-ink/40">
      <button
        type="button"
        aria-label="Close settings"
        className="absolute inset-0"
        onClick={onClose}
      />
      <div className="relative z-10 flex h-full w-full max-w-md flex-col overflow-y-auto border-l border-line bg-canvas p-5 text-ink shadow-soft">
        <div className="flex items-center justify-between border-b border-line pb-3">
          <h2 className="font-display text-xl text-ink">Settings &amp; Data</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-2 py-1 text-sm text-muted hover:bg-moss-50 hover:text-ink"
          >
            Close
          </button>
        </div>

        <div className="mt-5 space-y-6">
          <section className="space-y-2">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-muted">
              AI Coach Endpoint (Optional)
            </h3>
            <p className="text-sm text-muted">
              Leave blank to use the preview stub at <code>/api/coach</code>.
              After <code>wrangler deploy</code>, paste the Worker URL here.
            </p>
            <Input
              type="url"
              value={coachApiUrl}
              onChange={(e) => setCoachApiUrl(e.target.value)}
              placeholder="https://financecoach-api.your-subdomain.workers.dev"
            />
            <Input
              type="password"
              value={coachClientKey}
              onChange={(e) => setCoachClientKey(e.target.value)}
              placeholder="X-FinanceCoach-Key (if COACH_CLIENT_KEY is set)"
              autoComplete="off"
            />
            <Button variant="secondary" size="full" onClick={handleSaveApiUrl}>
              Save Endpoint
            </Button>
            <p className="text-xs text-muted">Active: {activeUrl}</p>
          </section>

          <section className="space-y-2">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-muted">
              Backup &amp; Portability (`{stateKey}`)
            </h3>
            <div className="flex flex-col gap-2">
              <Button size="full" onClick={handleExportJson}>
                Export JSON Backup
              </Button>
              <Button
                size="full"
                variant="secondary"
                onClick={() => fileInputRef.current?.click()}
              >
                Import JSON
              </Button>
              <Button size="full" variant="secondary" onClick={handleExportCsv}>
                Export CSV
              </Button>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportJson}
              className="hidden"
            />
          </section>

          {statusMessage ? (
            <p className="rounded-xl bg-moss-100/80 px-3 py-2 text-xs text-moss-950">
              {statusMessage}
            </p>
          ) : null}

          <p className="border-t border-line pt-4 text-xs leading-relaxed text-muted">
            Cash-flow planning guidance only—not licensed financial, tax, or
            legal advice.
          </p>
        </div>
      </div>
    </div>
  );
}
