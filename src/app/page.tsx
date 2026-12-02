import { DemoDashboard } from "@/components/DemoDashboard";
import { ApiMonitorPanel } from "@/components/ApiMonitorPanel";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-slate-950">
      <DemoDashboard />
      <div className="max-w-7xl mx-auto px-4 pb-12">
        <ApiMonitorPanel
          upstreamResult={{
            missionId: "MSN-01",
            fromDepotId: "DEP-MAIN",
            toDepotId: "DEP-RMT",
            targetPartId: "PRT-01",
            quantity: 1,
            selectedTransportId: "TRN-02",
            rejectedTransportId: "TRN-01",
            totalEffectiveHours: 58,
            deadlineHours: 72,
            firedRules: ["R-402", "R-108"],
            lineageId: "LIN-MSN01-PRT01-TRN02",
          }}
        />
      </div>
    </div>
  );
}
