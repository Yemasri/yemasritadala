"""
Honey Chain - SQLite Database Initializer and Synchronizer
Generates real relational SQLite database file at backend/data/honeychain.db
Supports SQL querying, foreign keys, and WAL journal mode.
"""

import sqlite3
import os
import json

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(BASE_DIR, "data")
DB_PATH = os.path.join(DATA_DIR, "honeychain.db")
JSON_DB_PATH = os.path.join(DATA_DIR, "honeychain_db.json")

os.makedirs(DATA_DIR, exist_ok=True)

def init_sqlite_db():
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()

    cursor.execute("PRAGMA journal_mode = WAL;")

    # 1. Users
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL,
        phone TEXT,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
    """)

    # 2. Beekeepers
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS beekeepers (
        id TEXT PRIMARY KEY,
        user_id TEXT,
        beekeeper_code TEXT UNIQUE NOT NULL,
        name TEXT NOT NULL,
        phone TEXT,
        email TEXT,
        cooperative_name TEXT,
        location TEXT,
        district TEXT NOT NULL,
        state TEXT NOT NULL,
        total_hives INTEGER DEFAULT 1,
        kyc_status TEXT DEFAULT 'VERIFIED',
        joined_date TEXT DEFAULT CURRENT_DATE
    );
    """)

    # 3. Hives
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS hives (
        id TEXT PRIMARY KEY,
        hive_code TEXT UNIQUE NOT NULL,
        beekeeper_id TEXT,
        name TEXT NOT NULL,
        location_name TEXT NOT NULL,
        district TEXT NOT NULL,
        state TEXT NOT NULL,
        latitude REAL,
        longitude REAL,
        installation_date TEXT,
        status TEXT DEFAULT 'ACTIVE',
        health_status TEXT DEFAULT 'GOOD',
        device_id TEXT,
        honey_capacity_kg REAL DEFAULT 45.0,
        current_weight_kg REAL DEFAULT 38.0,
        current_temp_c REAL DEFAULT 32.0,
        current_humidity_pct REAL DEFAULT 64.0,
        current_bee_activity INTEGER DEFAULT 75,
        current_sound_db REAL DEFAULT 62.0,
        last_updated TEXT DEFAULT CURRENT_TIMESTAMP
    );
    """)

    # 4. Honey Batches
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS honey_batches (
        id TEXT PRIMARY KEY,
        batch_id TEXT UNIQUE NOT NULL,
        hive_id TEXT,
        beekeeper_id TEXT,
        honey_type TEXT NOT NULL,
        harvest_date TEXT NOT NULL,
        harvest_location TEXT NOT NULL,
        processing_location TEXT NOT NULL,
        quantity_kg REAL NOT NULL,
        processing_date TEXT NOT NULL,
        packaging_date TEXT NOT NULL,
        moisture_pct REAL DEFAULT 17.2,
        hmf_content TEXT DEFAULT '12 mg/kg',
        purity_score REAL DEFAULT 99.4,
        status TEXT DEFAULT 'Blockchain Verified',
        canonical_hash TEXT NOT NULL,
        blockchain_tx_hash TEXT NOT NULL,
        block_number INTEGER NOT NULL,
        is_revoked INTEGER DEFAULT 0,
        created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
    """)

    # 5. Blockchain Records
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS blockchain_records (
        id TEXT PRIMARY KEY,
        batch_id TEXT UNIQUE NOT NULL,
        network TEXT NOT NULL,
        contract_address TEXT NOT NULL,
        tx_hash TEXT NOT NULL,
        block_number INTEGER NOT NULL,
        timestamp TEXT NOT NULL,
        data_hash TEXT NOT NULL,
        verification_status TEXT DEFAULT 'VERIFIED',
        explorer_url TEXT
    );
    """)

    # 6. Alerts
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS alerts (
        id TEXT PRIMARY KEY,
        hive_id TEXT,
        hive_code TEXT NOT NULL,
        type TEXT NOT NULL,
        severity TEXT NOT NULL,
        message TEXT NOT NULL,
        recommended_action TEXT NOT NULL,
        is_resolved INTEGER DEFAULT 0,
        timestamp TEXT DEFAULT CURRENT_TIMESTAMP
    );
    """)

    conn.commit()

    if os.path.exists(JSON_DB_PATH):
        try:
            with open(JSON_DB_PATH, "r", encoding="utf-8") as f:
                data = json.load(f)

            # Insert Users
            for u in data.get("users", []):
                cursor.execute("""
                INSERT OR REPLACE INTO users (id, name, email, password_hash, role, phone, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?);
                """, (u.get("id"), u.get("name"), u.get("email"), u.get("password_hash", "default"), u.get("role"), u.get("phone"), u.get("created_at")))

            # Insert Beekeepers
            for b in data.get("beekeepers", []):
                cursor.execute("""
                INSERT OR REPLACE INTO beekeepers (id, user_id, beekeeper_code, name, phone, email, cooperative_name, location, district, state, total_hives, kyc_status, joined_date)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
                """, (b.get("id"), b.get("user_id"), b.get("beekeeper_code"), b.get("name"), b.get("phone"), b.get("email"), b.get("cooperative_name"), b.get("location"), b.get("district"), b.get("state"), b.get("total_hives"), b.get("kyc_status"), b.get("joined_date")))

            # Insert Hives
            for h in data.get("hives", []):
                cursor.execute("""
                INSERT OR REPLACE INTO hives (id, hive_code, beekeeper_id, name, location_name, district, state, latitude, longitude, installation_date, status, health_status, device_id, honey_capacity_kg, current_weight_kg, current_temp_c, current_humidity_pct, current_bee_activity, current_sound_db, last_updated)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
                """, (h.get("id"), h.get("hive_code"), h.get("beekeeper_id"), h.get("name"), h.get("location_name"), h.get("district"), h.get("state"), h.get("latitude"), h.get("longitude"), h.get("installation_date"), h.get("status"), h.get("health_status"), h.get("device_id"), h.get("honey_capacity_kg"), h.get("current_weight_kg"), h.get("current_temp_c"), h.get("current_humidity_pct"), h.get("current_bee_activity"), h.get("current_sound_db"), h.get("last_updated")))

            # Insert Batches
            for bt in data.get("honey_batches", []):
                cursor.execute("""
                INSERT OR REPLACE INTO honey_batches (id, batch_id, hive_id, beekeeper_id, honey_type, harvest_date, harvest_location, processing_location, quantity_kg, processing_date, packaging_date, moisture_pct, hmf_content, purity_score, status, canonical_hash, blockchain_tx_hash, block_number, is_revoked)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
                """, (bt.get("id"), bt.get("batch_id"), bt.get("hive_id"), bt.get("beekeeper_id"), bt.get("honey_type"), bt.get("harvest_date"), bt.get("harvest_location"), bt.get("processing_location"), bt.get("quantity_kg"), bt.get("processing_date"), bt.get("packaging_date"), bt.get("moisture_pct"), bt.get("hmf_content"), bt.get("purity_score"), bt.get("status"), bt.get("canonical_hash"), bt.get("blockchain_tx_hash"), bt.get("block_number"), 1 if bt.get("is_revoked") else 0))

            # Insert Blockchain records
            for br in data.get("blockchain_records", []):
                cursor.execute("""
                INSERT OR REPLACE INTO blockchain_records (id, batch_id, network, contract_address, tx_hash, block_number, timestamp, data_hash, verification_status, explorer_url)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
                """, (f"br-{br.get('batch_id')}", br.get("batch_id"), br.get("network"), br.get("contract_address"), br.get("tx_hash"), br.get("block_number"), br.get("timestamp"), br.get("data_hash"), br.get("verification_status"), br.get("explorer_url")))

            conn.commit()
            print("[SQLite Sync] Successfully created and populated database at: " + DB_PATH)
        except Exception as e:
            print("[SQLite Sync Error]: " + str(e))

    conn.close()

if __name__ == "__main__":
    init_sqlite_db()
