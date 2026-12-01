"use client";

import React from "react";
import { AuditLogPanel } from "@/components/AuditLogPanel";
import { HeaderBar } from "@/components/HeaderBar";
import { MissionBriefingBanner } from "@/components/MissionBriefingBanner";
import { Phase0Ingestion } from "@/components/Phase0Ingestion";
import { Phase1RiskView } from "@/components/Phase1RiskView";
import { Phase2ComparisonView } from "@/components/Phase2ComparisonView";
import { Phase3VerificationView } from "@/components/Phase3VerificationView";
import { useDemoStore } from "@/store/useDemoStore";

export function DemoDashboard() {
  const phase = useDemoStore((s) => s.phase);

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-cyan-500 focus:px-3 focus:py-1.5 focus:text-xs focus:font-bold focus:text-slate-950"
      >
        メインコンテンツへスキップ
      </a>

      <HeaderBar />

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-[1480px] flex-1 space-y-6 px-4 py-5 sm:px-6"
      >
        <MissionBriefingBanner />

        <div role="tabpanel" aria-labelledby={`phase-tab-${phase}`}>
          {phase === 0 && <Phase0Ingestion />}
          {phase === 1 && <Phase1RiskView />}
          {phase === 2 && <Phase2ComparisonView />}
          {phase === 3 && <Phase3VerificationView />}
        </div>

        <AuditLogPanel />
      </main>
    </div>
  );
}
