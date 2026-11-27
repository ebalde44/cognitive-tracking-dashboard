/**
 * SENTINEL-NEURO — Interactive Mission Forecast, Tactical Route & Rehearsal Simulator
 *
 * Simplified Two-Process Biomathematical Forecast (Process S: Homeostatic Sleep Debt +
 * Process C: Circadian Rhythm) inspired by USARIEM 2B-Alert & DEVCOM ARL readiness modeling.
 * Supports interactive course-of-action (COA) wargaming across:
 *   - Terrain Routes (Northern Ridge, Direct Valley, Eastern Urban Corridor)
 *   - Tactical Formations (Wedge, Ranger File, Assault Line, Staggered Echelon)
 *   - Mission Objectives (OBJ HAWK, OBJ VIPER, OBJ CONDOR)
 *   - Hour-by-hour Mission Rehearsal Playback & Soldier-by-Soldier Walkthrough
 */

import { BRAIN_REGIONS, getPlainTierLabel, getTier, getTierColor } from "./neuroModel.js";

export const MISSION_TEMPLATES = {
  night_raid_24h: {
    id: "night_raid_24h",
    name: "24h Nocturnal Direct-Action Raid",
    defaultStartHour: 20,
    defaultDuration: 24,
    defaultRoute: "route_ridge",
    defaultTarget: "obj_bravo",
    summary: "Nighttime movement under NVGs, high-stress objective contact near circadian trough, and dawn extraction.",
    phases: [
      { name: "Staging & Brief", startPct: 0.0, endPct: 0.17, tempo: 0.8, peakRegion: "DLPFC" },
      { name: "NVG Infiltration", startPct: 0.17, endPct: 0.44, tempo: 1.25, peakRegion: "OCC" },
      { name: "Objective Contact", startPct: 0.44, endPct: 0.68, tempo: 1.55, peakRegion: "ACC" },
      { name: "Exfil & Consolidate", startPct: 0.68, endPct: 1.0, tempo: 1.05, peakRegion: "ARAS" }
    ]
  },
  overwatch_48h: {
    id: "overwatch_48h",
    name: "48h Sustained Ridge Overwatch & ISR",
    defaultStartHour: 18,
    defaultDuration: 48,
    defaultRoute: "route_ridge",
    defaultTarget: "obj_alpha",
    summary: "Extended multi-day surveillance with continuous UAS/NVG feeds, sleep debt accumulation, and two night cycles.",
    phases: [
      { name: "Movement to OP", startPct: 0.0, endPct: 0.14, tempo: 1.05, peakRegion: "PMASMA" },
      { name: "Night-1 NVG Watch", startPct: 0.14, endPct: 0.38, tempo: 1.2, peakRegion: "OCC" },
      { name: "Daytime ISR Hold", startPct: 0.38, endPct: 0.62, tempo: 0.95, peakRegion: "PPC" },
      { name: "Night-2 Deep Watch", startPct: 0.62, endPct: 0.86, tempo: 1.4, peakRegion: "ARAS" },
      { name: "Relief & Extraction", startPct: 0.86, endPct: 1.0, tempo: 1.0, peakRegion: "DLPFC" }
    ]
  },
  urban_mout_18h: {
    id: "urban_mout_18h",
    name: "18h High-Tempo Urban Assault (MOUT)",
    defaultStartHour: 4,
    defaultDuration: 18,
    defaultRoute: "route_urban",
    defaultTarget: "obj_bravo",
    summary: "Dense 3D urban clearing with heavy executive decision load, rapid threat conflict, heat, and close quarters.",
    phases: [
      { name: "Breach Approach", startPct: 0.0, endPct: 0.18, tempo: 1.15, peakRegion: "PPC" },
      { name: "Urban Clearing", startPct: 0.18, endPct: 0.56, tempo: 1.65, peakRegion: "DLPFC" },
      { name: "Strongpoint Defense", startPct: 0.56, endPct: 0.82, tempo: 1.4, peakRegion: "ACC" },
      { name: "Reorganization", startPct: 0.82, endPct: 1.0, tempo: 0.9, peakRegion: "PMASMA" }
    ]
  },
  medevac_36h: {
    id: "medevac_36h",
    name: "36h Night Aviation / CASEVAC Standby",
    defaultStartHour: 19,
    defaultDuration: 36,
    defaultRoute: "route_valley",
    defaultTarget: "obj_charlie",
    summary: "Rotary-wing night-vision sortie windows with austere landing zones, whole-body vibration, and alert cycling.",
    phases: [
      { name: "Crew Brief & Pre-Flight", startPct: 0.0, endPct: 0.12, tempo: 0.85, peakRegion: "DLPFC" },
      { name: "Night-1 Lift Window", startPct: 0.12, endPct: 0.42, tempo: 1.35, peakRegion: "OCC" },
      { name: "Day Alert Hold", startPct: 0.42, endPct: 0.68, tempo: 0.8, peakRegion: "ARAS" },
      { name: "Night-2 Austere Lift", startPct: 0.68, endPct: 1.0, tempo: 1.45, peakRegion: "PPC" }
    ]
  },
  convoy_escort_24h: {
    id: "convoy_escort_24h",
    name: "24h Mechanized Convoy & Route Security",
    defaultStartHour: 6,
    defaultDuration: 24,
    defaultRoute: "route_valley",
    defaultTarget: "obj_charlie",
    summary: "Sustained mounted escort with monotony-driven vigilance drops, IED scanning, and checkpoint handoffs.",
    phases: [
      { name: "SP Staging & Comms Check", startPct: 0.0, endPct: 0.14, tempo: 0.8, peakRegion: "DLPFC" },
      { name: "Main MSR Transit", startPct: 0.14, endPct: 0.52, tempo: 1.15, peakRegion: "OCC" },
      { name: "Chokepoint & Bridge Security", startPct: 0.52, endPct: 0.8, tempo: 1.4, peakRegion: "ACC" },
      { name: "RP Handover & Recovery", startPct: 0.8, endPct: 1.0, tempo: 0.9, peakRegion: "ARAS" }
    ]
  },
  recon_patrol_36h: {
    id: "recon_patrol_36h",
    name: "36h Long-Range Recon Patrol (LRRP)",
    defaultStartHour: 21,
    defaultDuration: 36,
    defaultRoute: "route_ridge",
    defaultTarget: "obj_alpha",
    summary: "Small-team dismounted stealth patrol with heavy ruck carriage, austere navigation, and nocturnal surveillance.",
    phases: [
      { name: "Night Infiltration", startPct: 0.0, endPct: 0.28, tempo: 1.25, peakRegion: "PMASMA" },
      { name: "Hide Site / Daylight Obs", startPct: 0.28, endPct: 0.58, tempo: 0.95, peakRegion: "OCC" },
      { name: "Target Recon & Reporting", startPct: 0.58, endPct: 0.82, tempo: 1.35, peakRegion: "PPC" },
      { name: "Linkup & Exfil", startPct: 0.82, endPct: 1.0, tempo: 1.1, peakRegion: "ARAS" }
    ]
  }
};

