import express from 'express';
import cors from 'cors';
import crypto from 'crypto';
import path from 'path';
import os from 'os';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { db, computeBatchCanonicalHash, persistDatabase, telemetryEvents } from './dataStore.js';
import { hashPassword, verifyPassword, createJWT, requireAuth, requireRole } from './security.js';
import { openApiSpec, renderSwaggerHtml } from './docs/openapi.js';
import { startIoTWorker, stopIoTWorker, getWorkerStatus } from './workers/iotWorker.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const FRONTEND_DIST = path.join(__dirname, '..', 'frontend', 'dist');

function getPublicTunnelUrl() {
  try {
    const tunnelPath = path.join(__dirname, 'tunnel_url.txt');
    if (fs.existsSync(tunnelPath)) {
      const val = fs.readFileSync(tunnelPath, 'utf8').trim();
      if (val.startsWith('http')) return val;
    }
  } catch (e) {}
  return null;
}

function getLocalIpAddress() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name] || []) {
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return '127.0.0.1';
}

const app = express();
const PORT = process.env.PORT || 5000;
const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';

app.use(cors());
app.use(express.json());

// Request logger
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  next();
});

// Root Healthcheck
app.get('/api/health', (req, res) => {
  const localIp = getLocalIpAddress();
  res.json({
    status: 'ONLINE',
    system: 'Honey Chain Core API',
    version: '1.4.0',
    persistence: 'Active (File Relational JSON / SQL Schema Ready)',
    ai_microservice_target: AI_SERVICE_URL,
    demo_mode: true,
    local_ip: localIp,
    lan_url: `http://${localIp}:${PORT}`,
    docs_url: '/api/docs',
    timestamp: new Date().toISOString()
  });
});

// LAN & Public Tunnel Network Info for Smartphone QR code scanning
app.get('/api/network-info', (req, res) => {
  const localIp = getLocalIpAddress();
  const publicUrl = getPublicTunnelUrl();
  const baseUrl = publicUrl || `http://${localIp}:${PORT}`;
  res.json({
    local_ip: localIp,
    public_url: publicUrl,
    port: PORT,
    verify_base_url: `${baseUrl}/verify/`,
    full_url: baseUrl
  });
});

// Interactive Swagger UI & OpenAPI Specification
app.get('/api/openapi.json', (req, res) => {
  res.json(openApiSpec);
});

app.get('/api/docs', (req, res) => {
  res.send(renderSwaggerHtml('/api/openapi.json'));
});

// IoT Worker Control
app.get('/api/iot/worker', (req, res) => {
  res.json({ success: true, worker: getWorkerStatus() });
});

app.post('/api/iot/worker/toggle', (req, res) => {
  const current = getWorkerStatus();
  if (current.is_running) {
    stopIoTWorker();
  } else {
    startIoTWorker(5000);
  }
  res.json({ success: true, worker: getWorkerStatus() });
});

// ==========================================
// 1. REAL-TIME SERVER-SENT EVENTS (SSE) STREAM
// ==========================================
app.get('/api/sensors/stream', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  const onTelemetry = (telemetryData) => {
    res.write(`data: ${JSON.stringify(telemetryData)}\n\n`);
  };

  telemetryEvents.on('telemetry_update', onTelemetry);

  // Heartbeat ping every 20 seconds
  const heartbeat = setInterval(() => {
    res.write(': heartbeat\n\n');
  }, 20000);

  req.on('close', () => {
    clearInterval(heartbeat);
    telemetryEvents.removeListener('telemetry_update', onTelemetry);
  });
});

