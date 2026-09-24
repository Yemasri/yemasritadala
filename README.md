# 🍯 Honey Chain: Blockchain + AI + IoT Honey Traceability & Smart Beekeeping Platform

> **Trust Every Drop. Trace Every Batch.**  
> A production-grade decentralized AgriTech platform designed for rural beekeepers, honey consumers, agricultural cooperatives, and regulatory organizations such as the **Khadi and Village Industries Commission (KVIC)**.

---

## 🌟 Executive Summary

Counterfeit and adulterated honey reduces consumer trust, while smallholder beekeepers struggle with colony mortality, sudden weight drops (theft or swarming), and lack of market linkages. 

**Honey Chain** unites **Hardware (IoT)**, **Artificial Intelligence (AI)**, and **Decentralized Ledgers (Blockchain)** into a unified digital ecosystem:
- **Blockchain Batch Registry:** Canonical SHA-256 batch data hashes anchored to EVM smart contracts (`HoneyBatchRegistry.sol`) ensure tamper-proof authenticity without storing high-frequency sensor streams on-chain.
- **Smart Hive IoT Telemetry:** Real-time brood temperature, humidity, HX711 24-bit load cell weight, and acoustic colony activity monitoring with production ESP32 firmware and an interactive live hardware simulator.
- **AI Colony Health & Yield Engine:** Machine-learning vitality scoring (0–100), disease risk anomaly detection (Varroa mite & chalkbrood), and harvest yield prediction.
- **Zero-Login Consumer Verification:** Instant smartphone QR scanning with cryptographic hash match validation (`MATCH ✓`) and a 7-stage interactive supply chain timeline.
- **KVIC National Oversight Dashboard:** Regional apiary cluster maps, production analytics, and a central alert dispatch center for field officers.

---

## 🏗️ Architecture & Technology Stack

| Layer | Technologies & Implementations |
|---|---|
| **Frontend** | React 18, TypeScript, Tailwind CSS, Lucide React, Recharts, Canvas Confetti, QRCodeSVG |
| **Backend API** | Node.js, Express.js REST API, Cryptographic Canonical Serializer, Relational Schema |
| **Blockchain** | Solidity (`^0.8.20`), EVM Testnet (Polygon Amoy compatible), Immutable Event Emission |
| **IoT Hardware** | ESP32 DevKit V1, DHT22 (Temp & Hum), HX711 + 50kg Load Cells, KY-037 Sound Microphone |
| **AI Intelligence** | Python FastAPI Microservice, Multi-sensor Brood Thermoregulation Models, Yield ARIMA/Linear Regression |
| **Traceability** | Zero-Login QR Code Portal, Cryptographic Hash Cross-Checker, 7-Stage Visual Timeline |

---

## 🚀 Quick Start & Live Demonstration

### Prerequisites
- Node.js (v20+ LTS) and npm installed.

### 1. Launch Backend REST API (Port 5000)
```powershell
cd d:\SIH\backend
npm start
```
*Backend runs on `http://localhost:5000/api` with pre-seeded beekeepers, hives, batches, and IoT telemetry.*

### 2. Launch Frontend Web Application (Port 5173)
```powershell
cd d:\SIH\frontend
npm run dev
```
*Frontend opens at `http://localhost:5173/`.*

---

## 📱 User Roles & Demonstration Capabilities

| Role | Access & Capabilities |
|---|---|
| **Consumer (Zero-Login)** | Scan QR code or enter Batch ID (`HC-2026-0001`), verify cryptographic ledger hash match (`MATCH ✓`), inspect producer details, cold harvest origin, and 7-stage traceability timeline. |
| **Beekeeper (Ramesh Patel)** | Register hives, inspect live telemetry gauges, trigger interactive IoT anomaly simulations (heatwave, theft), create honey batches with auto-generated canonical hashes, and print QR jar labels. |
| **Admin / KVIC (Dr. Sharma)** | Macro oversight of 542+ beekeepers and 2,135+ hives, interactive regional GIS map, monthly production analytics, and central alert resolution center. |
| **System** | Automated SHA-256 hashing, EVM ledger anchoring, IoT threshold surveillance, and AI health score updates. |

---

## 📂 Repository Organization

```
d:/SIH/
├── frontend/                     # React 18 + TypeScript + Tailwind CSS client
│   ├── src/
│   │   ├── components/          # Landing, Dashboard, SmartHive, Batches, AI, Verify, Admin
│   │   ├── services/            # REST API client
│   │   ├── types/               # TypeScript definitions
│   │   └── App.tsx              # Master navigation & role coordinator
│   └── package.json
│
├── backend/                      # Node.js Express REST API server
│   ├── dataStore.js             # 11-table relational store & canonical SHA-256 hasher
│   ├── server.js                # Express API endpoints & IoT simulator engine
│   └── package.json
│
├── blockchain/                   # Decentralized Ledger Layer
│   └── contracts/
│       └── HoneyBatchRegistry.sol # Solidity EVM contract for immutable batch verification
│
├── iot/                          # Edge Hardware Layer
│   └── esp32/
│       └── HoneyChain_ESP32_Firmware.ino # ESP32 C++ firmware (DHT22, HX711, Sound)
│
├── ai/                           # AI & Microservices Layer
│   ├── api/
│   │   └── main.py              # FastAPI microservice for health, disease, & yield forecasting
│   └── requirements.txt
│
└── docs/                         # Comprehensive Documentation
    ├── ARCHITECTURE.md          # Technical design & cryptographic protocol
    └── DEMO_WALKTHROUGH.md      # Step-by-step evaluator instructions
```

---

## 🛡️ Security & Integrity Design

- **Off-Chain Telemetry / On-Chain Hashes:** Real-time sensor streams are ingested securely into database tables, while canonical SHA-256 hashes of critical batch metadata are stored on-chain to maximize throughput and minimize gas costs.
- **Zero-Trust Verification:** Recalculates the cryptographic hash directly from raw database values upon every consumer scan. Any tampering with weight, origin, or harvest date triggers an instant `MISMATCH ⚠` alert.
- **Role-Based Access Control (RBAC):** Distinct permission boundaries for consumers, registered beekeepers, and authorized KVIC inspectors.