export const TERRAIN_TYPES = {
  temperate_woodland: {
    id: "temperate_woodland",
    name: "Temperate Ridge / Woodland",
    fatigueMod: 0,
    tempoMult: 1.0,
    primaryStress: "PPC",
    mapTint: "#0d1724",
    contourColor: "#1b3048",
    note: "Standard rolling terrain with moderate cover."
  },
  mountain_altitude: {
    id: "mountain_altitude",
    name: "High-Altitude Mountain (>2,500m)",
    fatigueMod: 7,
    tempoMult: 1.1,
    primaryStress: "ARAS",
    mapTint: "#101a2a",
    contourColor: "#2d4563",
    note: "Reduced oxygen & steep climbs accelerate physical and sleep-arousal fatigue (USARIEM altitude model)."
  },
  arid_desert: {
    id: "arid_desert",
    name: "Arid Desert / Open Basin",
    fatigueMod: 5,
    tempoMult: 1.06,
    primaryStress: "OCC",
    mapTint: "#1b1812",
    contourColor: "#423724",
    note: "Open sightlines, solar glare, and dehydration pressure strain vision and endurance."
  },
  dense_urban: {
    id: "dense_urban",
    name: "Dense Urban / Subterranean",
    fatigueMod: 8,
    tempoMult: 1.12,
    primaryStress: "DLPFC",
    mapTint: "#131722",
    contourColor: "#334155",
    note: "360° vertical threat geometry rapidly saturates decision and spatial working memory."
  },
  jungle_swamp: {
    id: "jungle_swamp",
    name: "Dense Jungle / Wet Canopy",
    fatigueMod: 6,
    tempoMult: 1.08,
    primaryStress: "PMASMA",
    mapTint: "#0d1b17",
    contourColor: "#1f4236",
    note: "High humidity, tight visibility, and heavy footing elevate thermal-motor and spatial load."
  }
};

export const WEATHER_CONDITIONS = {
  clear_night: {
    id: "clear_night",
    name: "Clear / Moderate Temp (18°C)",
    shortLabel: "CLEAR",
    fatigueMod: 0,
    tempoMult: 1.0,
    primaryStress: "OCC",
    note: "Optimal visibility and neutral thermal load."
  },
  extreme_heat: {
    id: "extreme_heat",
    name: "Extreme Heat (>38°C / 100°F)",
    shortLabel: "HEAT >38°C",
    fatigueMod: 9,
    tempoMult: 1.12,
    primaryStress: "PMASMA",
    note: "High core-temperature rise degrades motor control and decision endurance (USARIEM thermal strain)."
  },
  freezing_cold: {
    id: "freezing_cold",
    name: "Sub-Freezing Cold / Snow (-8°C)",
    shortLabel: "FREEZE -8°C",
    fatigueMod: 6,
    tempoMult: 1.07,
    primaryStress: "PMASMA",
    note: "Cold exposure reduces fine-motor dexterity and increases caloric/sleep exhaustion."
  },
  heavy_rain_fog: {
    id: "heavy_rain_fog",
    name: "Heavy Rain / Low-Vis Fog",
    shortLabel: "RAIN / FOG",
    fatigueMod: 7,
    tempoMult: 1.08,
    primaryStress: "OCC",
    note: "Degraded NVG/thermal contrast heavily increases visual and spatial orientation strain."
  },
  sandstorm_wind: {
    id: "sandstorm_wind",
    name: "High Winds / Dust Storm",
    shortLabel: "DUST STORM",
    fatigueMod: 8,
    tempoMult: 1.1,
    primaryStress: "ACC",
    note: "Sensory noise and dust occlusion drive acute visual and conflict-monitoring stress."
  }
};

export const MISSION_OBSTACLES = [
  {
    id: "ied_mines",
    badge: "IED",
    name: "IED / Minefield Threat",
    fatigueMod: 7,
    tempoMult: 1.07,
    primaryStress: "ACC",
    routePct: 0.36,
    note: "Constant ground scanning raises stress and focus fatigue."
  },
  {
    id: "ew_jamming",
    badge: "JAMMING",
    name: "GPS / Radio Jamming",
    fatigueMod: 6,
    tempoMult: 1.05,
    primaryStress: "PPC",
    routePct: 0.52,
    note: "Forces manual map-and-compass nav and offline data saving."
  },
  {
    id: "water_crossing",
    badge: "RIVER",
    name: "River Crossing",
    fatigueMod: 5,
    tempoMult: 1.04,
    primaryStress: "PMASMA",
    routePct: 0.44,
    note: "Heavy physical effort and coordination pinch point."
  },
  {
    id: "cbrn_mopp",
    badge: "MOPP-4",
    name: "Chemical / MOPP-4 Gear",
    fatigueMod: 10,
    tempoMult: 1.14,
    primaryStress: "PMASMA",
    routePct: 0.64,
    note: "Protective mask and suit sharply increase heat stress and tunnel vision."
  },
  {
    id: "drone_swarm",
    badge: "DRONES",
    name: "Enemy Drone Threat",
    fatigueMod: 7,
    tempoMult: 1.08,
    primaryStress: "OCC",
    routePct: 0.72,
    note: "Constant sky-scanning heavily tires eyes and attention."
  }
];

export const DEFAULT_SAVED_SIMULATIONS = [
  {
    id: "sim-coa-ridge-prep",
    name: "COA-1: Night Ridge Raid (Prepared)",
    unit_id: "ALPHA-1",
    peak_unmit: 84,
    peak_mit: 49,
    updated_at: "2026-11-27T14:00:00Z",
    config: {
      unitId: "ALPHA-1",
      templateId: "night_raid_24h",
      routeId: "route_ridge",
      formationId: "echelon",
      targetId: "obj_bravo",
      objectiveLabel: "OBJ VIPER (Relay)",
      terrainId: "temperate_woodland",
      weatherId: "clear_night",
      obstacles: ["ew_jamming"],
      startHour: 20,
      duration: 24,
      activePrep: ["sleep_banking", "thermal_preload", "caffeine_2balert", "watch_naps", "autonomy_offload"]
    }
  },
  {
    id: "sim-coa-urban-heat",
    name: "COA-2: High-Heat Urban Assault (Unprepared)",
    unit_id: "BRAVO-2",
    peak_unmit: 99,
    peak_mit: 99,
    updated_at: "2026-11-27T14:05:00Z",
    config: {
      unitId: "BRAVO-2",
      templateId: "urban_mout_18h",
      routeId: "route_urban",
      formationId: "line",
      targetId: "obj_bravo",
      objectiveLabel: "OBJ VIPER (East Block)",
      terrainId: "dense_urban",
      weatherId: "extreme_heat",
      obstacles: ["ied_mines", "drone_swarm"],
      startHour: 4,
      duration: 18,
      activePrep: []
    }
  }
];

export const TACTICAL_ROUTES = {
  route_ridge: {
    id: "route_ridge",
    name: "North Ridge Concealed Trail",
    shortName: "Ridge Trail",
    fatigueMod: 2,
    tempoMult: 1.04,
    primaryStress: "PMASMA",
    plainNote: "Better cover & lower threat stress, but steep climb raises physical/motor fatigue.",
    waypoints: [
      { x: 138, y: 318, label: "SP" },
      { x: 222, y: 174, label: "WP1" },
      { x: 374, y: 118, label: "WP2" }
    ]
  },
  route_valley: {
    id: "route_valley",
    name: "Direct River Valley / MSR",
    shortName: "River Valley",
    fatigueMod: -2,
    tempoMult: 0.96,
    primaryStress: "ACC",
    plainNote: "Fastest movement with less physical load, but open terrain raises threat vigilance.",
    waypoints: [
      { x: 138, y: 318, label: "SP" },
      { x: 316, y: 274, label: "WP1" },
      { x: 478, y: 256, label: "WP2" }
    ]
  },
  route_urban: {
    id: "route_urban",
    name: "Eastern Urban Corridor (MOUT)",
    shortName: "Urban Corridor",
    fatigueMod: 8,
    tempoMult: 1.14,
    primaryStress: "DLPFC",
    plainNote: "Complex 3D urban terrain sharply increases decision, focus, and spatial fatigue.",
    waypoints: [
      { x: 138, y: 318, label: "SP" },
      { x: 382, y: 342, label: "WP1" },
      { x: 604, y: 278, label: "WP2" }
    ]
  }
};

