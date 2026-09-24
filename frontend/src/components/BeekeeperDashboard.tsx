import React from 'react';
import { 
  Boxes, 
  Cpu, 
  AlertTriangle, 
  TrendingUp, 
  Droplets, 
  Thermometer, 
  Wind, 
  Scale, 
  Activity, 
  CheckCircle2, 
  PlusCircle, 
  ArrowRight,
  ShieldCheck,
  Sparkles,
  Info
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid 
} from 'recharts';
import { Hive, HoneyBatch, AlertItem } from '../types';

interface BeekeeperDashboardProps {
  hives: Hive[];
  batches: HoneyBatch[];
  alerts: AlertItem[];
  onNavigate: (tab: string) => void;
  onSelectHive: (hiveId: string) => void;
  onCreateBatchModal: () => void;
}

export const BeekeeperDashboard: React.FC<BeekeeperDashboardProps> = ({
  hives,
  batches,
  alerts,
  onNavigate,
  onSelectHive,
  onCreateBatchModal
}) => {
  const activeHivesCount = hives.filter(h => h.status === 'ACTIVE').length;
  const activeAlerts = alerts.filter(a => !a.is_resolved);
  const totalHoneyProduced = batches.reduce((sum, b) => sum + (b.quantity_kg || 0), 0) + 65.0; // historical sum

  // Sample Recharts Data
  const weightTrendData = [
    { day: 'Mon', weight: 34.2, honey: 12.2 },
    { day: 'Tue', weight: 35.0, honey: 13.0 },
    { day: 'Wed', weight: 35.9, honey: 13.9 },
    { day: 'Thu', weight: 36.8, honey: 14.8 },
    { day: 'Fri', weight: 37.5, honey: 15.5 },
    { day: 'Sat', weight: 38.2, honey: 16.2 },
    { day: 'Sun', weight: 38.7, honey: 16.7 },
  ];

  const tempHumData = [
    { time: '00:00', temp: 30.1, humidity: 68 },
    { time: '04:00', temp: 29.8, humidity: 70 },
    { time: '08:00', temp: 31.0, humidity: 66 },
    { time: '12:00', temp: 33.6, humidity: 60 },
    { time: '16:00', temp: 32.8, humidity: 62 },
    { time: '20:00', temp: 31.5, humidity: 64 },
  ];

  const monthlyProductionData = [
    { month: 'May', yield: 45 },
    { month: 'Jun', yield: 68 },
    { month: 'Jul', yield: 55 },
    { month: 'Aug', yield: 82 },
    { month: 'Sep', yield: 95 },
  ];

  const getStatusBadge = (status: 'GOOD' | 'WARNING' | 'CRITICAL') => {
    switch (status) {
      case 'GOOD':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">GOOD</span>;
      case 'WARNING':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200">WARNING</span>;
      case 'CRITICAL':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800 border border-rose-200">CRITICAL</span>;
      default:
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-800">UNKNOWN</span>;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header with Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Beekeeper Apiary Dashboard
            </h1>
            <span className="bg-honey-100 text-honey-800 text-xs font-bold px-2.5 py-0.5 rounded-full border border-honey-200">
              Ramesh Patel (HC-BK-042)
            </span>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Warangal Honey Farmers Producer Cooperative • Live IoT Telemetry & AI Health
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigate('hives')}
            className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold shadow-xs flex items-center gap-2"
          >
            <Cpu className="w-4 h-4 text-honey-600" />
            IoT Simulator
          </button>

          <button
            onClick={onCreateBatchModal}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-honey-600 to-amber-600 hover:from-honey-700 hover:to-amber-700 text-white text-sm font-bold shadow-md shadow-honey-500/20 flex items-center gap-2"
          >
            <PlusCircle className="w-4 h-4" />
            Create Honey Batch
          </button>
        </div>
      </div>

      {/* KPI CARDS (Section 7: Total Hives, Active Hives, Honey Produced, Active Batches, Hive Alerts) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Hives</span>
            <div className="p-2 rounded-lg bg-amber-50 text-amber-700">
              <Cpu className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900">{hives.length}</div>
          <p className="text-[11px] text-slate-500 font-medium">18 registered in cluster</p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Active Hives</span>
            <div className="p-2 rounded-lg bg-emerald-50 text-emerald-700">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-emerald-600">{activeHivesCount}</div>
          <p className="text-[11px] text-emerald-700 font-medium">100% online telemetry</p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Honey Produced</span>
            <div className="p-2 rounded-lg bg-honey-50 text-honey-700">
              <Droplets className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900">{totalHoneyProduced} <span className="text-base font-bold text-slate-500">kg</span></div>
          <p className="text-[11px] text-emerald-600 font-medium">↑ +14% vs last cycle</p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Active Batches</span>
            <div className="p-2 rounded-lg bg-purple-50 text-purple-700">
              <Boxes className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900">{batches.length}</div>
          <p className="text-[11px] text-purple-700 font-medium">All blockchain anchored</p>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-2 col-span-2 sm:col-span-1">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Hive Alerts</span>
            <div className={`p-2 rounded-lg ${activeAlerts.length > 0 ? 'bg-rose-50 text-rose-700 animate-pulse' : 'bg-slate-100 text-slate-600'}`}>
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-rose-600">{activeAlerts.length}</div>
          <p className="text-[11px] text-slate-500 font-medium">Requires ventilation check</p>
        </div>

      </div>

      {/* HIVE HEALTH OVERVIEW CARDS (Section 7) */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">Hive Health Overview</h2>
            <p className="text-xs text-slate-500">Real-time multi-sensor telemetry & operational status</p>
          </div>
          <button
            onClick={() => onNavigate('hives')}
            className="text-xs font-bold text-honey-700 hover:text-honey-800 flex items-center gap-1"
          >
            View All Sensor Streams <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {hives.map((hive) => (
            <div 
              key={hive.id}
              onClick={() => onSelectHive(hive.id)}
              className="bg-white rounded-2xl p-5 border border-slate-200 hover:border-honey-300 hover:shadow-md transition-all cursor-pointer group"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
                  <span className="font-extrabold text-slate-900 group-hover:text-honey-600 transition-colors">
                    {hive.hive_code}
                  </span>
                </div>
                {getStatusBadge(hive.health_status)}
              </div>

              <div className="text-xs text-slate-500 font-medium truncate mb-4">
                {hive.name}
              </div>

              <div className="grid grid-cols-3 gap-2 text-center py-2.5 bg-slate-50 rounded-xl border border-slate-100">
                <div>
                  <div className="text-[10px] text-slate-400 font-semibold flex items-center justify-center gap-0.5">
                    <Thermometer className="w-3 h-3 text-amber-500" /> Temp
                  </div>
                  <div className="text-sm font-extrabold text-slate-800 mt-0.5">{hive.current_temp_c}°C</div>
                </div>

                <div>
                  <div className="text-[10px] text-slate-400 font-semibold flex items-center justify-center gap-0.5">
                    <Wind className="w-3 h-3 text-blue-500" /> Hum
                  </div>
                  <div className="text-sm font-extrabold text-slate-800 mt-0.5">{hive.current_humidity_pct}%</div>
                </div>

                <div>
                  <div className="text-[10px] text-slate-400 font-semibold flex items-center justify-center gap-0.5">
                    <Scale className="w-3 h-3 text-emerald-500" /> Weight
                  </div>
                  <div className="text-sm font-extrabold text-slate-800 mt-0.5">{hive.current_weight_kg} kg</div>
                </div>
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-500 mt-3 pt-2 border-t border-slate-100">
                <span>Bee Activity: <strong className="text-slate-700">{hive.current_bee_activity >= 65 ? 'Normal' : 'Sluggish'}</strong></span>
                <span className="text-honey-600 font-semibold flex items-center gap-0.5">
                  Inspect <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* CHARTS SECTION (Section 7: Weight over time, Temp over time, Humidity over time, Production) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Chart 1: Hive Weight & Nectar Accumulation (7 Days) */}
        <div className="lg:col-span-7 bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-extrabold text-slate-900 text-base">7-Day Hive Weight & Nectar Gain (Hive H-001)</h3>
              <p className="text-xs text-slate-500">Continuous HX711 24-bit strain gauge telemetry</p>
            </div>
            <div className="text-right">
              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-1 rounded-md border border-emerald-200">
                +4.5 kg Nectar Inflow
              </span>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weightTrendData}>
                <defs>
                  <linearGradient id="weightGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="day" stroke="#94a3b8" fontSize={12} />
                <YAxis domain={[30, 42]} stroke="#94a3b8" fontSize={12} unit=" kg" />
                <Tooltip 
                  formatter={(value: any) => [`${value} kg`, 'Total Hive Weight']}
                  contentStyle={{ backgroundColor: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Area type="monotone" dataKey="weight" stroke="#d97706" strokeWidth={3} fillOpacity={1} fill="url(#weightGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: 24h Temperature & Humidity Thermoregulation */}
        <div className="lg:col-span-5 bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div>
            <h3 className="font-extrabold text-slate-900 text-base">24h Brood Thermoregulation</h3>
            <p className="text-xs text-slate-500">Optimal Brood Temp: 31°C - 35°C (DHT22)</p>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={tempHumData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="time" stroke="#94a3b8" fontSize={12} />
                <YAxis domain={[20, 80]} stroke="#94a3b8" fontSize={12} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0' }}
                />
                <Area type="monotone" dataKey="humidity" stroke="#3b82f6" fill="#93c5fd" fillOpacity={0.2} strokeWidth={2} name="Humidity (%)" />
                <Area type="monotone" dataKey="temp" stroke="#ef4444" fill="#fca5a5" fillOpacity={0.3} strokeWidth={2.5} name="Temperature (°C)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 3: Monthly Honey Harvest Yield (Bar Chart) */}
        <div className="lg:col-span-12 bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-extrabold text-slate-900 text-base">Monthly Honey Production (kg)</h3>
              <p className="text-xs text-slate-500">Verified harvested volume across apiary sectors</p>
            </div>
            <button
              onClick={() => onNavigate('batches')}
              className="text-xs font-bold text-honey-700 hover:text-honey-800 flex items-center gap-1"
            >
              View Registered Batches <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyProductionData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} unit=" kg" />
                <Tooltip 
                  formatter={(val: any) => [`${val} kg`, 'Honey Yield']}
                  contentStyle={{ backgroundColor: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0' }}
                />
                <Bar dataKey="yield" fill="#f59e0b" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

    </div>
  );
};
