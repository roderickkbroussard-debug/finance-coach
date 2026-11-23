import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { AppState, PayoutRecord } from "./types";
import { INCOME_TYPE_LABELS } from "./types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatMoney(amount: number): string {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(amount);
}

export function downloadText(filename: string, contents: string, mime: string) {
  const blob = new Blob([contents], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportStateJson(state: AppState): string {
  return JSON.stringify(
    {
      version: 1,
      exportedAt: new Date().toISOString(),
      data: state,
    },
    null,
    2
  );
}

export function exportLedgerCsv(history: PayoutRecord[]): string {
  const header = [
    "id",
    "createdAt",
    "incomeType",
    "grossAmount",
    "directCosts",
    "personal",
    "ops",
    "taxVault",
    "destination",
    "destinationLabel",
  ];
  const rows = history.map((r) =>
    [
      r.id,
      r.createdAt,
      INCOME_TYPE_LABELS[r.incomeType],
      r.grossAmount,
      r.directCosts,
      r.personal,
      r.ops,
      r.taxVault,
      r.destination,
      csvEscape(r.destinationLabel),
    ].join(",")
  );
  return [header.join(","), ...rows].join("\n");
}

function csvEscape(value: string): string {
  if (/[",\n]/.test(value)) return `"${value.replace(/"/g, '""')}"`;
  return value;
}

/** @deprecated Prefer COACH_CLIENT_KEY_STORAGE / X-FinanceCoach-Key */
export const COACH_API_TOKEN_KEY = "financecoach-api-token";
export const COACH_CLIENT_KEY_STORAGE = "financecoach-client-key";

/** Settings URL → localStorage → env → built-in `/api/coach` preview stub. */
export function resolveCoachApiUrl(settingsUrl?: string): string {
  const fromArg = settingsUrl?.trim() ?? "";
  if (fromArg) return fromArg;
  if (typeof window !== "undefined") {
    try {
      const stored = localStorage.getItem("financecoach-api-url")?.trim() ?? "";
      if (stored) return stored;
    } catch {
      // ignore
    }
  }
  return (
    process.env.NEXT_PUBLIC_COACH_API_URL?.trim() ||
    process.env.VITE_COACH_API_URL?.trim() ||
    "/api/coach"
  );
}

export function resolveCoachClientKey(): string {
  if (typeof window === "undefined") return "";
  try {
    return (
      localStorage.getItem(COACH_CLIENT_KEY_STORAGE)?.trim() ||
      localStorage.getItem(COACH_API_TOKEN_KEY)?.trim() ||
      ""
    );
  } catch {
    return "";
  }
}