export const TACTICAL_FORMATIONS = {
  wedge: {
    id: "wedge",
    name: "Tactical Wedge (Balanced 360°)",
    shortName: "Wedge",
    fatigueMod: 0,
    tempoMult: 1.0,
    primaryStress: "PPC",
    plainNote: "Balanced security and mental load across all soldiers.",
    offsets: [
      { dx: 0, dy: -11 },
      { dx: -11, dy: 2 },
      { dx: 11, dy: 2 },
      { dx: -19, dy: 13 },
      { dx: 19, dy: 13 }
    ]
  },
  file: {
    id: "file",
    name: "Ranger File / Column (Night Stealth)",
    shortName: "Column / File",
    fatigueMod: -3,
    tempoMult: 0.95,
    primaryStress: "OCC",
    plainNote: "Reduces trail-soldier spatial load at night, but concentrates NVG strain on point.",
    offsets: [
      { dx: 0, dy: -14 },
      { dx: 0, dy: -6 },
      { dx: 0, dy: 2 },
      { dx: 0, dy: 10 },
      { dx: 0, dy: 18 }
    ]
  },
  line: {
    id: "line",
    name: "Assault Skirmisher Line (High Contact)",
    shortName: "Assault Line",
    fatigueMod: 7,
    tempoMult: 1.12,
    primaryStress: "ACC",
    plainNote: "Maximum firepower forward, but high continuous threat stress and error-checking load.",
    offsets: [
      { dx: -20, dy: 0 },
      { dx: -10, dy: 0 },
      { dx: 0, dy: 0 },
      { dx: 10, dy: 0 },
      { dx: 20, dy: 0 }
    ]
  },
  echelon: {
    id: "echelon",
    name: "Staggered Echelon (Shared Watch)",
    shortName: "Echelon",
    fatigueMod: -5,
    tempoMult: 0.9,
    primaryStress: "PPC",
    plainNote: "Allows staggered sector handoffs and micro-breaks, lowering sustained fatigue.",
    offsets: [
      { dx: -14, dy: -10 },
      { dx: -6, dy: -3 },
      { dx: 2, dy: 4 },
      { dx: 10, dy: 11 },
      { dx: 18, dy: 18 }
    ]
  }
};

export const MISSION_TARGETS = {
  obj_alpha: {
    id: "obj_alpha",
    code: "OBJ HAWK",
    name: "OBJ HAWK (North Ridge Comms Relay)",
    mgrs: "18S UJ 452 836",
    x: 504,
    y: 114,
    exfil: { x: 760, y: 112 },
    fatigueMod: 3,
    primaryStress: "OCC",
    plainNote: "High-altitude nocturnal target; elevated NVG/visual strain & cold exposure."
  },
  obj_bravo: {
    id: "obj_bravo",
    code: "OBJ VIPER",
    name: "OBJ VIPER (Eastern Urban Compound)",
    mgrs: "18S UJ 479 828",
    x: 686,
    y: 182,
    exfil: { x: 816, y: 298 },
    fatigueMod: 7,
    primaryStress: "DLPFC",
    plainNote: "Dense multi-building objective; spikes decision-making and target-ID workload."
  },
  obj_charlie: {
    id: "obj_charlie",
    code: "OBJ CONDOR",
    name: "OBJ CONDOR (South River Bridge / LZ)",
    mgrs: "18S UJ 468 784",
    x: 642,
    y: 344,
    exfil: { x: 814, y: 368 },
    fatigueMod: 1,
    primaryStress: "PPC",
    plainNote: "Open river crossing & CASEVAC landing zone; demands 360° spatial awareness."
  }
};

export const PREP_INTERVENTIONS = [
  {
    id: "sleep_banking",
    timing: "BEFORE",
    timeTag: "H-48 to H-12",
    title: "48h Pre-Mission Sleep Banking (+2h/night)",
    plainDesc: "Give the unit 2 extra hours of protected sleep for two nights before step-off to erase existing sleep debt.",
    labRef: "USARIEM — Sleep Banking Doctrine",
    protects: ["ARAS", "DLPFC"]
  },
  {
    id: "unit_swap_reserve",
    timing: "BEFORE",
    timeTag: "H-06",
    title: "Rotate / Augment with Rested Reserve (DELTA-4)",
    plainDesc: "Swap exhausted personnel with rested reserve troops (<10h awake) before committing to high-tempo phases.",
    labRef: "Unit Readiness Doctrine",
    protects: ["ARAS", "DLPFC", "OCC"]
  },
  {
    id: "thermal_preload",
    timing: "BEFORE",
    timeTag: "H-02",
    title: "Hydration, Electrolyte & Nutrition Pre-Load",
    plainDesc: "Structured fluid + sodium-carb intake before movement to protect reaction speed and physical steadiness.",
    labRef: "USARIEM — Military Nutrition Division",
    protects: ["PMASMA"]
  },
  {
    id: "caffeine_2balert",
    timing: "DURING",
    timeTag: "Auto-Timed (Circadian Dip)",
    title: "Timed Caffeine Doses (200 mg Gum)",
    plainDesc: "Automatically scheduled 45 min before the 02:00–05:00 biological low point (with safe cutoff before final rest).",
    labRef: "USARIEM — 2B-Alert Pharmacokinetics",
    protects: ["ARAS", "DLPFC", "OCC"]
  },
  {
    id: "watch_naps",
    timing: "DURING",
    timeTag: "Every ~10–12h",
    title: "Staggered 20-Min Tactical Nap / Watch Rotations",
    plainDesc: "Rotate 25% of the unit off watch for brief 20-minute sheltered naps during lower-tempo holds to clear sleep pressure.",
    labRef: "USARIEM — Tactical Nap Countermeasures",
    protects: ["ARAS", "PPC", "OCC"]
  },
  {
    id: "autonomy_offload",
    timing: "DURING",
    timeTag: "Peak Load Phases",
    title: "Autonomy & Audio Alert Offloading",
    plainDesc: "Switch drone/map feeds to auto-alert supervisory mode and route routine warnings to audio during peak contact/NVG hours.",
    labRef: "DEVCOM ARL / AFRL 711 HPW",
    protects: ["DLPFC", "PPC", "OCC"]
  }
];

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

export function formatClockHour(hour24) {
  const h = ((Math.floor(hour24) % 24) + 24) % 24;
  return `${String(h).padStart(2, "0")}:00`;
}

function getPhaseAt(template, hour, duration) {
  const pct = duration > 0 ? hour / duration : 0;
  return (
    template.phases.find((p) => pct >= p.startPct && pct <= p.endPct) ||
    template.phases[template.phases.length - 1]
  );
}

/**
 * Builds the full waypoint polyline (SP -> WP1 -> WP2 -> Target OBJ -> Exfil)
 * and provides smooth distance-normalized interpolation along the route.
 */
export function buildMissionPathPoints(routeId, targetId) {
  const route = TACTICAL_ROUTES[routeId] || TACTICAL_ROUTES.route_ridge;
  const target = MISSION_TARGETS[targetId] || MISSION_TARGETS.obj_bravo;
  return [
    ...route.waypoints,
    { x: target.x, y: target.y, label: target.code, isTarget: true },
    { x: target.exfil.x, y: target.exfil.y, label: "EXFIL", isExfil: true }
  ];
}

