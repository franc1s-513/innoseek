
import { GoogleGenAI, Type } from "@google/genai";
import { SensorReading, HealthReport, RiskAnalysis } from "../types";

export const analyzeRiskWithAI = async (
  currentReading: SensorReading,
  recentReports: HealthReport[]
): Promise<RiskAnalysis> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const prompt = `
    Analyze the following cotton dust sensor data and worker health reports for a small-scale textile factory.
    Sensor Data: PM2.5: ${currentReading.pm25}µg/m³, PM10: ${currentReading.pm10}µg/m³, Humidity: ${currentReading.humidity}%.
    Recent Symptoms Reported: ${recentReports.flatMap(r => r.symptoms).join(', ')}.
    
    Determine the Risk Level (Safe, Warning, Hazardous). 
    Provide a specific recommendation for intervention (e.g., increase ventilation, wear N95, pause operation).
    Generate a short, urgent warning message in a common local language (Hindi/Tamil style transliteration) for workers who may be illiterate but can understand spoken alerts.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          riskLevel: { type: Type.STRING },
          recommendation: { type: Type.STRING },
          localAlert: { type: Type.STRING }
        },
        required: ["riskLevel", "recommendation", "localAlert"]
      }
    }
  });

  const text = response.text || "{}";
  return JSON.parse(text) as RiskAnalysis;
};

export const generateHealthAdvice = async (symptoms: string[]): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `As a health safety expert for textile workers, provide simple, actionable advice for someone experiencing: ${symptoms.join(', ')}. Focus on cotton dust protection. Keep it short.`,
  });
  return response.text || "Seek medical attention immediately if symptoms persist.";
};
