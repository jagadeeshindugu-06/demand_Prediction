
import React from 'react';
import { AlertTriangle, TrendingUp, Calendar, Zap } from 'lucide-react';
import { BusinessInsight } from '../types';

const InsightCard: React.FC<{ insight: BusinessInsight }> = ({ insight }) => {
  const getIcon = () => {
    switch (insight.type) {
      case 'seasonality': return <Calendar className="w-5 h-5 text-purple-500" />;
      case 'promotion': return <Zap className="w-5 h-5 text-yellow-500" />;
      case 'trend': return <TrendingUp className="w-5 h-5 text-blue-500" />;
      case 'risk': return <AlertTriangle className="w-5 h-5 text-red-500" />;
      default: return <TrendingUp className="w-5 h-5 text-gray-500" />;
    }
  };

  const getImpactColor = () => {
    switch (insight.impact) {
      case 'high': return 'bg-red-50 text-red-700 border-red-100';
      case 'medium': return 'bg-yellow-50 text-yellow-700 border-yellow-100';
      case 'low': return 'bg-blue-50 text-blue-700 border-blue-100';
    }
  };

  return (
    <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex gap-4 items-start transition-all hover:shadow-md">
      <div className="p-2 bg-gray-50 rounded-lg">
        {getIcon()}
      </div>
      <div className="flex-1">
        <div className="flex items-center justify-between mb-1">
          <h4 className="font-semibold text-gray-900">{insight.title}</h4>
          <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${getImpactColor()}`}>
            {insight.impact} Impact
          </span>
        </div>
        <p className="text-sm text-gray-600 leading-relaxed">{insight.description}</p>
      </div>
    </div>
  );
};

export default InsightCard;
