import assert from "node:assert/strict";

function escapeCsvCell(val) {
  return `"${String(val ?? "").replace(/"/g, '""')}"`;
}

function collectCsvHeaders(rows) {
  const headers = [];
  const seen = new Set();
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

function buildCsvFromRows(rows) {
  const headers = collectCsvHeaders(rows);
  return [
    headers.map(escapeCsvCell).join(","),
    ...rows.map((row) => headers.map((h) => escapeCsvCell(row[h])).join(",")),
  ].join("\n");
}

function backupFilename(stateKey, kind) {
  const day = new Date().toISOString().slice(0, 10);
  return kind === "backup"
    ? `${stateKey}-backup-${day}.json`
    : `${stateKey}-ledger-${day}.csv`;
}

function rowsForCsvExport(parsed) {
  if (Array.isArray(parsed.payoutHistory) && parsed.payoutHistory.length > 0) {
    return parsed.payoutHistory;
  }
  if (Array.isArray(parsed.goals) && parsed.goals.length > 0) {
    return parsed.goals;
  }
  return [];
}

const rows = [
  { id: "1", personal: 10, ops: 2 },
  { id: "2", personal: 5, taxVault: 3, note: 'say "hi"' },
];
const headers = collectCsvHeaders(rows);
assert.deepEqual(headers, ["id", "personal", "ops", "taxVault", "note"]);

const csv = buildCsvFromRows(rows);
assert.ok(csv.startsWith('"id","personal","ops","taxVault","note"'));
assert.ok(csv.includes('"say ""hi"""'));
assert.ok(csv.split("\n")[1].includes('""')); // empty ops on row2 → ""

const line2 = csv.split("\n")[2];
assert.ok(line2.includes('"3"')); // taxVault
assert.ok(line2.includes('""')); // missing ops column preserved

assert.match(
  backupFilename("financecoach-v1", "backup"),
  /^financecoach-v1-backup-\d{4}-\d{2}-\d{2}\.json$/
);
assert.match(
  backupFilename("financecoach-v1", "ledger"),
  /^financecoach-v1-ledger-\d{4}-\d{2}-\d{2}\.csv$/
);

assert.equal(rowsForCsvExport({ payoutHistory: rows, goals: [] }).length, 2);
assert.equal(
  rowsForCsvExport({ payoutHistory: [], goals: [{ id: "g1" }] }).length,
  1
);

console.log("smoke-backup: ok");
console.log(csv);
