import { Hive, HoneyBatch, AIPrediction, AlertItem, AdminStats, Beekeeper } from '../types';

const API_BASE = typeof window !== 'undefined' && window.location.port === '5173'
  ? 'http://localhost:5000/api'
  : '/api';

export const api = {
  // Auth
  async login(role: string, email?: string) {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role, email })
    });
    return res.json();
  },

  async register(data: any) {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  // Hives
  async getHives(): Promise<{ success: boolean; hives: Hive[] }> {
    const res = await fetch(`${API_BASE}/hives`);
    return res.json();
  },

  async getHive(hiveId: string) {
    const res = await fetch(`${API_BASE}/hives/${hiveId}`);
    return res.json();
  },

  async createHive(data: Partial<Hive>) {
    const res = await fetch(`${API_BASE}/hives`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  async getHiveSensors(hiveId: string) {
    const res = await fetch(`${API_BASE}/hives/${hiveId}/sensors`);
    return res.json();
  },

  // IoT Simulator
  async simulateIoT(hiveId: string, scenario: string) {
    const res = await fetch(`${API_BASE}/iot/simulate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ hive_id: hiveId, scenario })
    });
    return res.json();
  },

  async sendSensorReading(telemetry: any) {
    const res = await fetch(`${API_BASE}/sensors`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(telemetry)
    });
    return res.json();
  },

  // Honey Batches
  async getBatches(): Promise<{ success: boolean; batches: HoneyBatch[] }> {
    const res = await fetch(`${API_BASE}/batches`);
    return res.json();
  },

  async createBatch(batchData: any) {
    const res = await fetch(`${API_BASE}/batches`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(batchData)
    });
    return res.json();
  },

  async getBatch(batchId: string) {
    const res = await fetch(`${API_BASE}/batches/${batchId}`);
    return res.json();
  },

  // Consumer Verification
  async verifyBatch(batchId: string) {
    const res = await fetch(`${API_BASE}/verify/${batchId}`);
    return res.json();
  },

  // Blockchain
  async getBlockchainRecord(batchId: string) {
    const res = await fetch(`${API_BASE}/blockchain/${batchId}`);
    return res.json();
  },

  // AI Insights
  async getAIHealth(hiveId: string): Promise<{ success: boolean; prediction: AIPrediction }> {
    const res = await fetch(`${API_BASE}/ai/hive-health/${hiveId}`);
    return res.json();
  },

  async getAIProduction(hiveId: string) {
    const res = await fetch(`${API_BASE}/ai/production/${hiveId}`);
    return res.json();
  },

  // Alerts
  async getAlerts(): Promise<{ success: boolean; alerts: AlertItem[] }> {
    const res = await fetch(`${API_BASE}/alerts`);
    return res.json();
  },

  async resolveAlert(alertId: string) {
    const res = await fetch(`${API_BASE}/alerts/${alertId}/resolve`, {
      method: 'PATCH'
    });
    return res.json();
  },

  // Admin KVIC
  async getAdminStats(): Promise<{ success: boolean; kpis: AdminStats['kpis']; beekeepers_by_district: any[]; production_by_month: any[]; hive_health_distribution: any[] }> {
    const res = await fetch(`${API_BASE}/admin/stats`);
    return res.json();
  },

  // Network Info for Mobile QR Code Scanning (LAN Wi-Fi + Global Public Tunnel)
  async getNetworkInfo(): Promise<{ local_ip: string; public_url?: string | null; port: number; verify_base_url: string; full_url: string }> {
    try {
      const res = await fetch(`${API_BASE}/network-info`);
      if (res.ok) {
        return await res.json();
      }
    } catch (e) {
      console.warn('Could not fetch network info:', e);
    }
    return {
      local_ip: '192.168.224.252',
      public_url: 'https://attribute-titans-variable-notes.trycloudflare.com',
      port: 5000,
      verify_base_url: 'https://attribute-titans-variable-notes.trycloudflare.com/verify/',
      full_url: 'https://attribute-titans-variable-notes.trycloudflare.com'
    };
  }
};

/**
 * Returns a high-reliability URL formatted specifically for smartphone camera scanning.
 * Supports public Cloudflare tunnel URLs, LAN IP, and current origin fallback.
 */
export function getPhoneScannableVerifyUrl(batchId: string, customIpOrUrl: string = '192.168.224.252'): string {
  if (typeof window !== 'undefined') {
    const host = window.location.hostname;
    // If user opened page via an IP or domain other than localhost, use that exact origin
    if (host !== 'localhost' && host !== '127.0.0.1') {
      return `${window.location.origin}/verify/${batchId}`;
    }
  }
  if (customIpOrUrl.startsWith('http://') || customIpOrUrl.startsWith('https://')) {
    return `${customIpOrUrl.replace(/\/$/, '')}/verify/${batchId}`;
  }
  return `http://${customIpOrUrl}:5000/verify/${batchId}`;
}
