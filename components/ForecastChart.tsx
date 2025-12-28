
import React from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  Line,
  ComposedChart
} from 'recharts';
import { SalesDataPoint, ForecastPoint } from '../types';

interface ForecastChartProps {
  historical: SalesDataPoint[];
  forecast: ForecastPoint[];
  title: string;
}

const ForecastChart: React.FC<ForecastChartProps> = ({ historical, forecast, title }) => {
  // Merge historical and forecast data for the chart
  const data = [
    ...historical.map(d => ({
      date: d.date,
      actual: d.sales,
      isHistorical: true
    })),
    ...forecast.map(f => ({
      date: f.date,
      forecast: Math.round(f.predictedDemand),
      upper: Math.round(f.confidenceIntervalUpper),
      lower: Math.round(f.confidenceIntervalLower),
      isHistorical: false
    }))
  ].slice(-60); // Show last 30 historical and future forecast

  return (
    <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
      <h3 className="text-lg font-semibold text-gray-800 mb-6">{title}</h3>
      <div className="h-[400px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
            <XAxis 
              dataKey="date" 
              stroke="#94a3b8" 
              fontSize={12} 
              tickLine={false} 
              axisLine={false}
              tickFormatter={(val) => new Date(val).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
            />
            <YAxis 
              stroke="#94a3b8" 
              fontSize={12} 
              tickLine={false} 
              axisLine={false}
              tickFormatter={(val) => val.toLocaleString()}
            />
            <Tooltip
              contentStyle={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px' }}
              labelFormatter={(val) => new Date(val).toLocaleDateString(undefined, { dateStyle: 'long' })}
            />
            <Legend verticalAlign="top" height={36}/>
            
            {/* Historical Area */}
            <Area
              type="monotone"
              dataKey="actual"
              stroke="#3b82f6"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#colorActual)"
              name="Historical Sales"
            />
            
            {/* Confidence Interval */}
            <Area
              type="monotone"
              dataKey="upper"
              stroke="transparent"
              fill="#e2e8f0"
              fillOpacity={0.4}
              name="Confidence Range"
            />
            <Area
              type="monotone"
              dataKey="lower"
              stroke="transparent"
              fill="#e2e8f0"
              fillOpacity={0}
              name=""
              legendType="none"
            />

            {/* Forecast Line */}
            <Line
              type="monotone"
              dataKey="forecast"
              stroke="#10b981"
              strokeWidth={2}
              strokeDasharray="5 5"
              dot={{ r: 4 }}
              name="AI Predicted Demand"
            />

            <defs>
              <linearGradient id="colorActual" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
              </linearGradient>
            </defs>
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default ForecastChart;