export function interpolateAlongPath(points, pct) {
  const t = clamp(pct, 0, 1);
  if (!points.length) return { x: 150, y: 200 };
  if (points.length === 1 || t === 0) return { x: points[0].x, y: points[0].y };
  if (t === 1) return { x: points[points.length - 1].x, y: points[points.length - 1].y };

  const segs = [];
  let totalLen = 0;
  for (let i = 0; i < points.length - 1; i++) {
    const dx = points[i + 1].x - points[i].x;
    const dy = points[i + 1].y - points[i].y;
    const len = Math.hypot(dx, dy);
    segs.push({ a: points[i], b: points[i + 1], len });
    totalLen += len;
  }

  let targetDist = t * totalLen;
  for (const seg of segs) {
    if (targetDist <= seg.len || seg.len === 0) {
      const ratio = seg.len > 0 ? targetDist / seg.len : 0;
      return {
        x: seg.a.x + (seg.b.x - seg.a.x) * ratio,
        y: seg.a.y + (seg.b.y - seg.a.y) * ratio
      };
    }
    targetDist -= seg.len;
  }
  return { x: points[points.length - 1].x, y: points[points.length - 1].y };
}

/**
 * Runs a Two-Process (Homeostatic Process S + Circadian Process C) hour-by-hour forecast
 * incorporating tactical Route, Formation, Target, and Pre-/In-Mission Countermeasures,
 * plus individual soldier projections for mission walkthroughs.
 */
export function simulateMissionForecast({
  templateId,
  startHour,
  duration,
  unitSoldiers,
  activePrepIds,
  routeId = "route_ridge",
  formationId = "wedge",
  targetId = "obj_bravo",
  objectiveLabel = "",
  terrainId = "temperate_woodland",
  weatherId = "clear_night",
  obstacleIds = []
}) {
  const template = MISSION_TEMPLATES[templateId] || MISSION_TEMPLATES.night_raid_24h;
  const route = TACTICAL_ROUTES[routeId] || TACTICAL_ROUTES.route_ridge;
  const formation = TACTICAL_FORMATIONS[formationId] || TACTICAL_FORMATIONS.wedge;
  const baseTarget = MISSION_TARGETS[targetId] || MISSION_TARGETS.obj_bravo;
  const customObj = String(objectiveLabel || "").trim();
  const target = customObj ? { ...baseTarget, code: customObj.toUpperCase().slice(0, 18), name: customObj } : baseTarget;
  const terrain = TERRAIN_TYPES[terrainId] || TERRAIN_TYPES.temperate_woodland;
  const weather = WEATHER_CONDITIONS[weatherId] || WEATHER_CONDITIONS.clear_night;
  const activeObstacles = MISSION_OBSTACLES.filter((o) => (obstacleIds || []).includes(o.id));
  const prep = new Set(activePrepIds || []);

  // Combined Tactical + Environmental + Obstacle Course-of-Action (COA) load modifiers
  const obstacleFatigue = activeObstacles.reduce((sum, o) => sum + o.fatigueMod, 0);
  const obstacleTempo = activeObstacles.reduce((prod, o) => prod * o.tempoMult, 1.0);
  const coaBaseOffset =
    route.fatigueMod + formation.fatigueMod + target.fatigueMod + terrain.fatigueMod + weather.fatigueMod + obstacleFatigue;
  const coaTempoMult = Math.min(
    1.55,
    route.tempoMult * formation.tempoMult * terrain.tempoMult * weather.tempoMult * obstacleTempo
  );

  const avgAwake = unitSoldiers.length
    ? unitSoldiers.reduce((s, m) => s + m.hoursAwake, 0) / unitSoldiers.length
    : 16;
  const avgSleep = unitSoldiers.length
    ? unitSoldiers.reduce((s, m) => s + m.sleepLast24h, 0) / unitSoldiers.length
    : 5.2;

  const baseSleepDeficit = Math.max(0, 7.5 - avgSleep);
  const startFatigueUnmit = clamp(avgAwake * 1.45 + baseSleepDeficit * 6.2 + coaBaseOffset * 0.45, 16, 80);

  let mitStartAwake = avgAwake;
  let mitSleepDeficit = baseSleepDeficit;
  if (prep.has("unit_swap_reserve")) {
    mitStartAwake = Math.min(mitStartAwake, 8.5);
    mitSleepDeficit = Math.min(mitSleepDeficit, 0.4);
  }
  if (prep.has("sleep_banking")) {
    mitSleepDeficit = Math.max(0, mitSleepDeficit - 2.2);
    mitStartAwake = Math.max(4, mitStartAwake - 3.5);
  }
  const thermalBonus = prep.has("thermal_preload") ? 4.5 : 0;
  const startFatigueMit =
    prep.size === 0
      ? startFatigueUnmit
      : clamp(mitStartAwake * 1.45 + mitSleepDeficit * 6.2 + coaBaseOffset * 0.45 - thermalBonus, 12, 80);

  // Auto-schedule optimal in-mission caffeine, nap, and autonomy offload events
  const scheduledEvents = [];
  const caffeineHours = [];
  const napHours = [];

  if (prep.has("caffeine_2balert")) {
    let lastCaf = -10;
    for (let h = 2; h <= duration - 4; h++) {
      const clock = (startHour + h) % 24;
      const isPreTrough = clock === 1 || clock === 2;
      const isLongStretch = h - lastCaf >= 11 && h >= 8;
      if ((isPreTrough || isLongStretch) && h - lastCaf >= 8) {
        caffeineHours.push(h);
        lastCaf = h;
        scheduledEvents.push({
          hour: h,
          clock: formatClockHour(startHour + h),
          type: "CAFFEINE",
          badge: "CAF",
          title: "200 mg Timed Caffeine Dose",
          detail: `Administer ahead of ${formatClockHour(startHour + h + 2)} alertness dip (USARIEM 2B-Alert window).`,
          region: "ARAS"
        });
      }
    }
  }

  if (prep.has("watch_naps")) {
    for (let h = 9; h <= duration - 3; h += 11) {
      napHours.push(h);
      scheduledEvents.push({
        hour: h,
        clock: formatClockHour(startHour + h),
        type: "NAP",
        badge: "NAP",
        title: "Staggered 20-Min Tactical Nap Rotation",
        detail: "Rotate 25% of personnel into protected rest to discharge homeostatic sleep debt.",
        region: "ARAS"
      });
    }
  }

  if (prep.has("autonomy_offload")) {
    const peakPhase = [...template.phases].sort((a, b) => b.tempo - a.tempo)[0];
    const peakH = Math.max(1, Math.round(peakPhase.startPct * duration));
    scheduledEvents.push({
      hour: peakH,
      clock: formatClockHour(startHour + peakH),
      type: "OFFLOAD",
      badge: "AUTO",
      title: `Engage Autonomy & Audio Offload (${peakPhase.name})`,
      detail: "Shift map/UAS feeds to supervisory alerts & audio cueing to protect decision and visual bandwidth.",
      region: target.primaryStress || peakPhase.peakRegion
    });
  }

  const timeline = [];
  let accumUnmit = 0;
  let accumMit = 0;

  for (let h = 0; h <= duration; h++) {
    const clock = (startHour + h) % 24;
    const phase = getPhaseAt(template, h, duration);
    const pct = duration > 0 ? h / duration : 0;

    // Peak regional strain blends phase, route, and target emphasis near objective contact
    const activePeakRegion =
      pct >= 0.45 && pct <= 0.78
        ? target.primaryStress
        : pct >= 0.15 && pct < 0.45
          ? route.primaryStress
          : phase.peakRegion;

    const circadianPenalty = Math.cos(((clock - 3.5) / 24) * Math.PI * 2) * 11.5;
    const inCircadianDip = clock >= 2 && clock <= 5;

    if (h > 0) {
      const hourlyLoad = (1.32 + (phase.tempo - 0.85) * 1.12) * coaTempoMult;
      accumUnmit += hourlyLoad;

      const offloadFactor = prep.has("autonomy_offload") && phase.tempo >= 1.15 ? 0.82 : 1.0;
      const bankFactor = prep.has("sleep_banking") ? 0.9 : 1.0;
      accumMit += hourlyLoad * offloadFactor * bankFactor;
    }

    let napRelief = 0;
    for (const nh of napHours) {
      const dt = h - nh;
      if (dt >= 0) {
        napRelief += 11.5 * Math.exp(-dt / 14) + 3.0;
      }
    }
    napRelief = Math.min(22, napRelief);

    let cafBoost = 0;
    for (const ch of caffeineHours) {
      const dt = h - ch;
      if (dt >= 0 && dt <= 6) {
        cafBoost += 11.5 * Math.sin(((dt + 0.5) / 6.5) * Math.PI);
      }
    }

    const autonomyInstant = prep.has("autonomy_offload") && phase.tempo >= 1.15 ? 5.0 : 0;
    const circMitScale = prep.has("sleep_banking") ? 0.86 : 1.0;
    const contactBump = pct >= 0.48 && pct <= 0.72 ? coaBaseOffset * 0.45 : 0;

    const unmitScore = Math.round(clamp(startFatigueUnmit + accumUnmit + circadianPenalty + contactBump, 12, 99));
    const mitScore =
      prep.size === 0
        ? unmitScore
        : Math.round(
            clamp(
              startFatigueMit + accumMit + circadianPenalty * circMitScale + contactBump * 0.8 - napRelief - cafBoost - autonomyInstant,
              14,
              98
            )
          );

    // Individual soldier projections for mission rehearsal walkthrough
    const soldiersAtHour = unitSoldiers.map((m, idx) => {
      const personalDelta =
        (m.hoursAwake - avgAwake) * 1.15 +
        (avgSleep - m.sleepLast24h) * 4.5 +
        (formation.id === "file" && idx === 1 ? 7 : 0); // Point/RTO takes extra load in column file
      const effectiveDelta = prep.has("unit_swap_reserve") ? personalDelta * 0.25 : personalDelta;
      const sUnmit = Math.round(clamp(unmitScore + personalDelta, 12, 99));
      const sMit = Math.round(clamp(mitScore + effectiveDelta, 12, 99));

      // Soldier's dominant strained region at this mission hour
      const profile = m.stressorProfile || {};
      const candidateRegions = [activePeakRegion, route.primaryStress, target.primaryStress, "DLPFC", "OCC", "PPC", "ACC"];
      let bestRegion = activePeakRegion;
      let bestWeight = -1;
      for (const r of candidateRegions) {
        const w = (profile[r] || 1.0) + (r === activePeakRegion ? 0.18 : 0);
        if (w > bestWeight) {
          bestWeight = w;
          bestRegion = r;
        }
      }

      return {
        id: m.id,
        callsign: m.callsign,
        rank: m.rank,
        role: m.role,
        unmitigated: sUnmit,
        mitigated: sMit,
        tier: getTier(sMit),
        peakRegion: bestRegion
      };
    });

    timeline.push({
      hour: h,
      clockHour: clock,
      clockLabel: formatClockHour(clock),
      phaseName: phase.name,
      peakRegion: activePeakRegion,
      inCircadianDip,
      unmitigated: unmitScore,
      mitigated: mitScore,
      soldiers: soldiersAtHour
    });
  }

  const peakUnmitPoint = [...timeline].sort((a, b) => b.unmitigated - a.unmitigated)[0];
  const peakMitPoint = [...timeline].sort((a, b) => b.mitigated - a.mitigated)[0];
  const firstCritUnmit = timeline.find((t) => t.unmitigated >= 72) || null;
  const firstCritMit = timeline.find((t) => t.mitigated >= 72) || null;
  const hoursCritUnmit = timeline.filter((t) => t.unmitigated >= 72).length;
  const hoursCritMit = timeline.filter((t) => t.mitigated >= 72).length;

  const checklist = [];
  if (prep.has("sleep_banking")) {
    checklist.push({
      when: "H-48 to H-12 (Before)",
      timing: "BEFORE",
      title: "48h Pre-Mission Sleep Banking (+2h/night)",
      detail: "Protect 8.5–9h sleep windows two nights prior to build cognitive reserve.",
      region: "ARAS"
    });
  }
  if (prep.has("unit_swap_reserve")) {
    checklist.push({
      when: "H-06 (Before)",
      timing: "BEFORE",
      title: "Rotate / Augment with Rested Reserve",
      detail: "Replace high-fatigue operators with rested DELTA-4 personnel prior to step-off.",
      region: "DLPFC"
    });
  }
  if (prep.has("thermal_preload")) {
    checklist.push({
      when: "H-02 (Before)",
      timing: "BEFORE",
      title: "Hydration & Electrolyte Pre-Load",
      detail: "500 mL electrolyte bolus + balanced carbs to stabilize physical/motor endurance.",
      region: "PMASMA"
    });
  }
  for (const ev of scheduledEvents.sort((a, b) => a.hour - b.hour)) {
    checklist.push({
      when: `H+${String(ev.hour).padStart(2, "0")} (${ev.clock})`,
      timing: "DURING",
      title: ev.title,
      detail: ev.detail,
      region: ev.region
    });
  }

  return {
    template,
    route,
    formation,
    target,
    terrain,
    weather,
    obstacles: activeObstacles,
    startHour,
    duration,
    pathPoints: buildMissionPathPoints(route.id, target.id).map((p) =>
      p.isTarget ? { ...p, label: target.code } : p
    ),
    timeline,
    scheduledEvents,
    checklist,
    stats: {
      peakUnmit: peakUnmitPoint.unmitigated,
      peakUnmitHour: peakUnmitPoint.hour,
      peakUnmitClock: peakUnmitPoint.clockLabel,
      peakUnmitPhase: peakUnmitPoint.phaseName,
      peakUnmitRegion: peakUnmitPoint.peakRegion,
      peakMit: peakMitPoint.mitigated,
      peakMitHour: peakMitPoint.hour,
      peakMitClock: peakMitPoint.clockLabel,
      firstCritUnmit,
      firstCritMit,
      hoursCritUnmit,
      hoursCritMit,
      peakReduction: Math.max(0, peakUnmitPoint.unmitigated - peakMitPoint.mitigated)
    }
  };
}

