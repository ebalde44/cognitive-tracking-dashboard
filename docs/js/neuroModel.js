/**
 * SENTINEL-NEURO — Research-Grounded Multimodal Biomarker & Cortical Fatigue Model
 *
 * Aligns physiological & neuro-ergonomic biomarkers with active DoD SMART sponsoring facility research:
 *  - DEVCOM ARL (Cognition & Neuroergonomics CTA): Dry-EEG spectral shifts, human-autonomy task allocation
 *  - USARIEM (Biophysics & Biomedical Modeling / 2B-Alert): Sleep-wake circadian pressure, thermal load, countermeasures
 *  - AFRL 711th Human Performance Wing: Multimodal wearable biosensors (HRV, EDA, PERCLOS, fNIRS)
 *  - USAARL: Aviation/crew fatigue, visual/vestibular overload, night-flight readiness
 */

export const BRAIN_REGIONS = {
  DLPFC: {
    code: "DLPFC",
    name: "Dorsolateral Prefrontal Cortex",
    shortName: "dlPFC (Executive)",
    plainName: "Decision & Planning Center",
    plainShort: "DECISION",
    plainWhy: "Helmet brain sensors show heavy mental workload paired with high body stress.",
    plainRisk: "High risk of slow decisions, missed radio instructions, or sticking to an outdated plan.",
    lobe: "Frontal Lobe (BA 9/46)",
    measurementType: "Direct Cortical Proxy (Dry-EEG F3/F4 + fNIRS)",
    confidenceBase: 89,
    labAlignment: ["DEVCOM ARL", "AFRL 711 HPW"],
    functionSummary:
      "Executive control, tactical working memory, multi-step decision-making, and threat prioritization under uncertainty.",
    biomarkerDrivers:
      "Elevated frontal dry-EEG theta/alpha ratio (>1.85), prefrontal fNIRS ΔHbO₂ depletion (<-1.8 μM), and suppressed HRV RMSSD.",
    operationalRisk:
      "Perseveration on outdated plans, delayed rules-of-engagement (ROE) judgment, and degraded working-memory recall during rapid radio traffic.",
    treatments: [
      {
        id: "dlpfc-hat-offload",
        title: "Human-Autonomy Cognitive Offloading",
        category: "Immediate Tactical (0–2 min)",
        labRef: "DEVCOM ARL — Human-Autonomy Teaming",
        recoveryPts: 16,
        duration: "Active during mission",
        protocol:
          "Shift ATAK route tracking and UAS/sensor feeds from manual to supervisory/auto-alert mode; reduce concurrent comms nets from 2 to 1.",
        mechanism:
          "Reduces prefrontal working-memory load (Baddeley central executive) so metabolic oxygen (HbO₂) stabilizes without leaving station."
      },
      {
        id: "dlpfc-checklist",
        title: "Structured Binary Decision Aid",
        category: "Immediate Tactical (1–5 min)",
        labRef: "AFRL 711 HPW — Operator State Mitigation",
        recoveryPts: 11,
        duration: "Next 30 min",
        protocol:
          "Delegate multi-variable planning (e.g., 9-line / fires coordination) to assistant or switch to terse binary checklist callouts.",
        mechanism:
          "Offloads open-ended executive synthesis onto procedural/habitual circuits, lowering frontal theta synchronization."
      },
      {
        id: "dlpfc-caffeine-nap",
        title: "USARIEM 2B-Alert Timed Caffeine + 20-Min Tactical Nap",
        category: "Short-Term Recovery (20 min)",
        labRef: "USARIEM — 2B-Alert Fatigue Countermeasures",
        recoveryPts: 24,
        duration: "20 min rotation",
        protocol:
          "Administer 200 mg caffeinated gum immediately prior to a 20-minute sheltered rest window (prevents sleep inertia while caffeine peaks at ~20 min).",
        mechanism:
          "Antagonizes prefrontal adenosine A₁/A₂A receptors while brief NREM-2 clears acute synaptic fatigue."
      }
    ]
  },

  ACC: {
    code: "ACC",
    name: "Anterior Cingulate Cortex",
    shortName: "ACC (Conflict / Error)",
    plainName: "Focus & Error-Checking Center",
    plainShort: "FOCUS",
    plainWhy: "Elevated sweat-gland stress response and front-brain tension indicate overload under pressure.",
    plainRisk: "Higher risk of tunnel vision, misidentifying targets, or missing warning cues.",
    lobe: "Medial Frontal / Limbic Interface (BA 24/32)",
    measurementType: "Cortical-Autonomic Proxy (Frontocentral EEG Fz + Phasic EDA)",
    confidenceBase: 82,
    labAlignment: ["DEVCOM ARL", "AFRL 711 HPW"],
    functionSummary:
      "Error detection, response conflict monitoring, emotional regulation under threat, and autonomic sympathetic coupling.",
    biomarkerDrivers:
      "Frontocentral theta variability (Fz), sustained phasic electrodermal spikes (EDA > 6.5 μS), and autonomic vagal withdrawal.",
    operationalRisk:
      "Increased friendly-fire / false-positive risk, missed cue-conflict errors, and heightened sympathetic tunnel vision.",
    treatments: [
      {
        id: "acc-box-breath",
        title: "Tactical Vagal Reset (4-4-4-4 Box Breathing)",
        category: "Immediate Tactical (60–90 sec)",
        labRef: "AFRL 711 HPW — Autonomic Regulation",
        recoveryPts: 15,
        duration: "90 seconds",
        protocol:
          "Execute 6 cycles of 4s inhale, 4s hold, 4s exhale, 4s hold during cover pause to acutely elevate HRV RMSSD and dampen phasic EDA.",
        mechanism:
          "Stimulates baroreflex-mediated parasympathetic outflow, restoring inhibitory prefrontal-ACC regulation of amygdala stress signaling."
      },
      {
        id: "acc-two-person",
        title: "Battle-Buddy Cross-Check Protocol",
        category: "Immediate Tactical (Active)",
        labRef: "DEVCOM ARL — Collaborative Error Mitigation",
        recoveryPts: 12,
        duration: "Until ACC < 55",
        protocol:
          "Enforce mandatory two-person verbal confirmation on target ID, grid coordinates, and ordnance settings.",
        mechanism:
          "Compensates externally for attenuated error-related negativity (ERN) while reducing acute performance anxiety."
      }
    ]
  },

  PPC: {
    code: "PPC",
    name: "Posterior Parietal Cortex",
    shortName: "PPC (Spatial Attention)",
    plainName: "Map & Spatial Awareness",
    plainShort: "SPATIAL",
    plainWhy: "Top-of-head sensors show declining attention switching across sectors and tactical maps.",
    plainRisk: "Risk of losing track of sector boundaries, friendly positions, or terrain landmarks.",
    lobe: "Parietal Lobe (BA 5/7/39/40)",
    measurementType: "Direct Cortical Proxy (Dry-EEG P3/P4/Pz Alpha + Saccades)",
    confidenceBase: 86,
    labAlignment: ["DEVCOM ARL", "USAARL"],
    functionSummary:
      "Spatial orientation, attentional switching across sectors, sensorimotor integration, and tactical map-to-terrain mapping.",
    biomarkerDrivers:
      "Parietal alpha-band power drift (P3/P4), reduced P300 attentional orienting proxy, and elevated sector-scanning workload.",
    operationalRisk:
      "Spatial disorientation, change blindness on ATAK overlays, and narrowed peripheral sector awareness.",
    treatments: [
      {
        id: "ppc-sector-narrow",
        title: "Sector Narrowing & Stationary Overwatch Rotation",
        category: "Immediate Tactical (2–10 min)",
        labRef: "DEVCOM ARL — Attention Allocation",
        recoveryPts: 17,
        duration: "15–30 min",
        protocol:
          "Rotate soldier off point navigation / 360° dynamic scanning to a fixed, single-azimuth overwatch sector.",
        mechanism:
          "Eliminates rapid dorsal-attention-network spatial coordinate transformations, allowing parietal alpha synchrony to recover."
      },
      {
        id: "ppc-declutter",
        title: "ATAK Display Declutter & Tactile Waypoint Cueing",
        category: "Immediate Tactical (Immediate)",
        labRef: "AFRL 711 HPW — Multisensory Interfaces",
        recoveryPts: 13,
        duration: "Active",
        protocol:
          "Hide non-essential map layers and enable simplified directional heading cues to reduce visuospatial transformation load.",
        mechanism:
          "Minimizes competing spatial reference frames across egocentric (terrain) and allocentric (map) representations."
      }
    ]
  },

  OCC: {
    code: "OCC",
    name: "Occipital / Visual Cortex",
    shortName: "Occipital (Visual)",
    plainName: "Vision & Optics Strain",
    plainShort: "VISION",
    plainWhy: "Eye-tracking shows heavy eyelid droop and slow blinking from sustained screen or NVG use.",
    plainRisk: "High risk of missing movement on NVGs/screens or brief involuntary micro-sleeps.",
    lobe: "Occipital Lobe (V1–V4 / BA 17–19)",
    measurementType: "Direct Ocular-Cortical Proxy (PERCLOS + Dry-EEG O1/O2)",
    confidenceBase: 91,
    labAlignment: ["AFRL 711 HPW", "USAARL"],
    functionSummary:
      "High-acuity visual processing, NVG/thermal/HUD image decoding, contrast detection, and motion tracking.",
    biomarkerDrivers:
      "Elevated PERCLOS (>16% eyelid closure), prolonged blink duration (>320 ms), and occipital alpha rebound under visual saturation.",
    operationalRisk:
      "Missed low-contrast silhouettes on NVG/UAS feeds, micro-sleeps during continuous screen watch, and ciliary visual strain.",
    treatments: [
      {
        id: "occ-modality-shift",
        title: "Auditory/Haptic Modality Offload (Wickens MRT)",
        category: "Immediate Tactical (Immediate)",
        labRef: "AFRL 711 HPW / Multiple Resource Theory",
        recoveryPts: 18,
        duration: "20 min",
        protocol:
          "Dim NVG/HUD gain by 20% and route routine status alerts to brief bone-conduction audio cues rather than visual overlays.",
        mechanism:
          "Exploits separate auditory-visual perceptual channels (Wickens MRT) to rest V1–V4 visual pathways while preserving alert reception."
      },
      {
        id: "occ-optic-rest",
        title: "Eyes-Closed Dark Adaptation & Optical Decompression",
        category: "Short-Term Recovery (3–5 min)",
        labRef: "USAARL — Visual Fatigue & NVG Readiness",
        recoveryPts: 21,
        duration: "5 min protected pause",
        protocol:
          "Step off optic/screen feed for 5 minutes with eyes closed or gazing at distant horizon (>20 m) to relax accommodation and reset tear film.",
        mechanism:
          "Restores retinal photopigment turnover, reduces blink-rate suppression, and clears occipital alpha-rebound instability."
      }
    ]
  },

  PMASMA: {
    code: "PMASMA",
    name: "Premotor & Supplementary Motor Area",
    shortName: "PMA/SMA (Psychomotor)",
    plainName: "Reaction & Motor Control",
    plainShort: "MOTOR",
    plainWhy: "Wrist motion sensors and body temperature show physical-motor fatigue setting in.",
    plainRisk: "Slower reaction speed, less steady aim, and higher chance of fumbling equipment.",
    lobe: "Posterior Frontal / Central (BA 6 / C3-C4)",
    measurementType: "Motor-Cortical Proxy (Central EEG C3/C4 Beta + Wrist Actigraphy)",
    confidenceBase: 84,
    labAlignment: ["USARIEM", "DEVCOM ARL"],
    functionSummary:
      "Fine motor planning, steady weapon/controller manipulation, reaction speed, and sustained load-carriage neuromuscular control.",
    biomarkerDrivers:
      "Elevated wrist micro-tremor index (>0.32 g), central beta-band desynchronization drift, and thermal-muscular strain.",
    operationalRisk:
      "Slowed psychomotor vigilance reaction times, degraded marksmanship stability, and higher fumble rate on tactical gear.",
    treatments: [
      {
        id: "pma-load-relief",
        title: "Fine-Motor Handoff + Isometric Decompression",
        category: "Immediate Tactical (2–5 min)",
        labRef: "USARIEM — Neuromuscular Load & Recovery",
        recoveryPts: 15,
        duration: "5 min",
        protocol:
          "Temporarily transfer precision manipulation tasks (e.g., radio keying / drone sticks), unload rifle sling tension, and perform 30s grip/shoulder release.",
        mechanism:
          "Clears local peripheral motor-unit fatigue and reduces compensatory premotor cortical drive."
      },
      {
        id: "pma-hydration",
        title: "USARIEM Thermal-Electrolyte Bolus (350 mL)",
        category: "Immediate Tactical (2 min)",
        labRef: "USARIEM — Military Nutrition & Thermal Physiology",
        recoveryPts: 14,
        duration: "Immediate intake",
        protocol:
          "Consume 350 mL cooled water + sodium-carbohydrate electrolyte pack; loosen collar/vent armor if tactical posture allows.",
        mechanism:
          "Mitigates core-temperature-driven central motor inhibition and stabilizes neuromuscular transmission."
      }
    ]
  },

  ARAS: {
    code: "ARAS",
    name: "Brainstem / Arousal Network (ARAS)",
    shortName: "ARAS (Sleep / Arousal)",
    plainName: "Sleep Debt & Alertness",
    plainShort: "SLEEP",
    plainWhy: "Estimated from long hours awake, low recent sleep, and slow body/eye alertness trends.",
    plainRisk: "Overall mental slowdown across all tasks and sudden drop-off in alertness.",
    lobe: "Subcortical / Brainstem — Systemic Model Inference",
    measurementType: "Inferred Systemic Proxy (USARIEM 2-Process Sleep/Circadian + HRV/PERCLOS)",
    confidenceBase: 74,
    labAlignment: ["USARIEM", "USAARL"],
    functionSummary:
      "Global cortical wakefulness, homeostatic sleep drive (Process S), circadian alertness phase (Process C), and autonomic baseline.",
    biomarkerDrivers:
      "Extended continuous wakefulness (>18 h), cumulative sleep debt (<5 h/24 h), circadian trough alignment, and slow PERCLOS/HRV drift. (Note: Deep brainstem activity is inferred via validated physiological models, not directly imaged by scalp EEG.)",
    operationalRisk:
      "Involuntary micro-sleeps, systemic cognitive slowing across all cortical lobes, and sharp nonlinear performance collapse.",
    treatments: [
      {
        id: "aras-rotation-nap",
        title: "Mandatory Unit Sleep-Banking Rotation",
        category: "Priority Recovery (20 or 90 min)",
        labRef: "USARIEM — Sleep Banking & Readiness Doctrine",
        recoveryPts: 28,
        duration: "20 min tactical / 90 min full cycle",
        protocol:
          "Place soldier on immediate watch-rotation relief for a 20-minute power nap (minimum) or 90-minute full NREM/REM cycle during consolidation.",
        mechanism:
          "Directly discharges homeostatic Process S sleep pressure and restores ascending monoaminergic arousal tone."
      },
      {
        id: "aras-bright-caffeine",
        title: "Circadian Alertness Bridge (USARIEM Schedule)",
        category: "Interim Bridge (Until Relief)",
        labRef: "USARIEM — 2B-Alert Web / Caffeine Pharmacokinetics",
        recoveryPts: 16,
        duration: "2–4 hr bridge",
        protocol:
          "Administer calibrated 100–200 mg caffeine only if recovery sleep is >4 hours away; pair with brief upright posture change and verbal check-ins every 10 min.",
        mechanism:
          "Temporarily masks homeostatic sleep pressure during circadian nadir without sabotaging upcoming recovery sleep architecture."
      }
    ]
  }
};

