-- ====================================================================
-- Honey Chain - Production Database Schema (PostgreSQL / Supabase DDL)
-- All 11 Relational Tables with Foreign Keys, Indexes & Constraints
-- ====================================================================

-- 1. Users Table
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(32) NOT NULL CHECK (role IN ('consumer', 'beekeeper', 'admin', 'kvic')),
    phone VARCHAR(32),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. Beekeepers Table
CREATE TABLE IF NOT EXISTS beekeepers (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) REFERENCES users(id) ON DELETE CASCADE,
    beekeeper_code VARCHAR(64) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(32),
    email VARCHAR(255),
    cooperative_name VARCHAR(255),
    location VARCHAR(255),
    district VARCHAR(128) NOT NULL,
    state VARCHAR(128) NOT NULL,
    total_hives INTEGER DEFAULT 1,
    kyc_status VARCHAR(32) DEFAULT 'VERIFIED' CHECK (kyc_status IN ('VERIFIED', 'PENDING', 'REJECTED')),
    joined_date DATE DEFAULT CURRENT_DATE
);

-- 3. Hives Table
CREATE TABLE IF NOT EXISTS hives (
    id VARCHAR(64) PRIMARY KEY,
    hive_code VARCHAR(32) UNIQUE NOT NULL,
    beekeeper_id VARCHAR(64) REFERENCES beekeepers(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    location_name VARCHAR(255) NOT NULL,
    district VARCHAR(128) NOT NULL,
    state VARCHAR(128) NOT NULL,
    latitude DECIMAL(10, 6),
    longitude DECIMAL(10, 6),
    installation_date DATE DEFAULT CURRENT_DATE,
    status VARCHAR(32) DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'INSPECTION', 'DORMANT')),
    health_status VARCHAR(32) DEFAULT 'GOOD' CHECK (health_status IN ('GOOD', 'WARNING', 'CRITICAL')),
    device_id VARCHAR(64),
    honey_capacity_kg DECIMAL(6, 2) DEFAULT 45.0,
    current_weight_kg DECIMAL(6, 2) DEFAULT 38.0,
    current_temp_c DECIMAL(5, 2) DEFAULT 32.0,
    current_humidity_pct DECIMAL(5, 2) DEFAULT 64.0,
    current_bee_activity INTEGER DEFAULT 75,
    current_sound_db DECIMAL(5, 2) DEFAULT 62.0,
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. IoT Devices Table
CREATE TABLE IF NOT EXISTS iot_devices (
    id VARCHAR(64) PRIMARY KEY,
    device_serial VARCHAR(64) UNIQUE NOT NULL,
    hive_id VARCHAR(64) REFERENCES hives(id) ON DELETE SET NULL,
    firmware_version VARCHAR(32) DEFAULT 'v1.4.2-prod',
    battery_level INTEGER DEFAULT 100,
    signal_strength_dbm INTEGER DEFAULT -60,
    is_online BOOLEAN DEFAULT TRUE,
    last_ping TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. Sensor Readings (Time-Series Telemetry)
CREATE TABLE IF NOT EXISTS sensor_readings (
    id BIGSERIAL PRIMARY KEY,
    hive_id VARCHAR(64) REFERENCES hives(id) ON DELETE CASCADE,
    temperature_c DECIMAL(5, 2) NOT NULL,
    humidity_pct DECIMAL(5, 2) NOT NULL,
    weight_kg DECIMAL(6, 2) NOT NULL,
    sound_db DECIMAL(5, 2),
    bee_activity_rate INTEGER,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_sensor_hive_time ON sensor_readings(hive_id, timestamp DESC);

-- 6. Honey Batches Table
CREATE TABLE IF NOT EXISTS honey_batches (
    id VARCHAR(64) PRIMARY KEY,
    batch_id VARCHAR(64) UNIQUE NOT NULL,
    hive_id VARCHAR(64) REFERENCES hives(id) ON DELETE RESTRICT,
    beekeeper_id VARCHAR(64) REFERENCES beekeepers(id) ON DELETE RESTRICT,
    honey_type VARCHAR(128) NOT NULL,
    harvest_date DATE NOT NULL,
    harvest_location VARCHAR(255) NOT NULL,
    processing_location VARCHAR(255) NOT NULL,
    quantity_kg DECIMAL(8, 2) NOT NULL,
    processing_date DATE NOT NULL,
    packaging_date DATE NOT NULL,
    moisture_pct DECIMAL(4, 2) DEFAULT 17.2,
    hmf_content VARCHAR(32) DEFAULT '12 mg/kg',
    purity_score DECIMAL(5, 2) DEFAULT 99.4,
    status VARCHAR(64) DEFAULT 'Blockchain Verified ✓',
    canonical_hash VARCHAR(66) NOT NULL,
    blockchain_tx_hash VARCHAR(66) NOT NULL,
    block_number BIGINT NOT NULL,
    is_revoked BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_batch_code ON honey_batches(batch_id);

-- 7. Blockchain Records Table
CREATE TABLE IF NOT EXISTS blockchain_records (
    id VARCHAR(64) PRIMARY KEY,
    batch_id VARCHAR(64) REFERENCES honey_batches(batch_id) ON DELETE CASCADE,
    network VARCHAR(128) NOT NULL,
    contract_address VARCHAR(64) NOT NULL,
    tx_hash VARCHAR(66) NOT NULL,
    block_number BIGINT NOT NULL,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    data_hash VARCHAR(66) NOT NULL,
    verification_status VARCHAR(32) DEFAULT 'VERIFIED ✓',
    explorer_url TEXT
);

-- 8. QR Codes Table
CREATE TABLE IF NOT EXISTS qr_codes (
    id VARCHAR(64) PRIMARY KEY,
    batch_id VARCHAR(64) REFERENCES honey_batches(batch_id) ON DELETE CASCADE,
    verification_url TEXT NOT NULL,
    download_count INTEGER DEFAULT 0,
    scans_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 9. AI Predictions Table
CREATE TABLE IF NOT EXISTS ai_predictions (
    id VARCHAR(64) PRIMARY KEY,
    hive_id VARCHAR(64) REFERENCES hives(id) ON DELETE CASCADE,
    calculation_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    health_score INTEGER NOT NULL,
    status_label VARCHAR(32) NOT NULL,
    disease_risk_pct INTEGER NOT NULL,
    disease_risk_label VARCHAR(32) NOT NULL,
    expected_next_harvest_kg DECIMAL(6, 2) NOT NULL,
    production_trend VARCHAR(32) NOT NULL,
    confidence DECIMAL(4, 2) DEFAULT 0.92,
    recommendations_json JSONB
);

-- 10. Alerts Table
CREATE TABLE IF NOT EXISTS alerts (
    id VARCHAR(64) PRIMARY KEY,
    hive_id VARCHAR(64) REFERENCES hives(id) ON DELETE CASCADE,
    hive_code VARCHAR(32) NOT NULL,
    type VARCHAR(64) NOT NULL,
    severity VARCHAR(16) NOT NULL CHECK (severity IN ('INFO', 'WARNING', 'CRITICAL')),
    message TEXT NOT NULL,
    recommended_action TEXT NOT NULL,
    is_resolved BOOLEAN DEFAULT FALSE,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_alerts_unresolved ON alerts(is_resolved, timestamp DESC);

-- 11. Traceability Events Table
CREATE TABLE IF NOT EXISTS traceability_events (
    id BIGSERIAL PRIMARY KEY,
    batch_id VARCHAR(64) REFERENCES honey_batches(batch_id) ON DELETE CASCADE,
    stage_index INTEGER NOT NULL,
    stage_name VARCHAR(128) NOT NULL,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    location VARCHAR(255) NOT NULL,
    responsible_party VARCHAR(255) NOT NULL,
    details TEXT,
    status VARCHAR(32) DEFAULT 'COMPLETED'
);
CREATE INDEX IF NOT EXISTS idx_trace_batch ON traceability_events(batch_id, stage_index ASC);