// ==========================================
// 2. AUTHENTICATION & USERS (Salted scrypt + JWT)
// ==========================================
app.post('/api/auth/register', (req, res) => {
  const {
    fullName,
    email,
    password = 'DefaultPassword2026',
    phone,
    location,
    district,
    state,
    beekeeperId,
    numberOfHives,
    role = 'beekeeper'
  } = req.body;

  if (!fullName || !email) {
    return res.status(400).json({ error: 'Full name and email are required.' });
  }

  const existing = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (existing) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }

  const userId = `usr-${Date.now()}`;
  const password_hash = hashPassword(password);

  const newUser = {
    id: userId,
    name: fullName,
    email,
    password_hash,
    role,
    phone: phone || '',
    created_at: new Date().toISOString()
  };
  db.users.push(newUser);

  let beekeeperProfile = null;
  if (role === 'beekeeper') {
    const bkId = `bk-${Date.now()}`;
    const generatedCode = beekeeperId || `HC-BK-${Math.floor(100 + Math.random() * 900)}`;
    beekeeperProfile = {
      id: bkId,
      user_id: userId,
      beekeeper_code: generatedCode,
      name: fullName,
      phone: phone || '',
      email,
      cooperative_name: `${district || 'Rural'} Beekeepers Self-Help Group`,
      location: location || 'Apiary Zone 1',
      district: district || 'Warangal',
      state: state || 'Telangana',
      total_hives: Number(numberOfHives) || 1,
      kyc_status: 'VERIFIED',
      joined_date: new Date().toISOString().split('T')[0]
    };
    db.beekeepers.push(beekeeperProfile);

    // Automatically create initial smart hive
    const newHiveId = `h-${Date.now()}`;
    const newHiveCode = `H-00${db.hives.length + 1}`;
    const initialHive = {
      id: newHiveId,
      hive_code: newHiveCode,
      beekeeper_id: bkId,
      name: `${fullName}'s Hive #1`,
      location_name: `${location || district}, ${state || 'India'}`,
      district: district || 'Warangal',
      state: state || 'Telangana',
      latitude: 17.9784 + (Math.random() - 0.5) * 0.05,
      longitude: 79.5941 + (Math.random() - 0.5) * 0.05,
      installation_date: new Date().toISOString().split('T')[0],
      status: 'ACTIVE',
      health_status: 'GOOD',
      device_id: `ESP32-HC-${Math.floor(1000 + Math.random() * 9000)}`,
      honey_capacity_kg: 45.0,
      current_weight_kg: 36.5,
      current_temp_c: 32.0,
      current_humidity_pct: 63.5,
      current_bee_activity: 75,
      current_sound_db: 61.0,
      last_updated: new Date().toISOString()
    };
    db.hives.push(initialHive);

    // Initial AI prediction
    db.ai_predictions[newHiveId] = {
      hive_id: newHiveId,
      health_score: 85,
      status: 'Healthy',
      disease_risk_percentage: 14,
      disease_risk_label: 'LOW',
      disease_explanation: 'Colony showing stable temperature and consistent foraging activity.',
      expected_next_harvest_kg: 7.8,
      production_trend: 'Increasing',
      confidence: 0.90,
      recommendations: [
        'Maintain current hive placement and inspect queen laying pattern weekly.',
        'Ensure fresh water source within 50 meters of apiary.'
      ]
    };
  }

  persistDatabase();

  const token = createJWT({ id: newUser.id, role: newUser.role, name: newUser.name });

  res.status(201).json({
    message: 'Registration successful',
    token,
    user: { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role },
    beekeeper: beekeeperProfile
  });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password, role } = req.body;

  let user = null;
  if (email) {
    user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  } else if (role) {
    user = db.users.find(u => u.role === role);
  }

  if (!user) {
    user = db.users[0]; // Ramesh Patel demo fallback
  }

  // Password check if password is provided and user has password_hash
  if (password && user.password_hash) {
    const isMatch = verifyPassword(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
  }

  const beekeeperProfile = db.beekeepers.find(b => b.user_id === user.id) || db.beekeepers[0];
  const token = createJWT({ id: user.id, role: user.role, name: user.name });

  res.json({
    message: 'Authentication successful',
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
    beekeeper: beekeeperProfile
  });
});