export const REGION_ORDER = ["DLPFC", "ACC", "PPC", "OCC", "PMASMA", "ARAS"];

export const INITIAL_UNITS = [
  {
    id: "ALPHA-1",
    name: "ALPHA-1",
    designation: "1st Infantry Unit / Alpha Co",
    symbolType: "INF",
    sector: "Sector North — Ridge Overwatch",
    mgrs: "18S UJ 442 819",
    elevation: "412 m",
    mission: "Sustained night overwatch & UAS-assisted ridge patrol",
    mapPos: { x: 268, y: 124 },
    soldiers: [
      {
        id: "SL-01",
        unitId: "ALPHA-1",
        callsign: "VANGUARD-1",
        role: "Unit Leader",
        unit: "ALPHA-1 / 1st Infantry",
        rank: "SSG",
        baseline: { hrv: 54, eda: 2.1, perclos: 5.5, thetaAlpha: 1.15, hbo2: 0.4, tremor: 0.11, temp: 36.9 },
        hoursAwake: 19.5,
        sleepLast24h: 4.8,
        stressorProfile: { DLPFC: 1.35, ACC: 1.22, PPC: 1.05, OCC: 0.92, PMASMA: 0.88, ARAS: 1.08 }
      },
      {
        id: "RTO-02",
        unitId: "ALPHA-1",
        callsign: "RELAY-2",
        role: "RTO / Point Navigator",
        unit: "ALPHA-1 / 1st Infantry",
        rank: "SPC",
        baseline: { hrv: 58, eda: 2.3, perclos: 6.0, thetaAlpha: 1.10, hbo2: 0.5, tremor: 0.12, temp: 37.0 },
        hoursAwake: 22.0,
        sleepLast24h: 4.1,
        stressorProfile: { DLPFC: 1.16, ACC: 1.08, PPC: 1.38, OCC: 1.12, PMASMA: 0.94, ARAS: 1.24 }
      },
      {
        id: "AR-03",
        unitId: "ALPHA-1",
        callsign: "ANVIL-3",
        role: "Automatic Rifleman",
        unit: "ALPHA-1 / 1st Infantry",
        rank: "CPL",
        baseline: { hrv: 61, eda: 1.9, perclos: 4.8, thetaAlpha: 1.05, hbo2: 0.6, tremor: 0.10, temp: 36.9 },
        hoursAwake: 14.0,
        sleepLast24h: 6.4,
        stressorProfile: { DLPFC: 0.72, ACC: 0.76, PPC: 0.80, OCC: 0.78, PMASMA: 1.28, ARAS: 0.68 }
      },
      {
        id: "UAS-04",
        unitId: "ALPHA-1",
        callsign: "FALCON-4",
        role: "UAS / Sensor Operator",
        unit: "ALPHA-1 / 1st Infantry",
        rank: "SPC",
        baseline: { hrv: 56, eda: 2.2, perclos: 6.2, thetaAlpha: 1.12, hbo2: 0.5, tremor: 0.11, temp: 36.9 },
        hoursAwake: 25.5,
        sleepLast24h: 3.6,
        stressorProfile: { DLPFC: 1.22, ACC: 1.10, PPC: 1.25, OCC: 1.46, PMASMA: 1.02, ARAS: 1.34 }
      },
      {
        id: "DM-05",
        unitId: "ALPHA-1",
        callsign: "OPTIC-5",
        role: "Designated Marksman",
        unit: "ALPHA-1 / 1st Infantry",
        rank: "SGT",
        baseline: { hrv: 62, eda: 2.0, perclos: 5.2, thetaAlpha: 1.08, hbo2: 0.5, tremor: 0.09, temp: 36.8 },
        hoursAwake: 19.0,
        sleepLast24h: 5.0,
        stressorProfile: { DLPFC: 1.02, ACC: 1.28, PPC: 1.08, OCC: 1.26, PMASMA: 1.14, ARAS: 1.02 }
      },
      {
        id: "MED-06",
        unitId: "ALPHA-1",
        callsign: "DOC-6",
        role: "Combat Medic (68W)",
        unit: "ALPHA-1 / 1st Infantry",
        rank: "SGT",
        baseline: { hrv: 59, eda: 1.8, perclos: 4.5, thetaAlpha: 1.10, hbo2: 0.4, tremor: 0.09, temp: 36.8 },
        hoursAwake: 12.5,
        sleepLast24h: 6.8,
        stressorProfile: { DLPFC: 0.74, ACC: 0.80, PPC: 0.68, OCC: 0.66, PMASMA: 0.72, ARAS: 0.64 }
      }
    ]
  },
  {
    id: "BRAVO-2",
    name: "BRAVO-2",
    designation: "Recon & UAS Detachment",
    symbolType: "RECON",
    sector: "Sector East — Urban Corridor",
    mgrs: "18S UJ 478 832",
    elevation: "286 m",
    mission: "High-tempo MOUT reconnaissance & multi-drone ISR",
    mapPos: { x: 652, y: 174 },
    soldiers: [
      {
        id: "BR-01",
        unitId: "BRAVO-2",
        callsign: "SPECTRE-1",
        role: "Recon Team Leader",
        unit: "BRAVO-2 / Recon & UAS",
        rank: "SFC",
        baseline: { hrv: 53, eda: 2.3, perclos: 5.8, thetaAlpha: 1.16, hbo2: 0.4, tremor: 0.11, temp: 37.0 },
        hoursAwake: 26.0,
        sleepLast24h: 3.4,
        stressorProfile: { DLPFC: 1.44, ACC: 1.36, PPC: 1.22, OCC: 1.15, PMASMA: 1.02, ARAS: 1.32 }
      },
      {
        id: "BR-02",
        unitId: "BRAVO-2",
        callsign: "SWARM-2",
        role: "Multi-UAS Controller",
        unit: "BRAVO-2 / Recon & UAS",
        rank: "SPC",
        baseline: { hrv: 55, eda: 2.2, perclos: 6.4, thetaAlpha: 1.14, hbo2: 0.5, tremor: 0.10, temp: 36.9 },
        hoursAwake: 27.5,
        sleepLast24h: 3.2,
        stressorProfile: { DLPFC: 1.34, ACC: 1.18, PPC: 1.36, OCC: 1.50, PMASMA: 1.06, ARAS: 1.36 }
      },
      {
        id: "BR-03",
        unitId: "BRAVO-2",
        callsign: "GHOST-3",
        role: "Forward Observer (13F)",
        unit: "BRAVO-2 / Recon & UAS",
        rank: "SGT",
        baseline: { hrv: 57, eda: 2.1, perclos: 5.4, thetaAlpha: 1.12, hbo2: 0.5, tremor: 0.10, temp: 36.9 },
        hoursAwake: 23.0,
        sleepLast24h: 4.0,
        stressorProfile: { DLPFC: 1.28, ACC: 1.32, PPC: 1.30, OCC: 1.18, PMASMA: 0.94, ARAS: 1.18 }
      },
      {
        id: "BR-04",
        unitId: "BRAVO-2",
        callsign: "VECTOR-4",
        role: "Breacher / Point",
        unit: "BRAVO-2 / Recon & UAS",
        rank: "CPL",
        baseline: { hrv: 60, eda: 2.0, perclos: 5.0, thetaAlpha: 1.06, hbo2: 0.6, tremor: 0.12, temp: 37.0 },
        hoursAwake: 20.5,
        sleepLast24h: 4.5,
        stressorProfile: { DLPFC: 1.04, ACC: 1.24, PPC: 1.16, OCC: 1.05, PMASMA: 1.34, ARAS: 1.08 }
      }
    ]
  },
  {
    id: "CHARLIE-3",
    name: "CHARLIE-3",
    designation: "Night Aviation / MEDEVAC Crew",
    symbolType: "AVN",
    sector: "Sector West — LZ Condor",
    mgrs: "18S UJ 414 794",
    elevation: "218 m",
    mission: "NVG rotary-wing standby & austere CASEVAC lift",
    mapPos: { x: 204, y: 316 },
    soldiers: [
      {
        id: "CH-01",
        unitId: "CHARLIE-3",
        callsign: "DUSTOFF-1",
        role: "Pilot in Command (UH-60)",
        unit: "CHARLIE-3 / Aviation",
        rank: "CW3",
        baseline: { hrv: 56, eda: 2.0, perclos: 5.1, thetaAlpha: 1.12, hbo2: 0.5, tremor: 0.09, temp: 36.9 },
        hoursAwake: 21.0,
        sleepLast24h: 4.6,
        stressorProfile: { DLPFC: 1.22, ACC: 1.12, PPC: 1.28, OCC: 1.40, PMASMA: 1.18, ARAS: 1.15 }
      },
      {
        id: "CH-02",
        unitId: "CHARLIE-3",
        callsign: "ROTOR-2",
        role: "Co-Pilot / Systems Officer",
        unit: "CHARLIE-3 / Aviation",
        rank: "CW2",
        baseline: { hrv: 58, eda: 2.1, perclos: 5.3, thetaAlpha: 1.10, hbo2: 0.5, tremor: 0.09, temp: 36.8 },
        hoursAwake: 18.0,
        sleepLast24h: 5.4,
        stressorProfile: { DLPFC: 1.10, ACC: 1.02, PPC: 1.18, OCC: 1.26, PMASMA: 1.04, ARAS: 1.02 }
      },
      {
        id: "CH-03",
        unitId: "CHARLIE-3",
        callsign: "HOIST-3",
        role: "Crew Chief",
        unit: "CHARLIE-3 / Aviation",
        rank: "SGT",
        baseline: { hrv: 61, eda: 1.9, perclos: 4.9, thetaAlpha: 1.08, hbo2: 0.5, tremor: 0.11, temp: 36.9 },
        hoursAwake: 15.5,
        sleepLast24h: 6.0,
        stressorProfile: { DLPFC: 0.84, ACC: 0.88, PPC: 0.96, OCC: 1.04, PMASMA: 1.22, ARAS: 0.86 }
      },
      {
        id: "CH-04",
        unitId: "CHARLIE-3",
        callsign: "FLIGHT-4",
        role: "Flight Paramedic",
        unit: "CHARLIE-3 / Aviation",
        rank: "SSG",
        baseline: { hrv: 60, eda: 1.8, perclos: 4.7, thetaAlpha: 1.09, hbo2: 0.4, tremor: 0.09, temp: 36.8 },
        hoursAwake: 14.0,
        sleepLast24h: 6.3,
        stressorProfile: { DLPFC: 0.92, ACC: 0.96, PPC: 0.82, OCC: 0.84, PMASMA: 0.90, ARAS: 0.80 }
      }
    ]
  },
  {
    id: "DELTA-4",
    name: "DELTA-4",
    designation: "Mechanized Reserve / QRF",
    symbolType: "MECH",
    sector: "Sector South — MSR Tampa",
    mgrs: "18S UJ 461 776",
    elevation: "194 m",
    mission: "Route security, rested relief reserve & sleep-banked QRF",
    mapPos: { x: 546, y: 344 },
    soldiers: [
      {
        id: "DL-01",
        unitId: "DELTA-4",
        callsign: "IRON-1",
        role: "Vehicle Commander",
        unit: "DELTA-4 / Mech Reserve",
        rank: "SSG",
        baseline: { hrv: 62, eda: 1.8, perclos: 4.4, thetaAlpha: 1.06, hbo2: 0.5, tremor: 0.09, temp: 36.8 },
        hoursAwake: 10.5,
        sleepLast24h: 7.2,
        stressorProfile: { DLPFC: 0.82, ACC: 0.78, PPC: 0.80, OCC: 0.74, PMASMA: 0.76, ARAS: 0.65 }
      },
      {
        id: "DL-02",
        unitId: "DELTA-4",
        callsign: "TURRET-2",
        role: "CROWS / Thermal Gunner",
        unit: "DELTA-4 / Mech Reserve",
        rank: "CPL",
        baseline: { hrv: 60, eda: 1.9, perclos: 4.8, thetaAlpha: 1.08, hbo2: 0.5, tremor: 0.10, temp: 36.9 },
        hoursAwake: 12.0,
        sleepLast24h: 6.8,
        stressorProfile: { DLPFC: 0.78, ACC: 0.82, PPC: 0.86, OCC: 1.06, PMASMA: 0.82, ARAS: 0.72 }
      },
      {
        id: "DL-03",
        unitId: "DELTA-4",
        callsign: "WHEEL-3",
        role: "Stryker Driver",
        unit: "DELTA-4 / Mech Reserve",
        rank: "SPC",
        baseline: { hrv: 63, eda: 1.7, perclos: 4.5, thetaAlpha: 1.05, hbo2: 0.6, tremor: 0.10, temp: 36.8 },
        hoursAwake: 11.0,
        sleepLast24h: 7.0,
        stressorProfile: { DLPFC: 0.74, ACC: 0.76, PPC: 0.90, OCC: 0.92, PMASMA: 0.96, ARAS: 0.68 }
      },
      {
        id: "DL-04",
        unitId: "DELTA-4",
        callsign: "SIGNAL-4",
        role: "Tactical Comms / Nett Warrior",
        unit: "DELTA-4 / Mech Reserve",
        rank: "SPC",
        baseline: { hrv: 61, eda: 1.8, perclos: 4.6, thetaAlpha: 1.07, hbo2: 0.5, tremor: 0.09, temp: 36.8 },
        hoursAwake: 11.5,
        sleepLast24h: 7.1,
        stressorProfile: { DLPFC: 0.84, ACC: 0.80, PPC: 0.76, OCC: 0.82, PMASMA: 0.74, ARAS: 0.66 }
      }
    ]
  }
];

