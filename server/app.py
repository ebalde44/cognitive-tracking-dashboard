#!/usr/bin/env python3
"""
SENTINEL-NEURO Local Full-Stack Server (Zero External Dependencies)
Uses Python 3 stdlib (http.server + sqlite3) to serve:
  1. Static Tactical Dashboard from ../docs/
  2. REST API for non-interfering 24-byte CoT-piggyback telemetry persistence in SQLite

Usage:
    python server/app.py --port 8080
"""

from __future__ import annotations

import argparse
import json
import mimetypes
import os
import sqlite3
from datetime import datetime, timezone
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse

ROOT_DIR = Path(__file__).resolve().parent.parent
DOCS_DIR = ROOT_DIR / "docs"
DB_DIR = ROOT_DIR / "database"
SCHEMA_PATH = DB_DIR / "schema.sql"
DB_PATH = DB_DIR / "sentinel_neuro.db"

SEED_SOLDIERS = [
    # ALPHA-1 (1st Infantry Unit)
    ("SL-01", "VANGUARD-1", "Unit Leader", "ALPHA-1 / 1st Infantry", "SSG", 54.0, 1.15, 0.4, 4.8, 19.5),
    ("RTO-02", "RELAY-2", "RTO / Point Navigator", "ALPHA-1 / 1st Infantry", "SPC", 58.0, 1.10, 0.5, 4.1, 22.0),
    ("AR-03", "ANVIL-3", "Automatic Rifleman", "ALPHA-1 / 1st Infantry", "CPL", 61.0, 1.05, 0.6, 6.4, 14.0),
    ("UAS-04", "FALCON-4", "UAS / Sensor Operator", "ALPHA-1 / 1st Infantry", "SPC", 56.0, 1.12, 0.5, 3.6, 25.5),
    ("DM-05", "OPTIC-5", "Designated Marksman", "ALPHA-1 / 1st Infantry", "SGT", 62.0, 1.08, 0.5, 5.0, 19.0),
    ("MED-06", "DOC-6", "Combat Medic (68W)", "ALPHA-1 / 1st Infantry", "SGT", 59.0, 1.10, 0.4, 6.8, 12.5),
    # BRAVO-2 (Recon & UAS Detachment)
    ("BR-01", "SPECTRE-1", "Recon Team Leader", "BRAVO-2 / Recon & UAS", "SFC", 53.0, 1.16, 0.4, 3.4, 26.0),
    ("BR-02", "SWARM-2", "Multi-UAS Controller", "BRAVO-2 / Recon & UAS", "SPC", 55.0, 1.14, 0.5, 3.2, 27.5),
    ("BR-03", "GHOST-3", "Forward Observer (13F)", "BRAVO-2 / Recon & UAS", "SGT", 57.0, 1.12, 0.5, 4.0, 23.0),
    ("BR-04", "VECTOR-4", "Breacher / Point", "BRAVO-2 / Recon & UAS", "CPL", 60.0, 1.06, 0.6, 4.5, 20.5),
    # CHARLIE-3 (Night Aviation / MEDEVAC)
    ("CH-01", "DUSTOFF-1", "Pilot in Command (UH-60)", "CHARLIE-3 / Aviation", "CW3", 56.0, 1.12, 0.5, 4.6, 21.0),
    ("CH-02", "ROTOR-2", "Co-Pilot / Systems Officer", "CHARLIE-3 / Aviation", "CW2", 58.0, 1.10, 0.5, 5.4, 18.0),
    ("CH-03", "HOIST-3", "Crew Chief", "CHARLIE-3 / Aviation", "SGT", 61.0, 1.08, 0.5, 6.0, 15.5),
    ("CH-04", "FLIGHT-4", "Flight Paramedic", "CHARLIE-3 / Aviation", "SSG", 60.0, 1.09, 0.4, 6.3, 14.0),
    # DELTA-4 (Mechanized Reserve / QRF)
    ("DL-01", "IRON-1", "Vehicle Commander", "DELTA-4 / Mech Reserve", "SSG", 62.0, 1.06, 0.5, 7.2, 10.5),
    ("DL-02", "TURRET-2", "CROWS / Thermal Gunner", "DELTA-4 / Mech Reserve", "CPL", 60.0, 1.08, 0.5, 6.8, 12.0),
    ("DL-03", "WHEEL-3", "Stryker Driver", "DELTA-4 / Mech Reserve", "SPC", 63.0, 1.05, 0.6, 7.0, 11.0),
    ("DL-04", "SIGNAL-4", "Tactical Comms / Nett Warrior", "DELTA-4 / Mech Reserve", "SPC", 61.0, 1.07, 0.5, 7.1, 11.5),
]


