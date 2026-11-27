# Cognitive Tracking Dashboard — Soldier Fatigue & Mission Readiness

**A DoD SMART Scholarship Human Factors Prototype** aligned with warfighter cognitive readiness research at **DEVCOM Army Research Laboratory (ARL)**, **USARIEM**, **AFRL 711th Human Performance Wing**, and **USAARL**.

> **Live Interactive Demo (GitHub Pages):** Open **[https://ebalde44.github.io/cognitive-tracking-dashboard/](https://ebalde44.github.io/cognitive-tracking-dashboard/)** directly—the app automatically switches to **In-Browser Storage** on GitHub Pages with zero setup, while running locally connects to the full **SQLite / REST API backend** (`server/app.py` or `server/Start-SentinelLocal.ps1`).

---

## Visual Overview

### 1. Live Unit Map & Readiness Tracking
Click any unit on the Area of Operations map (`ALPHA-1`, `BRAVO-2`, `CHARLIE-3`, `DELTA-4`) to inspect its personnel and fatigue levels.

![Live Unit Map](docs/assets/01-unit-map.png)

### 2. Unit Command Overview (Officer View + Realistic Soldier HUD)
Features a plain-English **Commander Summary**, realistic warfighter silhouettes with floating anatomical brains highlighting each soldier's most tired area, vertical `0–100` fatigue meters, and a 1-click **Officer View ↔ Medic / Tech** toggle.

![Unit Command Overview](docs/assets/02-unit-overview.png)

### 3. Soldier Brain & Recovery (Dual-View Human Brain Map)
Clicking any soldier opens realistic Left Lateral and Top-Down (Dorsal) human brain diagrams with 6 clickable regions (`Decision / dlPFC`, `Focus / ACC`, `Motor / PMA-SMA`, `Spatial / PPC`, `Vision / Occipital`, and `Sleep / ARAS`), top recommended field recovery actions, and a toggleable `10–20` helmet dry-EEG/fNIRS sensor overlay.

![Soldier Brain and Recovery](docs/assets/03-soldier-brain.png)

### 4. Customizable Mission Fatigue Planner & Walkthrough
Lets officers customize **Mission Type (6)**, **Objective**, **Terrain (5)**, **Weather (5)**, **Tactical Hazards (5)**, **Route (3)**, and **Formation (4)**—save/reopen/edit named plans, play an hour-by-hour **Route Map & Soldier Walkthrough**, test pre-mission prep vs. no prep, and export a 1-page printable **Mission Readiness Brief**.

![Mission Fatigue Planner](docs/assets/04-mission-planner.png)

---

## Core Engineering Pillars

### 1. Non-Interfering Military Radio Architecture
- **No Extra Body Wireless Emitters:** Helmet and vest sensors route by wire to the soldier's existing End User Device (EUD / Nett Warrior phone).
- **99.95% Edge Compression:** Raw sensor waveforms stay on the soldier's phone; only a **24-byte big-endian state summary** is sent every 15–30 seconds.
- **Rides on Existing GPS Updates (`0.014%` Channel Use):** Piggybacks onto routine ATAK Cursor-on-Target (CoT) PLI bursts so voice always takes priority, with local buffering during Radio Silence (EMCON).

```mermaid
flowchart LR
    A["Soldier Body Sensors<br/>Helmet Dry-EEG + fNIRS<br/>Chest HRV/EDA + Eye Tracking"] -->|"Wired Vest Link<br/>(No Extra Radio)"| B["Soldier Phone (EUD)<br/>Edge Compression<br/>48 KB/s raw -&gt; 24 B summary"]
    B -->|"24 B Piggyback on<br/>ATAK GPS Bursts<br/>(Buffers in Radio Silence)"| C["Command API &amp; Database<br/>(SQLite 3 / Local Store)"]
    C --> D["Cognitive Tracking Dashboard<br/>1. Unit Map -&gt; 2. Unit Status<br/>3. Brain Recovery -&gt; 4. Mission Planner"]
```

### 2. Role-Adaptive Human Factors UX (Officer View ↔ Medic / Tech)
- **Officer View (Default):** Plain-English labels (`Ready`, `Watch Closely`, `Needs Rest`; `Body Stress`, `Mental Load`, `Eye Fatigue`), clear **Commander Summaries**, and a collapsible 3-step Quick Guide so officers without neuroscience training can act in seconds.
- **Medic / Tech View:** One click reveals raw sensor metrics (`HRV RMSSD`, `Dry-EEG θ/α`, `fNIRS ΔHbO₂`, `PERCLOS`, `EDA`), `10–20` helmet optode locations, confidence percentages, and physiological mechanisms.

---

## Alignment with DoD SMART Sponsoring Facilities

| Sponsoring Facility | Research Alignment | How It Appears in the Dashboard |
| :--- | :--- | :--- |
| **DEVCOM ARL** | Dry-EEG workload sensing & Human-Autonomy Teaming | Prefrontal/parietal workload proxies (`dlPFC`, `ACC`, `PPC`) + shifting map/UAS feeds to supervisory auto-alerts |
| **USARIEM** | `2B-Alert` sleep/circadian forecasting, altitude/heat load, sleep banking | Mission Forecast Planner (`Process S + C`), terrain/weather strain, pre-mission sleep banking, 20-min naps, timed 200 mg caffeine |
| **AFRL 711th HPW & USAARL** | Wearable biosensors & visual overload countermeasures | HRV RMSSD, EDA, ocular PERCLOS, helmet fNIRS ΔHbO₂, dimming NVGs & shifting visual alerts to audio (Wickens MRT) |

### Honest Scientific Scope & Open Research Problems
- **Simulated Data & Illustrative Model:** Live readings, composite weights, and mission forecast curves are simulated for demonstration—not clinically validated USARIEM 2B-Alert/SAFTE-FAST equations.
- **Outer Cortex vs. Deep Brain:** Wearable helmet sensors estimate outer cortical workload, not deep subcortical tissue; **Sleep Debt (ARAS)** is explicitly labeled as an estimate from hours awake, sleep history, and body stress.
- **Next Validation Frontier:** Solving motion-artifact rejection in wearable dry-EEG/fNIRS during ruck marching/recoil and validating edge fusion against Psychomotor Vigilance Task (PVT) benchmarks.

---

## Project Structure

```text
cognitive-tracking-dashboard/
├── docs/                           # Zero-build frontend (GitHub Pages deploy root)
│   ├── index.html                  # 6-tab dashboard + printable Mission Brief modal
│   ├── styles.css                  # High-contrast tactical UI + print stylesheet
│   ├── SMART_RESEARCH_BRIEF.md     # SMART resume bullets & essay framing guide
│   ├── assets/                     # Embedded portfolio screenshots
│   └── js/
│       ├── neuroModel.js           # 4-unit / 18-soldier sensor model, 6 brain areas, 24B CoT packer
│       ├── mapSvg.js               # Interactive Area of Operations Unit Map SVG
│       ├── brainSvg.js             # Realistic dual-view human brain + soldier HUD SVGs
│       ├── missionPlanner.js       # Customizable METT-TC planner, route map, rehearsal walkthrough
│       ├── storageAdapter.js       # Auto-detects local SQLite/REST API vs. GitHub Pages browser DB
│       └── app.js                  # Application controller, Officer/Medic mode, Brief exporter
├── database/
│   └── schema.sql                  # Normalized SQLite 3 schema (soldiers, packets, cortical, interventions, saved_simulations)
├── server/
│   ├── app.py                      # Zero-dependency Python 3 stdlib HTTP server + SQLite 3 REST API
│   ├── telemetry_sim.py            # Standalone Python 24-byte CoT binary packet stream generator
│   └── Start-SentinelLocal.ps1     # Native Windows PowerShell local API server (no Python/Node needed)
└── .github/workflows/pages.yml     # Automated GitHub Pages deployment workflow
```

---

## Quickstart

### Option A — Deploy Live on GitHub Pages (2 Minutes)
1. Create a public GitHub repository named `cognitive-tracking-dashboard`.
2. Upload this folder via GitHub's **Add file → Upload files** (or `git push`).
3. Open **Settings → Pages** → choose **Deploy from a branch** → `main` → `/docs` (or **GitHub Actions**).
4. Visit `https://<your-username>.github.io/cognitive-tracking-dashboard/`.

### Option B — Run Locally on Windows (No Installs Needed)
```powershell
powershell -ExecutionPolicy Bypass -File .\server\Start-SentinelLocal.ps1 -Port 8080
```
Open `http://127.0.0.1:8080`.

### Option C — Run Locally with Python 3 + SQLite 3 (Zero `pip install`)
```bash
python server/app.py --port 8080
# Optional standalone 24-byte binary packet stream:
python server/telemetry_sim.py --url http://127.0.0.1:8080 --interval 3
```
Open `http://127.0.0.1:8080`.
