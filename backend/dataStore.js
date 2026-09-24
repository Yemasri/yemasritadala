import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import EventEmitter from 'events';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'honeychain_db.json');

// Telemetry Event Emitter for Real-Time SSE Streams
export const telemetryEvents = new EventEmitter();

/**
 * Computes canonical SHA-256 hash of a batch's immutable core metadata.
 */
export function computeBatchCanonicalHash(batch) {
  const canonicalPayload = {
    batch_id: batch.batch_id,
    hive_id: batch.hive_id,
    beekeeper_id: batch.beekeeper_id,
    honey_type: batch.honey_type,
    harvest_date: batch.harvest_date,
    harvest_location: batch.harvest_location,
    quantity_kg: Number(batch.quantity_kg),
    processing_date: batch.processing_date,
    packaging_date: batch.packaging_date
  };
  const serialized = JSON.stringify(canonicalPayload, Object.keys(canonicalPayload).sort());
  return '0x' + crypto.createHash('sha256').update(serialized).digest('hex');
}

// Initial Database Template
export const db = {
  users: [
    {
      id: "usr-01",
      name: "Ramesh Patel",
      email: "ramesh@honeychain.agri",
      role: "beekeeper",
      phone: "+91 98480 22334",
      created_at: "2026-01-15T09:00:00Z"
    },
    {
      id: "usr-02",
      name: "Dr. Arvind Sharma",
      email: "admin@kvic.gov.in",
      role: "kvic",
      phone: "+91 94140 55678",
      created_at: "2026-01-10T09:00:00Z"
    },
    {
      id: "usr-03",
      name: "Ananya Rao",
      email: "consumer@example.com",
      role: "consumer",
      phone: "+91 99887 11223",
      created_at: "2026-03-01T10:00:00Z"
    }
  ],

  beekeepers: [
    {
      id: "bk-01",
      user_id: "usr-01",
      beekeeper_code: "HC-BK-042",
      name: "Ramesh Patel",
      phone: "+91 98480 22334",
      email: "ramesh@honeychain.agri",
      cooperative_name: "Warangal Honey Farmers Producer Co-op",
      location: "Chennaraopet Village",
      district: "Warangal",
      state: "Telangana",
      total_hives: 18,
      kyc_status: "VERIFIED",
      joined_date: "2026-01-15"
    },
    {
      id: "bk-02",
      user_id: "usr-04",
      beekeeper_code: "HC-BK-089",
      name: "Sunita Devi",
      phone: "+91 98160 44211",
      email: "sunita@kangrabees.org",
      cooperative_name: "Kangra Mountain Bee Collective",
      location: "Palampur Valley",
      district: "Kangra",
      state: "Himachal Pradesh",
      total_hives: 14,
      kyc_status: "VERIFIED",
      joined_date: "2026-02-01"
    },
    {
      id: "bk-03",
      user_id: "usr-05",
      beekeeper_code: "HC-BK-015",
      name: "Gurpreet Singh",
      phone: "+91 98765 43210",
      email: "gurpreet@doabapure.in",
      cooperative_name: "Doaba Natural Apiaries",
      location: "Nakodar",
      district: "Jalandhar",
      state: "Punjab",
      total_hives: 24,
      kyc_status: "VERIFIED",
      joined_date: "2026-02-18"
    }
  ],

  hives: [
    {
      id: "h-01",
      hive_code: "H-001",
      beekeeper_id: "bk-01",
      name: "Golden Valley Hive #1",
      location_name: "Warangal Apiary Sector A",
      district: "Warangal",
      state: "Telangana",
      latitude: 17.9784,
      longitude: 79.5941,
      installation_date: "2026-02-10",
      status: "ACTIVE",
      health_status: "GOOD",
      device_id: "ESP32-HC-0922",
      honey_capacity_kg: 45.0,
      current_weight_kg: 38.7,
      current_temp_c: 31.5,
      current_humidity_pct: 64.0,
      current_bee_activity: 78,
      current_sound_db: 62.4,
      last_updated: new Date().toISOString()
    },
    {
      id: "h-02",
      hive_code: "H-002",
      beekeeper_id: "bk-01",
      name: "Mustard Blossom Unit #2",
      location_name: "Warangal Apiary Sector B",
      district: "Warangal",
      state: "Telangana",
      latitude: 17.9810,
      longitude: 79.5980,
      installation_date: "2026-02-12",
      status: "ACTIVE",
      health_status: "GOOD",
      device_id: "ESP32-HC-0923",
      honey_capacity_kg: 50.0,
      current_weight_kg: 42.1,
      current_temp_c: 33.1,
      current_humidity_pct: 61.2,
      current_bee_activity: 84,
      current_sound_db: 65.1,
      last_updated: new Date().toISOString()
    },
    {
      id: "h-03",
      hive_code: "H-003",
      beekeeper_id: "bk-01",
      name: "Flora Ridge Hive #3",
      location_name: "Warangal Apiary Sector C",
      district: "Warangal",
      state: "Telangana",
      latitude: 17.9750,
      longitude: 79.5910,
      installation_date: "2026-02-20",
      status: "ACTIVE",
      health_status: "WARNING",
      device_id: "ESP32-HC-0924",
      honey_capacity_kg: 45.0,
      current_weight_kg: 31.2,
      current_temp_c: 35.8,
      current_humidity_pct: 76.5,
      current_bee_activity: 52,
      current_sound_db: 74.0,
      last_updated: new Date().toISOString()
    },
    {
      id: "h-04",
      hive_code: "H-004",
      beekeeper_id: "bk-02",
      name: "Pine Valley Colony #4",
      location_name: "Palampur Slopes",
      district: "Kangra",
      state: "Himachal Pradesh",
      latitude: 32.1109,
      longitude: 76.5363,
      installation_date: "2026-03-01",
      status: "ACTIVE",
      health_status: "GOOD",
      device_id: "ESP32-HC-0925",
      honey_capacity_kg: 40.0,
      current_weight_kg: 36.4,
      current_temp_c: 28.9,
      current_humidity_pct: 71.0,
      current_bee_activity: 68,
      current_sound_db: 59.8,
      last_updated: new Date().toISOString()
    }
  ],

  iot_devices: [
    {
      id: "dev-01",
      device_serial: "ESP32-HC-0922",
      hive_id: "h-01",
      firmware_version: "v1.4.2-prod",
      battery_level: 94,
      signal_strength_dbm: -58,
      is_online: true,
      last_ping: new Date().toISOString()
    },
    {
      id: "dev-02",
      device_serial: "ESP32-HC-0923",
      hive_id: "h-02",
      firmware_version: "v1.4.2-prod",
      battery_level: 88,
      signal_strength_dbm: -64,
      is_online: true,
      last_ping: new Date().toISOString()
    },
    {
      id: "dev-03",
      device_serial: "ESP32-HC-0924",
      hive_id: "h-03",
      firmware_version: "v1.4.1-prod",
      battery_level: 42,
      signal_strength_dbm: -78,
      is_online: true,
      last_ping: new Date().toISOString()
    },
    {
      id: "dev-04",
      device_serial: "ESP32-HC-0925",
      hive_id: "h-04",
      firmware_version: "v1.4.2-prod",
      battery_level: 91,
      signal_strength_dbm: -60,
      is_online: true,
      last_ping: new Date().toISOString()
    }
  ],

  sensor_readings: [
    { hive_id: "h-01", time_label: "00:00", temperature_c: 30.2, humidity_pct: 68.0, weight_kg: 38.1, bee_activity: 40, sound_db: 54.0 },
    { hive_id: "h-01", time_label: "04:00", temperature_c: 29.8, humidity_pct: 70.2, weight_kg: 38.1, bee_activity: 35, sound_db: 52.0 },
    { hive_id: "h-01", time_label: "08:00", temperature_c: 31.0, humidity_pct: 66.5, weight_kg: 38.3, bee_activity: 65, sound_db: 60.5 },
    { hive_id: "h-01", time_label: "12:00", temperature_c: 33.4, humidity_pct: 61.0, weight_kg: 38.5, bee_activity: 85, sound_db: 68.0 },
    { hive_id: "h-01", time_label: "16:00", temperature_c: 32.8, humidity_pct: 62.5, weight_kg: 38.6, bee_activity: 80, sound_db: 64.0 },
    { hive_id: "h-01", time_label: "20:00", temperature_c: 31.5, humidity_pct: 64.0, weight_kg: 38.7, bee_activity: 78, sound_db: 62.4 }
  ],

  honey_batches: [],
  blockchain_records: [],
  qr_codes: [],
  traceability_events: {},

  ai_predictions: {
    "h-01": {
      hive_id: "h-01",
      health_score: 87,
      status: "Healthy",
      disease_risk_percentage: 12,
      disease_risk_label: "LOW",
      disease_explanation: "Current sensor patterns do not indicate significant abnormal conditions.",
      expected_next_harvest_kg: 8.4,
      production_trend: "Increasing",
      confidence: 0.92,
      recommendations: [
        "Maintain current hive conditions.",
        "Monitor humidity during high-temperature periods.",
        "Inspect Hive H-004 due to unusual activity."
      ]
    },
    "h-02": {
      hive_id: "h-02",
      health_score: 91,
      status: "Healthy",
      disease_risk_percentage: 8,
      disease_risk_label: "LOW",
      disease_explanation: "Optimal brood thermoregulation observed with rapid nectar accumulation.",
      expected_next_harvest_kg: 10.5,
      production_trend: "Increasing",
      confidence: 0.94,
      recommendations: [
        "Honey super is 84% capped. Schedule extraction super placement within 5 days.",
        "Maintain current apiary floral forage pathways."
      ]
    },
    "h-03": {
      hive_id: "h-03",
      health_score: 64,
      status: "Warning",
      disease_risk_percentage: 38,
      disease_risk_label: "MEDIUM",
      disease_explanation: "Internal hive temperature elevated above 35.5°C with high relative humidity.",
      expected_next_harvest_kg: 4.8,
      production_trend: "Stagnant",
      confidence: 0.86,
      recommendations: [
        "Ventilation check required: Ensure entrance reducer is cleared.",
        "Provide shaded canopy to mitigate direct midday sun exposure.",
        "Monitor for chalkbrood signs due to elevated dampness."
      ]
    }
  },

  alerts: [
    {
      id: "alt-01",
      hive_id: "h-03",
      hive_code: "H-003",
      type: "HIGH_TEMPERATURE",
      severity: "WARNING",
      message: "Hive internal temperature reached 35.8°C (Threshold: 35.0°C)",
      recommended_action: "Inspect hive ventilation and provide shade canopy.",
      timestamp: new Date(Date.now() - 35 * 60 * 1000).toISOString(),
      is_resolved: false
    },
    {
      id: "alt-02",
      hive_id: "h-03",
      hive_code: "H-003",
      type: "HIGH_HUMIDITY",
      severity: "WARNING",
      message: "Colony humidity spiked to 76.5% during twilight hours.",
      recommended_action: "Check bottom board drainage to prevent moisture accumulation.",
      timestamp: new Date(Date.now() - 90 * 60 * 1000).toISOString(),
      is_resolved: false
    },
    {
      id: "alt-03",
      hive_id: "h-01",
      hive_code: "H-001",
      type: "HARVEST_READY",
      severity: "INFO",
      message: "Colony weight reached 38.7 kg. AI prediction indicates 8.4 kg harvestable yield.",
      recommended_action: "Review supers for capping and prepare extraction equipment.",
      timestamp: new Date(Date.now() - 4 * 3600 * 1000).toISOString(),
      is_resolved: true
    }
  ]
};