export const INITIAL_SOLDIERS = INITIAL_UNITS.flatMap((u) => u.soldiers);

export const MISSION_SCENARIOS = {
  sustained_night_ops: {
    id: "sustained_night_ops",
    label: "Sustained Night Ops (36h NVG)",
    description: "Extended nocturnal patrol under NVG optics with cumulative sleep debt and periodic radio checks.",
    loadMultiplier: 1.0,
    driftPerTick: 0.45,
    regionBias: { DLPFC: 4, ACC: 2, PPC: 5, OCC: 9, PMASMA: 2, ARAS: 8 }
  },
  urban_high_tempo: {
    id: "urban_high_tempo",
    label: "High-Tempo Urban Contact (MOUT)",
    description: "Rapid decision tempo, complex multi-story spatial awareness, high sympathetic arousal, and heat load.",
    loadMultiplier: 1.16,
    driftPerTick: 0.85,
    regionBias: { DLPFC: 12, ACC: 14, PPC: 10, OCC: 3, PMASMA: 8, ARAS: 4 }
  },
  emcon_blackout: {
    id: "emcon_blackout",
    label: "EMCON Radio Silence (Store & Forward)",
    description: "Zero RF transmission permitted. Soldier EUDs buffer 24-byte frames locally until brief burst-sync window.",
    loadMultiplier: 1.04,
    driftPerTick: 0.5,
    regionBias: { DLPFC: 6, ACC: 7, PPC: 7, OCC: 6, PMASMA: 3, ARAS: 6 }
  },
  recovery_rotation: {
    id: "recovery_rotation",
    label: "Consolidation & Recovery Rotation",
    description: "Watch rotation active with USARIEM sleep-banking, hydration, and cognitive offloading countermeasures.",
    loadMultiplier: 0.72,
    driftPerTick: -1.1,
    regionBias: { DLPFC: -8, ACC: -9, PPC: -7, OCC: -8, PMASMA: -6, ARAS: -7 }
  }
};

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

