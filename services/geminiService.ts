
import { GoogleGenAI, Type } from "@google/genai";
import { Product, ForecastResult } from "../types";

export const generateForecast = async (product: Product): Promise<ForecastResult> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `
    Perform a professional demand prediction and sales forecasting for the following product:
    Product Name: ${product.name}
    Category: ${product.category}
    Historical Data (last 90 days): ${JSON.stringify(product.historicalData)}

    Your task:
    1. Analyze the historical time series for trends, seasonality, and cyclic patterns.
    2. Use statistical and machine learning logic (like SARIMA/Prophet intuition) to project future demand.
    3. Generate forecasts for 3 horizons: 
       - Short Term (Next 7 days)
       - Medium Term (Next 30 days)
       - Long Term (Next 90 days)
    4. Provide confidence intervals for each point.
    5. Calculate standard performance metrics (MAPE, RMSE, MAE).
    6. Extract business insights regarding promotion sensitivity, seasonality, and risks.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          shortTerm: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                date: { type: Type.STRING },
                predictedDemand: { type: Type.NUMBER },
                confidenceIntervalUpper: { type: Type.NUMBER },
                confidenceIntervalLower: { type: Type.NUMBER }
              },
              required: ["date", "predictedDemand", "confidenceIntervalUpper", "confidenceIntervalLower"]
            }
          },
          mediumTerm: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                date: { type: Type.STRING },
                predictedDemand: { type: Type.NUMBER },
                confidenceIntervalUpper: { type: Type.NUMBER },
                confidenceIntervalLower: { type: Type.NUMBER }
              },
              required: ["date", "predictedDemand", "confidenceIntervalUpper", "confidenceIntervalLower"]
            }
          },
          longTerm: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                date: { type: Type.STRING },
                predictedDemand: { type: Type.NUMBER },
                confidenceIntervalUpper: { type: Type.NUMBER },
                confidenceIntervalLower: { type: Type.NUMBER }
              },
              required: ["date", "predictedDemand", "confidenceIntervalUpper", "confidenceIntervalLower"]
            }
          },
          metrics: {
            type: Type.OBJECT,
            properties: {
              mape: { type: Type.NUMBER },
              rmse: { type: Type.NUMBER },
              mae: { type: Type.NUMBER },
              bias: { type: Type.STRING }
            },
            required: ["mape", "rmse", "mae", "bias"]
          },
          insights: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                impact: { type: Type.STRING, enum: ["high", "medium", "low"] },
                type: { type: Type.STRING, enum: ["seasonality", "promotion", "trend", "risk"] }
              },
              required: ["title", "description", "impact", "type"]
            }
          },
          trendIndicator: { type: Type.STRING, enum: ["increasing", "decreasing", "stable"] },
          seasonalityNotes: { type: Type.STRING }
        },
        required: ["shortTerm", "mediumTerm", "longTerm", "metrics", "insights", "trendIndicator", "seasonalityNotes"]
      }
    }
  });

  return JSON.parse(response.text.trim());
};
