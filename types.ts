
export interface SensorReading {
  timestamp: string;
  pm25: number;
  pm10: number;
  humidity: number;
  temperature: number;
}

export interface HealthReport {
  id: string;
  workerName: string;
  symptoms: string[];
  severity: 'Low' | 'Medium' | 'High';
  date: string;
}

export interface RiskAnalysis {
  riskLevel: 'Safe' | 'Warning' | 'Hazardous';
  recommendation: string;
  localAlert: string;
}

export enum View {
  DASHBOARD = 'DASHBOARD',
  HEALTH_LOGS = 'HEALTH_LOGS',
  AI_INSIGHTS = 'AI_INSIGHTS',
  RESOURCES = 'RESOURCES'
}
