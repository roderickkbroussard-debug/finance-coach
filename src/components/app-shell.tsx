"use client";

import { FinanceProvider, useFinance } from "@/lib/store";
import { OnboardingView } from "@/components/onboarding";
import { MainTabs } from "@/components/main-tabs";

function Root() {
  const { ready, state } = useFinance();

  if (!ready) {
    return (
      <div className="flex min-h-dvh items-center justify-center text-muted">
        Loading your plan…
      </div>
    );
  }

  if (!state.profile.hasCompletedOnboarding) {
    return <OnboardingView />;
  }

  return <MainTabs />;
}

export function AppShell() {
  return (
    <FinanceProvider>
      <Root />
    </FinanceProvider>
  );
}
