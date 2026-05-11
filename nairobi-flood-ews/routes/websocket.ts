import { WebSocketServer, WebSocket } from "../deps.ts";
import { Application } from "../deps.ts";

let wsClients: Map<string, WebSocket> = new Map();

export function setupWebSocket(app: Application) {
  const wss = new WebSocketServer(8080);
  
  wss.on("connection", (ws: WebSocket) => {
    const clientId = crypto.randomUUID();
    wsClients.set(clientId, ws);
    console.log(`Client ${clientId} connected`);
    
    ws.on("message", (message: string) => {
      try {
        const data = JSON.parse(message);
        handleClientMessage(clientId, data, ws);
      } catch (e) {
        console.error("Invalid message:", e);
      }
    });
    
    ws.on("close", () => {
      wsClients.delete(clientId);
      console.log(`Client ${clientId} disconnected`);
    });
    
    // Send initial data
    ws.send(JSON.stringify({
      type: "INIT",
      data: { message: "Connected to Nairobi Flood EWS" }
    }));
  });
  
  console.log("WebSocket server running on port 8080");
}

function handleClientMessage(clientId: string, data: any, ws: WebSocket) {
  switch (data.type) {
    case "SUBSCRIBE_RISK":
      // Subscribe to risk updates for specific area
      break;
    case "REQUEST_LOCATION":
      ws.send(JSON.stringify({
        type: "LOCATION_DATA",
        data: getFloodDataForLocation(data.lat, data.lng)
      }));
      break;
  }
}

export function broadcastToAll(message: any) {
  const msgStr = JSON.stringify(message);
  wsClients.forEach((client) => {
    if (client.isOpen) {
      client.send(msgStr);
    }
  });
}

function getFloodDataForLocation(lat: number, lng: number) {
  // Implement flood data lookup
  return { risk: "medium", waterLevel: 1.2 };
}

// Periodic broadcast of sensor updates
setInterval(async () => {
  const sensorData = await getLatestSensorReadings();
  broadcastToAll({
    type: "SENSOR_UPDATE",
    data: sensorData
  });
}, 30000);

async function getLatestSensorReadings() {
  try {
    const data = await Deno.readTextFile("./data/sensors.geojson");
    return JSON.parse(data);
  } catch {
    return [];
  }
}