const fs = require("fs");
let s = fs.readFileSync("src/App.tsx", "utf8");
if (!s.includes("ApiMonitorPanel")) {
  s = 'import { ApiMonitorPanel } from "./components/ApiMonitorPanel";\n' + s;
  const tag = '<div className="max-w-7xl mx-auto px-4 pb-10"><ApiMonitorPanel upstreamResult={{missionId:"MSN-01",targetPartId:"PRT-01",quantity:1,selectedTransportId:"TRN-02",rejectedTransportId:"TRN-01",totalEffectiveHours:58,deadlineHours:72,firedRules:["R-402","R-108"],lineageId:"LIN-MSN01-PRT01-TRN02"}} /></div>\n';
  const i = s.lastIndexOf("</div>");
  s = s.slice(0, i) + tag + s.slice(i);
  fs.writeFileSync("src/App.tsx", s);
}