/**
 * Renders the Interactive Mission Route & Rehearsal Map SVG:
 *  - Clickable alternate Routes (North Ridge, River Valley, Urban Corridor)
 *  - Clickable Objectives (OBJ HAWK, OBJ VIPER, OBJ CONDOR)
 *  - Color-coded fatigue segments along the chosen route (updates live as prep/COA changes)
 *  - Intervention pins (CAF / NAP / AUTO) placed right on the terrain along the route
 *  - Animated Tactical Formation Marker moving along the route at currentHour
 */
export function renderMissionRouteMapSvg(container, forecast, options, callbacks) {
  const { currentHour = 0, viewMode = "commander", unitName = "ALPHA-1" } = options;
  const { timeline, duration, route, formation, target, terrain, weather, obstacles = [], pathPoints, scheduledEvents } = forecast;
  const isCmd = viewMode === "commander";

  const curPoint = timeline[clamp(currentHour, 0, timeline.length - 1)] || timeline[0];
  const curPct = duration > 0 ? curPoint.hour / duration : 0;
  const unitPos = interpolateAlongPath(pathPoints, curPct);
  const unitColor = getTierColor(curPoint.mitigated);

  // Draw faint clickable alternate routes
  const alternateRoutesSvg = Object.values(TACTICAL_ROUTES)
    .filter((r) => r.id !== route.id)
    .map((alt) => {
      const pts = buildMissionPathPoints(alt.id, target.id);
      const d = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
      const mid = pts[1];
      return `
        <g class="route-alt-group" data-select-route="${alt.id}">
          <path d="${d}" fill="none" stroke="rgba(148, 163, 184, 0.28)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" opacity="0.25"/>
          <path d="${d}" fill="none" stroke="#64748b" stroke-width="1.8" stroke-dasharray="6 5" stroke-linejoin="round" opacity="0.65"/>
          <rect x="${mid.x - 42}" y="${mid.y - 10}" width="84" height="16" rx="4" fill="#08111c" fill-opacity="0.88" stroke="#334a66" stroke-width="0.9"/>
          <text x="${mid.x}" y="${mid.y + 1}" text-anchor="middle" fill="#94a3b8" font-size="8.5" font-family="monospace">${alt.shortName}</text>
          <title>Click to switch to ${alt.name}: ${alt.plainNote}</title>
        </g>
      `;
    })
    .join("");

  // Draw active route segmented into 16 color-coded fatigue legs reflecting predicted fatigue along terrain
  const segCount = 16;
  const activeRouteSegments = [];
  for (let i = 0; i < segCount; i++) {
    const t0 = i / segCount;
    const t1 = (i + 1) / segCount;
    const p0 = interpolateAlongPath(pathPoints, t0);
    const p1 = interpolateAlongPath(pathPoints, t1);
    const hIdx = Math.min(timeline.length - 1, Math.round(((t0 + t1) / 2) * duration));
    const segScore = timeline[hIdx].mitigated;
    const segColor = getTierColor(segScore);
    const isCompleted = t1 <= curPct + 0.01;
    activeRouteSegments.push(`
      <line x1="${p0.x.toFixed(1)}" y1="${p0.y.toFixed(1)}" x2="${p1.x.toFixed(1)}" y2="${p1.y.toFixed(1)}"
            stroke="${segColor}" stroke-width="${isCompleted ? 5.2 : 3.6}" stroke-linecap="round"
            opacity="${isCompleted ? 0.96 : 0.62}"/>
    `);
  }

  // Waypoint dots along active route (SP, WP1, WP2, EXFIL)
  const waypointNodes = pathPoints
    .filter((p) => !p.isTarget)
    .map((p) => {
      const fill = p.isExfil ? "#10b981" : "#38bdf8";
      return `
        <g transform="translate(${p.x}, ${p.y})" pointer-events="none">
          <circle cx="0" cy="0" r="5" fill="#08101a" stroke="${fill}" stroke-width="2"/>
          <rect x="-22" y="9" width="44" height="14" rx="3" fill="#08101a" fill-opacity="0.88" stroke="${fill}" stroke-width="0.7"/>
          <text x="0" y="19" text-anchor="middle" fill="#e2e8f0" font-size="8.2" font-weight="700" font-family="monospace">${p.label}</text>
        </g>
      `;
    })
    .join("");

  // Clickable Objectives (OBJ HAWK, OBJ VIPER, OBJ CONDOR — showing custom label on active objective)
  const targetNodes = Object.values(MISSION_TARGETS)
    .map((obj) => {
      const active = obj.id === target.id;
      const stroke = active ? "#ef4444" : "#64748b";
      const displayCode = active ? target.code : obj.code;
      const boxW = Math.max(76, displayCode.length * 6.4 + 14);
      return `
        <g class="route-target-node ${active ? "is-active" : ""}" data-select-target="${obj.id}" transform="translate(${obj.x}, ${obj.y})">
          ${active ? `<circle cx="0" cy="0" r="24" fill="#ef4444" opacity="0.14"/><circle cx="0" cy="0" r="18" fill="none" stroke="#ef4444" stroke-width="1.3" stroke-dasharray="4 3" class="map-pulse-ring"/>` : ""}
          <polygon points="0,-11 11,0 0,11 -11,0" fill="#160c12" stroke="${stroke}" stroke-width="${active ? 2.2 : 1.4}"/>
          <circle cx="0" cy="0" r="3" fill="${stroke}"/>
          <rect x="${(-boxW / 2).toFixed(1)}" y="-27" width="${boxW.toFixed(1)}" height="15" rx="3" fill="#08101a" fill-opacity="0.92" stroke="${stroke}" stroke-width="${active ? 1 : 0.7}"/>
          <text x="0" y="-17" text-anchor="middle" fill="${active ? "#fca5a5" : "#94a3b8"}" font-size="8.5" font-weight="700" font-family="monospace">${displayCode}</text>
          <title>Click to set objective to ${obj.name}: ${obj.plainNote}</title>
        </g>
      `;
    })
    .join("");

  // Plotted Tactical Obstacles / Hazard Triangles along the active route
  const obstacleMarkers = obstacles
    .map((obs, idx) => {
      const pos = interpolateAlongPath(pathPoints, obs.routePct);
      const yOffset = idx % 2 === 0 ? 18 : -22;
      return `
        <g transform="translate(${pos.x.toFixed(1)}, ${(pos.y + yOffset).toFixed(1)})" pointer-events="none">
          <polygon points="0,-9 9,7 -9,7" fill="#2a1608" stroke="#f59e0b" stroke-width="1.4"/>
          <text x="0" y="4.5" text-anchor="middle" fill="#fbbf24" font-size="8.5" font-weight="800">!</text>
          <rect x="11" y="-7" width="${obs.badge.length * 6 + 10}" height="14" rx="3" fill="#181006" fill-opacity="0.92" stroke="#f59e0b" stroke-width="0.8"/>
          <text x="${11 + (obs.badge.length * 6 + 10) / 2}" y="2.5" text-anchor="middle" fill="#fcd34d" font-size="7.5" font-weight="700" font-family="monospace">${obs.badge}</text>
        </g>
      `;
    })
    .join("");

  // Terrain-pinned Scheduled Intervention Markers (CAF / NAP / AUTO)
  const terrainPins = scheduledEvents
    .map((ev) => {
      const pct = duration > 0 ? ev.hour / duration : 0;
      const pos = interpolateAlongPath(pathPoints, pct);
      const pinColor = ev.type === "CAFFEINE" ? "#38bdf8" : ev.type === "NAP" ? "#10b981" : "#a78bfa";
      return `
        <g transform="translate(${pos.x.toFixed(1)}, ${(pos.y - 16).toFixed(1)})" pointer-events="none">
          <rect x="-17" y="-12" width="34" height="14" rx="3" fill="#08101a" fill-opacity="0.92" stroke="${pinColor}" stroke-width="1"/>
          <text x="0" y="-2.5" text-anchor="middle" fill="${pinColor}" font-size="7.8" font-weight="700" font-family="monospace">${ev.badge}</text>
          <line x1="0" y1="2" x2="0" y2="12" stroke="${pinColor}" stroke-width="1"/>
        </g>
      `;
    })
    .join("");

  // Live Animated Tactical Formation Cluster at currentHour
  const formationDots = formation.offsets
    .map(
      (o, idx) => `
        <circle cx="${o.dx}" cy="${o.dy}" r="${idx === 0 ? 4.2 : 3.3}" fill="${unitColor}" stroke="#060c14" stroke-width="1.3"/>
      `
    )
    .join("");

  const terrainShort = (terrain ? terrain.name.split("/")[0].replace(/\s*\([^)]*\)/g, "").trim() : "TEMPERATE").toUpperCase();
  const envHudText = `${terrainShort} · ${weather ? weather.shortLabel : "CLEAR"}${obstacles.length ? ` · ${obstacles.length} HAZ` : ""}`;
  const envHudW = Math.max(210, Math.round(envHudText.length * 6.0 + 24));
  const envHudX = 904 - envHudW;

  const curStatusText = isCmd ? getPlainTierLabel(getTier(curPoint.mitigated)) : getTier(curPoint.mitigated);

  container.innerHTML = `
    <svg class="tac-map-svg" viewBox="0 0 920 420" role="img" aria-label="Interactive Mission Route and Formation Fatigue Map">
      <defs>
        <radialGradient id="planMapBg" cx="50%" cy="50%" r="72%">
          <stop offset="0%" stop-color="${terrain ? terrain.mapTint : "#0d1724"}"/>
          <stop offset="100%" stop-color="#060b12"/>
        </radialGradient>
        <pattern id="planGrid" width="46" height="42" patternUnits="userSpaceOnUse">
          <path d="M 46 0 L 0 0 0 42" fill="none" stroke="rgba(56, 189, 248, 0.055)" stroke-width="0.8"/>
        </pattern>
      </defs>

      <rect x="0" y="0" width="920" height="420" rx="8" fill="url(#planMapBg)"/>
      <rect x="0" y="0" width="920" height="420" rx="8" fill="url(#planGrid)"/>

      <!-- Terrain Contours & Features (tinted by selected terrain environment) -->
      <g fill="none" stroke="${terrain ? terrain.contourColor : "#1b3048"}" stroke-width="1.15" opacity="0.72" pointer-events="none">
        <path d="M 90 175 C 180 95, 290 70, 415 92 C 520 110, 625 78, 790 128"/>
        <path d="M 135 196 C 215 122, 315 100, 408 118 C 495 135, 608 110, 745 150"/>
        <text x="320" y="88" fill="#3b5b7c" font-size="8.5" font-family="monospace">NORTH RIDGE (420m)</text>

        <path d="M 595 125 L 735 125 L 748 222 L 585 222 Z" stroke="#26405e" stroke-dasharray="4 3" fill="rgba(56, 189, 248, 0.025)"/>
        <text x="665" y="117" text-anchor="middle" fill="#3b5b7c" font-size="8.5" font-family="monospace">URBAN CORRIDOR (MOUT)</text>

        <path d="M 75 340 C 210 285, 360 315, 515 284 C 660 256, 780 294, 880 264"/>
      </g>

      <!-- River -->
      <path d="M 0 255 C 115 245, 185 215, 290 232 C 405 252, 495 200, 620 228 C 725 252, 825 222, 920 245"
            fill="none" stroke="rgba(56, 189, 248, 0.2)" stroke-width="5" stroke-linecap="round" pointer-events="none"/>
      <path d="M 0 255 C 115 245, 185 215, 290 232 C 405 252, 495 200, 620 228 C 725 252, 825 222, 920 245"
            fill="none" stroke="rgba(56, 189, 248, 0.38)" stroke-width="1.1" pointer-events="none"/>

      <!-- Clickable Alternate Routes -->
      ${alternateRoutesSvg}

      <!-- Active Fatigue-Colored Mission Route -->
      <g pointer-events="none">${activeRouteSegments.join("")}</g>

      <!-- Active Route Waypoints -->
      ${waypointNodes}

      <!-- Terrain Intervention Pins -->
      ${terrainPins}

      <!-- Tactical Obstacles / Hazards -->
      ${obstacleMarkers}

      <!-- Clickable Objectives -->
      ${targetNodes}

      <!-- Environment & Weather HUD Badge (Top-Right, auto-sized) -->
      <g transform="translate(${envHudX}, 16)" pointer-events="none">
        <rect x="0" y="0" width="${envHudW}" height="24" rx="4" fill="#07101c" fill-opacity="0.9" stroke="#2c415c" stroke-width="1"/>
        <text x="${envHudW / 2}" y="15" text-anchor="middle" fill="#bae6fd" font-size="8.4" font-weight="700" font-family="monospace">${envHudText}</text>
      </g>

      <!-- Animated Tactical Formation Marker at Current Simulation Hour -->
      <g transform="translate(${unitPos.x.toFixed(1)}, ${unitPos.y.toFixed(1)})" pointer-events="none">
        <circle cx="0" cy="0" r="28" fill="${unitColor}" opacity="0.14"/>
        <circle cx="0" cy="0" r="22" fill="none" stroke="${unitColor}" stroke-width="1.5" stroke-dasharray="4 3"/>
        ${formationDots}
        <rect x="-58" y="23" width="116" height="29" rx="4" fill="#07101c" fill-opacity="0.94" stroke="${unitColor}" stroke-width="1.1"/>
        <text x="0" y="34" text-anchor="middle" fill="#f8fafc" font-size="9.5" font-weight="700" font-family="monospace">${unitName} · ${formation.shortName}</text>
        <text x="0" y="46" text-anchor="middle" fill="${unitColor}" font-size="8.5" font-weight="700" font-family="monospace">H+${curPoint.hour} (${curPoint.clockLabel}) · ${curPoint.mitigated} ${curStatusText}</text>
      </g>

      <!-- Map Interactive Hint Banner -->
      <g transform="translate(18, 394)" pointer-events="none">
        <rect x="-4" y="-13" width="415" height="22" rx="4" fill="#08101a" fill-opacity="0.88" stroke="#233247" stroke-width="1"/>
        <text x="8" y="1" fill="#cbd5e1" font-size="8.8" font-family="monospace">CLICK ANY ROUTE OR OBJECTIVE ON MAP TO TEST COURSE OF ACTION</text>
      </g>
    </svg>
  `;

  container.querySelectorAll("[data-select-route]").forEach((el) => {
    el.addEventListener("click", () => callbacks.onSelectRoute(el.getAttribute("data-select-route")));
  });
  container.querySelectorAll("[data-select-target]").forEach((el) => {
    el.addEventListener("click", () => callbacks.onSelectTarget(el.getAttribute("data-select-target")));
  });
}

