/** Backup / CSV helpers for Settings drawer and iOS handoff. */

export function escapeCsvCell(val: unknown): string {
  return `"${String(val ?? "").replace(/"/g, '""')}"`;
}

/** Stable union of keys across all rows (first-seen order). */
export function collectCsvHeaders(
  rows: Array<Record<string, unknown>>
): string[] {
  const headers: string[] = [];
  const seen = new Set<string>();
  for (const row of rows) {
    for (const key of Object.keys(row)) {
      if (!seen.has(key)) {
        seen.add(key);
        headers.push(key);
      }
    }
  }
  return headers;
}

export function buildCsvFromRows(
  rows: Array<Record<string, unknown>>
): string {
  const headers = collectCsvHeaders(rows);
  const lines = [
    headers.map(escapeCsvCell).join(","),
    ...rows.map((row) =>
      headers.map((h) => escapeCsvCell(row[h])).join(",")
    ),
  ];
  return lines.join("\n");
}

export function backupFilename(stateKey: string, kind: "backup" | "ledger"): string {
  const day = new Date().toISOString().slice(0, 10);
  return kind === "backup"
    ? `${stateKey}-backup-${day}.json`
    : `${stateKey}-ledger-${day}.csv`;
}

export function rowsForCsvExport(parsed: Record<string, unknown>): Array<
  Record<string, unknown>
> {
  if (Array.isArray(parsed.payoutHistory) && parsed.payoutHistory.length > 0) {
    return parsed.payoutHistory as Array<Record<string, unknown>>;
  }
  if (Array.isArray(parsed.goals) && parsed.goals.length > 0) {
    return parsed.goals as Array<Record<string, unknown>>;
  }
  return [];
}
