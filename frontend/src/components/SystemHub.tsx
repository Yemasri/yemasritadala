import React, { useState, useEffect } from 'react';
import { 
  Terminal, 
  Database, 
  Cpu, 
  ShieldCheck, 
  Sparkles, 
  Play, 
  RefreshCw, 
  CheckCircle2, 
  AlertTriangle, 
  Copy, 
  Check, 
  Radio, 
  Layers, 
  Code,
  Flame,
  ArrowRight
} from 'lucide-react';
import { api } from '../services/api';

export const SystemHub: React.FC = () => {
  const [activeSubTab, setActiveSubTab] = useState<'api' | 'blockchain' | 'iot' | 'ai' | 'tamper'>('api');
  const [apiEndpoint, setApiEndpoint] = useState('/api/health');
  const [apiMethod, setApiMethod] = useState('GET');
  const [apiResponse, setApiResponse] = useState<any>(null);
  const [apiLoading, setApiLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  // Live SSE Telemetry Stream state
  const [ssePackets, setSsePackets] = useState<any[]>([]);
  const [sseConnected, setSseConnected] = useState(false);

  // Tamper Demo State
  const [tamperFeedback, setTamperFeedback] = useState<string | null>(null);
  const [tamperLoading, setTamperLoading] = useState(false);

  const testEndpoints = [
    { label: 'System Healthcheck', path: '/api/health', method: 'GET' },
    { label: 'Verify Batch HC-2026-0001', path: '/api/verify/HC-2026-0001', method: 'GET' },
    { label: 'All Smart Hives Telemetry', path: '/api/hives', method: 'GET' },
    { label: 'Registered Batches & TxID', path: '/api/batches', method: 'GET' },
    { label: 'AI Hive Health Prediction', path: '/api/ai/hive-health/h-01', method: 'GET' },
    { label: 'AI Production Forecast', path: '/api/ai/production/h-01', method: 'GET' },
    { label: 'Active Alerts & Incidents', path: '/api/alerts', method: 'GET' },
    { label: 'KVIC Macro Regional Stats', path: '/api/admin/stats', method: 'GET' },
  ];

  const runApiTest = async (path: string, method = 'GET') => {
    setApiLoading(true);
    setApiEndpoint(path);
    setApiMethod(method);
    try {
      const url = path.startsWith('http') ? path : (window.location.port === '5173' ? `http://localhost:5000${path}` : path);
      const res = await fetch(url, { method });
      const data = await res.json();
      setApiResponse(data);
    } catch (err: any) {
      setApiResponse({ error: err.message || 'API request failed' });
    } finally {
      setApiLoading(false);
    }
  };

  useEffect(() => {
    runApiTest('/api/health');

    // Connect to live SSE stream
    try {
      const streamUrl = window.location.port === '5173' ? 'http://localhost:5000/api/sensors/stream' : '/api/sensors/stream';
      const eventSource = new EventSource(streamUrl);

      eventSource.onopen = () => {
        setSseConnected(true);
      };

      eventSource.onmessage = (event) => {
        try {
          const packet = JSON.parse(event.data);
          setSsePackets(prev => [packet, ...prev.slice(0, 7)]);
        } catch (e) {}
      };

      eventSource.onerror = () => {
        setSseConnected(false);
      };

      return () => {
        eventSource.close();
      };
    } catch (e) {
      console.warn('SSE stream notice', e);
    }
  }, []);

  const handleCopyJson = () => {
    if (!apiResponse) return;
    navigator.clipboard.writeText(JSON.stringify(apiResponse, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSimulateTamper = async () => {
    setTamperLoading(true);
    try {
      const url = window.location.port === '5173' ? 'http://localhost:5000/api/batches/HC-2026-0001/tamper' : '/api/batches/HC-2026-0001/tamper';
      const res = await fetch(url, { method: 'POST' });
      const data = await res.json();
      setTamperFeedback(data.message);
      // Run verify test to show mismatch
      runApiTest('/api/verify/HC-2026-0001');
    } catch (e: any) {
      setTamperFeedback(e.message);
    } finally {
      setTamperLoading(false);
    }
  };

  const handleRestoreTamper = async () => {
    setTamperLoading(true);
    try {
      const url = window.location.port === '5173' ? 'http://localhost:5000/api/batches/HC-2026-0001/restore' : '/api/batches/HC-2026-0001/restore';
      const res = await fetch(url, { method: 'POST' });
      const data = await res.json();
      setTamperFeedback(data.message);
      // Run verify test to show match
      runApiTest('/api/verify/HC-2026-0001');
    } catch (e: any) {
      setTamperFeedback(e.message);
    } finally {
      setTamperLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Top Banner */}
      <div className="bg-slate-900 text-white p-6 sm:p-8 rounded-3xl shadow-xl border border-slate-800 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-400/30">
                <Terminal className="w-5 h-5" />
              </div>
              <h1 className="text-2xl font-black tracking-tight text-white">
                Honey Chain Unified System & API Hub
              </h1>
              <span className="bg-emerald-500/20 text-emerald-300 text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-emerald-400/30 uppercase">
                Single Unified Host
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              All services (Frontend UI, Express REST API, Python AI Engine, SSE Telemetry Stream, and Blockchain Hash Verifier) are unified on one single port.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono">
            <span className="bg-white/10 px-3 py-1.5 rounded-xl border border-white/10 text-slate-300">
              Host: <strong>{typeof window !== 'undefined' ? window.location.host : 'localhost:5000'}</strong>
            </span>
          </div>
        </div>

        {/* Sub Navigation Tabs */}
        <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-800 text-xs">
          <button
            onClick={() => setActiveSubTab('api')}
            className={`px-4 py-2 rounded-xl font-bold transition-all flex items-center gap-1.5 ${
              activeSubTab === 'api' ? 'bg-honey-500 text-white shadow-sm' : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white'
            }`}
          >
            <Terminal className="w-4 h-4" /> Live API Console
          </button>
          <button
            onClick={() => setActiveSubTab('blockchain')}
            className={`px-4 py-2 rounded-xl font-bold transition-all flex items-center gap-1.5 ${
              activeSubTab === 'blockchain' ? 'bg-emerald-600 text-white shadow-sm' : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white'
            }`}
          >
            <ShieldCheck className="w-4 h-4" /> Smart Contract (Solidity)
          </button>
          <button
            onClick={() => setActiveSubTab('iot')}
            className={`px-4 py-2 rounded-xl font-bold transition-all flex items-center gap-1.5 ${
              activeSubTab === 'iot' ? 'bg-blue-600 text-white shadow-sm' : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white'
            }`}
          >
            <Radio className="w-4 h-4" /> Real-Time SSE Telemetry
          </button>
          <button
            onClick={() => setActiveSubTab('ai')}
            className={`px-4 py-2 rounded-xl font-bold transition-all flex items-center gap-1.5 ${
              activeSubTab === 'ai' ? 'bg-purple-600 text-white shadow-sm' : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white'
            }`}
          >
            <Sparkles className="w-4 h-4" /> Python AI Microservice
          </button>
          <button
            onClick={() => setActiveSubTab('tamper')}
            className={`px-4 py-2 rounded-xl font-bold transition-all flex items-center gap-1.5 ${
              activeSubTab === 'tamper' ? 'bg-rose-600 text-white shadow-sm' : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white'
            }`}
          >
            <AlertTriangle className="w-4 h-4" /> Cryptographic Tamper Demo
          </button>
        </div>
      </div>

      {/* 1. LIVE API CONSOLE */}
      {activeSubTab === 'api' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Preset Buttons */}
          <div className="lg:col-span-4 space-y-3 bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
              Execute REST API Endpoints:
            </span>
            <div className="space-y-1.5">
              {testEndpoints.map((ep, idx) => (
                <button
                  key={idx}
                  onClick={() => runApiTest(ep.path, ep.method)}
                  disabled={apiLoading}
                  className={`w-full p-2.5 rounded-xl border text-left text-xs font-semibold transition-all flex items-center justify-between ${
                    apiEndpoint === ep.path
                      ? 'bg-honey-50 text-honey-950 border-honey-300 font-bold'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-white hover:border-slate-300'
                  }`}
                >
                  <span className="truncate">{ep.label}</span>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-200 text-slate-700">
                    {ep.method}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* JSON Response Terminal */}
          <div className="lg:col-span-8 bg-slate-900 rounded-3xl p-6 border border-slate-800 text-white space-y-3 font-mono">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 text-xs">
              <div className="flex items-center gap-2 text-slate-300">
                <span className="text-emerald-400 font-bold">{apiMethod}</span>
                <span className="text-white font-bold">{apiEndpoint}</span>
              </div>

              <div className="flex items-center gap-2">
                {apiLoading && <span className="text-honey-400 text-xs animate-pulse">Running...</span>}
                <button
                  onClick={handleCopyJson}
                  className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-slate-300 text-xs flex items-center gap-1"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>

            <pre className="text-xs text-emerald-300 overflow-x-auto max-h-96 p-2 rounded-xl bg-black/40 leading-relaxed">
              {JSON.stringify(apiResponse, null, 2)}
            </pre>
          </div>

        </div>
      )}

      {/* 2. SOLIDITY CONTRACT INSPECTOR */}
      {activeSubTab === 'blockchain' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider block">
                Solidity v0.8.20 EVM Smart Contract
              </span>
              <h2 className="text-xl font-black text-slate-900 mt-0.5">
                HoneyBatchRegistry.sol (Decentralized Batch Anchor)
              </h2>
            </div>
            <div className="font-mono text-xs text-slate-600 bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200">
              Contract: <strong>0x892a014C363d256214227926eA3597cE8c31278C</strong>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-mono">
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
              <span className="text-slate-400 font-sans block text-[11px]">Contract Standard</span>
              <strong className="text-slate-900 font-bold">EVM Compatible (Polygon Amoy / Sepolia)</strong>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
              <span className="text-slate-400 font-sans block text-[11px]">Storage Optimization</span>
              <strong className="text-emerald-700 font-bold">Off-Chain Telemetry / On-Chain Hashes</strong>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
              <span className="text-slate-400 font-sans block text-[11px]">Verification Logic</span>
              <strong className="text-honey-700 font-bold">SHA-256 Canonical Recalculation</strong>
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-700">Contract Source Code Snippet:</span>
            <pre className="bg-slate-900 text-emerald-300 p-4 rounded-2xl text-xs font-mono overflow-x-auto max-h-72">
{`// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract HoneyBatchRegistry {
    struct BatchRecord {
        string batchId;
        string hiveId;
        string beekeeperName;
        string originLocation;
        string honeyType;
        uint256 quantityKg;
        uint256 harvestTimestamp;
        bytes32 canonicalHash;
        uint256 registeredAtBlock;
        bool isVerified;
    }

    mapping(string => BatchRecord) private batches;

    function registerBatch(
        string calldata batchId,
        string calldata hiveId,
        string calldata beekeeperName,
        string calldata originLocation,
        string calldata honeyType,
        uint256 quantityKg,
        uint256 harvestTimestamp,
        bytes32 canonicalHash
    ) external returns (bool);

    function verifyBatchHash(
        string calldata batchId,
        bytes32 testHash
    ) external returns (bool matchFound, bool isRevoked);
}`}
            </pre>
          </div>
        </div>
      )}

      {/* 3. REAL-TIME SSE TELEMETRY STREAM */}
      {activeSubTab === 'iot' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className={`w-2.5 h-2.5 rounded-full ${sseConnected ? 'bg-emerald-500 animate-ping' : 'bg-slate-300'}`} />
                <h2 className="text-xl font-black text-slate-900">
                  Real-Time Server-Sent Events (SSE) Stream
                </h2>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Listening on <code>/api/sensors/stream</code> for live telemetry broadcasts from physical ESP32 MCU or simulator
              </p>
            </div>

            <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-800 border border-blue-200">
              {sseConnected ? 'Stream Connected' : 'Connecting Stream...'}
            </span>
          </div>

          <div className="space-y-3">
            <span className="text-xs font-bold text-slate-600 uppercase tracking-wider block">
              Incoming Live Telemetry Packets:
            </span>

            {ssePackets.length === 0 ? (
              <div className="p-8 text-center bg-slate-50 rounded-2xl text-xs text-slate-500">
                Awaiting telemetry transmissions from ESP32 or simulator... (Open <strong>Smart Hives</strong> tab to trigger telemetry)
              </div>
            ) : (
              ssePackets.map((pkt, i) => (
                <div key={i} className="p-3 bg-slate-900 text-emerald-400 rounded-xl font-mono text-xs flex items-center justify-between">
                  <div>
                    <strong>Hive {pkt.hive_code}:</strong> {pkt.temperature_c}°C • {pkt.humidity_pct}% RH • {pkt.weight_kg} kg • Activity {pkt.bee_activity}
                  </div>
                  <span className="text-[10px] text-slate-400">Live ACK ✓</span>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* 4. PYTHON FASTAPI MICROSERVICE */}
      {activeSubTab === 'ai' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <span className="text-xs font-bold text-purple-700 uppercase tracking-wider block">
                Machine Learning Microservice
              </span>
              <h2 className="text-xl font-black text-slate-900 mt-0.5">
                FastAPI Agronomic Intelligence Engine
              </h2>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-purple-50 text-purple-800 border border-purple-200">
              FastAPI + Uvicorn Port 8000
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="p-4 bg-purple-50/50 rounded-2xl border border-purple-200 space-y-1">
              <strong className="text-purple-950 font-bold block">Hive Health Model</strong>
              <p className="text-slate-600 text-[11px]">Evaluates brood thermoregulation (31.5 - 34°C) & acoustic hum</p>
            </div>
            <div className="p-4 bg-purple-50/50 rounded-2xl border border-purple-200 space-y-1">
              <strong className="text-purple-950 font-bold block">Disease Risk Classifier</strong>
              <p className="text-slate-600 text-[11px]">Varroa destructor, Chalkbrood fungal dampness & swarming probability</p>
            </div>
            <div className="p-4 bg-purple-50/50 rounded-2xl border border-purple-200 space-y-1">
              <strong className="text-purple-950 font-bold block">Yield Predictor</strong>
              <p className="text-slate-600 text-[11px]">Continuous load-cell weight delta regression & harvest window</p>
            </div>
          </div>

          <div className="p-4 bg-slate-900 text-slate-200 rounded-2xl text-xs space-y-2">
            <div className="flex items-center justify-between text-slate-400 border-b border-slate-800 pb-2">
              <span>Interactive Swagger API Documentation:</span>
              <a 
                href="http://localhost:8000/docs" 
                target="_blank" 
                rel="noreferrer"
                className="text-honey-400 font-bold hover:underline flex items-center gap-1"
              >
                Open Swagger UI (Port 8000) <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
            <p className="text-[11px] text-slate-400">
              The Node.js Express backend directly connects to this Python microservice at <code>http://localhost:8000</code> and serves AI analytics to the frontend seamlessly.
            </p>
          </div>
        </div>
      )}

      {/* 5. CRYPTOGRAPHIC TAMPER ATTACK DEMO */}
      {activeSubTab === 'tamper' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <span className="text-xs font-bold text-rose-700 uppercase tracking-wider block">
              Cryptographic Tamper-Proofing Demonstration
            </span>
            <h2 className="text-xl font-black text-slate-900 mt-0.5">
              Simulate Counterfeiting / Database Adulteration Attack
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Test how Honey Chain's canonical SHA-256 cross-checker immediately catches altered harvest records without relying on centralized trust.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            <div className="p-5 bg-rose-50/60 rounded-2xl border border-rose-200 space-y-3">
              <div className="flex items-center gap-2 text-rose-800 font-bold text-sm">
                <Flame className="w-4 h-4 text-rose-600" />
                Step 1: Inject Tampered Data
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Alters batch <strong>HC-2026-0001</strong> quantity from 25kg to 45kg and replaces origin with "Unverified Third-Party Warehouse" in the database.
              </p>
              <button
                onClick={handleSimulateTamper}
                disabled={tamperLoading}
                className="w-full py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-sm transition-all"
              >
                Inject Tampered Batch (Simulate Attack)
              </button>
            </div>

            <div className="p-5 bg-emerald-50/60 rounded-2xl border border-emerald-200 space-y-3">
              <div className="flex items-center gap-2 text-emerald-800 font-bold text-sm">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Step 2: Restore Genuine Baseline
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Restores original Warangal floral metadata and genuine 25kg cold harvest yield, reverting verification to <strong>MATCH ✓</strong>.
              </p>
              <button
                onClick={handleRestoreTamper}
                disabled={tamperLoading}
                className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm transition-all"
              >
                Restore Genuine Batch Baseline
              </button>
            </div>

          </div>

          {tamperFeedback && (
            <div className="p-4 bg-slate-900 text-amber-300 rounded-2xl text-xs font-mono">
              {tamperFeedback}
            </div>
          )}

          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs font-mono space-y-1">
            <span className="text-slate-400 font-sans block text-[11px]">Latest Verification Result:</span>
            <div className="text-slate-800">
              <strong>Status:</strong> {apiResponse?.hash_comparison?.status || 'Run verify test above'}
            </div>
            <div className="text-slate-600 truncate">
              <strong>Recalculated Hash:</strong> {apiResponse?.hash_comparison?.canonical_db_hash}
            </div>
            <div className="text-slate-600 truncate">
              <strong>Blockchain Hash:</strong> {apiResponse?.hash_comparison?.blockchain_recorded_hash}
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
