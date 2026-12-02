import { ApiMonitorPanel } from "../components/ApiMonitorPanel";
import { DemoDashboard } from "@/components/DemoDashboard";

export default function HomePage() {
  return <DemoDashboard />;
}
      <div className="max-w-7xl mx-auto px-4 pb-12">
        <ApiMonitorPanel upstreamResult={{ missionId: "MSN-01", targetPartId: "PRT-01", quantity: 1, selectedTransportId: "TRN-02", rejectedTransportId: "TRN-01", totalEffectiveHours: 58, deadlineHours: 72, firedRules: ["R-402", "R-108"], lineageId: "LIN-MSN01-PRT01-TRN02" }} />
      </div>

