import { config } from "../config.ts";
import { geeService } from "./gee-service.ts";

export class FloodModel {
  async getCurrentRisk() {
    const rainfall = await geeService.getRainfallData();
    const riverLevels = await this.getRiverLevels();
    const soilMoisture = await geeService.getSoilMoisture();
    
    const riskScore = this.calculateRiskScore(rainfall, riverLevels, soilMoisture);
    const riskLevel = this.getRiskLevel(riskScore);
    
    return {
      level: riskLevel,
      score: riskScore,
      rainfall: rainfall.current,
      riverLevel: riverLevels.nairobi,
      timestamp: new Date().toISOString()
    };
  }
  
  async getRiverLevels() {
    // Simulate river level data (would come from IoT sensors)
    return {
      nairobi: 2.4,
      ngong: 1.8,
      mathare: 2.1
    };
  }
  
  calculateRiskScore(rainfall: any, riverLevels: any, soilMoisture: any): number {
    // Weighted risk calculation
    const rainWeight = 0.4;
    const riverWeight = 0.4;
    const soilWeight = 0.2;
    
    const rainScore = Math.min(rainfall.current / 100, 1);
    const riverScore = Math.min(riverLevels.nairobi / config.thresholds.critical, 1);
    const soilScore = Math.min(soilMoisture / 0.5, 1);
    
    return (rainScore * rainWeight + riverScore * riverWeight + soilScore * soilWeight) * 100;
  }
  
  getRiskLevel(score: number): string {
    if (score > 80) return "critical";
    if (score > 60) return "high";
    if (score > 40) return "medium";
    return "low";
  }
  
  async predictNext24h() {
    const forecast = await geeService.getWeatherForecast();
    const predictions = [];
    
    for (let i = 0; i < 24; i++) {
      predictions.push({
        hour: i,
        risk: Math.random() * 100,
        waterLevel: 1.5 + Math.random() * 2
      });
    }
    
    return predictions;
  }
}

export const floodModel = new FloodModel();