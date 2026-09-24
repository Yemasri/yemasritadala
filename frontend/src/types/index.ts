export type UserRole = 'consumer' | 'beekeeper' | 'admin' | 'kvic';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  created_at: string;
}

export interface Beekeeper {
  id: string;
  user_id: string;
  beekeeper_code: string;
  name: string;
  phone: string;
  email: string;
  cooperative_name: string;
  location: string;
  district: string;
  state: string;
  total_hives: number;
  kyc_status: 'VERIFIED' | 'PENDING' | 'REJECTED';
  joined_date: string;
}

export interface Hive {
  id: string;
  hive_code: string;
  beekeeper_id: string;
  name: string;
  location_name: string;
  district: string;
  state: string;
  latitude: number;
  longitude: number;
  installation_date: string;
  status: 'ACTIVE' | 'INSPECTION' | 'DORMANT';
  health_status: 'GOOD' | 'WARNING' | 'CRITICAL';
  device_id: string;
  honey_capacity_kg: number;
  current_weight_kg: number;
  current_temp_c: number;
  current_humidity_pct: number;
  current_bee_activity: number;
  current_sound_db: number;
  last_updated: string;
}

export interface HoneyBatch {
  id: string;
  batch_id: string;
  hive_id: string;
  hive_code: string;
  beekeeper_id: string;
  beekeeper_name: string;
  cooperative_name: string;
  honey_type: string;
  harvest_date: string;
  harvest_location: string;
  processing_location: string;
  quantity_kg: number;
  processing_date: string;
  packaging_date: string;
  moisture_pct: number;
  hmf_content: string;
  purity_score: number;
  status: string;
  canonical_hash: string;
  blockchain_tx_hash: string;
  block_number: number;
  is_revoked: boolean;
}

export interface BlockchainRecord {
  batch_id: string;
  network: string;
  contract_address: string;
  tx_hash: string;
  block_number: number;
  timestamp: string;
  data_hash: string;
  verification_status: string;
  explorer_url: string;
}

export interface TraceabilityEvent {
  stage: number;
  title: string;
  location: string;
  entity: string;
  date: string;
  description: string;
  status: 'COMPLETED' | 'VERIFIED' | 'PENDING';
  icon: string;
}

export interface AIPrediction {
  hive_id: string;
  health_score: number;
  status: string;
  disease_risk_percentage: number;
  disease_risk_label: 'LOW' | 'MEDIUM' | 'HIGH';
  disease_explanation: string;
  expected_next_harvest_kg: number;
  production_trend: string;
  confidence: number;
  recommendations: string[];
}

export interface AlertItem {
  id: string;
  hive_id: string;
  hive_code: string;
  type: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
  message: string;
  recommended_action: string;
  timestamp: string;
  is_resolved: boolean;
}

export interface AdminStats {
  kpis: {
    registered_beekeepers: number;
    active_hives: number;
    total_hives: number;
    honey_batches: number;
    verified_batches: number;
    active_iot_devices: number;
    active_ai_alerts: number;
    total_honey_produced_kg: number;
  };
  beekeepers_by_district: {
    district: string;
    count: number;
    hives: number;
    yield_kg: number;
  }[];
  production_by_month: {
    month: string;
    production_kg: number;
  }[];
  hive_health_distribution: {
    name: string;
    count: number;
    color: string;
  }[];
}
