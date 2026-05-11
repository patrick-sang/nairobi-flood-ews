import { load } from "./deps.ts";

await load({ export: true });

export const config = {
  port: parseInt(Deno.env.get("PORT") || "8000"),
  geeApiKey: Deno.env.get("GEE_API_KEY") || "",
  smtpHost: Deno.env.get("SMTP_HOST") || "",
  smtpUser: Deno.env.get("SMTP_USER") || "",
  smtpPass: Deno.env.get("SMTP_PASS") || "",
  twilioSid: Deno.env.get("TWILIO_SID") || "",
  twilioToken: Deno.env.get("TWILIO_TOKEN") || "",
  
  // Nairobi bounds
  nairobiBounds: {
    north: -1.0,
    south: -1.5,
    east: 37.0,
    west: 36.6
  },
  
  // Flood thresholds
  thresholds: {
    critical: 3.0,  // meters
    high: 2.5,
    medium: 2.0,
    low: 1.5
  },
  
  // Update intervals (ms)
  intervals: {
    sensorData: 300000,    // 5 minutes
    geeData: 3600000,      // 1 hour
    weatherForecast: 21600000 // 6 hours
  }
};