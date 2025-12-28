
export interface SalesDataPoint {
  date: string;
  sales: number;
  price?: number;
  promotions?: boolean;
  stockLevel?: number;
}

export interface ForecastPoint {
  date: string;
  predictedDemand: number;
  confidenceIntervalUpper: number;
  confidenceIntervalLower: number;
}

export interface PerformanceMetrics {
  mape: number;
  rmse: number;
  mae: number;
  bias: string;
}

export interface BusinessInsight {
  title: string;
  description: string;
  impact: 'high' | 'medium' | 'low';
  type: 'seasonality' | 'promotion' | 'trend' | 'risk';
}

export interface ForecastResult {
  shortTerm: ForecastPoint[];
  mediumTerm: ForecastPoint[];
  longTerm: ForecastPoint[];
  metrics: PerformanceMetrics;
  insights: BusinessInsight[];
  trendIndicator: 'increasing' | 'decreasing' | 'stable';
  seasonalityNotes: string;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  historicalData: SalesDataPoint[];
}
