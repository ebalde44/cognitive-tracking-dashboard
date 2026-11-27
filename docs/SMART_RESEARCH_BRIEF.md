# Cognitive Tracking Dashboard — DoD SMART Scholarship Portfolio & Essay Guide

Use these practical talking points when adding the **Cognitive Tracking Dashboard** to your **Resume/CV** and **Statement of Purpose** ahead of the **December 4, 2026 (5:00 p.m. ET)** SMART Scholarship deadline.

---

## 1. Resume Bullet Points (Ready to Copy/Adapt)

**Cognitive Tracking Dashboard — Soldier Fatigue & Mission Readiness Prototype** *(GitHub Repo + Live Demo)*
- Built a full-stack human factors prototype tracking simulated wearable and helmet sensors across 4 tactical units (18 personnel) through a 3-tier drill-down: **Live Unit Map → Unit Command Overview → Soldier Brain & Recovery**.
- Designed a role-adaptive interface (**Officer View** in plain English with immediate action summaries + 1-click **Medic / Tech View** exposing raw HRV RMSSD, dry-EEG θ/α, fNIRS ΔHbO₂, and ocular PERCLOS) aligned with DoD Human Systems Integration principles.
- Implemented a non-interfering radio pipeline that compresses 48 KB/s raw sensor streams into 24-byte big-endian updates piggybacked on existing ATAK GPS bursts (`0.014%` channel impact, local buffering during radio silence) backed by a SQLite 3 REST API and automatic GitHub Pages browser storage fallback.
- Created a customizable **Mission Fatigue Planner** modeling mission type, terrain, weather, hazards, route, formation, and pre-mission rest interventions (inspired by **USARIEM 2B-Alert**) with saved plan management, hour-by-hour route walkthroughs, and printable mission briefs.

---

## 2. How to Frame This Honestly for DoD PhD Reviewers

DoD SMART sponsoring facility reviewers respect **practical engineering judgment and scientific honesty** far more than overclaiming:
1. **Solve Real Combat Constraints:** Highlight *why* you built wired vest sensors + 24-byte GPS-piggyback updates + radio-silence buffering (avoiding RF detection and never competing with tactical voice).
2. **Design for the Real User:** Highlight your **Officer View ↔ Medic / Tech** switch—showing you understand that an infantry platoon leader needs clear, immediate rest decisions while a medic or researcher needs raw sensor numbers.
3. **Name the Open Research Gaps You Want to Help Solve:** State clearly that this prototype uses simulated data and simplified models, and point to the real unsolved DoD challenges you want to tackle during your SMART internship/career:
   - Removing motion/recoil artifacts from wearable dry-EEG and fNIRS in field conditions (**DEVCOM ARL / AFRL 711th HPW**).
   - Validating edge fatigue scores against standardized reaction-time (PVT) and operational benchmarks (**USARIEM / USAARL**).
   - Integrating with validated biomathematical models (e.g., **USARIEM 2B-Alert**) and native Android ATAK plugins.