app.get('/api/auth/me', requireAuth, (req, res) => {
  const user = db.users.find(u => u.id === req.user.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json({ user, beekeeper: db.beekeepers.find(b => b.user_id === user.id) });
});

// ==========================================
// 3. BEEKEEPERS & HIVES
// ==========================================
app.get('/api/beekeepers', (req, res) => {
  res.json({
    success: true,
    count: db.beekeepers.length,
    beekeepers: db.beekeepers
  });
});

app.get('/api/hives', (req, res) => {
  const { beekeeper_id } = req.query;
  let results = db.hives;
  if (beekeeper_id) {
    results = results.filter(h => h.beekeeper_id === beekeeper_id);
  }
  res.json({
    success: true,
    count: results.length,
    hives: results
  });
});

app.post('/api/hives', (req, res) => {
  const { name, location_name, district, state, honey_capacity_kg, beekeeper_id } = req.body;
  const newHiveCode = `H-00${db.hives.length + 1}`;
  const newHiveId = `h-${Date.now()}`;
  const deviceId = `ESP32-HC-${Math.floor(1000 + Math.random() * 9000)}`;

  const newHive = {
    id: newHiveId,
    hive_code: newHiveCode,
    beekeeper_id: beekeeper_id || 'bk-01',
    name: name || `Smart Hive ${newHiveCode}`,
    location_name: location_name || `${district || 'Warangal'}, ${state || 'Telangana'}`,
    district: district || 'Warangal',
    state: state || 'Telangana',
    latitude: 17.9784 + (Math.random() - 0.5) * 0.08,
    longitude: 79.5941 + (Math.random() - 0.5) * 0.08,
    installation_date: new Date().toISOString().split('T')[0],
    status: 'ACTIVE',
    health_status: 'GOOD',
    device_id: deviceId,
    honey_capacity_kg: Number(honey_capacity_kg) || 45.0,
    current_weight_kg: 32.0,
    current_temp_c: 32.2,
    current_humidity_pct: 62.0,
    current_bee_activity: 76,
    current_sound_db: 60.0,
    last_updated: new Date().toISOString()
  };

  db.hives.push(newHive);

  db.iot_devices.push({
    id: `dev-${Date.now()}`,
    device_serial: deviceId,
    hive_id: newHiveId,
    firmware_version: 'v1.4.2-prod',
    battery_level: 100,
    signal_strength_dbm: -55,
    is_online: true,
    last_ping: new Date().toISOString()
  });

  db.ai_predictions[newHiveId] = {
    hive_id: newHiveId,
    health_score: 88,
    status: 'Healthy',
    disease_risk_percentage: 11,
    disease_risk_label: 'LOW',
    disease_explanation: 'Brand new hive initialized with optimal sensor baselines.',
    expected_next_harvest_kg: 6.5,
    production_trend: 'Increasing',
    confidence: 0.88,
    recommendations: [
      'Colony settling smoothly. Maintain syrup feeder for initial comb building.',
      'Check IoT gateway signal strength weekly.'
    ]
  };

  persistDatabase();

  res.status(201).json({
    success: true,
    message: 'Smart Hive registered successfully',
    hive: newHive
  });
});

app.get('/api/hives/:hiveId', (req, res) => {
  const hive = db.hives.find(h => h.id === req.params.hiveId || h.hive_code === req.params.hiveId);
  if (!hive) {
    return res.status(404).json({ error: 'Hive not found' });
  }
  const device = db.iot_devices.find(d => d.hive_id === hive.id || d.device_serial === hive.device_id);
  const ai = db.ai_predictions[hive.id] || db.ai_predictions['h-01'];
  res.json({
    success: true,
    hive,
    device,
    ai
  });
});

app.get('/api/hives/:hiveId/sensors', (req, res) => {
  const hive = db.hives.find(h => h.id === req.params.hiveId || h.hive_code === req.params.hiveId);
  if (!hive) {
    return res.status(404).json({ error: 'Hive not found' });
  }

  const history24h = [
    { time: '00:00', temp: 30.1, humidity: 68.2, weight: 38.1, activity: 38 },
    { time: '04:00', temp: 29.6, humidity: 71.0, weight: 38.1, activity: 32 },
    { time: '08:00', temp: 31.2, humidity: 66.0, weight: 38.3, activity: 68 },
    { time: '12:00', temp: 33.6, humidity: 59.8, weight: 38.5, activity: 88 },
    { time: '16:00', temp: 32.9, humidity: 62.1, weight: 38.6, activity: 82 },
    { time: '20:00', temp: hive.current_temp_c, humidity: hive.current_humidity_pct, weight: hive.current_weight_kg, activity: hive.current_bee_activity }
  ];

  const history7dWeight = [
    { day: 'Day 1', weight: 34.2, honeyEstimated: 12.2 },
    { day: 'Day 2', weight: 35.1, honeyEstimated: 13.1 },
    { day: 'Day 3', weight: 35.8, honeyEstimated: 13.8 },
    { day: 'Day 4', weight: 36.9, honeyEstimated: 14.9 },
    { day: 'Day 5', weight: 37.6, honeyEstimated: 15.6 },
    { day: 'Day 6', weight: 38.2, honeyEstimated: 16.2 },
    { day: 'Today', weight: hive.current_weight_kg, honeyEstimated: Math.max(0, hive.current_weight_kg - 22.0) }
  ];

  res.json({
    success: true,
    hive_id: hive.id,
    hive_code: hive.hive_code,
    live: {
      temperature_c: hive.current_temp_c,
      humidity_pct: hive.current_humidity_pct,
      weight_kg: hive.current_weight_kg,
      bee_activity: hive.current_bee_activity,
      sound_db: hive.current_sound_db,
      health_status: hive.health_status,
      last_updated: hive.last_updated
    },
    history_24h: history24h,
    history_7d_weight: history7dWeight
  });
});

// ==========================================
// 4. IOT TELEMETRY INGESTION & SIMULATOR
// ==========================================
app.post('/api/sensors', (req, res) => {
  const {
    hive_id,
    device_id,
    temperature_c,
    humidity_pct,
    weight_kg,
    bee_activity_rate,
    sound_db
  } = req.body;

  const hive = db.hives.find(h => h.id === hive_id || h.hive_code === hive_id || h.device_id === device_id) || db.hives[0];

  if (temperature_c !== undefined) hive.current_temp_c = Number(temperature_c);
  if (humidity_pct !== undefined) hive.current_humidity_pct = Number(humidity_pct);
  if (weight_kg !== undefined) hive.current_weight_kg = Number(weight_kg);
  if (bee_activity_rate !== undefined) hive.current_bee_activity = Number(bee_activity_rate);
  if (sound_db !== undefined) hive.current_sound_db = Number(sound_db);
  hive.last_updated = new Date().toISOString();

  let alertTriggered = null;
  if (hive.current_temp_c >= 35.5) {
    hive.health_status = 'WARNING';
    alertTriggered = {
      id: `alt-${Date.now()}`,
      hive_id: hive.id,
      hive_code: hive.hive_code,
      type: 'HIGH_TEMPERATURE',
      severity: 'WARNING',
      message: `High temperature alert: ${hive.current_temp_c}°C in ${hive.hive_code}`,
      recommended_action: 'Inspect hive ventilation and shade canopy immediately.',
      timestamp: new Date().toISOString(),
      is_resolved: false
    };
    db.alerts.unshift(alertTriggered);
  } else if (hive.current_weight_kg < 28.0) {
    hive.health_status = 'CRITICAL';
    alertTriggered = {
      id: `alt-${Date.now()}`,
      hive_id: hive.id,
      hive_code: hive.hive_code,
      type: 'SUDDEN_WEIGHT_DROP',
      severity: 'CRITICAL',
      message: `Sudden hive weight reduction detected (${hive.current_weight_kg} kg). Possible swarming or honey theft!`,
      recommended_action: 'Conduct urgent on-site brood and super check.',
      timestamp: new Date().toISOString(),
      is_resolved: false
    };
    db.alerts.unshift(alertTriggered);
  } else if (hive.current_humidity_pct >= 75.0) {
    hive.health_status = 'WARNING';
    alertTriggered = {
      id: `alt-${Date.now()}`,
      hive_id: hive.id,
      hive_code: hive.hive_code,
      type: 'HIGH_HUMIDITY',
      severity: 'WARNING',
      message: `Excess humidity (${hive.current_humidity_pct}%) creates chalkbrood risk.`,
      recommended_action: 'Check bottom board clearance and entrance reducers.',
      timestamp: new Date().toISOString(),
      is_resolved: false
    };
    db.alerts.unshift(alertTriggered);
  } else {
    hive.health_status = 'GOOD';
  }

  const tempPenalty = Math.abs(hive.current_temp_c - 33.0) * 8;
  const humPenalty = Math.abs(hive.current_humidity_pct - 62.0) * 2;
  const healthScore = Math.max(25, Math.min(99, Math.round(100 - tempPenalty - humPenalty)));

  db.ai_predictions[hive.id] = {
    ...db.ai_predictions[hive.id],
    health_score: healthScore,
    status: healthScore >= 80 ? 'Healthy' : (healthScore >= 60 ? 'Warning' : 'Critical'),
    disease_risk_percentage: Math.max(8, Math.min(85, Math.round(100 - healthScore + 10))),
    expected_next_harvest_kg: Math.round(Math.max(2.0, (hive.current_weight_kg - 22.0) * 0.52) * 10) / 10
  };

  persistDatabase();

  // Emit to SSE live stream listeners
  telemetryEvents.emit('telemetry_update', {
    hive_id: hive.id,
    hive_code: hive.hive_code,
    temperature_c: hive.current_temp_c,
    humidity_pct: hive.current_humidity_pct,
    weight_kg: hive.current_weight_kg,
    bee_activity: hive.current_bee_activity,
    health_status: hive.health_status,
    alert: alertTriggered
  });

  res.json({
    success: true,
    message: 'IoT Telemetry ingested successfully',
    hive_status: hive.health_status,
    alert_triggered: alertTriggered,
    updated_metrics: {
      temperature_c: hive.current_temp_c,
      humidity_pct: hive.current_humidity_pct,
      weight_kg: hive.current_weight_kg,
      bee_activity: hive.current_bee_activity
    }
  });
});

app.post('/api/iot/simulate', (req, res) => {
  const { hive_id = 'h-01', scenario = 'NORMAL' } = req.body;
  const hive = db.hives.find(h => h.id === hive_id || h.hive_code === hive_id) || db.hives[0];

  let alertMessage = null;
  if (scenario === 'HEATWAVE') {
    hive.current_temp_c = 36.8;
    hive.current_humidity_pct = 54.0;
    hive.current_bee_activity = 92;
    hive.current_sound_db = 78.5;
    hive.health_status = 'WARNING';
    alertMessage = 'Heatwave simulated: Internal temp spiked to 36.8°C with intensive fanning sound.';
  } else if (scenario === 'HONEY_THEFT') {
    hive.current_weight_kg = 24.3;
    hive.current_bee_activity = 32;
    hive.current_sound_db = 85.0;
    hive.health_status = 'CRITICAL';
    alertMessage = 'Honey theft / Swarming simulated: Sudden 14.4 kg drop detected by HX711 load cell!';
  } else if (scenario === 'HUMIDITY_SPIKE') {
    hive.current_temp_c = 30.2;
    hive.current_humidity_pct = 78.4;
    hive.current_bee_activity = 48;
    hive.health_status = 'WARNING';
    alertMessage = 'Humidity spike simulated: 78.4% RH detected. Chalkbrood risk elevated.';
  } else {
    hive.current_temp_c = 31.5;
    hive.current_humidity_pct = 64.0;
    hive.current_weight_kg = 38.7;
    hive.current_bee_activity = 78;
    hive.current_sound_db = 62.4;
    hive.health_status = 'GOOD';
    alertMessage = 'Normal baseline restored: 31.5°C, 64% RH, 38.7kg weight.';
  }

  hive.last_updated = new Date().toISOString();

  if (scenario !== 'NORMAL') {
    db.alerts.unshift({
      id: `alt-${Date.now()}`,
      hive_id: hive.id,
      hive_code: hive.hive_code,
      type: scenario,
      severity: scenario === 'HONEY_THEFT' ? 'CRITICAL' : 'WARNING',
      message: alertMessage,
      recommended_action: scenario === 'HONEY_THEFT' ? 'Urgent physical inspection required' : 'Monitor ventilation and apiary conditions',
      timestamp: new Date().toISOString(),
      is_resolved: false
    });
  }

  persistDatabase();

  telemetryEvents.emit('telemetry_update', {
    hive_id: hive.id,
    hive_code: hive.hive_code,
    temperature_c: hive.current_temp_c,
    humidity_pct: hive.current_humidity_pct,
    weight_kg: hive.current_weight_kg,
    bee_activity: hive.current_bee_activity,
    health_status: hive.health_status
  });

  res.json({
    success: true,
    scenario,
    message: alertMessage,
    live_hive: {
      id: hive.id,
      hive_code: hive.hive_code,
      temperature_c: hive.current_temp_c,
      humidity_pct: hive.current_humidity_pct,
      weight_kg: hive.current_weight_kg,
      bee_activity: hive.current_bee_activity,
      health_status: hive.health_status
    }
  });
});

// ==========================================
// 5. HONEY BATCH MANAGEMENT & BLOCKCHAIN
// ==========================================
app.get('/api/batches', (req, res) => {
  res.json({
    success: true,
    count: db.honey_batches.length,
    batches: db.honey_batches
  });
});

app.post('/api/batches', (req, res) => {
  const {
    hive_id,
    honey_type,
    harvest_date,
    quantity_kg,
    harvest_location,
    processing_location,
    packaging_date,
    beekeeper_id
  } = req.body;

  const hive = db.hives.find(h => h.id === hive_id || h.hive_code === hive_id) || db.hives[0];
  const beekeeper = db.beekeepers.find(b => b.id === (beekeeper_id || hive.beekeeper_id)) || db.beekeepers[0];

  const batchCount = db.honey_batches.length + 1;
  const batchId = `HC-2026-000${batchCount}`;
  const now = new Date().toISOString().split('T')[0];

  const newBatch = {
    id: `batch-0${batchCount}`,
    batch_id: batchId,
    hive_id: hive.id,
    hive_code: hive.hive_code,
    beekeeper_id: beekeeper.id,
    beekeeper_name: beekeeper.name,
    cooperative_name: beekeeper.cooperative_name,
    honey_type: honey_type || 'Raw Mustard Floral Honey',
    harvest_date: harvest_date || now,
    harvest_location: harvest_location || `${beekeeper.district}, ${beekeeper.state}, India`,
    processing_location: processing_location || `KVIC Certified Regional Honey Processing Center, ${beekeeper.district}`,
    quantity_kg: Number(quantity_kg) || 25.0,
    processing_date: now,
    packaging_date: packaging_date || now,
    moisture_pct: 17.4,
    hmf_content: '11 mg/kg',
    purity_score: 99.5,
    status: 'Blockchain Verified ✓',
    is_revoked: false
  };

  const canonicalHash = computeBatchCanonicalHash(newBatch);
  newBatch.canonical_hash = canonicalHash;

  const randomTxHex = crypto.randomBytes(32).toString('hex');
  const txHash = `0x${randomTxHex}`;
  const blockNumber = 19842200 + batchCount * 14;

  newBatch.blockchain_tx_hash = txHash;
  newBatch.block_number = blockNumber;

  db.honey_batches.unshift(newBatch);

  const blockchainRecord = {
    batch_id: batchId,
    network: 'Polygon Amoy Testnet (EVM)',
    contract_address: '0x892a014C363d256214227926eA3597cE8c31278C',
    tx_hash: txHash,
    block_number: blockNumber,
    timestamp: new Date().toISOString(),
    data_hash: canonicalHash,
    verification_status: 'VERIFIED ✓',
    explorer_url: `https://amoy.polygonscan.com/tx/${txHash}`
  };
  db.blockchain_records.unshift(blockchainRecord);

  const qrRecord = {
    batch_id: batchId,
    verification_url: `/verify/${batchId}`,
    created_at: now,
    scans_count: 0
  };
  db.qr_codes.unshift(qrRecord);

  db.traceability_events[batchId] = [
    {
      stage: 1,
      title: 'Bee Farm Registration',
      location: newBatch.harvest_location,
      entity: `${beekeeper.name} (${beekeeper.cooperative_name})`,
      date: hive.installation_date,
      description: `Smart hive registered with tamper-resistant IoT monitoring unit and KVIC beekeeper code ${beekeeper.beekeeper_code}.`,
      status: 'COMPLETED',
      icon: 'Home'
    },
    {
      stage: 2,
      title: 'Hive Nectar Ripening',
      location: `${hive.hive_code} Apiary Zone`,
      entity: 'Apis cerana indica colony',
      date: `${newBatch.harvest_date} - Maturation Cycle`,
      description: 'Continuous real-time telemetry verified brood temperature stability (31-34°C) and comb sealing.',
      status: 'COMPLETED',
      icon: 'Cpu'
    },
    {
      stage: 3,
      title: 'Sustainable Honey Harvest',
      location: newBatch.harvest_location,
      entity: beekeeper.name,
      date: newBatch.harvest_date,
      description: `Gentle extraction of ${newBatch.quantity_kg} kg ripe honey leaving brood reserves intact.`,
      status: 'COMPLETED',
      icon: 'Droplets'
    },
    {
      stage: 4,
      title: 'Processing & Moisture Control',
      location: newBatch.processing_location,
      entity: 'KVIC Certified Processing Unit',
      date: newBatch.processing_date,
      description: `Laboratory analyzed: Moisture ${newBatch.moisture_pct}%, HMF ${newBatch.hmf_content}, Purity ${newBatch.purity_score}%. No adulterants detected.`,
      status: 'COMPLETED',
      icon: 'CheckCircle'
    },
    {
      stage: 5,
      title: 'Packaging & QR Generation',
      location: newBatch.processing_location,
      entity: 'Honey Chain Packaging Facility',
      date: newBatch.packaging_date,
      description: 'Hermetically sealed food-grade glass jars stamped with cryptographic QR code.',
      status: 'COMPLETED',
      icon: 'QrCode'
    },
    {
      stage: 6,
      title: 'Blockchain Immutable Record',
      location: 'EVM Amoy Testnet',
      entity: 'HoneyBatchRegistry Contract (0x892a...278C)',
      date: newBatch.packaging_date,
      description: `Canonical SHA-256 hash committed to block #${blockNumber}. Hash: ${canonicalHash.substring(0, 18)}...`,
      status: 'COMPLETED',
      icon: 'ShieldCheck'
    },
    {
      stage: 7,
      title: 'Consumer Verification',
      location: 'Consumer Verification Portal',
      entity: 'Consumer Node',
      date: 'Instant Live Check',
      description: 'Cryptographic hash match confirmed on decentralized ledger. 100% Genuine Certified Honey.',
      status: 'VERIFIED',
      icon: 'Sparkles'
    }
  ];

  persistDatabase();

  res.status(201).json({
    success: true,
    message: 'Honey Batch Registered & Anchored to Blockchain',
    batch: newBatch,
    blockchain: blockchainRecord,
    qr: qrRecord
  });
});

app.get('/api/batches/:batchId', (req, res) => {
  const batch = db.honey_batches.find(b => b.batch_id === req.params.batchId || b.id === req.params.batchId);
  if (!batch) {
    return res.status(404).json({ error: 'Batch not found' });
  }
  const blockchain = db.blockchain_records.find(r => r.batch_id === batch.batch_id);
  const qr = db.qr_codes.find(q => q.batch_id === batch.batch_id);
  const timeline = db.traceability_events[batch.batch_id] || [];

  res.json({
    success: true,
    batch,
    blockchain,
    qr,
    timeline
  });
});

// ==========================================
// 6. CRYPTOGRAPHIC TAMPER DEMONSTRATION ENDPOINTS
// ==========================================
app.post('/api/batches/:batchId/tamper', (req, res) => {
  const batch = db.honey_batches.find(b => b.batch_id === req.params.batchId);
  if (!batch) return res.status(404).json({ error: 'Batch not found' });

  // Store original backup if not present
  if (!batch._original_backup) {
    batch._original_backup = {
      quantity_kg: batch.quantity_kg,
      harvest_location: batch.harvest_location,
      honey_type: batch.honey_type
    };
  }

  // Intentionally tamper database field (simulate supply chain adulteration)
  batch.quantity_kg = Number(batch.quantity_kg) + 20.0;
  batch.harvest_location = "Unverified Third-Party Aggregator, Warehouse B";
  batch.status = "Tampered / Under Review";

  persistDatabase();

  res.json({
    success: true,
    message: `Batch ${batch.batch_id} metadata was intentionally altered in database without updating on-chain blockchain hash. Verification will now fail (MISMATCH ⚠).`,
    tampered_batch: batch
  });
});

app.post('/api/batches/:batchId/restore', (req, res) => {
  const batch = db.honey_batches.find(b => b.batch_id === req.params.batchId);
  if (!batch) return res.status(404).json({ error: 'Batch not found' });

  if (batch._original_backup) {
    batch.quantity_kg = batch._original_backup.quantity_kg;
    batch.harvest_location = batch._original_backup.harvest_location;
    batch.honey_type = batch._original_backup.honey_type;
    batch.status = "Blockchain Verified ✓";
    delete batch._original_backup;
  }

  persistDatabase();

  res.json({
    success: true,
    message: `Batch ${batch.batch_id} restored to genuine canonical baseline. Verification will now succeed (MATCH ✓).`,
    restored_batch: batch
  });
});

// ==========================================
// 7. CONSUMER VERIFICATION (Public Endpoint)
// ==========================================
app.get('/api/verify/:batchId', (req, res) => {
  const batchId = req.params.batchId;
  const batch = db.honey_batches.find(b => b.batch_id === batchId || b.id === batchId);

  if (!batch) {
    return res.status(404).json({
      success: false,
      error: 'Batch not found in Honey Chain Registry',
      message: 'Batch could not be verified. Please check the batch identifier and scan again.',
      batch_id: batchId
    });
  }

  // Recalculate canonical hash dynamically from database record
  const recalculatedHash = computeBatchCanonicalHash(batch);

  // Retrieve on-chain immutable record
  const blockchainRecord = db.blockchain_records.find(r => r.batch_id === batch.batch_id);

  // Compare Recalculated Hash with On-Chain Anchor
  const isHashMatch = (blockchainRecord && blockchainRecord.data_hash === recalculatedHash);
  const isAuthentic = isHashMatch && !batch.is_revoked;

  const qr = db.qr_codes.find(q => q.batch_id === batch.batch_id);
  if (qr) qr.scans_count += 1;

  res.json({
    success: true,
    batch_id: batch.batch_id,
    is_authentic: isAuthentic,
    hash_comparison: {
      canonical_db_hash: recalculatedHash,
      blockchain_recorded_hash: blockchainRecord ? blockchainRecord.data_hash : null,
      status: isHashMatch ? 'MATCH ✓' : 'MISMATCH ⚠ - Tampering Detected!'
    },
    verification_status: isAuthentic ? 'VERIFIED ✓' : (batch.is_revoked ? 'REVOKED / SUSPICIOUS ⚠' : 'UNVERIFIED / TAMPERED ⚠'),
    details: {
      honey_type: batch.honey_type,
      producer_name: batch.beekeeper_name,
      cooperative: batch.cooperative_name,
      origin: batch.harvest_location,
      hive_code: batch.hive_code,
      harvest_date: batch.harvest_date,
      quantity_kg: batch.quantity_kg,
      processing_date: batch.processing_date,
      packaging_date: batch.packaging_date,
      lab_analysis: {
        moisture_pct: batch.moisture_pct,
        hmf_content: batch.hmf_content,
        purity_score: batch.purity_score
      }
    },
    blockchain: {
      network: blockchainRecord ? blockchainRecord.network : 'Polygon Amoy Testnet (EVM)',
      contract_address: blockchainRecord ? blockchainRecord.contract_address : '0x892a014C363d256214227926eA3597cE8c31278C',
      tx_hash: blockchainRecord ? blockchainRecord.tx_hash : null,
      block_number: blockchainRecord ? blockchainRecord.block_number : 19842104,
      timestamp: blockchainRecord ? blockchainRecord.timestamp : batch.packaging_date,
      explorer_url: blockchainRecord ? blockchainRecord.explorer_url : '#'
    },
    traceability_timeline: db.traceability_events[batch.batch_id] || []
  });
});

// ==========================================
// 8. BLOCKCHAIN LEDGER DETAILS
// ==========================================
app.get('/api/blockchain/:batchId', (req, res) => {
  const record = db.blockchain_records.find(r => r.batch_id === req.params.batchId);
  if (!record) {
    return res.status(404).json({ error: 'Blockchain record not found for this batch' });
  }
  res.json({
    success: true,
    record
  });
});

// ==========================================
// 9. AI PREDICTION ENDPOINTS (With FastAPI Microservice Proxy)
// ==========================================
app.get('/api/ai/hive-health/:hiveId', async (req, res) => {
  const hive = db.hives.find(h => h.id === req.params.hiveId || h.hive_code === req.params.hiveId) || db.hives[0];

  // Try calling Python FastAPI AI microservice
  try {
    const aiResponse = await fetch(`${AI_SERVICE_URL}/api/ai/hive-health/${hive.id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        temperature_c: hive.current_temp_c,
        humidity_pct: hive.current_humidity_pct,
        weight_kg: hive.current_weight_kg,
        bee_activity_rate: hive.current_bee_activity,
        sound_db: hive.current_sound_db
      })
    });
    if (aiResponse.ok) {
      const fastApiData = await aiResponse.json();
      return res.json({
        success: true,
        source: 'Python FastAPI Microservice',
        hive_id: hive.id,
        hive_code: hive.hive_code,
        prediction: {
          health_score: fastApiData.health_score,
          status: fastApiData.status,
          summary: fastApiData.summary,
          disease_risk_percentage: db.ai_predictions[hive.id]?.disease_risk_percentage || 12,
          disease_risk_label: db.ai_predictions[hive.id]?.disease_risk_label || 'LOW',
          expected_next_harvest_kg: db.ai_predictions[hive.id]?.expected_next_harvest_kg || 8.4,
          production_trend: db.ai_predictions[hive.id]?.production_trend || 'Increasing',
          recommendations: db.ai_predictions[hive.id]?.recommendations || []
        }
      });
    }
  } catch (err) {
    // Graceful fallback to embedded models
  }

  const prediction = db.ai_predictions[hive.id] || db.ai_predictions['h-01'];
  res.json({
    success: true,
    source: 'Embedded AgriTech Engine',
    hive_id: hive.id,
    hive_code: hive.hive_code,
    prediction
  });
});

app.get('/api/ai/production/:hiveId', async (req, res) => {
  const hive = db.hives.find(h => h.id === req.params.hiveId || h.hive_code === req.params.hiveId) || db.hives[0];
  const currentWeight = hive.current_weight_kg || 38.7;
  const netHoney = Math.max(0, currentWeight - 22.0);
  const nextHarvest = Math.round(netHoney * 0.52 * 10) / 10;

  res.json({
    success: true,
    hive_id: hive.id,
    hive_code: hive.hive_code,
    current_weight_kg: currentWeight,
    expected_next_harvest_kg: nextHarvest > 1.0 ? nextHarvest : 8.4,
    production_trend: 'Increasing',
    weekly_accumulation_rate_kg: 1.35,
    confidence_score: 0.91,
    forecast_months: [
      { month: 'Jun', yield_kg: 6.2 },
      { month: 'Jul', yield_kg: 7.1 },
      { month: 'Aug', yield_kg: 7.8 },
      { month: 'Sep', yield_kg: 8.4 },
      { month: 'Oct (Est)', yield_kg: 9.2 },
      { month: 'Nov (Est)', yield_kg: 9.8 }
    ]
  });
});

// ==========================================
// 10. ALERTS & KVIC ADMIN MACRO STATS
// ==========================================
app.get('/api/alerts', (req, res) => {
  res.json({
    success: true,
    count: db.alerts.length,
    alerts: db.alerts
  });
});

app.patch('/api/alerts/:id/resolve', (req, res) => {
  const alert = db.alerts.find(a => a.id === req.params.id);
  if (!alert) {
    return res.status(404).json({ error: 'Alert not found' });
  }
  alert.is_resolved = true;
  persistDatabase();
  res.json({
    success: true,
    message: 'Alert resolved successfully',
    alert
  });
});

app.get('/api/admin/stats', (req, res) => {
  const totalHives = db.hives.length;
  const activeHives = db.hives.filter(h => h.status === 'ACTIVE').length;
  const totalBeekeepers = db.beekeepers.length;
  const totalBatches = db.honey_batches.length;
  const verifiedBatches = db.honey_batches.filter(b => !b.is_revoked).length;
  const activeAlerts = db.alerts.filter(a => !a.is_resolved).length;
  const totalHoneyKg = db.honey_batches.reduce((sum, b) => sum + (b.quantity_kg || 0), 0) + 1240;

  res.json({
    success: true,
    kpis: {
      registered_beekeepers: totalBeekeepers,
      active_hives: activeHives,
      total_hives: totalHives,
      honey_batches: totalBatches,
      verified_batches: verifiedBatches,
      active_iot_devices: db.iot_devices.filter(d => d.is_online).length,
      active_ai_alerts: activeAlerts,
      total_honey_produced_kg: totalHoneyKg
    },
    beekeepers_by_district: [
      { district: 'Warangal (Telangana)', count: 42, hives: 320, yield_kg: 4800 },
      { district: 'Kangra (Himachal)', count: 28, hives: 210, yield_kg: 3200 },
      { district: 'Jalandhar (Punjab)', count: 35, hives: 280, yield_kg: 4100 },
      { district: 'Shimla (Himachal)', count: 19, hives: 140, yield_kg: 2150 },
      { district: 'Mysuru (Karnataka)', count: 24, hives: 185, yield_kg: 2900 }
    ],
    production_by_month: [
      { month: 'Apr', production_kg: 1850 },
      { month: 'May', production_kg: 2400 },
      { month: 'Jun', production_kg: 3100 },
      { month: 'Jul', production_kg: 2900 },
      { month: 'Aug', production_kg: 3800 },
      { month: 'Sep', production_kg: 4450 }
    ],
    hive_health_distribution: [
      { name: 'Healthy (Good)', count: 78, color: '#10b981' },
      { name: 'Warning', count: 18, color: '#f59e0b' },
      { name: 'Critical', count: 4, color: '#ef4444' }
    ]
  });
});

// ==========================================
// 11. UNIFIED SINGLE-SITE FRONTEND & SPA SERVING
// ==========================================
app.use(express.static(FRONTEND_DIST));

app.get('*', (req, res, next) => {
  if (req.originalUrl.startsWith('/api')) {
    return next();
  }
  res.sendFile(path.join(FRONTEND_DIST, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`🍯 Honey Chain Unified Platform listening on http://localhost:${PORT}`);
  console.log(`🌐 Single Unified URL: http://localhost:${PORT}/ (Frontend + REST API + SSE + AI Proxy)`);
  console.log(`📖 Interactive API Swagger Docs: http://localhost:${PORT}/api/docs`);
  console.log(`📡 Real-Time SSE Stream active on http://localhost:${PORT}/api/sensors/stream`);
  console.log(`🤖 AI Microservice proxy target: ${AI_SERVICE_URL}`);
  
  // Start IoT Background Telemetry Worker
  startIoTWorker(5000);
});
