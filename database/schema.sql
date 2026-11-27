-- SENTINEL-NEURO Tactical Cognitive Fatigue Database Schema (SQLite 3)
-- Aligned with DEVCOM ARL, USARIEM, and AFRL 711th HPW human factors telemetry models.

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS soldiers (
    id TEXT PRIMARY KEY,
    callsign TEXT NOT NULL,
    role TEXT NOT NULL,
    unit TEXT NOT NULL,
    rank_code TEXT NOT NULL,
    baseline_hrv_rmssd REAL NOT NULL,
    baseline_theta_alpha REAL NOT NULL,
    baseline_hbo2 REAL NOT NULL,
    sleep_hours_last_24h REAL NOT NULL DEFAULT 6.5,
    hours_awake REAL NOT NULL DEFAULT 14.0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Raw compressed 24-byte CoT-piggyback frames received without opening extra RF channels
CREATE TABLE IF NOT EXISTS telemetry_packets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    soldier_id TEXT NOT NULL,
    captured_at TEXT NOT NULL,
    received_at TEXT NOT NULL DEFAULT (datetime('now')),
    transport_mode TEXT NOT NULL CHECK (transport_mode IN ('COT_PIGGYBACK', 'EMCON_BURST_SYNC', 'WIRED_DOCK')),
    payload_bytes INTEGER NOT NULL DEFAULT 24,
    payload_hex TEXT NOT NULL,
    channel_util_pct REAL NOT NULL DEFAULT 0.014,
    rf_interference_db REAL NOT NULL DEFAULT 0.0,
    hrv_rmssd_ms REAL NOT NULL,
    eda_microsiemens REAL NOT NULL,
    perclos_pct REAL NOT NULL,
    eeg_theta_alpha REAL NOT NULL,
    fnirs_delta_hbo2 REAL NOT NULL,
    actigraphy_tremor REAL NOT NULL,
    core_temp_c REAL NOT NULL,
    composite_fatigue INTEGER NOT NULL,
    readiness_tier TEXT NOT NULL CHECK (readiness_tier IN ('OPTIMAL', 'ELEVATED', 'CRITICAL')),
    dominant_region TEXT NOT NULL,
    FOREIGN KEY (soldier_id) REFERENCES soldiers(id) ON DELETE CASCADE
);

-- Per-region cortical fatigue estimates computed at the edge / fused at ingestion
CREATE TABLE IF NOT EXISTS cortical_assessments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    packet_id INTEGER NOT NULL,
    soldier_id TEXT NOT NULL,
    region_code TEXT NOT NULL CHECK (region_code IN ('DLPFC', 'ACC', 'PPC', 'OCC', 'PMASMA', 'ARAS')),
    fatigue_score INTEGER NOT NULL,
    confidence_pct INTEGER NOT NULL,
    primary_driver TEXT NOT NULL,
    recorded_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (packet_id) REFERENCES telemetry_packets(id) ON DELETE CASCADE,
    FOREIGN KEY (soldier_id) REFERENCES soldiers(id) ON DELETE CASCADE
);

-- Countermeasures & cognitive recovery interventions logged by squad leader / medic
CREATE TABLE IF NOT EXISTS interventions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    soldier_id TEXT NOT NULL,
    region_code TEXT NOT NULL,
    protocol_id TEXT NOT NULL,
    protocol_title TEXT NOT NULL,
    expected_recovery_pts INTEGER NOT NULL DEFAULT 14,
    applied_by TEXT NOT NULL DEFAULT 'Squad Leader / Medic',
    applied_at TEXT NOT NULL DEFAULT (datetime('now')),
    notes TEXT,
    FOREIGN KEY (soldier_id) REFERENCES soldiers(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_packets_soldier_time ON telemetry_packets(soldier_id, captured_at DESC);
CREATE INDEX IF NOT EXISTS idx_cortical_packet ON cortical_assessments(packet_id);
CREATE INDEX IF NOT EXISTS idx_interventions_soldier ON interventions(soldier_id, applied_at DESC);

-- Saved customizable mission simulations (COA planning & command walkthrough library)
CREATE TABLE IF NOT EXISTS saved_simulations (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    unit_id TEXT NOT NULL,
    config_json TEXT NOT NULL,
    peak_unmit INTEGER NOT NULL DEFAULT 0,
    peak_mit INTEGER NOT NULL DEFAULT 0,
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
