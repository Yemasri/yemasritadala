import React, { useState, useEffect } from 'react';
import { 
  Cpu, 
  Thermometer, 
  Wind, 
  Scale, 
  Activity, 
  Radio, 
  AlertTriangle, 
  Sparkles, 
  Sliders, 
  RefreshCw, 
  Wifi, 
  BatteryMedium,
  CheckCircle2,
  Info
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid 
} from 'recharts';
import { Hive } from '../types';
import { api } from '../services/api';

interface SmartHiveViewProps {
  selectedHiveId: string;
  hives: Hive[];
  onSelectHive: (id: string) => void;
  onRefreshHives: () => void;
}

export const SmartHiveView: React.FC<SmartHiveViewProps> = ({
  selectedHiveId,
  hives,
  onSelectHive,
  onRefreshHives
}) => {
  const currentHive = hives.find(h => h.id === selectedHiveId) || hives[0] || {
    id: 'h-01',
    hive_code: 'H-001',
    name: 'Golden Valley Hive #1',
    location_name: 'Warangal Apiary Sector A, Telangana',
    device_id: 'ESP32-HC-0922',
    status: 'ACTIVE',
    health_status: 'GOOD',
    current_temp_c: 31.5,
    current_humidity_pct: 64.0,
    current_weight_kg: 38.7,
    current_bee_activity: 78,
    current_sound_db: 62.4,
    last_updated: new Date().toISOString()
  };

  const [simScenario, setSimScenario] = useState<string>('NORMAL');
  const [simLoading, setSimLoading] = useState(false);
  const [simFeedback, setSimFeedback] = useState<string | null>(null);

  // Custom slider state
  const [tempVal, setTempVal] = useState(currentHive.current_temp_c);
  const [humVal, setHumVal] = useState(currentHive.current_humidity_pct);
  const [weightVal, setWeightVal] = useState(currentHive.current_weight_kg);

  useEffect(() => {
    setTempVal(currentHive.current_temp_c);
    setHumVal(currentHive.current_humidity_pct);
    setWeightVal(currentHive.current_weight_kg);
  }, [currentHive]);

  const handleRunSimulation = async (scenario: string) => {
    setSimLoading(true);
    setSimScenario(scenario);
    try {
      const res = await api.simulateIoT(currentHive.id, scenario);
      setSimFeedback(res.message);
      onRefreshHives();
    } catch (err) {
      console.error(err);
      setSimFeedback(`Simulated scenario: ${scenario}`);
    } finally {
      setSimLoading(false);
    }
  };

  const handleCustomSliderSubmit = async () => {
    setSimLoading(true);
    try {
      await api.sendSensorReading({
        hive_id: currentHive.id,
        device_id: currentHive.device_id,
        temperature_c: tempVal,
        humidity_pct: humVal,
        weight_kg: weightVal,
        bee_activity_rate: 75
      });
      setSimFeedback(`Custom telemetry pushed: ${tempVal}°C, ${humVal}%, ${weightVal} kg`);
      onRefreshHives();
    } catch (err) {
      console.error(err);
    } finally {
      setSimLoading(false);
    }
  };

  // Recharts data
  const chart24hData = [
    { time: '00:00', temp: 30.1, humidity: 68.2, activity: 38 },
    { time: '04:00', temp: 29.6, humidity: 71.0, activity: 32 },
    { time: '08:00', temp: 31.2, humidity: 66.0, activity: 68 },
    { time: '12:00', temp: 33.6, humidity: 59.8, activity: 88 },
    { time: '16:00', temp: 32.9, humidity: 62.1, activity: 82 },
    { time: 'Now', temp: currentHive.current_temp_c, humidity: currentHive.current_humidity_pct, activity: currentHive.current_bee_activity },
  ];

  const weight7dData = [
    { day: 'Day 1', weight: 34.2 },
    { day: 'Day 2', weight: 35.1 },
    { day: 'Day 3', weight: 35.8 },
    { day: 'Day 4', weight: 36.9 },
    { day: 'Day 5', weight: 37.6 },
    { day: 'Day 6', weight: 38.2 },
    { day: 'Current', weight: currentHive.current_weight_kg },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Top Header & Hive Selector */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              Smart Hive Telemetry Hub
            </h1>
            <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold border border-emerald-200">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              LIVE TELEMETRY STREAM
            </span>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Real-time IoT data ingested from physical ESP32 MCU node or interactive simulator
          </p>
        </div>

        {/* Hive Switcher Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
          {hives.map(h => (
            <button
              key={h.id}
              onClick={() => onSelectHive(h.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                h.id === currentHive.id
                  ? 'bg-honey-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {h.hive_code} ({h.health_status})
            </button>
          ))}
        </div>
      </div>

      {/* METADATA BAR (Section 8: Hive ID, Location, Device ID, Status, Last Updated) */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 bg-white p-4 rounded-xl border border-slate-200 text-xs text-slate-600">
        <div>
          <span className="text-slate-400 block font-medium">Hive Code</span>
          <span className="font-extrabold text-slate-900 text-sm">{currentHive.hive_code}</span>
        </div>
        <div>
          <span className="text-slate-400 block font-medium">Location</span>
          <span className="font-bold text-slate-800 truncate block">{currentHive.location_name}</span>
        </div>
        <div>
          <span className="text-slate-400 block font-medium">Device Hardware</span>
          <span className="font-mono font-bold text-honey-700">{currentHive.device_id}</span>
        </div>
        <div>
          <span className="text-slate-400 block font-medium">Connection</span>
          <span className="font-bold text-emerald-600 flex items-center gap-1">
            <Wifi className="w-3.5 h-3.5" /> Online (94% Batt)
          </span>
        </div>
        <div>
          <span className="text-slate-400 block font-medium">Last Telemetry Ping</span>
          <span className="font-mono text-slate-700">Just now</span>
        </div>
      </div>

      {/* 4 LIVE METRIC CARDS (Section 8) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Card 1: Temperature */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Internal Temp</span>
            <div className="p-2 rounded-xl bg-amber-50 text-amber-600">
              <Thermometer className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-black text-slate-900 mt-2">
            {currentHive.current_temp_c} <span className="text-lg font-bold text-slate-500">°C</span>
          </div>
          <div className="flex items-center justify-between text-xs mt-3 pt-2 border-t border-slate-100">
            <span className="text-slate-500">Target: 31°C - 35°C</span>
            <span className={`font-bold ${currentHive.current_temp_c >= 35.5 ? 'text-amber-600' : 'text-emerald-600'}`}>
              {currentHive.current_temp_c >= 35.5 ? 'Warm (Fanning)' : 'Optimal Brood'}
            </span>
          </div>
        </div>

        {/* Card 2: Humidity */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Relative Humidity</span>
            <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
              <Wind className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-black text-slate-900 mt-2">
            {currentHive.current_humidity_pct} <span className="text-lg font-bold text-slate-500">%</span>
          </div>
          <div className="flex items-center justify-between text-xs mt-3 pt-2 border-t border-slate-100">
            <span className="text-slate-500">Normal: 50% - 70%</span>
            <span className={`font-bold ${currentHive.current_humidity_pct > 75 ? 'text-rose-600' : 'text-emerald-600'}`}>
              {currentHive.current_humidity_pct > 75 ? 'High Dampness' : 'Balanced'}
            </span>
          </div>
        </div>

        {/* Card 3: Hive Weight */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Hive Weight (HX711)</span>
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
              <Scale className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-black text-slate-900 mt-2">
            {currentHive.current_weight_kg} <span className="text-lg font-bold text-slate-500">kg</span>
          </div>
          <div className="flex items-center justify-between text-xs mt-3 pt-2 border-t border-slate-100">
            <span className="text-slate-500">Tare Base: 22.0 kg</span>
            <span className="font-bold text-emerald-600">
              ~{Math.max(0, (currentHive.current_weight_kg - 22.0)).toFixed(1)} kg Honey
            </span>
          </div>
        </div>

        {/* Card 4: Bee Activity */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Colony Activity</span>
            <div className="p-2 rounded-xl bg-purple-50 text-purple-600">
              <Activity className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-black text-slate-900 mt-2">
            {currentHive.current_bee_activity >= 65 ? 'Normal' : 'Sluggish'}
          </div>
          <div className="flex items-center justify-between text-xs mt-3 pt-2 border-t border-slate-100">
            <span className="text-slate-500">Acoustic: {currentHive.current_sound_db} dB</span>
            <span className="font-bold text-purple-600">{currentHive.current_bee_activity} pts</span>
          </div>
        </div>

      </div>

      {/* CHARTS (Section 8: 24h Temp & Humidity, 7d Weight, Bee Activity) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* 24-hour Temp & Humidity */}
        <div className="lg:col-span-7 bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
          <h3 className="font-extrabold text-slate-900 text-base">24-Hour Environmental Trends</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chart24hData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="time" stroke="#94a3b8" fontSize={12} />
                <YAxis domain={[20, 85]} stroke="#94a3b8" fontSize={12} />
                <Tooltip contentStyle={{ backgroundColor: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0' }} />
                <Line type="monotone" dataKey="temp" stroke="#ef4444" strokeWidth={2.5} name="Temperature (°C)" />
                <Line type="monotone" dataKey="humidity" stroke="#3b82f6" strokeWidth={2.5} name="Humidity (%)" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 7-day Weight Accumulation */}
        <div className="lg:col-span-5 bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-4">
          <h3 className="font-extrabold text-slate-900 text-base">7-Day Weight Curve (kg)</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weight7dData}>
                <defs>
                  <linearGradient id="weightHiveGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="day" stroke="#94a3b8" fontSize={12} />
                <YAxis domain={[20, 45]} stroke="#94a3b8" fontSize={12} />
                <Tooltip contentStyle={{ backgroundColor: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0' }} />
                <Area type="monotone" dataKey="weight" stroke="#059669" strokeWidth={2.5} fillOpacity={1} fill="url(#weightHiveGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* HARDWARE DEMO MODE & INTERACTIVE SIMULATOR (Section 8 & Section 20) */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-700/80 space-y-6">
        
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-700/60 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-black text-lg text-white">Interactive IoT Hardware Simulator</h3>
                <span className="bg-amber-500/20 text-amber-300 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border border-amber-400/30 uppercase tracking-wider">
                  Demo Mode
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Test how the Honey Chain ecosystem dynamically reacts to real-world apiary conditions without physical ESP32
              </p>
            </div>
          </div>

          {simLoading && (
            <div className="flex items-center gap-2 text-xs text-honey-400 animate-pulse">
              <RefreshCw className="w-4 h-4 animate-spin" /> Ingesting Telemetry...
            </div>
          )}
        </div>

        {/* Preset Anomaly Triggers */}
        <div>
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-3">
            Trigger Pre-Programmed Field Scenarios:
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            
            <button
              onClick={() => handleRunSimulation('NORMAL')}
              disabled={simLoading}
              className={`p-3.5 rounded-xl border text-left transition-all ${
                simScenario === 'NORMAL' 
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200' 
                  : 'bg-white/5 border-white/10 hover:bg-white/10 text-slate-200'
              }`}
            >
              <div className="flex items-center gap-2 font-bold text-sm">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                Normal Baseline
              </div>
              <p className="text-[11px] text-slate-400 mt-1">31.5°C, 64% RH, 38.7kg weight</p>
            </button>

            <button
              onClick={() => handleRunSimulation('HEATWAVE')}
              disabled={simLoading}
              className={`p-3.5 rounded-xl border text-left transition-all ${
                simScenario === 'HEATWAVE' 
                  ? 'bg-amber-500/20 border-amber-400 text-amber-200' 
                  : 'bg-white/5 border-white/10 hover:bg-white/10 text-slate-200'
              }`}
            >
              <div className="flex items-center gap-2 font-bold text-sm">
                <Thermometer className="w-4 h-4 text-amber-400" />
                Simulate Heatwave
              </div>
              <p className="text-[11px] text-slate-400 mt-1">36.8°C spike, fanning activity 92</p>
            </button>

            <button
              onClick={() => handleRunSimulation('HONEY_THEFT')}
              disabled={simLoading}
              className={`p-3.5 rounded-xl border text-left transition-all ${
                simScenario === 'HONEY_THEFT' 
                  ? 'bg-rose-500/20 border-rose-400 text-rose-200' 
                  : 'bg-white/5 border-white/10 hover:bg-white/10 text-slate-200'
              }`}
            >
              <div className="flex items-center gap-2 font-bold text-sm">
                <AlertTriangle className="w-4 h-4 text-rose-400" />
                Simulate Honey Theft / Swarm
              </div>
              <p className="text-[11px] text-slate-400 mt-1">Sudden 14.4 kg drop to 24.3 kg</p>
            </button>

            <button
              onClick={() => handleRunSimulation('HUMIDITY_SPIKE')}
              disabled={simLoading}
              className={`p-3.5 rounded-xl border text-left transition-all ${
                simScenario === 'HUMIDITY_SPIKE' 
                  ? 'bg-blue-500/20 border-blue-400 text-blue-200' 
                  : 'bg-white/5 border-white/10 hover:bg-white/10 text-slate-200'
              }`}
            >
              <div className="flex items-center gap-2 font-bold text-sm">
                <Wind className="w-4 h-4 text-blue-400" />
                Simulate Humidity Spike
              </div>
              <p className="text-[11px] text-slate-400 mt-1">78.4% RH, chalkbrood fungal warning</p>
            </button>

          </div>
        </div>

        {/* Live Manual Sliders */}
        <div className="bg-white/5 p-4 rounded-2xl border border-white/10 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-300">Custom Real-Time Telemetry Adjuster</span>
            <button
              onClick={handleCustomSliderSubmit}
              disabled={simLoading}
              className="px-3 py-1.5 rounded-lg bg-honey-500 hover:bg-honey-600 text-white text-xs font-bold transition-all shadow-xs"
            >
              Apply Values
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs">
            <div>
              <div className="flex justify-between mb-1 text-slate-300 font-semibold">
                <span>Temperature</span>
                <span>{tempVal}°C</span>
              </div>
              <input
                type="range"
                min="20"
                max="42"
                step="0.1"
                value={tempVal}
                onChange={(e) => setTempVal(parseFloat(e.target.value))}
                className="w-full accent-honey-500"
              />
            </div>

            <div>
              <div className="flex justify-between mb-1 text-slate-300 font-semibold">
                <span>Humidity</span>
                <span>{humVal}%</span>
              </div>
              <input
                type="range"
                min="30"
                max="95"
                step="0.5"
                value={humVal}
                onChange={(e) => setHumVal(parseFloat(e.target.value))}
                className="w-full accent-blue-500"
              />
            </div>

            <div>
              <div className="flex justify-between mb-1 text-slate-300 font-semibold">
                <span>Weight</span>
                <span>{weightVal} kg</span>
              </div>
              <input
                type="range"
                min="20"
                max="55"
                step="0.1"
                value={weightVal}
                onChange={(e) => setWeightVal(parseFloat(e.target.value))}
                className="w-full accent-emerald-500"
              />
            </div>
          </div>
        </div>

        {simFeedback && (
          <div className="bg-honey-500/20 border border-honey-500/30 rounded-xl p-3 text-xs text-honey-200 flex items-center gap-2">
            <Info className="w-4 h-4 text-honey-400 shrink-0" />
            <span>{simFeedback}</span>
          </div>
        )}

      </div>

    </div>
  );
};