/**
 * Renders the comparative SVG Mission Fatigue Forecast Chart with synced vertical playhead cursor.
 */
export function renderForecastChartSvg(container, forecast, viewMode = "commander", currentHour = 0) {
  const { timeline, template, duration, scheduledEvents } = forecast;
  const isCmd = viewMode === "commander";

  const width = 880;
  const height = 280;
  const padL = 44;
  const padR = 20;
  const padT = 38;
  const padB = 44;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const xFor = (h) => padL + (duration > 0 ? (h / duration) * plotW : 0);
  const yFor = (v) => padT + plotH - (clamp(v, 0, 100) / 100) * plotH;

  const critY = yFor(72);
  const elevY = yFor(46);

  const phaseBands = template.phases
    .map((p, idx) => {
      const x1 = padL + p.startPct * plotW;
      const x2 = padL + p.endPct * plotW;
      const w = Math.max(0, x2 - x1);
      const fill = idx % 2 === 0 ? "rgba(56, 189, 248, 0.08)" : "rgba(148, 163, 184, 0.05)";
      const regMeta = BRAIN_REGIONS[p.peakRegion];
      const regTxt = regMeta ? (isCmd ? regMeta.plainShort : regMeta.code) : p.peakRegion;
      return `
        <g pointer-events="none">
          <rect x="${x1}" y="6" width="${w}" height="24" fill="${fill}" stroke="#233247" stroke-width="0.8"/>
          <text x="${x1 + w / 2}" y="17" text-anchor="middle" fill="#e2e8f0" font-size="9.5" font-weight="700">${p.name}</text>
          <text x="${x1 + w / 2}" y="27" text-anchor="middle" fill="#94a3b8" font-size="7.8" font-family="monospace">Peak: ${regTxt}</text>
          ${idx > 0 ? `<line x1="${x1}" y1="${padT}" x2="${x1}" y2="${padT + plotH}" stroke="#233247" stroke-width="1" stroke-dasharray="3 4"/>` : ""}
        </g>
      `;
    })
    .join("");

  const circadianRects = [];
  let dipStart = null;
  for (let i = 0; i < timeline.length; i++) {
    if (timeline[i].inCircadianDip && dipStart === null) {
      dipStart = timeline[i].hour;
    } else if (!timeline[i].inCircadianDip && dipStart !== null) {
      circadianRects.push({ start: dipStart, end: timeline[i].hour });
      dipStart = null;
    }
  }
  if (dipStart !== null) circadianRects.push({ start: dipStart, end: duration });

  const circadianBands = circadianRects
    .map((r) => {
      const x1 = xFor(r.start);
      const x2 = xFor(r.end);
      const w = Math.max(8, x2 - x1);
      return `
        <g pointer-events="none">
          <rect x="${x1}" y="${padT}" width="${w}" height="${plotH}" fill="rgba(139, 92, 246, 0.12)"/>
          <text x="${x1 + w / 2}" y="${padT + plotH - 6}" text-anchor="middle" fill="#c4b5fd" font-size="8" font-family="monospace">02–05h DIP</text>
        </g>
      `;
    })
    .join("");

  const unmitPts = timeline.map((t) => `${xFor(t.hour).toFixed(1)},${yFor(t.unmitigated).toFixed(1)}`).join(" ");
  const mitPts = timeline.map((t) => `${xFor(t.hour).toFixed(1)},${yFor(t.mitigated).toFixed(1)}`).join(" ");
  const areaPts = [
    ...timeline.map((t) => `${xFor(t.hour).toFixed(1)},${yFor(t.unmitigated).toFixed(1)}`),
    ...[...timeline].reverse().map((t) => `${xFor(t.hour).toFixed(1)},${yFor(t.mitigated).toFixed(1)}`)
  ].join(" ");

  const sortedEvents = [...scheduledEvents].sort((a, b) => a.hour - b.hour);
  let lastBadgeHour = -99;
  let staggerTier = 0;
  const eventMarkers = sortedEvents
    .map((ev) => {
      const pt = timeline.find((t) => t.hour === ev.hour);
      if (!pt) return "";
      const x = xFor(ev.hour);
      const y = yFor(pt.mitigated);
      const badgeColor = ev.type === "CAFFEINE" ? "#38bdf8" : ev.type === "NAP" ? "#10b981" : "#a78bfa";
      if (ev.hour - lastBadgeHour <= 3) {
        staggerTier = (staggerTier + 1) % 3;
      } else {
        staggerTier = 0;
      }
      lastBadgeHour = ev.hour;
      const boxY = staggerTier === 0 ? -23 : staggerTier === 1 ? -40 : 10;
      const textY = boxY + 10;
      return `
        <g transform="translate(${x.toFixed(1)}, ${y.toFixed(1)})">
          <line x1="0" y1="0" x2="0" y2="${boxY < 0 ? boxY + 14 : boxY}" stroke="${badgeColor}" stroke-width="0.9" opacity="0.7"/>
          <circle cx="0" cy="0" r="4.8" fill="#08101a" stroke="${badgeColor}" stroke-width="2"/>
          <rect x="-16" y="${boxY}" width="32" height="14" rx="3" fill="#08101a" stroke="${badgeColor}" stroke-width="0.9"/>
          <text x="0" y="${textY}" text-anchor="middle" fill="${badgeColor}" font-size="8" font-weight="700" font-family="monospace">${ev.badge}</text>
          <title>H+${ev.hour} (${ev.clock}): ${ev.title} — ${ev.detail}</title>
        </g>
      `;
    })
    .join("");

  // Synced Rehearsal Playhead Line
  const curPt = timeline[clamp(currentHour, 0, timeline.length - 1)] || timeline[0];
  const playX = xFor(curPt.hour);
  const playY = yFor(curPt.mitigated);

  const step = duration <= 20 ? 3 : duration <= 30 ? 4 : 6;
  const xTicks = [];
  for (let h = 0; h <= duration; h += step) {
    const x = xFor(h);
    const clock = formatClockHour(forecast.startHour + h);
    xTicks.push(`
      <g transform="translate(${x.toFixed(1)}, ${padT + plotH})">
        <line x1="0" y1="0" x2="0" y2="5" stroke="#475569" stroke-width="1"/>
        <text x="0" y="16" text-anchor="middle" fill="#cbd5e1" font-size="9" font-weight="600" font-family="monospace">H+${h}</text>
        <text x="0" y="28" text-anchor="middle" fill="#64748b" font-size="8.2" font-family="monospace">${clock}</text>
      </g>
    `);
  }

  container.innerHTML = `
    <svg viewBox="0 0 ${width} ${height}" width="100%" height="280" role="img" aria-label="Mission Cognitive Fatigue Forecast Chart">
      ${phaseBands}
      <rect x="${padL}" y="${padT}" width="${plotW}" height="${critY - padT}" fill="rgba(239, 68, 68, 0.08)"/>
      <rect x="${padL}" y="${critY}" width="${plotW}" height="${elevY - critY}" fill="rgba(245, 158, 11, 0.045)"/>
      ${circadianBands}

      ${[0, 25, 50, 75, 100]
        .map((v) => {
          const y = yFor(v);
          return `
            <line x1="${padL}" y1="${y}" x2="${padL + plotW}" y2="${y}" stroke="#1c2a3c" stroke-width="1"/>
            <text x="${padL - 8}" y="${y + 3}" text-anchor="end" fill="#64748b" font-size="9.5" font-family="monospace">${v}</text>
          `;
        })
        .join("")}

      <line x1="${padL}" y1="${critY}" x2="${padL + plotW}" y2="${critY}" stroke="#ef4444" stroke-width="1.3" stroke-dasharray="6 4"/>
      <text x="${padL + plotW - 6}" y="${critY - 5}" text-anchor="end" fill="#f87171" font-size="9" font-weight="700" font-family="monospace">${isCmd ? "NEEDS REST THRESHOLD (72)" : "CRITICAL FATIGUE THRESHOLD (72)"}</text>

      <line x1="${padL}" y1="${elevY}" x2="${padL + plotW}" y2="${elevY}" stroke="#f59e0b" stroke-width="1" stroke-dasharray="3 4" opacity="0.75"/>
      <text x="${padL + plotW - 6}" y="${elevY - 4}" text-anchor="end" fill="#fbbf24" font-size="8.5" font-family="monospace">${isCmd ? "WATCH CLOSELY (46)" : "ELEVATED (46)"}</text>

      <polygon points="${areaPts}" fill="rgba(16, 185, 129, 0.13)"/>
      <polyline fill="none" stroke="#f87171" stroke-width="2.2" stroke-dasharray="6 4" stroke-linejoin="round" points="${unmitPts}" opacity="0.9"/>
      <polyline fill="none" stroke="#10b981" stroke-width="2.8" stroke-linejoin="round" points="${mitPts}"/>

      ${eventMarkers}

      <!-- Synced Vertical Playhead Cursor -->
      <g pointer-events="none">
        <line x1="${playX.toFixed(1)}" y1="${padT}" x2="${playX.toFixed(1)}" y2="${padT + plotH}" stroke="#38bdf8" stroke-width="1.8" opacity="0.85"/>
        <circle cx="${playX.toFixed(1)}" cy="${playY.toFixed(1)}" r="6" fill="#38bdf8" stroke="#08101a" stroke-width="2"/>
      </g>

      <line x1="${padL}" y1="${padT + plotH}" x2="${padL + plotW}" y2="${padT + plotH}" stroke="#334761" stroke-width="1"/>
      ${xTicks.join("")}
    </svg>
  `;
}