def init_db() -> None:
    DB_DIR.mkdir(parents=True, exist_ok=True)
    with sqlite3.connect(DB_PATH) as conn:
        conn.executescript(SCHEMA_PATH.read_text(encoding="utf-8"))
        cur = conn.execute("SELECT COUNT(*) FROM soldiers")
        if cur.fetchone()[0] == 0:
            conn.executemany(
                """
                INSERT INTO soldiers (
                    id, callsign, role, unit, rank_code,
                    baseline_hrv_rmssd, baseline_theta_alpha, baseline_hbo2,
                    sleep_hours_last_24h, hours_awake
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                SEED_SOLDIERS,
            )
        conn.commit()


def db_connect() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def utc_now() -> str:
    return datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")


class SentinelHandler(BaseHTTPRequestHandler):
    server_version = "SentinelNeuro/1.0"

    def _send_json(self, payload: object, status: int = HTTPStatus.OK) -> None:
        raw = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(raw)))
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()
        self.wfile.write(raw)

    def _read_json(self) -> dict:
        length = int(self.headers.get("Content-Length", "0"))
        body = self.rfile.read(length) if length > 0 else b"{}"
        return json.loads(body.decode("utf-8"))

    def do_OPTIONS(self) -> None:
        self.send_response(HTTPStatus.NO_CONTENT)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()

    def do_GET(self) -> None:
        parsed = urlparse(self.path)
        path = parsed.path

        if path == "/api/health":
            with db_connect() as conn:
                packet_count = conn.execute("SELECT COUNT(*) FROM telemetry_packets").fetchone()[0]
                intervention_count = conn.execute("SELECT COUNT(*) FROM interventions").fetchone()[0]
            self._send_json(
                {
                    "status": "ok",
                    "engine": "SQLite 3 (Python Stdlib API)",
                    "dbPath": str(DB_PATH.name),
                    "packetCount": packet_count,
                    "interventionCount": intervention_count,
                    "timestamp": utc_now(),
                }
            )
            return

        if path == "/api/soldiers":
            with db_connect() as conn:
                soldiers = [dict(r) for r in conn.execute("SELECT * FROM soldiers ORDER BY id").fetchall()]
                for s in soldiers:
                    latest = conn.execute(
                        "SELECT * FROM telemetry_packets WHERE soldier_id = ? ORDER BY id DESC LIMIT 1",
                        (s["id"],),
                    ).fetchone()
                    s["latestPacket"] = dict(latest) if latest else None
                    if latest:
                        regions = conn.execute(
                            "SELECT region_code, fatigue_score, confidence_pct, primary_driver "
                            "FROM cortical_assessments WHERE packet_id = ?",
                            (latest["id"],),
                        ).fetchall()
                        s["cortical"] = [dict(r) for r in regions]
                    else:
                        s["cortical"] = []
                    history = conn.execute(
                        "SELECT captured_at, composite_fatigue FROM telemetry_packets "
                        "WHERE soldier_id = ? ORDER BY id DESC LIMIT 20",
                        (s["id"],),
                    ).fetchall()
                    s["history"] = [dict(h) for h in reversed(history)]
            self._send_json({"soldiers": soldiers})
            return

        if path == "/api/packets":
            qs = parse_qs(parsed.query)
            limit = min(int(qs.get("limit", ["40"])[0]), 200)
            with db_connect() as conn:
                rows = conn.execute(
                    """
                    SELECT p.*, s.callsign
                    FROM telemetry_packets p
                    JOIN soldiers s ON s.id = p.soldier_id
                    ORDER BY p.id DESC
                    LIMIT ?
                    """,
                    (limit,),
                ).fetchall()
            self._send_json({"packets": [dict(r) for r in rows]})
            return

        if path == "/api/interventions":
            qs = parse_qs(parsed.query)
            soldier_id = qs.get("soldier_id", [None])[0]
            with db_connect() as conn:
                if soldier_id:
                    rows = conn.execute(
                        "SELECT * FROM interventions WHERE soldier_id = ? ORDER BY id DESC LIMIT 50",
                        (soldier_id,),
                    ).fetchall()
                else:
                    rows = conn.execute("SELECT * FROM interventions ORDER BY id DESC LIMIT 50").fetchall()
            self._send_json({"interventions": [dict(r) for r in rows]})
            return

        if path == "/api/simulations":
            with db_connect() as conn:
                rows = conn.execute(
                    "SELECT id, name, unit_id, config_json, peak_unmit, peak_mit, updated_at "
                    "FROM saved_simulations ORDER BY updated_at DESC"
                ).fetchall()
            sims = []
            for r in rows:
                d = dict(r)
                d["config"] = json.loads(d.pop("config_json"))
                sims.append(d)
            self._send_json({"simulations": sims})
            return

        self._serve_static(path)

    def do_POST(self) -> None:
        parsed = urlparse(self.path)
        path = parsed.path

        if path == "/api/telemetry":
            try:
                data = self._read_json()
                packets = data.get("packets", [data])
                inserted_ids = []
                with db_connect() as conn:
                    for pkt in packets:
                        cur = conn.execute(
                            """
                            INSERT INTO telemetry_packets (
                                soldier_id, captured_at, transport_mode, payload_bytes, payload_hex,
                                channel_util_pct, rf_interference_db, hrv_rmssd_ms, eda_microsiemens,
                                perclos_pct, eeg_theta_alpha, fnirs_delta_hbo2, actigraphy_tremor,
                                core_temp_c, composite_fatigue, readiness_tier, dominant_region
                            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                            """,
                            (
                                pkt["soldier_id"],
                                pkt.get("captured_at", utc_now()),
                                pkt.get("transport_mode", "COT_PIGGYBACK"),
                                int(pkt.get("payload_bytes", 24)),
                                pkt.get("payload_hex", "00" * 24),
                                float(pkt.get("channel_util_pct", 0.014)),
                                float(pkt.get("rf_interference_db", 0.0)),
                                float(pkt["hrv_rmssd_ms"]),
                                float(pkt["eda_microsiemens"]),
                                float(pkt["perclos_pct"]),
                                float(pkt["eeg_theta_alpha"]),
                                float(pkt["fnirs_delta_hbo2"]),
                                float(pkt.get("actigraphy_tremor", 0.2)),
                                float(pkt.get("core_temp_c", 37.1)),
                                int(pkt["composite_fatigue"]),
                                pkt["readiness_tier"],
                                pkt["dominant_region"],
                            ),
                        )
                        packet_id = cur.lastrowid
                        inserted_ids.append(packet_id)
                        for reg in pkt.get("cortical", []):
                            conn.execute(
                                """
                                INSERT INTO cortical_assessments (
                                    packet_id, soldier_id, region_code, fatigue_score,
                                    confidence_pct, primary_driver
                                ) VALUES (?, ?, ?, ?, ?, ?)
                                """,
                                (
                                    packet_id,
                                    pkt["soldier_id"],
                                    reg["region_code"],
                                    int(reg["fatigue_score"]),
                                    int(reg.get("confidence_pct", 84)),
                                    reg.get("primary_driver", "Multimodal edge fusion"),
                                ),
                            )
                    conn.commit()
                self._send_json({"inserted": len(inserted_ids), "ids": inserted_ids}, HTTPStatus.CREATED)
            except Exception as exc:
                self._send_json({"error": str(exc)}, HTTPStatus.BAD_REQUEST)
            return

        if path == "/api/interventions":
            try:
                data = self._read_json()
                with db_connect() as conn:
                    cur = conn.execute(
                        """
                        INSERT INTO interventions (
                            soldier_id, region_code, protocol_id, protocol_title,
                            expected_recovery_pts, applied_by, notes
                        ) VALUES (?, ?, ?, ?, ?, ?, ?)
                        """,
                        (
                            data["soldier_id"],
                            data["region_code"],
                            data["protocol_id"],
                            data["protocol_title"],
                            int(data.get("expected_recovery_pts", 14)),
                            data.get("applied_by", "Squad Leader / Medic"),
                            data.get("notes", ""),
                        ),
                    )
                    conn.commit()
                    row = conn.execute("SELECT * FROM interventions WHERE id = ?", (cur.lastrowid,)).fetchone()
                self._send_json({"intervention": dict(row)}, HTTPStatus.CREATED)
            except Exception as exc:
                self._send_json({"error": str(exc)}, HTTPStatus.BAD_REQUEST)
            return

        if path == "/api/simulations":
            try:
                data = self._read_json()
                sim_id = str(data["id"])
                name = str(data["name"]).strip() or "Untitled Mission"
                unit_id = str(data.get("unit_id", "ALPHA-1"))
                config_json = json.dumps(data.get("config", {}))
                peak_unmit = int(data.get("peak_unmit", 0))
                peak_mit = int(data.get("peak_mit", 0))
                now = utc_now()
                with db_connect() as conn:
                    conn.execute(
                        """
                        INSERT INTO saved_simulations (id, name, unit_id, config_json, peak_unmit, peak_mit, updated_at)
                        VALUES (?, ?, ?, ?, ?, ?, ?)
                        ON CONFLICT(id) DO UPDATE SET
                            name = excluded.name,
                            unit_id = excluded.unit_id,
                            config_json = excluded.config_json,
                            peak_unmit = excluded.peak_unmit,
                            peak_mit = excluded.peak_mit,
                            updated_at = excluded.updated_at
                        """,
                        (sim_id, name, unit_id, config_json, peak_unmit, peak_mit, now),
                    )
                    conn.commit()
                self._send_json(
                    {
                        "simulation": {
                            "id": sim_id,
                            "name": name,
                            "unit_id": unit_id,
                            "config": data.get("config", {}),
                            "peak_unmit": peak_unmit,
                            "peak_mit": peak_mit,
                            "updated_at": now,
                        }
                    },
                    HTTPStatus.CREATED,
                )
            except Exception as exc:
                self._send_json({"error": str(exc)}, HTTPStatus.BAD_REQUEST)
            return

        if path == "/api/reset":
            with db_connect() as conn:
                conn.execute("DELETE FROM cortical_assessments")
                conn.execute("DELETE FROM telemetry_packets")
                conn.execute("DELETE FROM interventions")
                conn.commit()
            self._send_json({"status": "reset"})
            return

        self._send_json({"error": "Not found"}, HTTPStatus.NOT_FOUND)

    def do_DELETE(self) -> None:
        parsed = urlparse(self.path)
        if parsed.path == "/api/simulations":
            qs = parse_qs(parsed.query)
            sim_id = qs.get("id", [None])[0]
            if not sim_id:
                self._send_json({"error": "Missing id"}, HTTPStatus.BAD_REQUEST)
                return
            with db_connect() as conn:
                conn.execute("DELETE FROM saved_simulations WHERE id = ?", (sim_id,))
                conn.commit()
            self._send_json({"deleted": sim_id})
            return
        self._send_json({"error": "Not found"}, HTTPStatus.NOT_FOUND)

    def _serve_static(self, req_path: str) -> None:
        rel = req_path.lstrip("/") or "index.html"
        target = (DOCS_DIR / rel).resolve()
        if not str(target).startswith(str(DOCS_DIR.resolve())) or not target.is_file():
            self.send_error(HTTPStatus.NOT_FOUND, "File not found")
            return
        mime, _ = mimetypes.guess_type(str(target))
        if target.suffix == ".js":
            mime = "application/javascript; charset=utf-8"
        elif target.suffix == ".css":
            mime = "text/css; charset=utf-8"
        elif target.suffix == ".svg":
            mime = "image/svg+xml"
        data = target.read_bytes()
        self.send_response(HTTPStatus.OK)
        self.send_header("Content-Type", mime or "application/octet-stream")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def log_message(self, format: str, *args) -> None:
        # Keep console output concise
        pass


def main() -> None:
    parser = argparse.ArgumentParser(description="Run SENTINEL-NEURO local server + SQLite DB")
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=8080)
    args = parser.parse_args()

    init_db()
    httpd = ThreadingHTTPServer((args.host, args.port), SentinelHandler)
    print(f"[SENTINEL-NEURO] SQLite DB ready: {DB_PATH}")
    print(f"[SENTINEL-NEURO] Dashboard live at http://{args.host}:{args.port}")
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\n[SENTINEL-NEURO] Shutting down cleanly.")
        httpd.server_close()


if __name__ == "__main__":
    main()