// Persistence to disk
export function persistDatabase() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf8');
  } catch (err) {
    console.error('Failed to persist database to disk:', err);
  }
}

export function loadDatabaseFromDisk() {
  try {
    if (fs.existsSync(DB_FILE)) {
      const content = fs.readFileSync(DB_FILE, 'utf8');
      const loaded = JSON.parse(content);
      Object.assign(db, loaded);
      console.log('📦 Persistent database loaded from disk:', DB_FILE);
      return true;
    }
  } catch (err) {
    console.warn('Could not load database file, initializing seeds:', err);
  }
  return false;
}

export function initializeSeedBatches() {
  if (db.honey_batches.length > 0) return;

  const seedBatch1 = {
    id: "batch-01",
    batch_id: "HC-2026-0001",
    hive_id: "h-01",
    hive_code: "H-001",
    beekeeper_id: "bk-01",
    beekeeper_name: "Ramesh Patel",
    cooperative_name: "Warangal Honey Farmers Producer Co-op",
    honey_type: "Raw Mustard Floral Honey",
    harvest_date: "2026-09-22",
    harvest_location: "Warangal, Telangana, India",
    processing_location: "KVIC Certified Regional Honey Processing Center, Warangal",
    quantity_kg: 25.0,
    processing_date: "2026-09-22",
    packaging_date: "2026-09-22",
    moisture_pct: 17.2,
    hmf_content: "12 mg/kg",
    purity_score: 99.4,
    status: "Blockchain Verified ✓",
    is_revoked: false
  };
  seedBatch1.canonical_hash = computeBatchCanonicalHash(seedBatch1);
  seedBatch1.blockchain_tx_hash = "0x7a3f89d41c9b208e64512c1b827e4369a0e6712398547cb0184bdfc9192485c2";
  seedBatch1.block_number = 19842104;

  const seedBatch2 = {
    id: "batch-02",
    batch_id: "HC-2026-0002",
    hive_id: "h-02",
    hive_code: "H-002",
    beekeeper_id: "bk-01",
    beekeeper_name: "Ramesh Patel",
    cooperative_name: "Warangal Honey Farmers Producer Co-op",
    honey_type: "Wild Forest Multifloral Honey",
    harvest_date: "2026-09-18",
    harvest_location: "Warangal Forest Range, Telangana, India",
    processing_location: "KVIC Certified Processing Unit, Warangal",
    quantity_kg: 40.0,
    processing_date: "2026-09-19",
    packaging_date: "2026-09-20",
    moisture_pct: 18.0,
    hmf_content: "14 mg/kg",
    purity_score: 98.9,
    status: "Blockchain Verified ✓",
    is_revoked: false
  };
  seedBatch2.canonical_hash = computeBatchCanonicalHash(seedBatch2);
  seedBatch2.blockchain_tx_hash = "0x4b81c20e980315aa6f203847dbb281f6920401d812e3079b7654a10e82c5f189";
  seedBatch2.block_number = 19841890;

  const seedBatch3 = {
    id: "batch-03",
    batch_id: "HC-2026-0003",
    hive_id: "h-04",
    hive_code: "H-004",
    beekeeper_id: "bk-02",
    beekeeper_name: "Sunita Devi",
    cooperative_name: "Kangra Mountain Bee Collective",
    honey_type: "Himalayan Acacia Nectar Honey",
    harvest_date: "2026-09-10",
    harvest_location: "Palampur Slopes, Kangra, Himachal Pradesh, India",
    processing_location: "KVIC Himalayan Bio-Center, Palampur",
    quantity_kg: 15.0,
    processing_date: "2026-09-11",
    packaging_date: "2026-09-12",
    moisture_pct: 16.8,
    hmf_content: "9 mg/kg",
    purity_score: 99.8,
    status: "Blockchain Verified ✓",
    is_revoked: false
  };
  seedBatch3.canonical_hash = computeBatchCanonicalHash(seedBatch3);
  seedBatch3.blockchain_tx_hash = "0x9c10427b583f7a1188350624bd90e729a48b301c2941a87e5b128459df913c72";
  seedBatch3.block_number = 19840912;

  db.honey_batches = [seedBatch1, seedBatch2, seedBatch3];

  db.blockchain_records = db.honey_batches.map(b => ({
    batch_id: b.batch_id,
    network: "Polygon Amoy Testnet (EVM)",
    contract_address: "0x892a014C363d256214227926eA3597cE8c31278C",
    tx_hash: b.blockchain_tx_hash,
    block_number: b.block_number,
    timestamp: b.packaging_date + "T10:00:00Z",
    data_hash: b.canonical_hash,
    verification_status: "VERIFIED ✓",
    explorer_url: `https://amoy.polygonscan.com/tx/${b.blockchain_tx_hash}`
  }));

  db.qr_codes = db.honey_batches.map(b => ({
    batch_id: b.batch_id,
    verification_url: `/verify/${b.batch_id}`,
    created_at: b.packaging_date,
    scans_count: 142
  }));

  const createTimelineForBatch = (b) => [
    {
      stage: 1,
      title: "Bee Farm Registration",
      location: b.harvest_location,
      entity: `${b.beekeeper_name} (${b.cooperative_name})`,
      date: "2026-02-10",
      description: "Smart hive registered with tamper-resistant IoT monitoring unit and KVIC beekeeper authorization.",
      status: "COMPLETED",
      icon: "Home"
    },
    {
      stage: 2,
      title: "Hive Nectar Ripening",
      location: `${b.hive_code} Apiary Zone`,
      entity: "Apis cerana indica colony",
      date: "2026-09-01 to " + b.harvest_date,
      description: "Continuous real-time telemetry verified brood temperature stability (31-34°C) and comb sealing.",
      status: "COMPLETED",
      icon: "Cpu"
    },
    {
      stage: 3,
      title: "Sustainable Honey Harvest",
      location: b.harvest_location,
      entity: `${b.beekeeper_name}`,
      date: b.harvest_date,
      description: `Gentle extraction of ${b.quantity_kg} kg ripe honey leaving brood reserves intact.`,
      status: "COMPLETED",
      icon: "Droplets"
    },
    {
      stage: 4,
      title: "Processing & Moisture Control",
      location: b.processing_location,
      entity: "KVIC Certified Processing Unit",
      date: b.processing_date,
      description: `Laboratory analyzed: Moisture ${b.moisture_pct}%, HMF ${b.hmf_content}, Purity ${b.purity_score}%. No adulterants detected.`,
      status: "COMPLETED",
      icon: "CheckCircle"
    },
    {
      stage: 5,
      title: "Packaging & QR Generation",
      location: b.processing_location,
      entity: "Honey Chain Packaging Facility",
      date: b.packaging_date,
      description: "Hermetically sealed food-grade glass jars stamped with cryptographic QR code.",
      status: "COMPLETED",
      icon: "QrCode"
    },
    {
      stage: 6,
      title: "Blockchain Immutable Record",
      location: "EVM Amoy Testnet",
      entity: "HoneyBatchRegistry Contract (0x892a...278C)",
      date: b.packaging_date,
      description: `Canonical SHA-256 hash committed to block #${b.block_number}. Hash: ${b.canonical_hash.substring(0, 18)}...`,
      status: "COMPLETED",
      icon: "ShieldCheck"
    },
    {
      stage: 7,
      title: "Consumer Verification",
      location: "Consumer Verification Portal",
      entity: "Verified Consumer Node",
      date: "Instant Live Check",
      description: "Cryptographic hash match confirmed on decentralized ledger. 100% Genuine Certified Honey.",
      status: "VERIFIED",
      icon: "Sparkles"
    }
  ];

  db.traceability_events = {
    "HC-2026-0001": createTimelineForBatch(seedBatch1),
    "HC-2026-0002": createTimelineForBatch(seedBatch2),
    "HC-2026-0003": createTimelineForBatch(seedBatch3)
  };

  persistDatabase();
}

if (!loadDatabaseFromDisk()) {
  initializeSeedBatches();
}
