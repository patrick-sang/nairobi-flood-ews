import { Router } from "../deps.ts";
import { floodModel } from "../services/flood-model.ts";
import { geeService } from "../services/gee-service.ts";
import { notificationService } from "../services/notification-service.ts";

export const apiRouter = new Router();

// Get current flood risk
apiRouter.get("/api/risk", async (ctx) => {
  const risk = await floodModel.getCurrentRisk();
  ctx.response.body = { success: true, data: risk };
});

// Get rainfall data
apiRouter.get("/api/rainfall", async (ctx) => {
  const rainfall = await geeService.getRainfallData();
  ctx.response.body = { success: true, data: rainfall };
});

// Get river levels
apiRouter.get("/api/rivers", async (ctx) => {
  const rivers = await floodModel.getRiverLevels();
  ctx.response.body = { success: true, data: rivers };
});

// Get risk zones (GeoJSON)
apiRouter.get("/api/risk-zones", async (ctx) => {
  const geojson = await Deno.readTextFile("./data/risk-zones.geojson");
  ctx.response.body = JSON.parse(geojson);
});

// Get evacuation centers
apiRouter.get("/api/evacuation-centers", async (ctx) => {
  const geojson = await Deno.readTextFile("./data/rescue-centers.geojson");
  ctx.response.body = JSON.parse(geojson);
});

// Get sensor data
apiRouter.get("/api/sensors", async (ctx) => {
  const sensors = await Deno.readTextFile("./data/sensors.geojson");
  ctx.response.body = JSON.parse(sensors);
});

// Report flooding (community input)
apiRouter.post("/api/report-flood", async (ctx) => {
  const body = await ctx.request.body().value;
  const report = {
    ...body,
    timestamp: new Date().toISOString(),
    verified: false
  };
  
  // Store report
  const reports = await loadReports();
  reports.push(report);
  await Deno.writeTextFile("./data/community-reports.json", JSON.stringify(reports, null, 2));
  
  // Broadcast via WebSocket
  await broadcastFloodReport(report);
  
  ctx.response.body = { success: true, report };
});

// Subscribe to alerts
apiRouter.post("/api/subscribe", async (ctx) => {
  const { phone, email, area } = await ctx.request.body().value;
  await notificationService.subscribe(phone, email, area);
  ctx.response.body = { success: true, message: "Subscribed to alerts" };
});

// Get road closures
apiRouter.get("/api/road-closures", async (ctx) => {
  const closures = await Deno.readTextFile("./data/road-closures.json");
  ctx.response.body = JSON.parse(closures);
});

async function loadReports() {
  try {
    const data = await Deno.readTextFile("./data/community-reports.json");
    return JSON.parse(data);
  } catch {
    return [];
  }
}

async function broadcastFloodReport(report: any) {
  // WebSocket broadcast logic
  const { broadcastToAll } = await import("./websocket.ts");
  broadcastToAll({
    type: "FLOOD_REPORT",
    data: report
  });
}