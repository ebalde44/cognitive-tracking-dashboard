#!/usr/bin/env python3
"""
SENTINEL-NEURO Non-Interfering Tactical Telemetry Simulator (Python Stdlib)
Demonstrates binary 24-byte CoT-piggyback frame packing (struct.pack) and EMCON
store-and-forward bursts into the local SQLite REST API.

Usage:
    python server/telemetry_sim.py --url http://127.0.0.1:8080 --interval 3
"""

from __future__ import annotations

import argparse
import json
import random
import struct
import time
from datetime import datetime, timezone
from urllib.request import Request, urlopen

SOLDIER_PROFILES = [
    {"id": "SL-01", "base_fatigue": 58, "dominant": "DLPFC"},
    {"id": "RTO-02", "base_fatigue": 74, "dominant": "PPC"},
    {"id": "AR-03", "base_fatigue": 34, "dominant": "PMASMA"},
    {"id": "UAS-04", "base_fatigue": 82, "dominant": "OCC"},
    {"id": "DM-05", "base_fatigue": 63, "dominant": "ACC"},
    {"id": "MED-06", "base_fatigue": 28, "dominant": "ARAS"},
]


def pack_24byte_cot_frame(
    soldier_idx: int,
    hrv: float,
    eda: float,
    perclos: float,
    theta_alpha: float,
    hbo2: float,
    tremor: float,
    temp_c: float,
    composite: int,
    regions: list[int],
) -> str:
    """
    Packs edge-fused physiological state into an exact 24-byte binary payload
    designed to piggyback inside an existing ATAK Cursor-on-Target (CoT) PLI burst.
    Format: >BB H H H H h H H B 6B 2x (total = 24 bytes)
      - Magic/Version (1B), Soldier Index (1B)
      - HRV*10 (2B), EDA*100 (2B), PERCLOS*100 (2B), Theta/Alpha*100 (2B)
      - fNIRS dHbO2*100 signed (2B), Tremor*1000 (2B), Temp*100 (2B)
      - Composite Fatigue 0-100 (1B)
      - 6 Cortical Region Fatigue Scores 0-100 (6B)
      - CRC8/Flags (1B)
    """
    raw = struct.pack(
        ">BBHHHHhHHB6BB",
        0xA5,
        soldier_idx & 0xFF,
        int(max(0, min(65535, round(hrv * 10)))),
        int(max(0, min(65535, round(eda * 100)))),
        int(max(0, min(65535, round(perclos * 100)))),
        int(max(0, min(65535, round(theta_alpha * 100)))),
        int(max(-32768, min(32767, round(hbo2 * 100)))),
        int(max(0, min(65535, round(tremor * 1000)))),
        int(max(0, min(65535, round(temp_c * 100)))),
        int(max(0, min(100, composite))),
        *[int(max(0, min(100, r))) for r in regions],
        0x01,  # Flags: CoT piggyback, EMCON-compliant, zero RF interference
    )
    assert len(raw) == 24, f"Expected 24 bytes, got {len(raw)}"
    return raw.hex().upper()


def build_packet(idx: int, profile: dict, emcon_burst: bool = False) -> dict:
    f = max(12, min(96, int(profile["base_fatigue"] + random.randint(-5, 6))))
    hrv = round(max(18.0, 68.0 - f * 0.48 + random.uniform(-2.5, 2.5)), 1)
    eda = round(1.8 + (f / 100.0) * 8.2 + random.uniform(-0.3, 0.3), 2)
    perclos = round(4.0 + (f / 100.0) * 28.0 + random.uniform(-1.0, 1.0), 1)
    theta_alpha = round(1.0 + (f / 100.0) * 1.9 + random.uniform(-0.08, 0.08), 2)
    hbo2 = round(0.6 - (f / 100.0) * 4.4 + random.uniform(-0.15, 0.15), 2)
    tremor = round(0.08 + (f / 100.0) * 0.45 + random.uniform(-0.02, 0.02), 3)
    temp_c = round(36.9 + (f / 100.0) * 1.2 + random.uniform(-0.05, 0.05), 2)

    region_codes = ["DLPFC", "ACC", "PPC", "OCC", "PMASMA", "ARAS"]
    scores = []
    cortical = []
    for code in region_codes:
        boost = 12 if code == profile["dominant"] else random.randint(-12, 5)
        score = max(10, min(98, f + boost))
        scores.append(score)
        cortical.append(
            {
                "region_code": code,
                "fatigue_score": score,
                "confidence_pct": 88 if code != "ARAS" else 74,
                "primary_driver": "Dry-EEG + fNIRS + Peripheral Fusion" if code != "ARAS" else "USARIEM 2-Process Sleep/Circadian Proxy",
            }
        )

    tier = "CRITICAL" if f >= 72 else ("ELEVATED" if f >= 46 else "OPTIMAL")
    payload_hex = pack_24byte_cot_frame(idx + 1, hrv, eda, perclos, theta_alpha, hbo2, tremor, temp_c, f, scores)
    return {
        "soldier_id": profile["id"],
        "captured_at": datetime.now(timezone.utc).isoformat().replace("+00:00", "Z"),
        "transport_mode": "EMCON_BURST_SYNC" if emcon_burst else "COT_PIGGYBACK",
        "payload_bytes": 24,
        "payload_hex": payload_hex,
        "channel_util_pct": 0.014,
        "rf_interference_db": 0.0,
        "hrv_rmssd_ms": hrv,
        "eda_microsiemens": eda,
        "perclos_pct": perclos,
        "eeg_theta_alpha": theta_alpha,
        "fnirs_delta_hbo2": hbo2,
        "actigraphy_tremor": tremor,
        "core_temp_c": temp_c,
        "composite_fatigue": f,
        "readiness_tier": tier,
        "dominant_region": profile["dominant"],
        "cortical": cortical,
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="Stream simulated 24-byte CoT-piggyback packets")
    parser.add_argument("--url", default="http://127.0.0.1:8080")
    parser.add_argument("--interval", type=float, default=3.0)
    args = parser.parse_args()

    endpoint = f"{args.url.rstrip('/')}/api/telemetry"
    print(f"[SIM] Streaming 24-byte CoT-piggyback telemetry -> {endpoint} every {args.interval}s")
    tick = 0
    while True:
        tick += 1
        batch = [build_packet(i, p, emcon_burst=(tick % 6 == 0)) for i, p in enumerate(SOLDIER_PROFILES)]
        req = Request(
            endpoint,
            data=json.dumps({"packets": batch}).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        with urlopen(req, timeout=5) as resp:
            print(f"[SIM] Tick {tick}: HTTP {resp.status} | 6 x 24B frames persisted (0 dB RF interference)")
        time.sleep(args.interval)


if __name__ == "__main__":
    main()
