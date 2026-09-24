import { db, persistDatabase, telemetryEvents } from '../dataStore.js';

let workerInterval = null;
let isWorkerRunning = true;
let updateCounter = 0;

/**
 * IoT Background Worker simulates field ESP32 nodes transmitting live telemetry.
 * Automatically simulates realistic natural micro-fluctuations (ambient temperature drift,
 * load-cell nectar accumulation during day hours, and acoustic colony activity).
 */
export function startIoTWorker(intervalMs = 6000) {
  if (workerInterval) clearInterval(workerInterval);

  isWorkerRunning = true;
  console.log(`📡 [IoT Worker] Background Telemetry Streamer started (Interval: ${intervalMs}ms)`);

  workerInterval = setInterval(() => {
    if (!isWorkerRunning) return;

    updateCounter++;

    // Pick an active hive (cycles through H-001, H-002, H-004)
    const activeHives = db.hives.filter(h => h.status === 'ACTIVE' && h.health_status !== 'CRITICAL');
    if (activeHives.length === 0) return;

    const hive = activeHives[updateCounter % activeHives.length];

    // Natural sinusoidal micro-fluctuations
    const tempDrift = (Math.sin(Date.now() / 20000) * 0.2) + ((Math.random() - 0.5) * 0.1);
    const humDrift = (Math.cos(Date.now() / 25000) * 0.4) + ((Math.random() - 0.5) * 0.2);
    // Subtle daytime nectar weight accumulation (+0.01 to +0.03 kg per cycle)
    const weightDrift = (Math.random() > 0.3) ? 0.02 : -0.01;
    const activityDrift = Math.floor((Math.random() - 0.5) * 4);

    hive.current_temp_c = Math.round((hive.current_temp_c + tempDrift) * 10) / 10;
    hive.current_humidity_pct = Math.round((hive.current_humidity_pct + humDrift) * 10) / 10;
    hive.current_weight_kg = Math.round((hive.current_weight_kg + weightDrift) * 100) / 100;
    hive.current_bee_activity = Math.max(30, Math.min(95, hive.current_bee_activity + activityDrift));
    hive.last_updated = new Date().toISOString();

    // Bound values within realistic apicultural limits
    if (hive.current_temp_c < 30.5) hive.current_temp_c = 31.0;
    if (hive.current_temp_c > 34.5) hive.current_temp_c = 33.8;
    if (hive.current_humidity_pct < 55.0) hive.current_humidity_pct = 58.0;
    if (hive.current_humidity_pct > 72.0) hive.current_humidity_pct = 68.0;

    // Append to time-series history
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    db.sensor_readings.push({
      hive_id: hive.id,
      time_label: nowTime,
      temperature_c: hive.current_temp_c,
      humidity_pct: hive.current_humidity_pct,
      weight_kg: hive.current_weight_kg,
      bee_activity: hive.current_bee_activity,
      sound_db: hive.current_sound_db
    });

    // Keep sensor history capped at 100 entries to prevent memory bloating
    if (db.sensor_readings.length > 100) {
      db.sensor_readings.shift();
    }

    // Broadcast live telemetry packet via SSE
    telemetryEvents.emit('telemetry_update', {
      source: 'ESP32-Live-Worker',
      hive_id: hive.id,
      hive_code: hive.hive_code,
      temperature_c: hive.current_temp_c,
      humidity_pct: hive.current_humidity_pct,
      weight_kg: hive.current_weight_kg,
      bee_activity: hive.current_bee_activity,
      health_status: hive.health_status,
      timestamp: hive.last_updated
    });

    // Auto-persist every 5 updates
    if (updateCounter % 5 === 0) {
      persistDatabase();
    }
  }, intervalMs);
}

export function stopIoTWorker() {
  if (workerInterval) {
    clearInterval(workerInterval);
    workerInterval = null;
  }
  isWorkerRunning = false;
  console.log('🛑 [IoT Worker] Background Telemetry Streamer paused.');
}

export function getWorkerStatus() {
  return {
    is_running: isWorkerRunning,
    update_count: updateCounter,
    stream_interval_ms: 6000
  };
}
