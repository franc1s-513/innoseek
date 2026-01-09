
import React from 'react';
import { AlertTriangle, Bell, Volume2 } from 'lucide-react';
import { RiskAnalysis } from '../types';

interface Props {
  analysis: RiskAnalysis | null;
  loading: boolean;
}

const AlertSystem: React.FC<Props> = ({ analysis, loading }) => {
  if (loading) {
    return (
      <div className="bg-blue-50 border border-blue-200 p-6 rounded-xl animate-pulse">
        <div className="h-4 bg-blue-200 rounded w-1/2 mb-4"></div>
        <div className="h-8 bg-blue-200 rounded w-full"></div>
      </div>
    );
  }

  if (!analysis) return null;

  const getSeverityStyles = () => {
    switch (analysis.riskLevel) {
      case 'Hazardous': return 'bg-red-50 border-red-200 text-red-800';
      case 'Warning': return 'bg-amber-50 border-amber-200 text-amber-800';
      default: return 'bg-green-50 border-green-200 text-green-800';
    }
  };

  const Icon = analysis.riskLevel === 'Safe' ? Bell : AlertTriangle;

  return (
    <div className={`border p-6 rounded-xl shadow-sm transition-all ${getSeverityStyles()}`}>
      <div className="flex items-start gap-4">
        <div className={`p-3 rounded-full ${analysis.riskLevel === 'Hazardous' ? 'bg-red-100' : 'bg-amber-100'}`}>
          <Icon className="w-6 h-6" />
        </div>
        <div className="flex-1">
          <div className="flex justify-between items-center mb-1">
            <h3 className="font-bold text-xl">Risk Status: {analysis.riskLevel}</h3>
            <button 
              className="flex items-center gap-2 px-3 py-1 bg-white border border-current rounded-full text-sm font-medium hover:bg-opacity-80 transition-all"
              onClick={() => alert(`Playing: ${analysis.localAlert}`)}
            >
              <Volume2 className="w-4 h-4" />
              Play Local Alert
            </button>
          </div>
          <p className="text-lg mb-2 opacity-90">{analysis.recommendation}</p>
          <div className="mt-4 p-3 bg-white bg-opacity-50 rounded-lg border border-current border-opacity-20 italic">
            <span className="font-semibold block text-sm uppercase tracking-wider mb-1">Broadcast Message:</span>
            "{analysis.localAlert}"
          </div>
        </div>
      </div>
    </div>
  );
};

export default AlertSystem;
