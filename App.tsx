
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  Search, Filter, RefreshCcw, Download, Plus, AlertCircle, CheckCircle2, 
  Zap, Package, Upload, FileText, FileDown, CalendarDays, BarChart3, 
  Clock, ShieldCheck, ShoppingCart, ArrowUpRight, ArrowDownRight, 
  Layers, Info, PieChart, Activity, X, Truck, Calendar, CreditCard, ChevronRight,
  Settings as SettingsIcon, Bell, BrainCircuit, Globe, User, Shield, Moon
} from 'lucide-react';
import Sidebar from './components/Sidebar';
import ForecastChart from './components/ForecastChart';
import InsightCard from './components/InsightCard';
import LoginView from './components/LoginView';
import { MOCK_PRODUCTS } from './constants';
import { Product, ForecastResult, SalesDataPoint, ForecastPoint } from './types';
import { generateForecast } from './services/geminiService';

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [selectedProduct, setSelectedProduct] = useState<Product>(MOCK_PRODUCTS[0]);
  const [customProducts, setCustomProducts] = useState<Product[]>([]);
  const [forecast, setForecast] = useState<ForecastResult | null>(null);
  const [forecastHorizon, setForecastHorizon] = useState<'short' | 'medium' | 'long'>('medium');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  
  // Settings States
  const [aiModel, setAiModel] = useState<'flash' | 'pro'>('flash');
  const [lowStockThreshold, setLowStockThreshold] = useState(15);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleGenerateForecast = useCallback(async (product: Product) => {
    if (!product.historicalData || product.historicalData.length < 5) {
      setError("Insufficient data. Please provide at least 5 historical data points.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const result = await generateForecast(product);
      setForecast(result);
    } catch (err) {
      console.error("Forecasting Error:", err);
      setError("Failed to generate forecast. Please check your API key and try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated && activeTab !== 'settings') {
      handleGenerateForecast(selectedProduct);
    }
  }, [selectedProduct, handleGenerateForecast, isAuthenticated, activeTab]);

  const downloadSampleCSV = () => {
    const rows = [['date', 'sales']];
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 60);

    for (let i = 0; i < 60; i++) {
      const d = new Date(startDate);
      d.setDate(d.getDate() + i);
      const baseSales = 100 + (i * 0.5); 
      const noise = Math.random() * 20;
      const seasonality = Math.sin(i / 3.5) * 15;
      rows.push([d.toISOString().split('T')[0], Math.round(baseSales + noise + seasonality).toString()]);
    }

    const csvContent = "data:text/csv;charset=utf-8," + rows.map(e => e.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "sample_demand_data.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const lines = text.split('\n').filter(line => line.trim() !== '');
        if (lines.length < 2) throw new Error("File is empty or missing data rows.");

        const headers = lines[0].toLowerCase().split(',').map(h => h.trim());
        const dateIdx = headers.findIndex(h => h.includes('date') || h.includes('time'));
        const salesIdx = headers.findIndex(h => h.includes('sales') || h.includes('demand') || h.includes('qty'));

        if (dateIdx === -1 || salesIdx === -1) throw new Error("CSV must have 'date' and 'sales' headers.");

        const data: SalesDataPoint[] = lines.slice(1).map((line) => {
          const parts = line.split(',');
          const dateStr = parts[dateIdx]?.trim();
          const salesStr = parts[salesIdx]?.trim();
          if (!dateStr || isNaN(Date.parse(dateStr))) return null;
          return { date: new Date(dateStr).toISOString().split('T')[0], sales: parseFloat(salesStr) || 0 };
        }).filter((p): p is SalesDataPoint => p !== null && p.date !== 'NaN-01-01');

        if (data.length === 0) throw new Error("No valid rows found in CSV.");

        const newProduct: Product = {
          id: `UP-${Date.now()}`,
          name: file.name.replace('.csv', ''),
          category: 'Uploaded Data',
          historicalData: data.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
        };

        setCustomProducts(prev => [newProduct, ...prev]);
        setSelectedProduct(newProduct);
      } catch (err: any) {
        setError(err.message || "Failed to parse CSV file.");
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const activeForecastData: ForecastPoint[] = forecast 
    ? (forecastHorizon === 'short' ? forecast.shortTerm : forecastHorizon === 'medium' ? forecast.mediumTerm : forecast.longTerm)
    : [];

  const stats = [
    { label: 'Forecast Accuracy', value: forecast ? `${(100 - (forecast.metrics.mape * 100)).toFixed(1)}%` : '---', icon: CheckCircle2, color: 'text-green-600' },
    { label: 'Projected Peak', value: forecast ? Math.max(...activeForecastData.map(p => p.predictedDemand)).toFixed(0) : '---', icon: Zap, color: 'text-yellow-600' },
    { label: 'Model Confidence', value: forecast ? `${(100 - (forecast.metrics.rmse / 10)).toFixed(1)}%` : '---', icon: BarChart3, color: 'text-blue-600' },
    { label: 'Trend', value: forecast ? forecast.trendIndicator.toUpperCase() : '---', icon: Clock, color: 'text-purple-600' },
  ];

  const handlePlaceOrder = () => {
    setOrderSuccess(true);
    setTimeout(() => {
      setOrderSuccess(false);
      setIsOrderModalOpen(false);
    }, 2000);
  };

  const renderDashboard = () => (
    <div className="space-y-8 animate-in fade-in duration-300">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:border-blue-200 transition-colors">
            <div className="flex justify-between items-start mb-4">
              <span className="text-sm font-medium text-gray-500">{stat.label}</span>
              <stat.icon className={`w-5 h-5 ${stat.color} opacity-20`} />
            </div>
            <h4 className="text-2xl font-bold text-gray-900">{stat.value}</h4>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          {forecast && (
            <ForecastChart 
              historical={selectedProduct.historicalData} 
              forecast={forecast.mediumTerm} 
              title="Quick Outlook (30 Days)" 
            />
          )}
        </div>
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <Zap className="w-5 h-5 text-blue-600" />
              Strategic Insights
            </h3>
            <div className="space-y-4">
              {forecast?.insights.slice(0, 3).map((insight, idx) => (
                <InsightCard key={idx} insight={insight} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderForecasting = () => (
    <div className="space-y-8 animate-in slide-in-from-bottom-2 duration-500">
      <div className="bg-white p-8 rounded-xl border border-gray-200 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h3 className="text-2xl font-bold text-gray-900">Advanced Demand Projection</h3>
            <p className="text-gray-500">Multi-horizon modeling powered by Gemini-3 Pro</p>
          </div>
          <div className="flex bg-gray-100 p-1 rounded-xl shadow-inner">
            {[
              { id: 'short', label: '7 Days', desc: 'Operational' },
              { id: 'medium', label: '30 Days', desc: 'Tactical' },
              { id: 'long', label: '90 Days', desc: 'Strategic' }
            ].map(h => (
              <button
                key={h.id}
                onClick={() => setForecastHorizon(h.id as any)}
                className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${
                  forecastHorizon === h.id ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-800'
                }`}
              >
                {h.label}
                <span className="block text-[10px] font-medium opacity-60 font-normal">{h.desc}</span>
              </button>
            ))}
          </div>
        </div>

        {forecast && (
          <div className="space-y-8">
            <ForecastChart 
              historical={selectedProduct.historicalData} 
              forecast={activeForecastData} 
              title={`${forecastHorizon.charAt(0).toUpperCase() + forecastHorizon.slice(1)} Term Prediction`}
            />
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="md:col-span-2 bg-gray-50 p-6 rounded-xl border border-gray-100">
                <h4 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-blue-500" />
                  Model Logic & Seasonality Brief
                </h4>
                <p className="text-gray-600 leading-relaxed text-sm">
                  {forecast.seasonalityNotes}
                </p>
                <div className="mt-6 flex flex-wrap gap-2">
                  <span className="px-3 py-1 bg-white border border-gray-200 rounded-full text-xs font-semibold text-gray-600">
                    Cycle Detected: {forecast.trendIndicator}
                  </span>
                  <span className="px-3 py-1 bg-white border border-gray-200 rounded-full text-xs font-semibold text-gray-600">
                    MAPE: {(forecast.metrics.mape * 100).toFixed(1)}%
                  </span>
                </div>
              </div>
              
              <div className="bg-blue-600 text-white p-6 rounded-xl shadow-lg flex flex-col justify-between">
                <div>
                  <h4 className="font-bold mb-2">Confidence Score</h4>
                  <p className="text-3xl font-black mb-4">{(100 - forecast.metrics.mape * 100).toFixed(1)}%</p>
                  <p className="text-xs opacity-80 leading-relaxed">
                    Based on historical variance and seasonality strength, this model shows high reliability for the {forecastHorizon}-term horizon.
                  </p>
                </div>
                <button className="mt-6 w-full py-2 bg-white/10 hover:bg-white/20 border border-white/30 rounded-lg text-sm font-bold transition-all">
                  View Data Reliability
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-800">Forecast Ledger: {forecastHorizon.toUpperCase()}</h3>
          <button className="text-sm font-bold text-blue-600 flex items-center gap-1 hover:underline">
            <Download className="w-4 h-4" /> CSV Export
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50 text-xs font-bold text-gray-500 uppercase">
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Predicted Sales</th>
                <th className="px-6 py-4">Range (Low)</th>
                <th className="px-6 py-4">Range (High)</th>
                <th className="px-6 py-4">Volatility</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {activeForecastData.map((p, i) => (
                <tr key={i} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">{new Date(p.date).toLocaleDateString(undefined, { dateStyle: 'medium' })}</td>
                  <td className="px-6 py-4 text-sm font-bold text-blue-600">{Math.round(p.predictedDemand).toLocaleString()}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{Math.round(p.confidenceIntervalLower).toLocaleString()}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{Math.round(p.confidenceIntervalUpper).toLocaleString()}</td>
                  <td className="px-6 py-4">
                    <div className="w-16 bg-gray-100 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-blue-500 h-full" style={{ width: `${Math.min(100, (p.confidenceIntervalUpper - p.confidenceIntervalLower) / 2)}%` }}></div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderInventory = () => {
    if (!forecast) return null;

    const avgMonthlyDemand = Math.round(forecast.mediumTerm.reduce((acc, curr) => acc + curr.predictedDemand, 0));
    const safetyStock = Math.round(avgMonthlyDemand * 0.15); 
    const reorderPoint = Math.round(safetyStock + (avgMonthlyDemand / 30) * 7); 
    const currentStock = Math.round(avgMonthlyDemand * 0.45); 
    const stockStatus = currentStock < reorderPoint ? 'Critical' : currentStock < safetyStock + reorderPoint ? 'Low' : 'Healthy';

    return (
      <div className="space-y-8 animate-in fade-in duration-300">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center">
              <Package className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Safety Stock</p>
              <h4 className="text-2xl font-black text-gray-800">{safetyStock.toLocaleString()}</h4>
            </div>
          </div>
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-yellow-50 flex items-center justify-center">
              <ShoppingCart className="w-6 h-6 text-yellow-600" />
            </div>
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Reorder Point</p>
              <h4 className="text-2xl font-black text-gray-800">{reorderPoint.toLocaleString()}</h4>
            </div>
          </div>
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex items-center gap-4">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
              stockStatus === 'Healthy' ? 'bg-green-50' : 'bg-red-50'
            }`}>
              <ShieldCheck className={`w-6 h-6 ${stockStatus === 'Healthy' ? 'text-green-600' : 'text-red-600'}`} />
            </div>
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Stock Health</p>
              <h4 className={`text-2xl font-black ${
                stockStatus === 'Healthy' ? 'text-green-600' : 'text-red-600'
              }`}>{stockStatus}</h4>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 bg-white p-8 rounded-xl border border-gray-200 shadow-sm">
            <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2">
              <Layers className="w-5 h-5 text-blue-600" />
              Inventory Optimization Logic
            </h3>
            <div className="space-y-6">
              <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg">
                <Info className="w-5 h-5 text-blue-500 mt-1" />
                <div>
                  <h4 className="font-bold text-gray-800 text-sm">Lead Time Analysis</h4>
                  <p className="text-xs text-gray-600 mt-1">
                    Based on your historical sales variance (RMSE: {forecast.metrics.rmse.toFixed(1)}), the AI suggests a lead time of 7 days to maintain a 95% service level.
                  </p>
                </div>
              </div>
              <div className="relative pt-6">
                <div className="flex justify-between text-xs font-bold text-gray-400 mb-2 uppercase">
                  <span>Stock Depletion Path</span>
                  <span>Days remaining: ~14</span>
                </div>
                <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-600 rounded-full" style={{ width: '45%' }}></div>
                </div>
                <div className="mt-4 flex justify-between">
                  <div className="text-center">
                    <p className="text-[10px] font-bold text-gray-400">CURRENT</p>
                    <p className="text-sm font-bold text-gray-800">{currentStock}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-[10px] font-bold text-gray-400">REORDER</p>
                    <p className="text-sm font-bold text-yellow-600">{reorderPoint}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-[10px] font-bold text-gray-400">SAFETY</p>
                    <p className="text-sm font-bold text-red-600">{safetyStock}</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-8 pt-8 border-t border-gray-100">
              <button 
                onClick={() => setIsOrderModalOpen(true)}
                className="bg-blue-600 text-white w-full py-3 rounded-lg font-bold hover:bg-blue-700 transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-200"
              >
                <Plus className="w-4 h-4" />
                Create Procurement Order
              </button>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
              <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                <Clock className="w-5 h-5 text-orange-500" />
                Cycle Predictions
              </h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center p-3 border border-gray-100 rounded-lg hover:bg-gray-50 transition-colors">
                  <span className="text-sm font-medium text-gray-600">Peak Demand Window</span>
                  <span className="text-xs font-bold text-gray-900 bg-orange-50 px-2 py-1 rounded">Nov 12 - 18</span>
                </div>
                <div className="flex justify-between items-center p-3 border border-gray-100 rounded-lg hover:bg-gray-50 transition-colors">
                  <span className="text-sm font-medium text-gray-600">Next Stockout Risk</span>
                  <span className="text-xs font-bold text-red-600 bg-red-50 px-2 py-1 rounded">Critical (12 Days)</span>
                </div>
                <div className="flex justify-between items-center p-3 border border-gray-100 rounded-lg hover:bg-gray-50 transition-colors">
                  <span className="text-sm font-medium text-gray-600">Optimal Order Qty</span>
                  <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded">{Math.round(avgMonthlyDemand * 1.2)} Units</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderAnalytics = () => {
    if (!forecast) return null;

    return (
      <div className="space-y-8 animate-in fade-in duration-300">
        <div className="bg-white p-8 rounded-xl border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-2xl font-bold text-gray-900">Historical & Trend Analysis</h3>
              <p className="text-gray-500 text-sm">Decomposing sales patterns and variance metrics</p>
            </div>
            <div className="flex gap-2">
              <button className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all"><Filter className="w-4 h-4 text-gray-600" /></button>
              <button className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-all"><Download className="w-4 h-4 text-gray-600" /></button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[
              { label: 'Yearly Growth', val: '+12.4%', sub: 'vs last year', icon: ArrowUpRight, color: 'text-green-500' },
              { label: 'Volatility Index', val: 'Low', sub: 'Standard Deviation', icon: Activity, color: 'text-blue-500' },
              { label: 'Promo Efficiency', val: '84%', sub: 'Lift vs Base', icon: Zap, color: 'text-yellow-500' },
              { label: 'Market Share', val: '18.2%', sub: 'Category Avg', icon: PieChart, color: 'text-purple-500' },
            ].map((m, i) => (
              <div key={i} className="bg-gray-50 p-5 rounded-xl border border-gray-100">
                <div className="flex justify-between items-start mb-2">
                  <p className="text-[10px] font-black text-gray-400 uppercase">{m.label}</p>
                  <m.icon className={`w-4 h-4 ${m.color}`} />
                </div>
                <h4 className="text-xl font-black text-gray-800">{m.val}</h4>
                <p className="text-[10px] text-gray-500">{m.sub}</p>
              </div>
            ))}
          </div>

          <div className="bg-gray-50 rounded-xl p-6 border border-gray-100">
            <h4 className="text-sm font-bold text-gray-800 mb-6 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-blue-500" />
              Monthly Sales Distribution & Contribution
            </h4>
            <div className="h-48 flex items-end gap-2 px-4">
              {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((m, i) => {
                const height = 30 + Math.random() * 60;
                return (
                  <div key={m} className="flex-1 flex flex-col items-center gap-2 group">
                    <div className="relative w-full">
                      <div 
                        className="w-full bg-blue-200 group-hover:bg-blue-600 transition-all rounded-t-sm" 
                        style={{ height: `${height}%` }}
                      ></div>
                      <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] font-bold text-blue-600 opacity-0 group-hover:opacity-100 transition-all">
                        {Math.round(height * 10)}
                      </div>
                    </div>
                    <span className="text-[10px] font-bold text-gray-400">{m}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <h3 className="text-lg font-bold text-gray-800 mb-4">Correlation Factors</h3>
            <div className="space-y-4">
              {[
                { label: 'Seasonal Event (Holidays)', impact: 0.85, status: 'Positive' },
                { label: 'Discount Sensitivity', impact: 0.62, status: 'Moderate' },
                { label: 'Category Trend', impact: 0.45, status: 'Stable' },
                { label: 'Weather Variance', impact: 0.12, status: 'Low' },
              ].map((c, i) => (
                <div key={i} className="flex items-center gap-4">
                  <span className="text-xs font-medium text-gray-600 w-32 truncate">{c.label}</span>
                  <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-600" style={{ width: `${c.impact * 100}%` }}></div>
                  </div>
                  <span className="text-[10px] font-bold text-gray-900 w-12 text-right">{Math.round(c.impact * 100)}%</span>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <h3 className="text-lg font-bold text-gray-800 mb-4">Performance Insights</h3>
            <div className="space-y-4">
              {forecast.insights.map((insight, idx) => (
                <div key={idx} className="flex gap-3 items-start p-3 hover:bg-gray-50 rounded-lg transition-colors">
                  <div className={`p-1.5 rounded-md ${
                    insight.type === 'risk' ? 'bg-red-50 text-red-600' : 'bg-blue-50 text-blue-600'
                  }`}>
                    <Zap className="w-4 h-4" />
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-gray-800">{insight.title}</h5>
                    <p className="text-[11px] text-gray-500 leading-tight mt-0.5">{insight.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderSettings = () => (
    <div className="space-y-8 animate-in slide-in-from-right-4 fade-in duration-500">
      <div className="bg-white p-8 rounded-2xl border border-gray-200 shadow-sm">
        <div className="flex items-center gap-4 mb-8">
          <div className="p-3 bg-blue-50 rounded-2xl text-blue-600">
            <SettingsIcon className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-2xl font-black text-gray-900">System Configuration</h3>
            <p className="text-sm text-gray-500">Adjust AI modeling and system behavior</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* AI Settings */}
          <div className="space-y-6">
            <div className="flex items-center gap-3 border-b border-gray-100 pb-2">
              <BrainCircuit className="w-5 h-5 text-purple-500" />
              <h4 className="font-bold text-gray-800 uppercase tracking-widest text-xs">Intelligence Engine</h4>
            </div>
            
            <div className="space-y-4">
              <div 
                onClick={() => setAiModel('flash')}
                className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                  aiModel === 'flash' ? 'border-blue-500 bg-blue-50/30' : 'border-gray-100 bg-white hover:border-gray-200'
                }`}
              >
                <div className="flex justify-between items-start mb-1">
                  <span className="font-bold text-gray-900">Gemini 3 Flash</span>
                  {aiModel === 'flash' && <CheckCircle2 className="w-4 h-4 text-blue-500" />}
                </div>
                <p className="text-xs text-gray-500">Optimized for high-speed operational updates and short-term projections.</p>
              </div>

              <div 
                onClick={() => setAiModel('pro')}
                className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                  aiModel === 'pro' ? 'border-blue-500 bg-blue-50/30' : 'border-gray-100 bg-white hover:border-gray-200'
                }`}
              >
                <div className="flex justify-between items-start mb-1">
                  <span className="font-bold text-gray-900">Gemini 3 Pro</span>
                  {aiModel === 'pro' && <CheckCircle2 className="w-4 h-4 text-blue-500" />}
                </div>
                <p className="text-xs text-gray-500">Deep reasoning for strategic multi-year trends and complex market seasonality.</p>
              </div>
            </div>
          </div>

          {/* Alert Settings */}
          <div className="space-y-6">
            <div className="flex items-center gap-3 border-b border-gray-100 pb-2">
              <Bell className="w-5 h-5 text-orange-500" />
              <h4 className="font-bold text-gray-800 uppercase tracking-widest text-xs">Thresholds & Alerts</h4>
            </div>

            <div className="space-y-8">
              <div className="space-y-4">
                <div className="flex justify-between items-end">
                  <label className="text-sm font-bold text-gray-700">Low Stock Warning</label>
                  <span className="text-xs font-black text-blue-600 bg-blue-50 px-2 py-1 rounded">{lowStockThreshold} Units</span>
                </div>
                <input 
                  type="range" 
                  min="0" 
                  max="100" 
                  value={lowStockThreshold}
                  onChange={(e) => setLowStockThreshold(parseInt(e.target.value))}
                  className="w-full h-1.5 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-blue-600" 
                />
                <p className="text-[10px] text-gray-400">Trigger system-wide notification when projected stock drops below this value.</p>
              </div>

              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                <div>
                  <h5 className="text-sm font-bold text-gray-800">Email Digest</h5>
                  <p className="text-[11px] text-gray-500">Weekly demand summary sent to stakeholders.</p>
                </div>
                <button 
                  onClick={() => setNotificationsEnabled(!notificationsEnabled)}
                  className={`relative w-11 h-6 transition-colors rounded-full ${
                    notificationsEnabled ? 'bg-blue-600' : 'bg-gray-300'
                  }`}
                >
                  <div className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform ${
                    notificationsEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`} />
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-gray-100 grid grid-cols-1 md:grid-cols-3 gap-6">
           <div className="flex items-center gap-3 p-4 hover:bg-gray-50 rounded-xl transition-colors cursor-pointer group">
              <div className="p-2 bg-gray-100 rounded-lg text-gray-400 group-hover:bg-white group-hover:text-blue-500 transition-colors">
                <Globe className="w-5 h-5" />
              </div>
              <div>
                <h5 className="text-sm font-bold text-gray-800">Regional Prefs</h5>
                <p className="text-[10px] text-gray-400">Currency, Timezone, Unit</p>
              </div>
           </div>
           <div className="flex items-center gap-3 p-4 hover:bg-gray-50 rounded-xl transition-colors cursor-pointer group">
              <div className="p-2 bg-gray-100 rounded-lg text-gray-400 group-hover:bg-white group-hover:text-blue-500 transition-colors">
                <Shield className="w-5 h-5" />
              </div>
              <div>
                <h5 className="text-sm font-bold text-gray-800">Data Access</h5>
                <p className="text-[10px] text-gray-400">API Keys & External DBs</p>
              </div>
           </div>
           <div className="flex items-center gap-3 p-4 hover:bg-gray-50 rounded-xl transition-colors cursor-pointer group">
              <div className="p-2 bg-gray-100 rounded-lg text-gray-400 group-hover:bg-white group-hover:text-blue-500 transition-colors">
                <Moon className="w-5 h-5" />
              </div>
              <div>
                <h5 className="text-sm font-bold text-gray-800">Interface</h5>
                <p className="text-[10px] text-gray-400">Appearance & Theme</p>
              </div>
           </div>
        </div>

        <div className="mt-12 flex justify-end gap-3">
          <button className="px-6 py-2.5 text-sm font-bold text-gray-500 hover:text-gray-800">Reset Defaults</button>
          <button className="px-8 py-2.5 bg-blue-600 text-white rounded-xl font-bold shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all">Save Changes</button>
        </div>
      </div>

      <div className="bg-white p-8 rounded-2xl border border-gray-200 shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center text-gray-400 font-black">AD</div>
          <div>
            <h4 className="font-bold text-gray-900">Admin Account</h4>
            <p className="text-xs text-gray-500">admin@demandpulse.ai • Role: System Architect</p>
          </div>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg text-sm font-bold text-gray-600 hover:bg-gray-50">
          <User className="w-4 h-4" />
          Manage Profile
        </button>
      </div>
    </div>
  );

  const renderOrderModal = () => {
    if (!forecast) return null;
    const suggestedQty = Math.round(forecast.mediumTerm.reduce((acc, curr) => acc + curr.predictedDemand, 0) * 1.2);
    
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div 
          className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm animate-in fade-in duration-300"
          onClick={() => !orderSuccess && setIsOrderModalOpen(false)}
        ></div>
        
        <div className="relative bg-white w-full max-w-xl rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
          {orderSuccess ? (
            <div className="p-12 text-center space-y-4 flex flex-col items-center">
              <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mb-4">
                <CheckCircle2 className="w-12 h-12 text-green-500 animate-in zoom-in-75 duration-500" />
              </div>
              <h3 className="text-2xl font-black text-gray-900">Order Dispatched</h3>
              <p className="text-gray-500">Procurement #PR-9482 has been sent to the vendor and scheduled for fulfillment.</p>
            </div>
          ) : (
            <>
              <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white">
                    <ShoppingCart className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900">Procurement Config</h3>
                    <p className="text-xs text-gray-500">AI-Assisted Order Generation</p>
                  </div>
                </div>
                <button 
                  onClick={() => setIsOrderModalOpen(false)}
                  className="p-2 hover:bg-white rounded-full transition-colors"
                >
                  <X className="w-5 h-5 text-gray-400" />
                </button>
              </div>
              
              <div className="p-8 space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-gray-400 uppercase">Product</label>
                    <div className="p-3 bg-gray-50 border border-gray-100 rounded-lg text-sm font-semibold text-gray-800 truncate">
                      {selectedProduct.name}
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-gray-400 uppercase">Vendor</label>
                    <select className="w-full p-3 bg-white border border-gray-200 rounded-lg text-sm font-semibold text-gray-800 outline-none focus:ring-2 focus:ring-blue-500">
                      <option>Main Logistics Hub</option>
                      <option>Global Supplies Co.</option>
                      <option>Express Fulfillment Ltd</option>
                    </select>
                  </div>
                </div>

                <div className="p-5 bg-blue-50 rounded-xl border border-blue-100 space-y-3">
                  <div className="flex items-center gap-2 text-blue-700">
                    <Zap className="w-4 h-4" />
                    <span className="text-xs font-black uppercase">AI Recommendation</span>
                  </div>
                  <div className="flex items-end justify-between">
                    <div>
                      <p className="text-sm font-medium text-blue-800 leading-snug">
                        Based on the projected 12.4% trend increase, we suggest ordering:
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="text-2xl font-black text-blue-900">{suggestedQty}</span>
                      <span className="block text-[10px] font-bold text-blue-700">Units</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-gray-700">Adjust Quantity</span>
                    <input 
                      type="number" 
                      defaultValue={suggestedQty}
                      className="w-24 p-2 border border-gray-200 rounded-lg text-center font-bold text-gray-900 outline-none focus:ring-2 focus:ring-blue-500" 
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-gray-700">Priority</span>
                    <div className="flex gap-2">
                      {['Standard', 'Urgent'].map(p => (
                        <button key={p} className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
                          p === 'Standard' ? 'bg-blue-600 text-white shadow-md' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                        }`}>{p}</button>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-gray-700">Target Delivery</span>
                    <div className="flex items-center gap-2 text-sm font-semibold text-gray-500">
                      <Calendar className="w-4 h-4" />
                      In 7 Days (System Suggestion)
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-6 bg-gray-50 border-t border-gray-100 flex gap-4">
                <button 
                  onClick={() => setIsOrderModalOpen(false)}
                  className="flex-1 py-3 text-sm font-bold text-gray-500 hover:text-gray-800 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  onClick={handlePlaceOrder}
                  className="flex-[2] py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 flex items-center justify-center gap-2"
                >
                  Confirm & Place Order
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    );
  };

  if (!isAuthenticated) {
    return <LoginView onLogin={() => setIsAuthenticated(true)} />;
  }

  return (
    <div className="flex min-h-screen bg-[#f8fafc] animate-in fade-in duration-700">
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        onLogout={() => setIsAuthenticated(false)}
      />
      
      <main className="flex-1 overflow-y-auto pb-12">
        <header className="bg-white border-b border-gray-200 sticky top-0 z-10 px-8 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-gray-800">DemandPulse Analytics</h2>
            <p className="text-sm text-gray-500 truncate max-w-[300px]">Active Product: {selectedProduct.name}</p>
          </div>
          
          <div className="flex items-center gap-3">
            <button onClick={downloadSampleCSV} className="hidden sm:flex items-center gap-2 text-blue-600 bg-blue-50 px-3 py-2 rounded-lg text-sm font-semibold hover:bg-blue-100 transition-all">
              <FileDown className="w-4 h-4" /> Sample
            </button>
            <input type="file" ref={fileInputRef} className="hidden" accept=".csv" onChange={handleFileUpload} />
            <button onClick={() => fileInputRef.current?.click()} className="flex items-center gap-2 bg-white border border-gray-200 text-gray-700 px-4 py-2 rounded-lg text-sm font-semibold hover:bg-gray-50 shadow-sm transition-all">
              <Upload className="w-4 h-4" /> Upload CSV
            </button>
          </div>
        </header>

        <div className="p-8 max-w-7xl mx-auto space-y-8">
          {/* Controls - Hide on settings */}
          {activeTab !== 'settings' && (
            <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
              <select 
                className="bg-white border border-gray-200 rounded-lg px-4 py-2.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 min-w-[240px] shadow-sm"
                value={selectedProduct.id}
                onChange={(e) => {
                  const p = [...customProducts, ...MOCK_PRODUCTS].find(item => item.id === e.target.value);
                  if (p) setSelectedProduct(p);
                }}
              >
                <optgroup label="Uploaded Files">
                  {customProducts.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                  {customProducts.length === 0 && <option disabled>No files uploaded</option>}
                </optgroup>
                <optgroup label="System Defaults">
                  {MOCK_PRODUCTS.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </optgroup>
              </select>
              
              <div className="flex items-center gap-3">
                <button onClick={() => handleGenerateForecast(selectedProduct)} className="p-2.5 text-gray-500 hover:bg-white hover:text-blue-600 rounded-lg transition-all border border-transparent hover:border-gray-200">
                  <RefreshCcw className="w-5 h-5" />
                </button>
                <button className="flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-lg text-sm font-bold hover:bg-blue-700 shadow-md shadow-blue-200">
                  Generate Full PDF Report
                </button>
              </div>
            </div>
          )}

          {loading ? (
            <div className="bg-white h-[600px] rounded-xl border border-gray-200 flex flex-col items-center justify-center gap-6">
              <div className="relative w-20 h-20">
                <div className="absolute inset-0 border-4 border-blue-100 rounded-full"></div>
                <div className="absolute inset-0 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
              </div>
              <div className="text-center">
                <h3 className="text-lg font-bold text-gray-800 mb-1">AI Calculation in Progress</h3>
                <p className="text-sm text-gray-500">Executing advanced time-series analysis for {forecastHorizon}-term outlook...</p>
              </div>
            </div>
          ) : error ? (
            <div className="bg-red-50 border border-red-200 p-12 rounded-2xl text-center">
              <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
              <h3 className="text-xl font-black text-red-800 mb-2">Forecasting Terminated</h3>
              <p className="text-red-600 max-w-lg mx-auto mb-8 font-medium">{error}</p>
              <div className="flex gap-4 justify-center">
                <button onClick={() => handleGenerateForecast(selectedProduct)} className="bg-red-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-red-700 transition-all">Retry AI Model</button>
                <button onClick={() => fileInputRef.current?.click()} className="bg-white border border-red-200 text-red-700 px-8 py-3 rounded-xl font-bold hover:bg-red-100 transition-all">Change Dataset</button>
              </div>
            </div>
          ) : (
            <>
              {activeTab === 'dashboard' && renderDashboard()}
              {activeTab === 'forecast' && renderForecasting()}
              {activeTab === 'inventory' && renderInventory()}
              {activeTab === 'analytics' && renderAnalytics()}
              {activeTab === 'settings' && renderSettings()}
            </>
          )}

          {!forecast && !loading && !error && activeTab !== 'settings' && (
            <div onClick={() => fileInputRef.current?.click()} className="bg-white h-[500px] rounded-2xl border-2 border-dashed border-gray-200 flex flex-col items-center justify-center text-gray-400 cursor-pointer hover:border-blue-400 hover:bg-blue-50/20 transition-all group">
               <div className="p-6 bg-gray-50 rounded-full mb-6 group-hover:bg-blue-100 transition-colors">
                  <FileText className="w-16 h-16 text-gray-300 group-hover:text-blue-500" />
               </div>
               <h3 className="text-xl font-bold text-gray-700 mb-2">Ready to Analyze?</h3>
               <p className="font-medium text-gray-500">Upload your CSV with historical sales to generate a forecast.</p>
               <div className="mt-8 flex gap-6">
                 <button className="text-sm font-bold text-blue-600 hover:underline">Download Documentation</button>
                 <button onClick={(e) => { e.stopPropagation(); downloadSampleCSV(); }} className="text-sm font-bold text-blue-600 hover:underline">Get Sample File</button>
               </div>
            </div>
          )}
        </div>
      </main>
      
      {isOrderModalOpen && renderOrderModal()}
    </div>
  );
};

export default App;