export function getTier(score) {
  if (score >= 72) return "CRITICAL";
  if (score >= 46) return "ELEVATED";
  return "OPTIMAL";
}

export function getTierColor(score) {
  if (score >= 72) return "#ef4444";
  if (score >= 46) return "#f59e0b";
  return "#10b981";
}

export function getPlainTierLabel(tier) {
  if (tier === "CRITICAL") return "NEEDS REST";
  if (tier === "ELEVATED") return "WATCH CLOSELY";
  return "READY";
}

export function getPlainBiometricSummary(packet) {
  const stress =
    packet.hrv_rmssd_ms < 30 ? "High" : packet.hrv_rmssd_ms < 44 ? "Moderate" : "Low";
  const mental =
    packet.eeg_theta_alpha >= 2.35 ? "Heavy" : packet.eeg_theta_alpha >= 1.75 ? "Moderate" : "Normal";
  const eye =
    packet.perclos_pct >= 22 ? "Severe" : packet.perclos_pct >= 14 ? "Moderate" : "Clear";
  return { stress, mental, eye };
}

/**
 * Encodes an exact 24-byte big-endian binary CoT-piggyback frame (matching server/telemetry_sim.py)
 * Demonstrates 99.95% edge compression (48 KB/s raw wearable/EEG streams -> 24 B state vector).
 */
