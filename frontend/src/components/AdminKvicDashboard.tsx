import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  Users, 
  Cpu, 
  Boxes, 
  ShieldCheck, 
  AlertTriangle, 
  TrendingUp, 
  MapPin, 
  CheckCircle2, 
  Bell, 
  Filter, 
  Layers, 
  Activity,
  Droplets,
  ExternalLink,
  Search,
  Radio,
  Clock
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  PieChart, 
  Pie, 
  Cell, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  Legend 
} from 'recharts';
import { AdminStats, AlertItem } from '../types';
import { api } from '../services/api';

interface AdminKvicDashboardProps {
  alerts: AlertItem[];
  onRefreshAlerts: () => void;
  onViewBatch: (batchId: string) => void;
}

export const AdminKvicDashboard: React.FC<AdminKvicDashboardProps> = ({
  alerts,
  onRefreshAlerts,
  onViewBatch
}) => {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [selectedMapCluster, setSelectedMapCluster] = useState<any | null>(null);
  const [resolvingId, setResolvingId] = useState<string | null>(null);

  useEffect(() => {
    async function loadStats() {
      try {
        const res = await api.getAdminStats();
        if (res?.kpis) {
          setStats(res as any);
        }
      } catch (err) {
        console.error(err);
      }
    }
    loadStats();
  }, []);

  const handleResolveAlert = async (alertId: string) => {
    setResolvingId(alertId);
    try {
      await api.resolveAlert(alertId);
      onRefreshAlerts();
    } catch (err) {
      console.error(err);
    } finally {
      setResolvingId(null);
    }
  };

  const mapClusters = [
    {
      id: 'cluster-warangal',
      name: 'Warangal Apiary Cluster (Telangana)',
      beekeepers: 42,
      hives: 320,
      activeHives: 312,
      yield_kg: 4800,
      lat: 17.9784,
      lng: 79.5941,
      health: 'GOOD',
      primaryFlora: 'Mustard & Wild Floral'
    },
    {
      id: 'cluster-kangra',
      name: 'Kangra Valley Collective (Himachal Pradesh)',
      beekeepers: 28,
      hives: 210,
      activeHives: 204,
      yield_kg: 3200,
      lat: 32.1109,
      lng: 76.5363,
      health: 'GOOD',
      primaryFlora: 'Himalayan Acacia & Apple Blossom'
    },
    {
      id: 'cluster-jalandhar',
      name: 'Doaba Natural Apiaries (Punjab)',
      beekeepers: 35,
      hives: 280,
      activeHives: 271,
      yield_kg: 4100,
      lat: 31.3260,
      lng: 75.5762,
      health: 'GOOD',
      primaryFlora: 'Mustard & Eucalyptus'
    },
    {
      id: 'cluster-mysuru',
      name: 'Mysuru Honey Cluster (Karnataka)',
      beekeepers: 24,
      hives: 185,
      activeHives: 180,
      yield_kg: 2900,
      lat: 12.2958,
      lng: 76.6394,
      health: 'GOOD',
      primaryFlora: 'Coffee Blossom & Multifloral'
    }
  ];

  const pieColors = ['#10b981', '#f59e0b', '#ef4444'];

  const districtData = stats?.beekeepers_by_district || [
    { district: 'Warangal (TS)', count: 42, hives: 320, yield_kg: 4800 },
    { district: 'Kangra (HP)', count: 28, hives: 210, yield_kg: 3200 },
    { district: 'Jalandhar (PB)', count: 35, hives: 280, yield_kg: 4100 },
    { district: 'Shimla (HP)', count: 19, hives: 140, yield_kg: 2150 },
    { district: 'Mysuru (KA)', count: 24, hives: 185, yield_kg: 2900 },
  ];

  const monthlyData = stats?.production_by_month || [
    { month: 'Apr', production_kg: 1850 },
    { month: 'May', production_kg: 2400 },
    { month: 'Jun', production_kg: 3100 },
    { month: 'Jul', production_kg: 2900 },
    { month: 'Aug', production_kg: 3800 },
    { month: 'Sep', production_kg: 4450 },
  ];

  const healthDistData = stats?.hive_health_distribution || [
    { name: 'Healthy (Good)', count: 78, color: '#10b981' },
    { name: 'Warning', count: 18, color: '#f59e0b' },
    { name: 'Critical', count: 4, color: '#ef4444' }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Top Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              KVIC National Apicultural Monitoring Center
            </h1>
            <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-2.5 py-0.5 rounded-full border border-emerald-200">
              Khadi & Village Industries Commission
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Regional honey production oversight, counterfeit batch containment, and AI anomaly tracking
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-mono text-slate-500 flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
            <Radio className="w-3.5 h-3.5 text-emerald-600 animate-pulse" />
            995 Active IoT Gateways
          </span>
        </div>
      </div>

      {/* KPI OVERVIEW (Section 16: Registered Beekeepers, Active Hives, Batches, Verified Products, Active IoT, AI Alerts) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        
        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase">Beekeepers</span>
          <div className="text-2xl font-black text-slate-900">542</div>
          <p className="text-[10px] text-slate-500 font-medium">Across 5 States</p>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase">Active Hives</span>
          <div className="text-2xl font-black text-emerald-600">2,135</div>
          <p className="text-[10px] text-emerald-700 font-medium">97.8% Telemetry Uptime</p>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase">Honey Batches</span>
          <div className="text-2xl font-black text-slate-900">10,480</div>
          <p className="text-[10px] text-purple-700 font-medium">Blockchain Recorded</p>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase">Verified Jars</span>
          <div className="text-2xl font-black text-honey-600">142,600</div>
          <p className="text-[10px] text-honey-700 font-medium">Consumer Scans</p>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase">Active IoT Gateways</span>
          <div className="text-2xl font-black text-blue-600">995</div>
          <p className="text-[10px] text-blue-700 font-medium">ESP32 Ingestion</p>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase">Active Alerts</span>
          <div className="text-2xl font-black text-rose-600">{alerts.filter(a => !a.is_resolved).length}</div>
          <p className="text-[10px] text-rose-700 font-medium">Flagged by AI Engine</p>
        </div>

      </div>

      {/* REGIONAL GIS HIVE CLUSTER MAP (Section 16) */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
              <MapPin className="w-5 h-5 text-honey-600" />
              Regional Honey Production Clusters (Interactive Map Explorer)
            </h3>
            <p className="text-xs text-slate-500">
              Select any regional apiary cluster to inspect hive density, active beekeepers, and yield metrics
            </p>
          </div>
          <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200 self-start">
            GIS Apiary Nodes Active
          </span>
        </div>

        {/* Visual Map Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {mapClusters.map((cluster) => (
            <div
              key={cluster.id}
              onClick={() => setSelectedMapCluster(cluster)}
              className={`p-5 rounded-2xl border text-left cursor-pointer transition-all ${
                selectedMapCluster?.id === cluster.id
                  ? 'bg-honey-50/80 border-honey-500 shadow-md ring-2 ring-honey-400/20'
                  : 'bg-slate-50/70 border-slate-200 hover:border-honey-300 hover:bg-white'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-extrabold text-slate-900 truncate">
                  {cluster.name.split(' (')[0]}
                </span>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              </div>

              <div className="text-[11px] text-slate-500 mb-3 font-medium">
                {cluster.primaryFlora}
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs py-2 bg-white rounded-xl border border-slate-100 p-2">
                <div>
                  <span className="text-[10px] text-slate-400 block font-semibold">Smart Hives</span>
                  <strong className="text-slate-800 font-bold">{cluster.hives}</strong>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block font-semibold">Yield (kg)</span>
                  <strong className="text-honey-600 font-bold">{cluster.yield_kg} kg</strong>
                </div>
              </div>
            </div>
          ))}
        </div>

        {selectedMapCluster && (
          <div className="bg-slate-900 text-white p-4 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
            <div>
              <span className="text-honey-400 font-bold">Selected Cluster: {selectedMapCluster.name}</span>
              <p className="text-slate-400 mt-0.5">
                GPS: {selectedMapCluster.lat}° N, {selectedMapCluster.lng}° E • {selectedMapCluster.beekeepers} Registered Beekeepers • {selectedMapCluster.activeHives} Connected IoT Hives
              </p>
            </div>
            <button
              onClick={() => setSelectedMapCluster(null)}
              className="text-slate-400 hover:text-white font-bold"
            >
              Close Details
            </button>
          </div>
        )}
      </div>

      {/* MACRO CHARTS (Section 16) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Monthly Production (Bar Chart) */}
        <div className="lg:col-span-8 bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-extrabold text-slate-900 text-base">National Monthly Honey Production (kg)</h3>
              <p className="text-xs text-slate-500">Aggregated verified volume across state cooperatives</p>
            </div>
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200">
              +28% YoY Growth
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} unit=" kg" />
                <Tooltip 
                  formatter={(val: any) => [`${val} kg`, 'Monthly Production']}
                  contentStyle={{ backgroundColor: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0' }}
                />
                <Bar dataKey="production_kg" fill="#f59e0b" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Hive Health Distribution (Pie Chart) */}
        <div className="lg:col-span-4 bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
          <div>
            <h3 className="font-extrabold text-slate-900 text-base">Colony Health Distribution</h3>
            <p className="text-xs text-slate-500">Live classification from 2,135 hives</p>
          </div>

          <div className="h-56 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={healthDistData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={4}
                  dataKey="count"
                >
                  {healthDistData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={pieColors[index % pieColors.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={36} iconSize={10} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* ADMIN ALERT CENTER (Section 17: High Temp, Sudden Weight Reduction, Acoustic Agitation, Disease Risk) */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-rose-50 text-rose-600">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 text-base">
                Central Apiary Alert & Incident Dispatch Center
              </h3>
              <p className="text-xs text-slate-500">
                Automated anomaly alerts generated by IoT threshold rules and AI microservices
              </p>
            </div>
          </div>

          <span className="text-xs font-bold text-rose-700 bg-rose-50 border border-rose-200 px-3 py-1 rounded-full">
            {alerts.filter(a => !a.is_resolved).length} Pending Incidents
          </span>
        </div>

        {/* Alert List */}
        <div className="space-y-3">
          {alerts.map((alert) => (
            <div
              key={alert.id}
              className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 ${
                alert.is_resolved
                  ? 'bg-slate-50/70 border-slate-200 opacity-60'
                  : alert.severity === 'CRITICAL'
                  ? 'bg-rose-50/80 border-rose-300 ring-1 ring-rose-400/20'
                  : 'bg-amber-50/80 border-amber-300 ring-1 ring-amber-400/20'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className={`p-2 rounded-xl shrink-0 mt-0.5 ${
                  alert.is_resolved ? 'bg-slate-200 text-slate-600' : (alert.severity === 'CRITICAL' ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700')
                }`}>
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-wider ${
                      alert.severity === 'CRITICAL' ? 'bg-rose-600 text-white' : 'bg-amber-500 text-white'
                    }`}>
                      {alert.severity}
                    </span>
                    <strong className="font-mono font-bold text-slate-900 text-xs">
                      Hive {alert.hive_code}
                    </strong>
                    <span className="text-[11px] text-slate-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(alert.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                  <p className="text-xs font-semibold text-slate-800 mt-1">
                    {alert.message}
                  </p>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    <strong>Recommended Action:</strong> {alert.recommended_action}
                  </p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                {!alert.is_resolved ? (
                  <button
                    onClick={() => handleResolveAlert(alert.id)}
                    disabled={resolvingId === alert.id}
                    className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-bold transition-all shadow-xs"
                  >
                    {resolvingId === alert.id ? 'Resolving...' : 'Mark Resolved'}
                  </button>
                ) : (
                  <span className="text-xs font-bold text-emerald-700 flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" /> Resolved
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
