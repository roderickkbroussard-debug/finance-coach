import type { AnonymizedSummary } from "@/lib/types";

const DISCLAIMER =
  "Cash-flow planning guidance only—not licensed financial or tax advice.";

export function buildLiveCoachReply(
  question: string,
  summary: AnonymizedSummary | Record<string, unknown>
): string {
  const s = summary as AnonymizedSummary;
  const identity = s.identityValue || "your values";
  const personal = Number(s.personalBalance ?? 0).toFixed(2);
  const ops = Number(s.opsBalance ?? 0).toFixed(2);
  const tax = Number(s.taxVaultBalance ?? 0).toFixed(2);
  const goal = s.goals?.[0];
  const habit = s.habits?.[0];
  const q = question.toLowerCase();

  let focus =
    goal?.nextMicroAction ||
    "open FinanceCoach and take one tiny money action";
  if (q.includes("tax") || q.includes("vault")) {
    focus = `protect Tax Vault ($${tax}) and avoid spending locked estimates`;
  } else if (
    q.includes("split") ||
    q.includes("payout") ||
    q.includes("income")
  ) {
    focus =
      "run Split Payout on the next deposit: W-2 → Personal; hustle/storefront → 28% of net to Tax Vault and 12% of gross to Ops";
  } else if (q.includes("habit") || q.includes("streak")) {
    focus = habit
      ? `keep the "${habit.name}" streak moving (now ${habit.currentStreak}, best ${habit.longestStreak})`
      : "check one money habit today";
  }

  return [
    `Live Coach · value: ${identity}.`,
    `Buckets — Personal $${personal} · Ops $${ops} · Tax Vault $${tax}.`,
    goal
      ? `Primary goal "${goal.title}" is ${Math.round((goal.progress || 0) * 100)}% with ${goal.daysLeft ?? "?"} days left.`
      : "No active goal on file.",
    `Today: ${focus}.`,
    DISCLAIMER,
  ].join(" ");
}
