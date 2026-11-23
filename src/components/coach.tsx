"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { useFinance } from "@/lib/store";
import {
  buildAnonymizedSummary,
  localCoachReply,
} from "@/lib/types";
import {
  cn,
  resolveCoachClientKey,
  resolveCoachApiUrl,
} from "@/lib/utils";

type ChatMessage = {
  id: string;
  role: "coach" | "you";
  text: string;
  source?: "api" | "local";
};

export function CoachView() {
  const { state } = useFinance();
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const bottomRef = useRef<HTMLDivElement>(null);
  const apiUrl = resolveCoachApiUrl(state.settings.coachApiUrl); // also checks financecoach-api-url

  useEffect(() => {
    setMessages([
      {
        id: "welcome",
        role: "coach",
        text: localCoachReply(state),
        source: "local",
      },
    ]);
    // Only seed once when coach mounts / identity changes meaningfully
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.profile.identityStatement, state.goals[0]?.nextMicroAction]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, busy]);

  async function ask(question: string) {
    const trimmed = question.trim();
    if (!trimmed || busy) return;

    const youMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: "you",
      text: trimmed,
    };
    setMessages((prev) => [...prev, youMsg]);
    setInput("");
    setBusy(true);

    const summary = buildAnonymizedSummary(state);
    let reply = localCoachReply(state, trimmed);
    let source: "api" | "local" = "local";

    if (typeof navigator !== "undefined" && navigator.onLine) {
      const endpoints = [apiUrl, "/api/coach"].filter(
        (u, i, arr) => Boolean(u) && arr.indexOf(u) === i
      );
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      const clientKey = resolveCoachClientKey();
      if (clientKey) headers["X-FinanceCoach-Key"] = clientKey;
      const payload = JSON.stringify({
        question: trimmed,
        summary,
        snapshot: summary,
      });

      for (const endpoint of endpoints) {
        try {
          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), 10000);
          const res = await fetch(endpoint, {
            method: "POST",
            headers,
            body: payload,
            signal: controller.signal,
          });
          clearTimeout(timer);
          if (!res.ok) continue;
          const data = (await res.json()) as {
            reply?: string;
            message?: string;
          };
          const text = (data.reply || data.message || "").trim();
          if (text) {
            reply = text;
            source = "api";
            break;
          }
        } catch {
          // try next endpoint, then local template
        }
      }
    }

    setMessages((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        role: "coach",
        text: reply,
        source,
      },
    ]);
    setBusy(false);
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    void ask(input);
  }

  return (
    <div className="flex min-h-[70dvh] flex-col space-y-4 animate-rise">
      <header>
        <h1 className="font-display text-3xl text-ink">Coach</h1>
        <p className="mt-1 text-sm text-muted">
          Live endpoint: <span className="text-ink">{apiUrl}</span>
          {" · "}falls back locally if offline.
        </p>
      </header>

      <div className="flex-1 space-y-3 overflow-y-auto pb-2">
        {messages.map((m) => (
          <div
            key={m.id}
            className={cn(
              "max-w-[92%] rounded-2xl px-4 py-3 text-sm leading-relaxed",
              m.role === "coach"
                ? "bg-moss-100/80 text-moss-950"
                : "ml-auto bg-moss-700 text-white"
            )}
          >
            <p>{m.text}</p>
            {m.role === "coach" && m.source === "local" ? (
              <p className="mt-2 text-[11px] uppercase tracking-wide text-moss-800/70">
                Offline / local fallback
              </p>
            ) : null}
            {m.role === "coach" && m.source === "api" ? (
              <p className="mt-2 text-[11px] uppercase tracking-wide text-moss-800/70">
                Live API
              </p>
            ) : null}
          </div>
        ))}
        {busy ? (
          <p className="text-sm text-muted">Coach is thinking…</p>
        ) : null}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={onSubmit} className="space-y-2">
        <Textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about today’s money move…"
          rows={3}
        />
        <Button size="full" type="submit" disabled={busy || !input.trim()}>
          Send
        </Button>
      </form>

      <p className="pb-1 text-xs leading-relaxed text-muted">
        Cash-flow planning guidance only—not licensed financial or tax advice.
      </p>
    </div>
  );
}
