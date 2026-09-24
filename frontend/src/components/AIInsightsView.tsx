import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  ShieldAlert, 
  TrendingUp, 
  Lightbulb, 
  CheckCircle2, 
  AlertCircle, 
  AlertTriangle,
  Info,
  Calendar,
  Layers,
  ArrowRight
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid 
} from 'recharts';
import { Hive } from '../types';
import { api } from '../services/api';

interface AIInsightsViewProps {
  hives: Hive[];
  selectedHiveId: string;
}

export const AIInsightsView: React.FC<AIInsightsViewProps> = ({
  hives,
  selectedHiveId
}) => {
  const [currentHiveId, setCurrentHiveId] = useState<string>(selectedHiveId || 'h-01');
  const [aiData, setAiData] = useState<any>({
    health_score: 87,
    status: 'Healthy',
    disease_risk_percentage: 12,
    disease_risk_label: 'LOW',
    disease_explanation: 'Current sensor patterns do not indicate significant abnormal conditions.',
    expected_next_harvest_kg: 8.4,
    production_trend: 'Increasing',
    confidence: 0.92,
    recommendations: [
      'Maintain current hive conditions.',
      'Monitor humidity during high-temperature periods.',
      'Inspect Hive H-004 due to unusual activity.'
    ]
  });

  const [forecastMonths, setForecastMonths] = useState([
    { month: 'Jun', yield_kg: 6.2 },
    { month: 'Jul', yield_kg: 7.1 },
    { month: 'Aug', yield_kg: 7.8 },
    { month: 'Sep', yield_kg: 8.4 },
    { month: 'Oct (AI Est)', yield_kg: 9.2 },
    { month: 'Nov (AI Est)', yield_kg: 9.8 },
  ]);

  useEffect(() => {
    async function loadAI() {
      try {
        const resHealth = await api.getAIHealth(currentHiveId);
        if (resHealth?.prediction) {
          setAiData(resHealth.prediction);
        }
        const resProd = await api.getAIProduction(currentHiveId);
        if (resProd?.forecast_months) {
          setForecastMonths(resProd.forecast_months);
        }
      } catch (e) {
        console.error('Error fetching AI analytics', e);
      }
    }
    loadAI();
  }, [currentHiveId]);

  const selectedHive = hives.find(h => h.id === currentHiveId) || hives[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-100 text-amber-800">
              <Sparkles className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                AI Hive Health & Predictive Intelligence
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Machine learning models trained on thermoregulation curves, load-cell delta, and colony acoustic frequencies
              </p>
            </div>
          </div>
        </div>

        {/* Hive Selector */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-500">Select Hive:</span>
          <select
            value={currentHiveId}
            onChange={(e) => setCurrentHiveId(e.target.value)}
            className="text-xs font-bold bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-honey-500"
          >
            {hives.map(h => (
              <option key={h.id} value={h.id}>
                {h.hive_code} - {h.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 4 CORE AI PANELS (Section 9) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Panel 1: AI Hive Health */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Colony Vitality</span>
            <span className="px-2.5 py-1 rounded-full text-xs font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-200">
              {aiData.status}
            </span>
          </div>

          <div className="space-y-1">
            <div className="text-xs text-slate-500 font-medium">AI Hive Health Score</div>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl sm:text-5xl font-black text-slate-900">{aiData.health_score}</span>
              <span className="text-lg font-bold text-slate-400">/ 100</span>
            </div>
          </div>

          {/* Radial progress visualizer bar */}
          <div className="space-y-1.5 pt-2">
            <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
              <div 
                className="bg-gradient-to-r from-amber-400 to-emerald-500 h-full rounded-full transition-all duration-500" 
                style={{ width: `${aiData.health_score}%` }} 
              />
            </div>
            <div className="flex justify-between text-[10px] text-slate-400 font-semibold">
              <span>0 Critical</span>
              <span>60 Warning</span>
              <span>100 Optimal</span>
            </div>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed pt-2 border-t border-slate-100">
            Internal hive microclimate is stable within optimal brood parameters (31.5°C - 34.0°C).
          </p>
        </div>

        {/* Panel 2: Disease Risk Analysis */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Pathogen Screening</span>
            <span className={`px-2.5 py-1 rounded-full text-xs font-extrabold border ${
              aiData.disease_risk_label === 'LOW' 
                ? 'bg-emerald-100 text-emerald-800 border-emerald-200' 
                : 'bg-amber-100 text-amber-800 border-amber-200'
            }`}>
              Disease Risk: {aiData.disease_risk_label}
            </span>
          </div>

          <div className="space-y-1">
            <div className="text-xs text-slate-500 font-medium">Colony Anomaly Probability</div>
            <div className="flex items-baseline gap-2">
              <span className={`text-4xl sm:text-5xl font-black ${aiData.disease_risk_percentage > 30 ? 'text-amber-600' : 'text-emerald-600'}`}>
                {aiData.disease_risk_percentage}%
              </span>
              <span className="text-xs font-bold text-slate-400">Risk Factor</span>
            </div>
          </div>

          <div className="space-y-2 pt-1">
            <div className="flex justify-between text-xs text-slate-600">
              <span>Varroa Mite Indicator:</span>
              <strong className="text-emerald-600">Low Risk</strong>
            </div>
            <div className="flex justify-between text-xs text-slate-600">
              <span>Chalkbrood Dampness:</span>
              <strong className="text-emerald-600">Low Risk</strong>
            </div>
            <div className="flex justify-between text-xs text-slate-600">
              <span>Swarming Impulse:</span>
              <strong className="text-slate-700">Minimal</strong>
            </div>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed pt-2 border-t border-slate-100">
            "{aiData.disease_explanation}"
          </p>
        </div>

        {/* Panel 3: Production Yield Prediction */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Yield Forecast</span>
            <span className="px-2.5 py-1 rounded-full text-xs font-extrabold bg-blue-100 text-blue-800 border border-blue-200 flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" />
              Trend: {aiData.production_trend}
            </span>
          </div>

          <div className="space-y-1">
            <div className="text-xs text-slate-500 font-medium">Expected Next Harvest</div>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl sm:text-5xl font-black text-honey-600">
                {aiData.expected_next_harvest_kg}
              </span>
              <span className="text-lg font-bold text-slate-400">kg</span>
            </div>
          </div>

          <div className="space-y-2 pt-1">
            <div className="flex justify-between text-xs text-slate-600">
              <span>Weekly Nectar Flow Rate:</span>
              <strong className="text-slate-800">+1.35 kg / week</strong>
            </div>
            <div className="flex justify-between text-xs text-slate-600">
              <span>Estimated Harvest Window:</span>
              <strong className="text-slate-800">5 - 7 Days</strong>
            </div>
            <div className="flex justify-between text-xs text-slate-600">
              <span>Model Confidence:</span>
              <strong className="text-emerald-600">92% Confidence</strong>
            </div>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed pt-2 border-t border-slate-100">
            Based on continuous load-cell weight delta and apiary floral bloom index.
          </p>
        </div>

      </div>

      {/* 6-MONTH YIELD FORECAST CHART */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-extrabold text-slate-900 text-base">
              6-Month Honey Yield Forecast & Seasonal Trend
            </h3>
            <p className="text-xs text-slate-500">
              Historical harvest telemetry with projected yield based on floral availability
            </p>
          </div>
          <span className="text-xs font-bold text-honey-800 bg-honey-50 border border-honey-200 px-3 py-1 rounded-lg">
            Peak Harvest Season
          </span>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={forecastMonths}>
              <defs>
                <linearGradient id="aiYieldGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
              <YAxis domain={[4, 12]} stroke="#94a3b8" fontSize={12} unit=" kg" />
              <Tooltip 
                formatter={(val: any) => [`${val} kg`, 'Projected Honey Yield']}
                contentStyle={{ backgroundColor: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0' }}
              />
              <Area type="monotone" dataKey="yield_kg" stroke="#d97706" strokeWidth={3} fillOpacity={1} fill="url(#aiYieldGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* AI RECOMMENDATIONS SECTION (Section 9) */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <Lightbulb className="w-5 h-5 text-amber-500" />
          <h3 className="font-extrabold text-slate-900 text-base">
            Contextual AI Agronomic Recommendations
          </h3>
          <span className="bg-slate-100 text-slate-600 text-[10px] font-bold px-2 py-0.5 rounded uppercase">
            AI Generated
          </span>
        </div>

        <div className="space-y-3">
          {aiData.recommendations?.map((rec: string, index: number) => (
            <div 
              key={index}
              className="p-4 rounded-2xl bg-amber-50/50 border border-amber-200/70 flex items-start gap-3"
            >
              <CheckCircle2 className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <span className="text-xs font-bold text-amber-950 uppercase tracking-wider block mb-0.5">
                  Actionable Advisory #{index + 1}
                </span>
                <p className="text-sm text-slate-700 font-medium leading-relaxed">
                  "{rec}"
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Agricultural Legal Disclaimer (Required by Section 9) */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs text-slate-500 flex items-start gap-2.5">
          <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
          <span>
            <strong>Agricultural Telemetry Disclaimer:</strong> Honey Chain AI predictions, health scores, and disease indicators are mathematical statistical estimations derived from environmental sensors. They do not constitute scientific certainty or veterinary diagnosis. Always perform physical brood and queen inspections before taking apiary management actions.
          </span>
        </div>
      </div>

    </div>
  );
};