export function encode24ByteCoTFrame(soldierIndex, bio, composite, corticalMap) {
  const buf = new ArrayBuffer(24);
  const view = new DataView(buf);
  view.setUint8(0, 0xa5);
  view.setUint8(1, soldierIndex & 0xff);
  view.setUint16(2, clamp(Math.round(bio.hrv_rmssd_ms * 10), 0, 65535), false);
  view.setUint16(4, clamp(Math.round(bio.eda_microsiemens * 100), 0, 65535), false);
  view.setUint16(6, clamp(Math.round(bio.perclos_pct * 100), 0, 65535), false);
  view.setUint16(8, clamp(Math.round(bio.eeg_theta_alpha * 100), 0, 65535), false);
  view.setInt16(10, clamp(Math.round(bio.fnirs_delta_hbo2 * 100), -32768, 32767), false);
  view.setUint16(12, clamp(Math.round(bio.actigraphy_tremor * 1000), 0, 65535), false);
  view.setUint16(14, clamp(Math.round(bio.core_temp_c * 100), 0, 65535), false);
  view.setUint8(16, clamp(Math.round(composite), 0, 100));
  REGION_ORDER.forEach((code, idx) => {
    view.setUint8(17 + idx, clamp(Math.round(corticalMap[code].fatigue_score), 0, 100));
  });
  view.setUint8(23, 0x01);

  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0").toUpperCase())
    .join("");
}

