# Honey Chain: Complete Demonstration & Evaluation Walkthrough

This guide provides a step-by-step walkthrough of the complete demonstration flow outlined in **Section 27** of the Honey Chain specifications.

---

## Access Information
- **Frontend Web Application:** [http://localhost:5173/](http://localhost:5173/)
- **Backend REST API:** [http://localhost:5000/api/health](http://localhost:5000/api/health)
- **Zero-Login Consumer Verification:** [http://localhost:5173/](http://localhost:5173/) (Click **"Verify Honey"** or open `/verify/HC-2026-0001`)

---

## 14-Step Demonstration Flow

### Step 1: Explore Public Landing Page
1. Open [http://localhost:5173/](http://localhost:5173/).
2. View the startup-grade hero: *"Trust Every Drop. Trace Every Batch."*
3. Observe the interactive visual showing the connected Honey Jar, Smart Hive, Blockchain, AI, IoT, and Consumer Smartphone.
4. Review the Problem section, the 4 Solution cards, the 6-stage operational flow, and the pilot demo statistics.

### Step 2: Authentication & Role Switcher
1. Click **"Beekeeper Login"** or the user profile button in the top navbar.
2. Select **"Ramesh Patel"** (Quick 1-Click Demo Login) or create a new beekeeper registration with district and hive count.
3. Observe direct redirection to the Beekeeper Apiary Dashboard.

### Step 3: Inspect Beekeeper Dashboard
1. Review the 5 KPI cards: Total Hives, Active Hives, Honey Produced (kg), Active Batches, Hive Alerts.
2. Inspect the **Hive Health Overview** cards with dynamic `GOOD` and `WARNING` badges.
3. Review the 7-day weight curve, 24-hour brood thermoregulation, and monthly production bar charts.

### Step 4: Smart Hive & Interactive IoT Simulator
1. Click **"Smart Hives"** in the top navigation.
2. View live telemetry cards: Temperature (31.5°C), Humidity (64%), Weight (38.7 kg), Bee Activity (78 Normal).
3. Scroll down to the **Interactive IoT Hardware Simulator (Demo Mode)**.
4. Click **"Simulate Heatwave"**:
   - Internal temperature spikes to 36.8°C with intensive fanning activity.
   - Status transitions to `WARNING`.
5. Click **"Simulate Honey Theft / Swarm"**:
   - Hive weight immediately drops by 14.4 kg to 24.3 kg.
   - An urgent `CRITICAL` alert is triggered.
6. Click **"Normal Baseline"** to restore optimal conditions.

### Step 5: Review AI Health & Yield Intelligence
1. Click **"AI Insights"** in the navigation bar.
2. Inspect the **AI Hive Health Score: 87/100 (Healthy)**.
3. Inspect the **Disease Risk: LOW (12%)** with explanation.
4. Review the **Production Prediction: 8.4 kg Expected Next Harvest** with the 6-month yield trajectory chart.
5. Review the Contextual Agronomic Recommendations and agricultural disclaimer.

### Step 6: Create a New Honey Batch
1. Click **"Batches"** in the navigation bar.
2. Click **"+ Create Honey Batch"**.
3. The Batch ID `HC-2026-0004` is automatically assigned.
4. Select Honey Type, Harvest Date, Quantity (e.g., 30 kg), and Apiary Location.
5. Click **"Compute Canonical Hash & Register Batch"**:
   - The backend computes the canonical SHA-256 hash.
   - The batch is anchored onto the simulated EVM blockchain ledger.
   - Confetti triggers and the success dialog displays the on-chain confirmation.

### Step 7: Inspect Batch QR Label
1. In the Batch list, click **"View QR"** on any batch.
2. View the official Honey Chain bottle label format.
3. Test **"Download SVG"** or **"Print Label"**.

### Step 8: Consumer Verification Experience (Zero-Login)
1. In the navbar role selector, click **"Consumer"** (or click **"Verify"** in the batch table).
2. The verification engine recalculates the canonical SHA-256 hash from database fields.
3. Observe the green authenticity banner:
   - **`✓ VERIFIED BATCH`**
   - **`Cryptographic Proof: MATCH ✓`**
4. Review the verified producer, origin, cold harvest date, and KVIC lab metrics (Moisture 17.2%, HMF 12 mg/kg, Purity 99.4%).

### Step 9: Trace the 7-Stage Supply Chain Timeline
1. Scroll down on the verification page.
2. Step through each milestone:
   - Stage 1: Bee Farm Registration
   - Stage 2: Hive Nectar Ripening
   - Stage 3: Sustainable Honey Harvest
   - Stage 4: Processing & Moisture Control
   - Stage 5: Packaging & QR Generation
   - Stage 6: Blockchain Immutable Record
   - Stage 7: Consumer Verification

### Step 10: Inspect On-Chain Blockchain Details
1. Click **"View Full Blockchain Transaction & Block Details"** (or select **"Block Record"** in the batches table).
2. Inspect the Smart Contract Address (`0x892a014C...`), TxID, Block Number, Timestamp, and canonical SHA-256 hash.
3. Test the **"Copy"** buttons and inspect the Polygonscan testnet explorer link.

### Step 11: Switch to KVIC National Admin Dashboard
1. In the top navbar role switcher, click **"KVIC Admin"**.
2. Review macro metrics: 542 Registered Beekeepers, 2,135 Active Hives, 10,480 Batches, 142,600 Verified Scans.
3. Explore the **Regional GIS Apiary Cluster Map** (Telangana, Himachal Pradesh, Punjab, Karnataka).
4. Review national monthly production trends and health distribution pie charts.

### Step 12: Admin Central Alert & Incident Resolution
1. In the KVIC dashboard, navigate to the **Central Apiary Alert & Incident Dispatch Center**.
2. Inspect flagged incidents (e.g. High temperature in H-003, sudden weight reduction).
3. Click **"Mark Resolved"** to test live resolution and state synchronization.
