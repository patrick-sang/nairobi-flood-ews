import { config } from "../config.ts";
import { geeService } from "../services/gee-service.ts";

async function fetchGEEData() {
  console.log("📡 Fetching Google Earth Engine data...");
  
  try {
    // Fetch all data sources
    const rainfall = await geeService.getRainfallData();
    const forecast = await geeService.getWeatherForecast();
    const historical = await geeService.getHistoricalData();
    
    // Save to files
    await Deno.writeTextFile("./data/rainfall-latest.json", JSON.stringify(rainfall, null, 2));
    await Deno.writeTextFile("./data/forecast.json", JSON.stringify(forecast, null, 2));
    await Deno.writeTextFile("./data/historical.json", JSON.stringify(historical, null, 2));
    
    console.log("✅ GEE data updated successfully");
    console.log(`   Rainfall: ${rainfall.current} mm (24h)`);
    console.log(`   Forecast: ${forecast.hourly[0].rainfall} mm next hour`);
    
    // Check for alert conditions
    if (rainfall.current > 80) {
      console.log("⚠️ HIGH RAINFALL ALERT - Check flood risk!");
    }
    
  } catch (error) {
    console.error("❌ Error fetching GEE data:", error);
    Deno.exit(1);
  }
}

// Run the script
await fetchGEEData();