/**
 * Generates one multimodal physiological & cortical telemetry state for a soldier.
 */
export function generateTelemetryTick(soldierState, soldierIndex, scenarioKey, transportMode = "COT_PIGGYBACK") {
  const scenario = MISSION_SCENARIOS[scenarioKey] || MISSION_SCENARIOS.sustained_night_ops;

  const sleepDeficit = Math.max(0, 7.5 - soldierState.sleepLast24h);
  const baseDrive = clamp(
    (soldierState.hoursAwake * 1.9 + sleepDeficit * 6.5) * scenario.loadMultiplier + soldierState.cumulativeDrift,
    14,
    92
  );

  const corticalMap = {};
  const corticalList = [];

  for (const code of REGION_ORDER) {
    const profileMult = soldierState.stressorProfile[code] || 1.0;
    const bias = scenario.regionBias[code] || 0;
    const relief = soldierState.regionRelief[code] || 0;
    const jitter = (Math.random() - 0.5) * 4.2;

    const rawScore = baseDrive * profileMult + bias - relief + jitter;
    const score = Math.round(clamp(rawScore, 10, 97));
    const meta = BRAIN_REGIONS[code];
    const confidence = clamp(meta.confidenceBase + Math.round((Math.random() - 0.5) * 4), 68, 95);

    const entry = {
      region_code: code,
      fatigue_score: score,
      confidence_pct: confidence,
      primary_driver: meta.measurementType
    };
    corticalMap[code] = entry;
    corticalList.push(entry);
  }

  const composite = Math.round(
    clamp(
      corticalMap.DLPFC.fatigue_score * 0.24 +
        corticalMap.ACC.fatigue_score * 0.16 +
        corticalMap.PPC.fatigue_score * 0.17 +
        corticalMap.OCC.fatigue_score * 0.16 +
        corticalMap.PMASMA.fatigue_score * 0.11 +
        corticalMap.ARAS.fatigue_score * 0.16,
      10,
      98
    )
  );

  const dlpfcRatio = corticalMap.DLPFC.fatigue_score / 100;
  const accRatio = corticalMap.ACC.fatigue_score / 100;
  const occRatio = corticalMap.OCC.fatigue_score / 100;
  const pmaRatio = corticalMap.PMASMA.fatigue_score / 100;
  const compRatio = composite / 100;

  const bio = {
    hrv_rmssd_ms: Number(
      clamp(soldierState.baseline.hrv * (1.05 - compRatio * 0.62) + (Math.random() - 0.5) * 2.4, 15, 78).toFixed(1)
    ),
    eda_microsiemens: Number(
      clamp(soldierState.baseline.eda + accRatio * 8.4 + (Math.random() - 0.5) * 0.35, 1.2, 13.5).toFixed(2)
    ),
    perclos_pct: Number(
      clamp(soldierState.baseline.perclos + occRatio * 26.5 + (Math.random() - 0.5) * 1.1, 3.0, 38.0).toFixed(1)
    ),
    eeg_theta_alpha: Number(
      clamp(soldierState.baseline.thetaAlpha + dlpfcRatio * 1.75 + (Math.random() - 0.5) * 0.08, 0.9, 3.3).toFixed(2)
    ),
    fnirs_delta_hbo2: Number(
      clamp(soldierState.baseline.hbo2 - dlpfcRatio * 4.3 + (Math.random() - 0.5) * 0.16, -4.5, 1.2).toFixed(2)
    ),
    actigraphy_tremor: Number(
      clamp(soldierState.baseline.tremor + pmaRatio * 0.44 + (Math.random() - 0.5) * 0.02, 0.06, 0.68).toFixed(3)
    ),
    core_temp_c: Number(
      clamp(soldierState.baseline.temp + (pmaRatio * 0.65 + compRatio * 0.55) + (Math.random() - 0.5) * 0.05, 36.6, 38.7).toFixed(2)
    )
  };

  const sortedRegions = [...corticalList].sort((a, b) => b.fatigue_score - a.fatigue_score);
  const dominantRegion = sortedRegions[0].region_code;
  const tier = getTier(composite);
  const payloadHex = encode24ByteCoTFrame(soldierIndex + 1, bio, composite, corticalMap);

  return {
    soldier_id: soldierState.id,
    unit_id: soldierState.unitId,
    callsign: soldierState.callsign,
    captured_at: new Date().toISOString(),
    transport_mode: transportMode,
    payload_bytes: 24,
    payload_hex: payloadHex,
    channel_util_pct: transportMode === "EMCON_BURST_SYNC" ? 0.032 : 0.014,
    rf_interference_db: 0.0,
    ...bio,
    composite_fatigue: composite,
    readiness_tier: tier,
    dominant_region: dominantRegion,
    cortical: corticalList,
    corticalMap
  };
}
