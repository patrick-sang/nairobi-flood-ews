import { config } from "../config.ts";

async function deploy() {
  console.log("🚀 Deploying Nairobi Flood EWS...");
  
  // Check environment
  if (!config.geeApiKey) {
    console.warn("⚠️ GEE_API_KEY not set, using demo mode");
  }
  
  // Create data directory if not exists
  try {
    await Deno.mkdir("./data", { recursive: true });
    await Deno.mkdir("./logs", { recursive: true });
    console.log("✅ Data directories created");
  } catch (e) {
    console.log("📁 Directories already exist");
  }
  
  // Initialize default GeoJSON files
  await initDefaultGeoJSON();
  
  // Start server
  console.log("🎯 Starting server...");
  const cmd = new Deno.Command("deno", {
    args: ["task", "start"],
    stdout: "inherit",
    stderr: "inherit"
  });
  
  await cmd.spawn();
}

async function initDefaultGeoJSON() {
  const defaultZones = {
    type: "FeatureCollection",
    features: [
      {
        type: "Feature",
        properties: { name: "Mathare Valley", risk: "critical", population: 198000 },
        geometry: { type: "Point", coordinates: [36.8347, -1.2583] }
      },
      {
        type: "Feature",
        properties: { name: "Kibera", risk: "critical", population: 250000 },
        geometry: { type: "Point", coordinates: [36.7792, -1.3158] }
      },
      {
        type: "Feature",
        properties: { name: "Mukuru", risk: "high", population: 120000 },
        geometry: { type: "Point", coordinates: [36.8708, -1.3097] }
      }
    ]
  };
  
  await Deno.writeTextFile("./data/risk-zones.geojson", JSON.stringify(defaultZones, null, 2));
  
  const defaultCenters = {
    type: "FeatureCollection",
    features: [
      {
        type: "Feature",
        properties: { name: "Kasarani Stadium", capacity: 60000, contact: "0700123456" },
        geometry: { type: "Point", coordinates: [36.8969, -1.2267] }
      },
      {
        type: "Feature",
        properties: { name: "Nyayo Stadium", capacity: 30000, contact: "0700123457" },
        geometry: { type: "Point", coordinates: [36.8225, -1.3081] }
      }
    ]
  };
  
  await Deno.writeTextFile("./data/rescue-centers.geojson", JSON.stringify(defaultCenters, null, 2));
  
  console.log("✅ Default GeoJSON files created");
}

await deploy();