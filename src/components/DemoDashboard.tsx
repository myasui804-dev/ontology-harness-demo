"use client";
import React from "react";
import { ArchitectureFlowPanel } from "@/components/ArchitectureFlowPanel";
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
      <HeaderBar />
      <main id="main-content" className="mx-auto w-full max-w-[1480px] flex-1 space-y-6 px-4 py-5 sm:px-6">
        <MissionBriefingBanner />
        <ArchitectureFlowPanel />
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
