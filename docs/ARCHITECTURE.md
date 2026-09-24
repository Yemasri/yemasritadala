# Honey Chain: Architecture & Engineering Specifications

Honey Chain is an enterprise-grade, decentralized honey traceability and smart beekeeping platform engineered for rural beekeepers, regulatory agencies (e.g. Khadi and Village Industries Commission - KVIC), and end consumers.

---

## 1. System Architecture

```mermaid
flowchart TD
    subgraph Edge_IoT["Edge IoT Hardware & Simulation"]
        DHT22["DHT22 (Brood Temperature & Humidity)"]
        HX711["HX711 24-bit ADC + Load Cells (Weight)"]
        SoundMic["Analog Microphone (Acoustic Activity)"]
        ESP32["ESP32 DevKit V1 Microcontroller"]
        Sim["Interactive Hardware Simulator (Demo Mode)"]
        
        DHT22 --> ESP32
        HX711 --> ESP32
        SoundMic --> ESP32
        ESP32 -->|HTTP POST / WiFi| API_Ingest["/api/sensors (REST Endpoint)"]
        Sim -->|Dynamic Telemetry| API_Ingest
    end

    subgraph Core_Engine["Core Backend & Microservices"]
        API_Ingest --> RelationalStore[(11-Table Relational Schema)]
        RelationalStore --> AI_Core["FastAPI AI Engine (Health & Yield Forecasting)"]
        Batch_Mgr["Batch Management Engine"] --> CanonicalHash["Canonical SHA-256 Serializer"]
        CanonicalHash --> Blockchain_Connector["EVM Web3 Ledger Adapter"]
    end

    subgraph Blockchain_Layer["Blockchain Immutable Ledger"]
        Blockchain_Connector --> SmartContract["HoneyBatchRegistry.sol (Polygon Amoy / EVM)"]
        SmartContract --> EventLogs["On-Chain Audit Trail & Events"]
    end

    subgraph Client_Applications["Responsive Client Layer"]
        ConsumerApp["Consumer Verification Portal (/verify/:batchId)"]
        BeekeeperDash["Beekeeper Smart Hive & Batch Portal"]
        KVICDash["KVIC Central Oversight & Alert Center"]
        QR["Cryptographic QR Label Generator"]
        
        Batch_Mgr --> QR
        QR --> ConsumerApp
        SmartContract --> ConsumerApp
        RelationalStore --> BeekeeperDash
        RelationalStore --> KVICDash
    end
```

---

## 2. Cryptographic Canonical Hashing Protocol

To ensure 100% cost efficiency and scalability, **raw IoT telemetry streams are stored off-chain in relational storage**, while **canonical cryptographic hashes of core batch metadata are permanently registered on the blockchain**.

### Canonical Payload Specification:
```json
{
  "batch_id": "HC-2026-0001",
  "hive_id": "h-01",
  "beekeeper_id": "bk-01",
  "honey_type": "Raw Mustard Floral Honey",
  "harvest_date": "2026-09-22",
  "harvest_location": "Warangal, Telangana, India",
  "quantity_kg": 25,
  "processing_date": "2026-09-22",
  "packaging_date": "2026-09-22"
}
```

### Verification Algorithm:
1. When a consumer scans the QR code at `/verify/{batchId}`, the server retrieves the batch metadata from the database.
2. The canonical payload is reconstructed with alphabetically sorted keys and hashed via SHA-256 (`0x...`).
3. The recalculated hash is compared with the immutable hash retrieved from the smart contract.
4. If identical, the portal displays **`MATCH ✓ - Blockchain Verified`**. If any byte has been tampered with or modified, the system immediately flags **`MISMATCH ⚠`**.

---

## 3. Database Schema (11 Tables)

- `users`: Authentication & role-based access (`consumer`, `beekeeper`, `admin`, `kvic`).
- `beekeepers`: Beekeeping profile, cooperative linkage, KYC status, regional jurisdiction.
- `hives`: Physical smart hive metadata, GPS coordinates, status, paired IoT device ID.
- `iot_devices`: ESP32 device serials, firmware version, signal strength, battery level.
- `sensor_readings`: High-frequency time-series telemetry (temperature, humidity, weight, acoustics).
- `honey_batches`: Harvest records, floral variety, packaging dates, on-chain transaction hash.
- `blockchain_records`: EVM contract address, block numbers, cryptographic hashes, explorer URLs.
- `qr_codes`: Unique verification links, QR download metrics, scan counters.
- `ai_predictions`: Multi-sensor health scores (0-100), disease risk factors, yield predictions.
- `alerts`: Anomaly alerts (heatwave, swarming, honey theft, high moisture), recommended actions.
- `traceability_events`: 7-stage verifiable journey from apiary brood to sealed jar.

---

## 4. AI Prediction Engine

1. **Colony Thermoregulation & Vitality Score (0-100):**
   Evaluates brood temperature homeostasis (31°C - 35°C), humidity stability (50% - 70%), acoustic buzzing rate, and weight consistency.
2. **Disease & Pathogen Early Screening:**
   - Detects humidity anomalies (>75% RH) indicating *Ascosphaera apis* (Chalkbrood fungal risk).
   - Monitors brood temperature drops signaling *Varroa destructor* colony weakening.
   - Evaluates acoustic agitation spikes (>88 units) indicating imminent swarming impulses.
3. **Honey Yield Forecasting:**
   Applies polynomial regression over continuous net weight delta (tare subtracted) and seasonal nectar availability to estimate harvest window and expected kilograms.
