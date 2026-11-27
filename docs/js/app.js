/**
 * SENTINEL-NEURO — Main Dashboard Application Controller
 *
 * Role-Adaptive Human Factors Interface:
 *  - Officer View (Default): Plain-English readiness status, BLUF action recommendations,
 *    simplified brain-area labels, and quick field recovery steps.
 *  - Medic / Tech View: Raw physiological biomarkers (HRV RMSSD, EEG θ/α, PERCLOS, fNIRS ΔHbO₂),
 *    10-20 helmet sensor overlay, scientific confidence intervals, and neuro-physiological mechanisms.
 */

import {
  BRAIN_REGIONS,
  INITIAL_SOLDIERS,
  INITIAL_UNITS,
  MISSION_SCENARIOS,
  REGION_ORDER,
  generateTelemetryTick,
  getPlainBiometricSummary,
  getPlainTierLabel,
  getTier,
  getTierColor
} from "./neuroModel.js";
import { StorageAdapter } from "./storageAdapter.js";
import { renderBrainMap, renderSoldierFigureSvg, renderSquadTrendSvg } from "./brainSvg.js";
import { renderTacticalUnitMap } from "./mapSvg.js";
import {
  DEFAULT_SAVED_SIMULATIONS,
  MISSION_OBSTACLES,
  MISSION_TEMPLATES,
  PREP_INTERVENTIONS,
  TERRAIN_TYPES,
  WEATHER_CONDITIONS,
  renderForecastChartSvg,
  renderMissionRouteMapSvg,
  simulateMissionForecast
} from "./missionPlanner.js";

const storage = new StorageAdapter();

const state = {
  activeView: "map",
  viewMode: "commander", // 'commander' (Officer View) | 'technical' (Medic / Tech)
  showGuide: true,
  scenarioKey: "sustained_night_ops",
  emconSilent: false,
  streaming: true,
  showOptodes: false, // Clean uncluttered brain in Officer View; auto-enabled in Medic / Tech
  showMeshOverlay: true,
  selectedUnitId: INITIAL_UNITS[0].id,
  selectedSoldierId: INITIAL_UNITS[0].soldiers[3].id,
  selectedRegionCode: "OCC",
  planner: {
    editingId: null,
    name: "Op Night Shield — Ridge COA",
    unitId: INITIAL_UNITS[0].id,
    templateId: "night_raid_24h",
    routeId: "route_ridge",
    formationId: "wedge",
    targetId: "obj_bravo",
    objectiveLabel: "",
    terrainId: "temperate_woodland",
    weatherId: "clear_night",
    obstacles: new Set(["ew_jamming"]),
    startHour: 20,
    duration: 24,
    currentHour: 0,
    playing: false,
    playTimerId: null,
    saveStatusMsg: "",
    activePrep: new Set(["sleep_banking", "caffeine_2balert", "autonomy_offload"])
  },
  emconQueue: [],
  units: INITIAL_UNITS,
  soldiers: INITIAL_SOLDIERS.map((s) => ({
    ...s,
    cumulativeDrift: 0,
    regionRelief: { DLPFC: 0, ACC: 0, PPC: 0, OCC: 0, PMASMA: 0, ARAS: 0 },
    latest: null,
    history: []
  })),
  timerId: null
};

// DOM References
const el = {
  modeCommanderBtn: document.getElementById("modeCommanderBtn"),
  modeTechnicalBtn: document.getElementById("modeTechnicalBtn"),
  guideToggleBtn: document.getElementById("guideToggleBtn"),
  officerGuideBanner: document.getElementById("officerGuideBanner"),
  dismissGuideBtn: document.getElementById("dismissGuideBtn"),

  scenarioSelect: document.getElementById("scenarioSelect"),
  emconBtn: document.getElementById("emconBtn"),
  emconDot: document.getElementById("emconDot"),
  emconBtnLabel: document.getElementById("emconBtnLabel"),
  streamToggleBtn: document.getElementById("streamToggleBtn"),
  dbModeText: document.getElementById("dbModeText"),
  unitCountPill: document.getElementById("unitCountPill"),
  selectedUnitPill: document.getElementById("selectedUnitPill"),
  selectedCallsignPill: document.getElementById("selectedCallsignPill"),
  packetCountPill: document.getElementById("packetCountPill"),

  // Map View
  meshOverlayToggle: document.getElementById("meshOverlayToggle"),
  tacticalMapContainer: document.getElementById("tacticalMapContainer"),
  mapUnitStrip: document.getElementById("mapUnitStrip"),

  // Unit Command Overview
  backToMapBtn: document.getElementById("backToMapBtn"),
  unitSwitcher: document.getElementById("unitSwitcher"),
  unitBlufBanner: document.getElementById("unitBlufBanner"),
  unitOverviewTitle: document.getElementById("unitOverviewTitle"),
  unitOverviewSub: document.getElementById("unitOverviewSub"),
  kpiReadiness: document.getElementById("kpiReadiness"),
  kpiReadinessTag: document.getElementById("kpiReadinessTag"),
  kpiUnitFoot: document.getElementById("kpiUnitFoot"),
  kpiCriticalCount: document.getElementById("kpiCriticalCount"),
  kpiElevatedCount: document.getElementById("kpiElevatedCount"),
  kpiCommsFoot: document.getElementById("kpiCommsFoot"),
  kpiBufferCount: document.getElementById("kpiBufferCount"),
  kpiPersistedCount: document.getElementById("kpiPersistedCount"),
  kpiScenarioDesc: document.getElementById("kpiScenarioDesc"),

  squadGrid: document.getElementById("squadGrid"),
  squadTrendChart: document.getElementById("squadTrendChart"),
  interventionCountBadge: document.getElementById("interventionCountBadge"),
  overviewInterventionFeed: document.getElementById("overviewInterventionFeed"),

  // Soldier Brain & Recovery
  soldierSwitcher: document.getElementById("soldierSwitcher"),
  soldierBanner: document.getElementById("soldierBanner"),
  sensorOverlayToggle: document.getElementById("sensorOverlayToggle"),
  brainSvgContainer: document.getElementById("brainSvgContainer"),
  regionPills: document.getElementById("regionPills"),
  regionDetailPanel: document.getElementById("regionDetailPanel"),
  biomarkerGrid: document.getElementById("biomarkerGrid"),

  // Mission Forecast & Prep Planner
  savedPlansCountBadge: document.getElementById("savedPlansCountBadge"),
  newPlanBtn: document.getElementById("newPlanBtn"),
  savedPlansStrip: document.getElementById("savedPlansStrip"),
  planNameInput: document.getElementById("planNameInput"),
  editingPlanBadge: document.getElementById("editingPlanBadge"),
  savePlanBtn: document.getElementById("savePlanBtn"),
  saveAsNewBtn: document.getElementById("saveAsNewBtn"),
  planUnitSelect: document.getElementById("planUnitSelect"),
  planTemplateSelect: document.getElementById("planTemplateSelect"),
  planTargetSelect: document.getElementById("planTargetSelect"),
  planObjectiveInput: document.getElementById("planObjectiveInput"),
  planTerrainSelect: document.getElementById("planTerrainSelect"),
  planWeatherSelect: document.getElementById("planWeatherSelect"),
  planRouteSelect: document.getElementById("planRouteSelect"),
  planFormationSelect: document.getElementById("planFormationSelect"),
  planStartHour: document.getElementById("planStartHour"),
  planDurationRange: document.getElementById("planDurationRange"),
  planDurationVal: document.getElementById("planDurationVal"),
  planObstacleChips: document.getElementById("planObstacleChips"),
  applyRecommendedPrepBtn: document.getElementById("applyRecommendedPrepBtn"),
  clearPrepBtn: document.getElementById("clearPrepBtn"),
  exportBriefBtn: document.getElementById("exportBriefBtn"),
  briefModal: document.getElementById("briefModal"),
  briefModalBody: document.getElementById("briefModalBody"),
  briefPrintBtn: document.getElementById("briefPrintBtn"),
  briefDownloadBtn: document.getElementById("briefDownloadBtn"),
  briefCloseBtn: document.getElementById("briefCloseBtn"),
  plannerBlufBanner: document.getElementById("plannerBlufBanner"),
  coaNoteText: document.getElementById("coaNoteText"),
  rehearsalPlayBtn: document.getElementById("rehearsalPlayBtn"),
  rehearsalPrevBtn: document.getElementById("rehearsalPrevBtn"),
  rehearsalNextBtn: document.getElementById("rehearsalNextBtn"),
  rehearsalResetBtn: document.getElementById("rehearsalResetBtn"),
  rehearsalHourBadge: document.getElementById("rehearsalHourBadge"),
  rehearsalPhaseBadge: document.getElementById("rehearsalPhaseBadge"),
  rehearsalScrubSlider: document.getElementById("rehearsalScrubSlider"),
  plannerRouteMapContainer: document.getElementById("plannerRouteMapContainer"),
  walkthroughTitle: document.getElementById("walkthroughTitle"),
  plannerWalkthroughList: document.getElementById("plannerWalkthroughList"),
  plannerChartTitle: document.getElementById("plannerChartTitle"),
  plannerChartSub: document.getElementById("plannerChartSub"),
  plannerKpiRow: document.getElementById("plannerKpiRow"),
  plannerChartContainer: document.getElementById("plannerChartContainer"),
  prepActiveCount: document.getElementById("prepActiveCount"),
  prepToggleList: document.getElementById("prepToggleList"),
  checklistCountBadge: document.getElementById("checklistCountBadge"),
  plannerChecklist: document.getElementById("plannerChecklist"),

  // Comms & DB Bus
  forceBurstBtn: document.getElementById("forceBurstBtn"),
  resetDbBtn: document.getElementById("resetDbBtn"),
  frameInspector: document.getElementById("frameInspector"),
  dbAuditSubtitle: document.getElementById("dbAuditSubtitle"),
  dbAuditBadge: document.getElementById("dbAuditBadge"),
  packetLogBody: document.getElementById("packetLogBody")
};

function isOfficerMode() {
  return state.viewMode === "commander";
}

function displayTier(tier) {
  return isOfficerMode() ? getPlainTierLabel(tier) : tier;
}

function displayRegionTitle(code) {
  const meta = BRAIN_REGIONS[code];
  if (!meta) return code;
  return isOfficerMode() ? meta.plainName : meta.name;
}

function displayRegionShort(code) {
  const meta = BRAIN_REGIONS[code];
  if (!meta) return code;
  return isOfficerMode() ? meta.plainName : meta.shortName;
}

function getSelectedUnit() {
  return state.units.find((u) => u.id === state.selectedUnitId) || state.units[0];
}

function getUnitSoldiers(unitId) {
  return state.soldiers.filter((s) => s.unitId === unitId);
}

function getSelectedSoldier() {
  return state.soldiers.find((s) => s.id === state.selectedSoldierId) || state.soldiers[0];
}

function computeUnitSummary(unit) {
  const members = getUnitSoldiers(unit.id);
  const active = members.filter((m) => m.latest);
  const avgFatigue = active.length
    ? Math.round(active.reduce((sum, m) => sum + m.latest.composite_fatigue, 0) / active.length)
    : 0;
  const readiness = Math.max(0, 100 - avgFatigue);
  const criticalSoldiers = active.filter((m) => m.latest.readiness_tier === "CRITICAL");
  const elevatedSoldiers = active.filter((m) => m.latest.readiness_tier === "ELEVATED");

  const counts = {};
  for (const m of active) {
    const r = m.latest.dominant_region;
    counts[r] = (counts[r] || 0) + 1;
  }
  const dominantRegion = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] || "DLPFC";

  return {
    ...unit,
    soldierCount: members.length,
    avgFatigue,
    readiness,
    tier: getTier(avgFatigue),
    criticalCount: criticalSoldiers.length,
    elevatedCount: elevatedSoldiers.length,
    criticalCallsigns: criticalSoldiers.map((m) => m.callsign),
    dominantRegion
  };
}

function tierBadgeClass(tier) {
  if (tier === "CRITICAL") return "badge-crit";
  if (tier === "ELEVATED") return "badge-warn";
  return "badge-ok";
}

function formatUtcTime(iso) {
  try {
    return new Date(iso).toISOString().slice(11, 19);
  } catch {
    return "--:--:--";
  }
}

function switchView(viewName) {
  state.activeView = viewName;
  const activeTabKey = viewName === "overview" || viewName === "soldier" ? "map" : viewName;
  document.querySelectorAll(".nav-tab, .nav-view-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.view === activeTabKey);
  });
  document.querySelectorAll(".view-panel").forEach((panel) => {
    panel.classList.toggle("active", panel.id === `view-${viewName}`);
  });
  renderAll();
}

function setViewMode(mode) {
  state.viewMode = mode;
  state.showOptodes = mode === "technical";
  if (el.sensorOverlayToggle) el.sensorOverlayToggle.checked = state.showOptodes;
  el.modeCommanderBtn.classList.toggle("active", mode === "commander");
  el.modeTechnicalBtn.classList.toggle("active", mode === "technical");
  renderAll();
}

function selectUnit(unitId, openOverview = true) {
  state.selectedUnitId = unitId;
  const members = getUnitSoldiers(unitId);
  if (members.length) {
    const sorted = [...members].sort(
      (a, b) => (b.latest?.composite_fatigue || 0) - (a.latest?.composite_fatigue || 0)
    );
    state.selectedSoldierId = sorted[0].id;
    if (sorted[0].latest) {
      state.selectedRegionCode = sorted[0].latest.dominant_region;
    }
  }
  if (openOverview) {
    switchView("overview");
  } else {
    renderAll();
  }
}

function selectSoldier(soldierId, openDetail = false) {
  state.selectedSoldierId = soldierId;
  const s = getSelectedSoldier();
  if (s) {
    state.selectedUnitId = s.unitId;
    if (s.latest) {
      state.selectedRegionCode = s.latest.dominant_region;
    }
  }
  if (openDetail) {
    switchView("soldier");
  } else {
    renderAll();
  }
}

async function flushEmconQueue() {
  if (!state.emconQueue.length) return;
  const burstBatch = state.emconQueue.map((pkt) => ({
    ...pkt,
    transport_mode: "EMCON_BURST_SYNC",
    channel_util_pct: 0.032
  }));
  state.emconQueue = [];
  await storage.ingestPackets(burstBatch);
  renderAll();
}

async function runTelemetryTick(persist = true) {
  const scenario = MISSION_SCENARIOS[state.scenarioKey];
  const batch = [];

  state.soldiers.forEach((s, idx) => {
    s.cumulativeDrift = Math.max(-18, Math.min(22, s.cumulativeDrift + scenario.driftPerTick * 0.35));
    for (const r of REGION_ORDER) {
      if (s.regionRelief[r] > 0) {
        s.regionRelief[r] = Math.max(0, s.regionRelief[r] - 0.35);
      }
    }

    const transport = state.emconSilent ? "EMCON_BURST_SYNC" : "COT_PIGGYBACK";
    const pkt = generateTelemetryTick(s, idx, state.scenarioKey, transport);
    s.latest = pkt;
    s.history.push({ ts: pkt.captured_at, score: pkt.composite_fatigue });
    if (s.history.length > 22) s.history.shift();
    batch.push(pkt);
  });

  if (persist) {
    if (state.emconSilent) {
      state.emconQueue.push(...batch);
      if (state.emconQueue.length > 240) {
        state.emconQueue = state.emconQueue.slice(-240);
      }
    } else {
      await storage.ingestPackets(batch);
    }
  }

  renderAll();
}

async function applyCountermeasure(soldierId, regionCode, treatment) {
  const soldier = state.soldiers.find((s) => s.id === soldierId);
  if (!soldier) return;

  soldier.regionRelief[regionCode] = Math.min(48, (soldier.regionRelief[regionCode] || 0) + treatment.recoveryPts);
  if (regionCode !== "ARAS") {
    soldier.regionRelief.ARAS = Math.min(30, (soldier.regionRelief.ARAS || 0) + Math.round(treatment.recoveryPts * 0.25));
  }

  await storage.logIntervention({
    soldier_id: soldier.id,
    unit_id: soldier.unitId,
    callsign: soldier.callsign,
    region_code: regionCode,
    protocol_id: treatment.id,
    protocol_title: treatment.title,
    expected_recovery_pts: treatment.recoveryPts,
    applied_by: "Unit Leader / Combat Medic",
    notes: `${BRAIN_REGIONS[regionCode].plainName} targeted recovery (${treatment.labRef})`
  });

  await runTelemetryTick(true);
}

/* ==================== RENDERERS ==================== */

function renderHeaderStatus() {
  const u = getSelectedUnit();
  const s = getSelectedSoldier();
  const officer = isOfficerMode();

  if (el.unitCountPill) {
    if (state.activeView === "overview" && u) {
      el.unitCountPill.textContent = u.name;
    } else if (state.activeView === "soldier" && u && s) {
      el.unitCountPill.textContent = `${u.name} › ${s.callsign}`;
    } else {
      el.unitCountPill.textContent = `${state.units.length} Units`;
    }
  }
  if (el.selectedUnitPill) el.selectedUnitPill.textContent = u ? u.name : "--";
  if (el.selectedCallsignPill) el.selectedCallsignPill.textContent = s ? s.callsign : "--";
  el.packetCountPill.textContent = `${storage.totalPersisted} pkts`;
  el.dbModeText.textContent = officer
    ? storage.mode === "LOCAL_API" ? "Local Data Synced" : "Live Demo Data"
    : storage.engineLabel;

  el.officerGuideBanner.classList.toggle("hidden", !state.showGuide);
  el.guideToggleBtn.textContent = state.showGuide ? "Hide Guide" : "? Quick Guide";

  if (state.emconSilent) {
    el.emconDot.className = "dot dot-warn";
    el.emconBtnLabel.textContent = officer
      ? `Radio Silence (${state.emconQueue.length} saved locally)`
      : `EMCON SILENCE (${state.emconQueue.length * 24}B queued)`;
  } else {
    el.emconDot.className = "dot dot-ok";
    el.emconBtnLabel.textContent = officer ? "Radio Safe: No Interference" : "EMCON: CoT Piggyback";
  }

  el.streamToggleBtn.textContent = state.streaming ? "Pause Live" : "Resume Live";
}

function renderMapView() {
  const summaries = state.units.map(computeUnitSummary);
  const officer = isOfficerMode();

  renderTacticalUnitMap(
    el.tacticalMapContainer,
    summaries,
    {
      showMeshOverlay: state.showMeshOverlay,
      emconSilent: state.emconSilent,
      selectedUnitId: state.selectedUnitId,
      viewMode: state.viewMode
    },
    (unitId) => selectUnit(unitId, true)
  );

  el.mapUnitStrip.innerHTML = summaries
    .map((u) => {
      const color = getTierColor(u.avgFatigue);
      const badgeText = officer
        ? `${getPlainTierLabel(u.tier)} · ${u.avgFatigue}`
        : `${u.avgFatigue} / 100`;
      const actionHint =
        u.criticalCount > 0
          ? `${u.criticalCount} soldier${u.criticalCount > 1 ? "s need" : " needs"} rest`
          : u.elevatedCount > 0
            ? `${u.elevatedCount} watch closely`
            : "Unit rested & ready";
      return `
        <article class="map-unit-card" data-map-unit-id="${u.id}" style="--unit-color:${color}">
          <div class="muc-top">
            <span class="muc-name">${u.name}</span>
            <span class="badge ${tierBadgeClass(u.tier)} mono">${badgeText}</span>
          </div>
          <div class="muc-meta">${u.designation} • Grid ${u.mgrs}</div>
          <div class="muc-meta">${officer ? actionHint : u.mission}</div>
          <div class="muc-foot">
            <span class="mono" style="color:${color}">${u.readiness}% Ready • ${u.soldierCount} PAX</span>
            <span class="sc-cta">Open Unit →</span>
          </div>
        </article>
      `;
    })
    .join("");

  el.mapUnitStrip.querySelectorAll("[data-map-unit-id]").forEach((card) => {
    card.addEventListener("click", () => selectUnit(card.dataset.mapUnitId, true));
  });
}

function renderOverview() {
  const officer = isOfficerMode();
  const unit = getSelectedUnit();
  const unitSoldiers = getUnitSoldiers(unit.id);
  const summary = computeUnitSummary(unit);

  // Find most rested reserve unit to suggest for rotation if current unit is strained
  const allSummaries = state.units.map(computeUnitSummary);
  const bestReserve = allSummaries
    .filter((u) => u.id !== unit.id)
    .sort((a, b) => b.readiness - a.readiness)[0];

  // Unit Quick Switcher
  el.unitSwitcher.innerHTML = state.units
    .map((u) => {
      const s = computeUnitSummary(u);
      const color = getTierColor(s.avgFatigue);
      return `
        <button class="switch-btn ${u.id === unit.id ? "active" : ""}" data-unit-switch="${u.id}">
          <span class="dot" style="background:${color}"></span>
          <span class="mono">${u.name}</span>
          <span class="mono" style="color:${color}">${s.avgFatigue}</span>
        </button>
      `;
    })
    .join("");

  el.unitSwitcher.querySelectorAll("[data-unit-switch]").forEach((btn) => {
    btn.addEventListener("click", () => selectUnit(btn.dataset.unitSwitch, false));
  });

  // Commander BLUF Action Summary Banner
  const topStrained = [...unitSoldiers].sort(
    (a, b) => (b.latest?.composite_fatigue || 0) - (a.latest?.composite_fatigue || 0)
  )[0];
  const blufColor =
    summary.criticalCount > 0 ? "#ef4444" : summary.elevatedCount > 0 ? "#f59e0b" : "#10b981";
  let blufHeadline = "";
  if (summary.criticalCount > 0) {
    const names = summary.criticalCallsigns.join(", ");
    const reserveTip =
      bestReserve && bestReserve.readiness >= 60
        ? ` Consider rotating rested personnel from <strong>${bestReserve.name}</strong> (${bestReserve.readiness}% ready).`
        : "";
    blufHeadline = `<strong>${summary.criticalCount} soldier${summary.criticalCount > 1 ? "s" : ""} in ${unit.name} ${summary.criticalCount > 1 ? "need" : "needs"} immediate rest</strong> (${names}) due to high <strong>${displayRegionTitle(summary.dominantRegion)}</strong> fatigue.${reserveTip}`;
  } else if (summary.elevatedCount > 0) {
    blufHeadline = `<strong>${unit.name} is operational but showing rising fatigue</strong> (${summary.elevatedCount} watch closely). Primary strain is in <strong>${displayRegionTitle(summary.dominantRegion)}</strong>—plan short task rotation or rest pauses.`;
  } else {
    blufHeadline = `<strong>${unit.name} is rested and mission-ready (${summary.readiness}% readiness).</strong> No immediate cognitive fatigue interventions required.`;
  }

  el.unitBlufBanner.style.setProperty("--bluf-color", blufColor);
  el.unitBlufBanner.innerHTML = `
    <div class="bluf-content">
      <div class="bluf-kicker">COMMANDER SUMMARY • ${unit.name}</div>
      <div class="bluf-text">${blufHeadline}</div>
    </div>
    ${
      topStrained && summary.criticalCount + summary.elevatedCount > 0
        ? `<button class="btn btn-primary" id="blufInspectBtn">View ${topStrained.callsign} Rest Steps →</button>`
        : ""
    }
  `;
  const blufBtn = document.getElementById("blufInspectBtn");
  if (blufBtn && topStrained) {
    blufBtn.addEventListener("click", () => selectSoldier(topStrained.id, true));
  }

  // Dynamic Unit Header
  el.unitOverviewTitle.textContent = `${unit.name} (${unit.designation}) — Unit Fatigue Status`;
  el.unitOverviewSub.textContent = officer
    ? `${unit.sector} • Grid ${unit.mgrs} — The brain above each soldier highlights their most tired area; the meter runs 0 (fresh) to 100 (exhausted). Click any soldier for rest steps.`
    : `${unit.sector} • MGRS ${unit.mgrs} • ${unit.mission} — Click any soldier to inspect cortical load and log recovery actions.`;

  // Unit KPIs
  el.kpiReadiness.textContent = `${summary.readiness}%`;
  el.kpiReadinessTag.textContent =
    summary.readiness >= 60 ? "Mission Ready" : summary.readiness >= 42 ? "Watch Closely" : "High Fatigue Risk";
  el.kpiReadinessTag.className = `kpi-tag ${
    summary.readiness >= 60 ? "tag-ok" : summary.readiness >= 42 ? "tag-warn" : "tag-crit"
  }`;
  el.kpiUnitFoot.textContent = officer
    ? `Overall mental sharpness across ${unitSoldiers.length} personnel in ${unit.name}`
    : `Inverse composite fatigue across ${unitSoldiers.length} personnel in ${unit.name}`;

  el.kpiCriticalCount.textContent = String(summary.criticalCount);
  el.kpiCriticalCount.style.color = summary.criticalCount > 0 ? "#f87171" : "#34d399";
  el.kpiElevatedCount.textContent = officer
    ? `${summary.elevatedCount} Watch Closely`
    : `${summary.elevatedCount} Elevated`;
  el.kpiElevatedCount.className = `kpi-tag ${summary.elevatedCount > 0 ? "tag-warn" : "tag-ok"}`;

  el.kpiBufferCount.textContent = `${state.emconQueue.length * 24} B`;
  el.kpiPersistedCount.textContent = `${storage.totalPersisted} Saved`;
  el.kpiScenarioDesc.textContent = MISSION_SCENARIOS[state.scenarioKey].label;
  el.kpiCommsFoot.textContent = state.emconSilent
    ? "Radio silence active — saving locally on soldier device until comms reopen"
    : officer
      ? "Piggybacks on existing GPS updates • Voice always has priority"
      : "24B CoT-PLI piggyback • 99.95% edge compression";

  // Unit Roster Cards
  el.squadGrid.innerHTML = unitSoldiers
    .map((s) => {
      const p = s.latest;
      if (!p) return "";
      const tierColor = getTierColor(p.composite_fatigue);
      const plainBio = getPlainBiometricSummary(p);

      const metricsHtml = officer
        ? `
            <div class="sc-metric-pill" title="Body stress measured via heart-rate variability (HRV RMSSD: ${p.hrv_rmssd_ms} ms)">
              <div class="sc-metric-k">Body Stress</div>
              <div class="sc-metric-v">${plainBio.stress}</div>
            </div>
            <div class="sc-metric-pill" title="Mental workload measured via helmet EEG sensor (θ/α: ${p.eeg_theta_alpha})">
              <div class="sc-metric-k">Mental Load</div>
              <div class="sc-metric-v">${plainBio.mental}</div>
            </div>
            <div class="sc-metric-pill" title="Visual / eyelid fatigue measured via eye-tracking (PERCLOS: ${p.perclos_pct}%)">
              <div class="sc-metric-k">Eye Fatigue</div>
              <div class="sc-metric-v">${plainBio.eye}</div>
            </div>
          `
        : `
            <div class="sc-metric-pill">
              <div class="sc-metric-k">HRV RMSSD</div>
              <div class="sc-metric-v">${p.hrv_rmssd_ms} ms</div>
            </div>
            <div class="sc-metric-pill">
              <div class="sc-metric-k">EEG θ/α</div>
              <div class="sc-metric-v">${p.eeg_theta_alpha}</div>
            </div>
            <div class="sc-metric-pill">
              <div class="sc-metric-k">PERCLOS</div>
              <div class="sc-metric-v">${p.perclos_pct}%</div>
            </div>
          `;

      return `
        <div class="soldier-unit-row" data-soldier-id="${s.id}" style="--tier-color:${tierColor}">
          <div class="soldier-viz-pane" title="${s.callsign} — Fatigue ${p.composite_fatigue}/100 (Most Strained: ${displayRegionTitle(p.dominant_region)})">
            ${renderSoldierFigureSvg(p.composite_fatigue, p.dominant_region, s.id, state.viewMode)}
          </div>

          <article class="soldier-card">
            <div class="sc-top">
              <div>
                <div class="sc-callsign">${s.callsign} <span class="badge ${tierBadgeClass(p.readiness_tier)}">${displayTier(p.readiness_tier)}</span></div>
                <div class="sc-role">${s.rank} • ${s.role} • Awake ${s.hoursAwake}h</div>
              </div>
              <div class="sc-score-box">
                <div class="sc-score-num" style="color:${tierColor}">${p.composite_fatigue}</div>
                <div class="sc-score-lbl">Fatigue / 100</div>
              </div>
            </div>

            <div class="sc-metrics">${metricsHtml}</div>

            <div class="sc-footer">
              <span class="sc-region-chip">${officer ? "Most Tired Area" : "Primary Strain"}: <strong>${displayRegionShort(p.dominant_region)}</strong></span>
              <span class="sc-cta">${officer ? "See Rest Steps →" : "Inspect Brain →"}</span>
            </div>
          </article>
        </div>
      `;
    })
    .join("");

  el.squadGrid.querySelectorAll(".soldier-unit-row").forEach((row) => {
    row.addEventListener("click", () => {
      selectSoldier(row.dataset.soldierId, true);
    });
  });

  // Unit Trend Chart
  renderSquadTrendSvg(el.squadTrendChart, unitSoldiers);

  // Intervention Feed
  const unitSoldierIds = new Set(unitSoldiers.map((m) => m.id));
  const unitItems = storage.localInterventions.filter((item) => unitSoldierIds.has(item.soldier_id));
  const items = unitItems.length ? unitItems : storage.localInterventions;
  el.interventionCountBadge.textContent = `${unitItems.length} in ${unit.name}`;

  if (!items.length) {
    el.overviewInterventionFeed.innerHTML =
      `<div class="empty-state">No rest steps logged yet for ${unit.name}. Click any soldier card above to view and log recommended recovery steps.</div>`;
  } else {
    el.overviewInterventionFeed.innerHTML = items
      .slice(0, 12)
      .map(
        (item) => `
          <div class="feed-item">
            <div class="feed-item-top">
              <span>${item.callsign || item.soldier_id} • ${displayRegionShort(item.region_code)}</span>
              <span class="mono" style="color:#34d399">-${item.expected_recovery_pts} pts recovery</span>
            </div>
            <div>${item.protocol_title}</div>
            <div class="feed-item-meta">${formatUtcTime(item.applied_at)} UTC • ${item.applied_by}</div>
          </div>
        `
      )
      .join("");
  }
}

function renderSoldierDiagnostics() {
  const officer = isOfficerMode();
  const s = getSelectedSoldier();
  if (!s || !s.latest) return;
  const p = s.latest;
  const unitMembers = getUnitSoldiers(s.unitId);

  // Quick Switcher scoped to the soldier's unit
  el.soldierSwitcher.innerHTML = `
    <button class="btn btn-outline" id="backToUnitBtn">← ${s.unitId} Overview</button>
    ${unitMembers
      .map((item) => {
        const score = item.latest ? item.latest.composite_fatigue : 0;
        const color = getTierColor(score);
        return `
          <button class="switch-btn ${item.id === s.id ? "active" : ""}" data-switch-id="${item.id}">
            <span class="dot" style="background:${color}"></span>
            <span class="mono">${item.callsign}</span>
            <span class="mono" style="color:${color}">${score}</span>
          </button>
        `;
      })
      .join("")}
  `;

  const backBtn = document.getElementById("backToUnitBtn");
  if (backBtn) backBtn.addEventListener("click", () => switchView("overview"));

  el.soldierSwitcher.querySelectorAll("[data-switch-id]").forEach((btn) => {
    btn.addEventListener("click", () => selectSoldier(btn.dataset.switchId, false));
  });

  // Soldier Banner
  const tierColor = getTierColor(p.composite_fatigue);
  el.soldierBanner.innerHTML = `
    <div class="sb-identity">
      <h2>${s.callsign} <span class="badge ${tierBadgeClass(p.readiness_tier)}">${displayTier(p.readiness_tier)}</span></h2>
      <div class="sb-meta">${s.rank} • ${s.role} • ${s.unit} • Updated ${formatUtcTime(p.captured_at)} UTC</div>
    </div>
    <div class="sb-stats">
      <div class="sb-stat">
        <span class="sb-stat-k">Fatigue Score</span>
        <span class="sb-stat-v" style="color:${tierColor}">${p.composite_fatigue} / 100</span>
      </div>
      <div class="sb-stat">
        <span class="sb-stat-k">Hours Awake</span>
        <span class="sb-stat-v">${s.hoursAwake} h</span>
      </div>
      <div class="sb-stat">
        <span class="sb-stat-k">Sleep (Last 24h)</span>
        <span class="sb-stat-v">${s.sleepLast24h} h</span>
      </div>
      <div class="sb-stat">
        <span class="sb-stat-k">Most Tired Area</span>
        <span class="sb-stat-v" style="color:#38bdf8">${officer ? BRAIN_REGIONS[p.dominant_region].plainShort : p.dominant_region}</span>
      </div>
    </div>
  `;

  // Brain Map SVG
  renderBrainMap(
    el.brainSvgContainer,
    p.corticalMap,
    state.selectedRegionCode,
    state.showOptodes,
    (code) => {
      state.selectedRegionCode = code;
      renderSoldierDiagnostics();
    },
    state.viewMode
  );

  // Region Pills
  el.regionPills.innerHTML = REGION_ORDER.map((code) => {
    const r = p.corticalMap[code];
    const color = getTierColor(r.fatigue_score);
    return `
      <button class="region-pill-btn ${code === state.selectedRegionCode ? "active" : ""}" data-pill-region="${code}">
        <span>${officer ? BRAIN_REGIONS[code].plainName : BRAIN_REGIONS[code].shortName}</span>
        <strong class="mono" style="color:${color}">${r.fatigue_score}</strong>
      </button>
    `;
  }).join("");

  el.regionPills.querySelectorAll("[data-pill-region]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.selectedRegionCode = btn.dataset.pillRegion;
      renderSoldierDiagnostics();
    });
  });

  // Selected Region Deep Dive + Targeted Treatments
  const rCode = state.selectedRegionCode;
  const rMeta = BRAIN_REGIONS[rCode];
  const rData = p.corticalMap[rCode];
  const rTier = getTier(rData.fatigue_score);
  const activeRelief = Math.round(s.regionRelief[rCode] || 0);
  const topTreatment = rMeta.treatments[0];
  const blufBoxClass = rTier === "CRITICAL" ? "is-crit" : rTier === "ELEVATED" ? "is-warn" : "";

  el.regionDetailPanel.innerHTML = `
    <div class="region-header-box">
      <div class="region-title-row">
        <h3>${officer ? rMeta.plainName : rMeta.name}</h3>
        <span class="badge ${tierBadgeClass(rTier)} mono">${rData.fatigue_score} / 100 • ${displayTier(rTier)}</span>
      </div>
      <div class="region-meta-tags">
        ${
          officer
            ? `<span class="badge badge-muted">Brain Area: ${rMeta.shortName}</span>`
            : `<span class="badge badge-muted">${rMeta.lobe}</span>
               <span class="badge badge-accent">Confidence: ${rData.confidence_pct}%</span>
               ${rMeta.labAlignment.map((lab) => `<span class="badge badge-muted">${lab}</span>`).join("")}`
        }
        ${activeRelief > 0 ? `<span class="badge badge-ok">Recovery Applied: -${activeRelief} pts</span>` : ""}
      </div>
    </div>

    ${
      officer && topTreatment
        ? `
          <div class="bluf-box-inline ${blufBoxClass}">
            <div class="info-block-label" style="margin-bottom:4px">TOP RECOMMENDED ACTION</div>
            <div style="font-size:13.5px; color:#f8fafc; font-weight:600; margin-bottom:4px">${topTreatment.title} (${topTreatment.duration})</div>
            <div style="font-size:12.5px; color:#cbd5e1; margin-bottom:10px">${topTreatment.protocol}</div>
            <button class="btn btn-ok apply-treatment-btn" data-treatment-id="${topTreatment.id}">
              Apply Top Action (Est. -${topTreatment.recoveryPts} pts)
            </button>
          </div>
        `
        : ""
    }

    <div class="info-block">
      <div class="info-block-label">${officer ? "What This Means on Mission" : "Combat Operational Risk If Unaddressed"}</div>
      <div>${officer ? rMeta.plainRisk : rMeta.operationalRisk}</div>
    </div>

    <div class="info-block">
      <div class="info-block-label">${officer ? "Why It's Flagged" : "Sensing Modality & Biomarker Drivers"}</div>
      <div>${officer ? rMeta.plainWhy : `<strong>${rMeta.measurementType}</strong> — ${rMeta.biomarkerDrivers}`}</div>
    </div>

    <div class="section-header" style="margin-top:12px">
      <div>
        <h3 style="font-size:14px">${officer ? `All Field Recovery Options for ${rMeta.plainName}` : `Targeted Countermeasures to Rest ${rMeta.code}`}</h3>
        <p class="card-sub">${officer ? "Click any option below after ordering it to record recovery" : "Evidence-based protocols aligned with DoD human factors doctrine"}</p>
      </div>
    </div>

    <div class="treatment-list">
      ${rMeta.treatments
        .map(
          (t) => `
            <div class="treatment-item">
              <div class="treatment-top">
                <div>
                  <div class="treatment-title">${t.title}</div>
                  <div style="font-size:11px; color:#38bdf8; margin-top:2px">${t.category}${officer ? "" : ` • ${t.labRef}`}</div>
                </div>
                <span class="badge badge-ok mono">Est. -${t.recoveryPts} pts</span>
              </div>
              <p class="treatment-protocol">${t.protocol}</p>
              ${officer ? "" : `<p class="treatment-mech"><strong>Neuro-physiological mechanism:</strong> ${t.mechanism}</p>`}
              <div class="treatment-actions">
                <span style="font-size:11.5px; color:#94a3b8">Time Needed: <strong>${t.duration}</strong></span>
                <button class="btn btn-ok apply-treatment-btn" data-treatment-id="${t.id}">
                  ${officer ? "Order & Log Rest Step" : "Apply & Log Intervention"}
                </button>
              </div>
            </div>
          `
        )
        .join("")}
    </div>
  `;

  el.regionDetailPanel.querySelectorAll(".apply-treatment-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const t = rMeta.treatments.find((item) => item.id === btn.dataset.treatmentId);
      if (t) applyCountermeasure(s.id, rCode, t);
    });
  });

  // Multimodal Biomarker Grid
  const plainBio = getPlainBiometricSummary(p);
  const biomarkers = officer
    ? [
        {
          name: "Mental Workload (Helmet Sensor)",
          lab: "Decision / Focus",
          val: `${plainBio.mental} (${p.eeg_theta_alpha})`,
          sub: "Higher values mean the brain is working harder to process orders & threats"
        },
        {
          name: "Brain Oxygen Reserve",
          lab: "Mental Stamina",
          val: p.fnirs_delta_hbo2 <= -2.0 ? "Depleted" : p.fnirs_delta_hbo2 <= -0.8 ? "Dropping" : "Good",
          sub: `Oxygen trend (${p.fnirs_delta_hbo2} μM) — drops when front-of-brain tires out`
        },
        {
          name: "Body Stress & Recovery",
          lab: "Heart Rate",
          val: `${plainBio.stress} (${p.hrv_rmssd_ms} ms)`,
          sub: "Lower heart-rate variability means high physical/combat stress"
        },
        {
          name: "Eye & NVG Fatigue",
          lab: "Eye Tracking",
          val: `${plainBio.eye} (${p.perclos_pct}%)`,
          sub: "Tracks slow blinking and eyelid droop — warning sign of micro-sleeps"
        },
        {
          name: "Adrenaline / Fight-or-Flight",
          lab: "Skin Sensor",
          val: p.eda_microsiemens >= 7.0 ? "High Spike" : p.eda_microsiemens >= 4.2 ? "Elevated" : "Calm",
          sub: `Sweat-gland stress (${p.eda_microsiemens} μS) — rises during intense contact`
        },
        {
          name: "Heat & Hand Steadiness",
          lab: "Physical Load",
          val: `${p.core_temp_c}°C`,
          sub: p.actigraphy_tremor > 0.34 ? "Hand tremor elevated — recommend hydration & brief break" : "Motor steadiness within normal range"
        }
      ]
    : [
        {
          name: "Frontal Dry-EEG θ/α Ratio",
          lab: "DEVCOM ARL",
          val: `${p.eeg_theta_alpha}`,
          sub: `Baseline ${s.baseline.thetaAlpha} • Tracks prefrontal working-memory load (F3/F4)`
        },
        {
          name: "Helmet fNIRS ΔHbO₂",
          lab: "AFRL 711 HPW",
          val: `${p.fnirs_delta_hbo2 > 0 ? "+" : ""}${p.fnirs_delta_hbo2} μM`,
          sub: `Baseline +${s.baseline.hbo2} μM • Prefrontal cortical oxygenation depletion`
        },
        {
          name: "HRV RMSSD (Vagal Tone)",
          lab: "AFRL / USARIEM",
          val: `${p.hrv_rmssd_ms} ms`,
          sub: `Baseline ${s.baseline.hrv} ms • Autonomic stress & recovery capacity`
        },
        {
          name: "Ocular PERCLOS (Eyelid Closure)",
          lab: "AFRL / USAARL",
          val: `${p.perclos_pct}%`,
          sub: `Alert >15% • Visual fatigue & micro-sleep onset indicator`
        },
        {
          name: "Electrodermal Activity (EDA)",
          lab: "AFRL 711 HPW",
          val: `${p.eda_microsiemens} μS`,
          sub: `Baseline ${s.baseline.eda} μS • Sympathetic arousal & ACC conflict stress`
        },
        {
          name: "Core Temp & Wrist Micro-Tremor",
          lab: "USARIEM",
          val: `${p.core_temp_c}°C / ${p.actigraphy_tremor}g`,
          sub: `Thermal-neuromuscular strain driving PMA/SMA fatigue`
        }
      ];

  el.biomarkerGrid.innerHTML = biomarkers
    .map(
      (b) => `
        <div class="bio-card">
          <div class="bio-top">
            <span class="bio-name">${b.name}</span>
            <span class="bio-lab">${b.lab}</span>
          </div>
          <div class="bio-val">${b.val}</div>
          <div class="bio-sub">${b.sub}</div>
        </div>
      `
    )
    .join("");
}

function renderTelemetryView() {
  const s = getSelectedSoldier();
  const latest = s && s.latest ? s.latest : null;

  if (latest) {
    const hexGrouped = latest.payload_hex.match(/.{1,2}/g).join(" ");
    el.frameInspector.innerHTML = `
      <div style="font-size:12px; color:#94a3b8; margin-bottom:6px">
        Latest encoded frame for <strong style="color:#f8fafc">${latest.callsign}</strong> (${s.unitId} • ${formatUtcTime(latest.captured_at)} UTC)
      </div>
      <div class="hex-dump">${hexGrouped}</div>
      <div class="byte-fields">
        <div class="byte-field"><span>Byte 0–1 (Header / Node)</span><strong>0xA5 / ${latest.soldier_id}</strong></div>
        <div class="byte-field"><span>Byte 2–3 (HRV RMSSD ×10)</span><strong>${latest.hrv_rmssd_ms} ms</strong></div>
        <div class="byte-field"><span>Byte 4–5 (EDA ×100)</span><strong>${latest.eda_microsiemens} μS</strong></div>
        <div class="byte-field"><span>Byte 6–7 (PERCLOS ×100)</span><strong>${latest.perclos_pct}%</strong></div>
        <div class="byte-field"><span>Byte 8–9 (Dry-EEG θ/α ×100)</span><strong>${latest.eeg_theta_alpha}</strong></div>
        <div class="byte-field"><span>Byte 10–11 (fNIRS ΔHbO₂ signed)</span><strong>${latest.fnirs_delta_hbo2} μM</strong></div>
        <div class="byte-field"><span>Byte 12–15 (Tremor / Temp)</span><strong>${latest.actigraphy_tremor}g / ${latest.core_temp_c}°C</strong></div>
        <div class="byte-field"><span>Byte 16–23 (Composite + 6 Regions + Flags)</span><strong>${latest.composite_fatigue} | ${latest.dominant_region} | 0x01</strong></div>
      </div>
    `;
  }

  el.dbAuditSubtitle.textContent = `${storage.engineLabel} • ${storage.totalPersisted} total packets persisted • ${state.emconQueue.length} queued in EMCON buffer`;
  el.dbAuditBadge.textContent = state.emconSilent ? "RADIO SILENT BUFFER" : "DB SYNCED";
  el.dbAuditBadge.className = `badge ${state.emconSilent ? "badge-warn" : "badge-ok"}`;

  const rows = storage.localPackets.slice(0, 30);
  el.packetLogBody.innerHTML = rows
    .map(
      (p) => `
        <tr>
          <td>${formatUtcTime(p.captured_at || p.received_at)}</td>
          <td>${p.callsign || p.soldier_id}</td>
          <td>${p.transport_mode}</td>
          <td>${p.payload_bytes || 24} B</td>
          <td style="color:${getTierColor(p.composite_fatigue)}">${p.composite_fatigue}</td>
          <td>${displayRegionShort(p.dominant_region)}</td>
        </tr>
      `
    )
    .join("");
}

let latestBriefHtmlDoc = "";
let latestBriefFilename = "mission-readiness-brief.html";

function exportMissionBrief() {
  const p = state.planner;
  const unitSoldiers = getUnitSoldiers(p.unitId);
  const forecast = simulateMissionForecast({
    templateId: p.templateId,
    startHour: p.startHour,
    duration: p.duration,
    unitSoldiers,
    activePrepIds: [...p.activePrep],
    routeId: p.routeId,
    formationId: p.formationId,
    targetId: p.targetId,
    objectiveLabel: p.objectiveLabel,
    terrainId: p.terrainId,
    weatherId: p.weatherId,
    obstacleIds: [...p.obstacles]
  });

  const st = forecast.stats;
  const peakSnapshot = forecast.timeline[st.peakMitHour] || forecast.timeline[0];
  const obsList = forecast.obstacles.length ? forecast.obstacles.map((o) => o.name).join(", ") : "None";
  const checklistHtml = forecast.checklist.length
    ? forecast.checklist
        .map(
          (step) =>
            `<tr><td><strong>${step.when}</strong></td><td>${step.title}</td><td>${step.detail}</td><td>${displayRegionShort(step.region)}</td></tr>`
        )
        .join("")
    : `<tr><td colspan="4">No pre-mission or in-mission rest actions scheduled.</td></tr>`;

  const soldierRows = peakSnapshot.soldiers
    .map(
      (m) =>
        `<tr><td><strong>${m.callsign}</strong> (${m.rank})</td><td>${m.role}</td><td>${m.unmitigated}/100</td><td><strong>${m.mitigated}/100</strong> (${getPlainTierLabel(m.tier)})</td><td>${displayRegionShort(m.peakRegion)}</td></tr>`
    )
    .join("");

  const bodyFragment = `
    <h1>PRE-MISSION FATIGUE &amp; READINESS BRIEF: ${p.name}</h1>
    <div class="brief-sub">Cognitive Tracking Dashboard • Unit: <strong>${p.unitId}</strong> • Generated ${new Date().toLocaleString()}</div>

    <div class="brief-grid">
      <div class="brief-box"><div class="brief-k">Mission &amp; Duration</div><div class="brief-v">${forecast.template.name} (${p.duration}h)</div></div>
      <div class="brief-box"><div class="brief-k">Route / Formation / Target</div><div class="brief-v">${forecast.route.shortName} • ${forecast.formation.shortName} → ${forecast.target.code}</div></div>
      <div class="brief-box"><div class="brief-k">Terrain &amp; Weather</div><div class="brief-v">${forecast.terrain.name.split("/")[0].trim()} • ${forecast.weather.shortLabel}</div></div>
      <div class="brief-box"><div class="brief-k">Peak Fatigue Forecast</div><div class="brief-v">${st.peakMit}/100 (was ${st.peakUnmit}, ${st.hoursCritMit}h above 72)</div></div>
    </div>
    <div style="font-size:12.5px; margin-bottom:10px;"><strong>Hazards / Obstacles:</strong> ${obsList}</div>

    <h2>1. Scheduled Rest &amp; Prep Actions</h2>
    <table class="brief-table">
      <thead><tr><th>When</th><th>Action</th><th>Details</th><th>Protects</th></tr></thead>
      <tbody>${checklistHtml}</tbody>
    </table>

    <h2>2. Predicted Soldier Status at Peak Hour (H+${st.peakMitHour} / ${st.peakMitClock})</h2>
    <table class="brief-table">
      <thead><tr><th>Soldier</th><th>Role</th><th>No Prep</th><th>With Prep</th><th>Most Tired Area</th></tr></thead>
      <tbody>${soldierRows}</tbody>
    </table>

    <div class="brief-foot">Simulated planning estimate (sleep-debt + circadian model inspired by USARIEM 2B-Alert) • Cognitive Tracking Dashboard (DoD SMART Prototype)</div>
  `;

  el.briefModalBody.innerHTML = bodyFragment;
  el.briefModal.classList.remove("hidden");

  latestBriefFilename = `${p.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "mission-brief"}.html`;
  latestBriefHtmlDoc = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"/><title>${p.name}</title><style>body{font-family:system-ui,sans-serif;color:#0f172a;margin:28px;line-height:1.45}.brief-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:12px 0}.brief-box{border:1px solid #cbd5e1;border-radius:6px;padding:8px 10px;background:#f8fafc}.brief-k{font-size:10px;text-transform:uppercase;color:#64748b;font-weight:700}.brief-v{font-size:13.5px;font-weight:700}h2{font-size:13px;text-transform:uppercase;border-bottom:2px solid #0f172a;padding-bottom:4px;margin-top:16px}.brief-table{width:100%;border-collapse:collapse;font-size:12px}.brief-table th,.brief-table td{border:1px solid #cbd5e1;padding:6px 8px;text-align:left}.brief-table th{background:#e2e8f0}.brief-foot{margin-top:16px;font-size:11px;color:#64748b;border-top:1px solid #cbd5e1;padding-top:8px}</style></head><body>${bodyFragment}</body></html>`;
}

function stopRehearsalPlayback() {
  state.planner.playing = false;
  if (state.planner.playTimerId) {
    clearInterval(state.planner.playTimerId);
    state.planner.playTimerId = null;
  }
  if (el.rehearsalPlayBtn) el.rehearsalPlayBtn.textContent = "▶ Play Walkthrough";
}

function loadSimulationIntoPlanner(sim) {
  stopRehearsalPlayback();
  const cfg = sim.config || {};
  const p = state.planner;
  p.editingId = sim.id;
  p.name = sim.name || "Untitled Mission";
  p.unitId = cfg.unitId || sim.unit_id || INITIAL_UNITS[0].id;
  p.templateId = cfg.templateId || "night_raid_24h";
  p.routeId = cfg.routeId || "route_ridge";
  p.formationId = cfg.formationId || "wedge";
  p.targetId = cfg.targetId || "obj_bravo";
  p.objectiveLabel = cfg.objectiveLabel || "";
  p.terrainId = cfg.terrainId || "temperate_woodland";
  p.weatherId = cfg.weatherId || "clear_night";
  p.obstacles = new Set(cfg.obstacles || []);
  p.startHour = typeof cfg.startHour === "number" ? cfg.startHour : 20;
  p.duration = typeof cfg.duration === "number" ? cfg.duration : 24;
  p.activePrep = new Set(cfg.activePrep || []);
  p.currentHour = 0;
  p.saveStatusMsg = `Loaded "${p.name}" for editing`;
  renderPlannerView();
}

function createBlankPlan() {
  stopRehearsalPlayback();
  const p = state.planner;
  p.editingId = null;
  p.name = `Custom Mission ${storage.localSimulations.length + 1}`;
  p.unitId = state.selectedUnitId || INITIAL_UNITS[0].id;
  p.templateId = "night_raid_24h";
  p.routeId = "route_ridge";
  p.formationId = "wedge";
  p.targetId = "obj_bravo";
  p.objectiveLabel = "";
  p.terrainId = "temperate_woodland";
  p.weatherId = "clear_night";
  p.obstacles = new Set();
  p.startHour = 20;
  p.duration = 24;
  p.currentHour = 0;
  p.activePrep = new Set(["sleep_banking", "caffeine_2balert"]);
  p.saveStatusMsg = "New unsaved draft";
  renderPlannerView();
}

async function saveCurrentPlannerSimulation(forceNew = false) {
  const p = state.planner;
  const unitSoldiers = getUnitSoldiers(p.unitId);
  const forecast = simulateMissionForecast({
    templateId: p.templateId,
    startHour: p.startHour,
    duration: p.duration,
    unitSoldiers,
    activePrepIds: [...p.activePrep],
    routeId: p.routeId,
    formationId: p.formationId,
    targetId: p.targetId,
    objectiveLabel: p.objectiveLabel,
    terrainId: p.terrainId,
    weatherId: p.weatherId,
    obstacleIds: [...p.obstacles]
  });

  const cleanName = (el.planNameInput.value || p.name || "").trim() || `Mission Plan ${storage.localSimulations.length + 1}`;
  const simId = !forceNew && p.editingId ? p.editingId : `sim-${Date.now()}`;
  const saved = await storage.saveSimulation({
    id: simId,
    name: forceNew && p.editingId && cleanName === p.name ? `${cleanName} (Copy)` : cleanName,
    unit_id: p.unitId,
    peak_unmit: forecast.stats.peakUnmit,
    peak_mit: forecast.stats.peakMit,
    config: {
      unitId: p.unitId,
      templateId: p.templateId,
      routeId: p.routeId,
      formationId: p.formationId,
      targetId: p.targetId,
      objectiveLabel: p.objectiveLabel,
      terrainId: p.terrainId,
      weatherId: p.weatherId,
      obstacles: [...p.obstacles],
      startHour: p.startHour,
      duration: p.duration,
      activePrep: [...p.activePrep]
    }
  });

  p.editingId = saved.id;
  p.name = saved.name;
  p.saveStatusMsg = forceNew ? "Saved new copy!" : "Saved to library!";
  renderPlannerView();
}

function renderPlannerView() {
  const officer = isOfficerMode();
  const plan = state.planner;
  const unitSoldiers = getUnitSoldiers(plan.unitId);

  if (plan.currentHour > plan.duration) plan.currentHour = plan.duration;

  // Render Saved Simulations Library
  const savedList = storage.localSimulations;
  el.savedPlansCountBadge.textContent = `${savedList.length} Saved`;
  if (!savedList.length) {
    el.savedPlansStrip.innerHTML =
      '<div class="empty-state" style="grid-column:1/-1">No saved mission plans yet. Customize a mission below and click <strong>Save Plan</strong>.</div>';
  } else {
    el.savedPlansStrip.innerHTML = savedList
      .map((sim) => {
        const isEditing = sim.id === plan.editingId;
        const cfg = sim.config || {};
        const col = getTierColor(sim.peak_mit ?? 50);
        const terr = TERRAIN_TYPES[cfg.terrainId]?.name?.split("/")[0]?.trim() || "Temperate";
        const wx = WEATHER_CONDITIONS[cfg.weatherId]?.shortLabel || "CLEAR";
        const obsCount = (cfg.obstacles || []).length;
        return `
          <div class="saved-plan-card ${isEditing ? "is-editing" : ""}" style="--plan-color:${col}">
            <div class="spc-top">
              <div class="spc-name">${sim.name}</div>
              <span class="badge ${tierBadgeClass(getTier(sim.peak_mit ?? 50))} mono">Peak ${sim.peak_mit}</span>
            </div>
            <div class="spc-meta">${sim.unit_id} • ${cfg.duration || 24}h • ${terr} • ${wx}${obsCount ? ` • ${obsCount} hazard${obsCount === 1 ? "" : "s"}` : ""}</div>
            <div class="spc-meta mono" style="font-size:10.5px">Unprepared: ${sim.peak_unmit}/100 → Prepared: ${sim.peak_mit}/100</div>
            <div class="spc-actions">
              <button class="btn ${isEditing ? "btn-primary" : "btn-outline"} btn-sm load-sim-btn" data-sim-id="${sim.id}">
                ${isEditing ? "Editing Now" : "Open / Edit"}
              </button>
              <button class="btn btn-danger-outline btn-sm delete-sim-btn" data-del-sim-id="${sim.id}">Delete</button>
            </div>
          </div>
        `;
      })
      .join("");

    el.savedPlansStrip.querySelectorAll(".load-sim-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const targetSim = storage.localSimulations.find((s) => s.id === btn.dataset.simId);
        if (targetSim) loadSimulationIntoPlanner(targetSim);
      });
    });

    el.savedPlansStrip.querySelectorAll(".delete-sim-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const delId = btn.dataset.delSimId;
        await storage.deleteSimulation(delId);
        if (state.planner.editingId === delId) {
          state.planner.editingId = null;
          state.planner.saveStatusMsg = "Plan deleted";
        }
        renderPlannerView();
      });
    });
  }

  // Sync Input Values without disrupting active typing cursor
  if (document.activeElement !== el.planNameInput) {
    el.planNameInput.value = plan.name;
  }
  if (document.activeElement !== el.planObjectiveInput) {
    el.planObjectiveInput.value = plan.objectiveLabel;
  }
  el.savePlanBtn.textContent = plan.editingId ? "Update Saved Plan" : "Save Plan";
  el.editingPlanBadge.textContent = plan.saveStatusMsg || (plan.editingId ? "Editing Saved Plan" : "Unsaved Draft");
  el.editingPlanBadge.className = `badge ${plan.editingId ? "badge-ok" : "badge-muted"}`;

  el.planUnitSelect.value = plan.unitId;
  el.planTemplateSelect.value = plan.templateId;
  el.planRouteSelect.value = plan.routeId;
  el.planFormationSelect.value = plan.formationId;
  el.planTargetSelect.value = plan.targetId;
  el.planTerrainSelect.value = plan.terrainId;
  el.planWeatherSelect.value = plan.weatherId;
  el.planStartHour.value = String(plan.startHour);
  el.planDurationRange.value = String(plan.duration);
  el.planDurationVal.textContent = `${plan.duration}h`;

  // Render Multi-Select Tactical Obstacle Chips
  el.planObstacleChips.innerHTML = MISSION_OBSTACLES.map((obs) => {
    const active = plan.obstacles.has(obs.id);
    return `
      <button type="button" class="obstacle-chip ${active ? "is-active" : ""}" data-obs-id="${obs.id}" title="${obs.note}">
        <span>${active ? "✓" : "+"} ${obs.name}</span>
      </button>
    `;
  }).join("");

  el.planObstacleChips.querySelectorAll("[data-obs-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.obsId;
      if (plan.obstacles.has(id)) plan.obstacles.delete(id);
      else plan.obstacles.add(id);
      plan.saveStatusMsg = "Unsaved edits";
      renderPlannerView();
    });
  });

  const forecast = simulateMissionForecast({
    templateId: plan.templateId,
    startHour: plan.startHour,
    duration: plan.duration,
    unitSoldiers,
    activePrepIds: [...plan.activePrep],
    routeId: plan.routeId,
    formationId: plan.formationId,
    targetId: plan.targetId,
    objectiveLabel: plan.objectiveLabel,
    terrainId: plan.terrainId,
    weatherId: plan.weatherId,
    obstacleIds: [...plan.obstacles]
  });

  const st = forecast.stats;
  const peakRegName = displayRegionTitle(st.peakUnmitRegion);
  const curPt = forecast.timeline[plan.currentHour] || forecast.timeline[0];

  // BLUF Mission Readiness Verdict
  const isSafe = st.peakMit < 72;
  const isModerate = st.peakMit >= 72 && st.peakMit < 82;
  const blufColor =
    plan.activePrep.size === 0 && st.firstCritUnmit
      ? "#ef4444"
      : isSafe
        ? "#10b981"
        : isModerate
          ? "#f59e0b"
          : "#ef4444";

  const envSummary = `${forecast.terrain.name.split("/")[0].trim()} • ${forecast.weather.shortLabel}${forecast.obstacles.length ? ` • ${forecast.obstacles.length} hazard${forecast.obstacles.length > 1 ? "s" : ""}` : ""}`;
  let verdictText = "";
  if (plan.activePrep.size === 0) {
    verdictText = st.firstCritUnmit
      ? `<strong>HIGH RISK WITHOUT PREP:</strong> ${plan.unitId} (${envSummary}) is predicted to hit Needs Rest (72+) by <strong>H+${st.firstCritUnmit.hour} (${st.firstCritUnmit.clockLabel})</strong>, peaking at <strong>${st.peakUnmit}/100</strong> (${peakRegName}). Adjust route/formation or enable pre-mission prep below.`
      : `<strong>MANAGEABLE BASELINE:</strong> ${plan.unitId} stays below critical fatigue (peak ${st.peakUnmit}/100) for this course of action.`;
  } else if (isSafe) {
    verdictText = `<strong>MISSION READY WITH PREP:</strong> ${forecast.route.shortName} in ${forecast.formation.shortName} → ${forecast.target.code} (${envSummary}) cuts peak fatigue from <strong>${st.peakUnmit} → ${st.peakMit}/100</strong> (-${st.peakReduction} pts), with <strong>0 critical red-zone hours</strong>.`;
  } else {
    verdictText = `<strong>ADDITIONAL PREP OR COA ADJUSTMENT NEEDED:</strong> Under ${envSummary}, current prep lowers peak fatigue from <strong>${st.peakUnmit} → ${st.peakMit}/100</strong>, but still crosses 72 at <strong>H+${st.firstCritMit.hour} (${st.firstCritMit.clockLabel})</strong>. Consider <strong>Reserve Rotation (DELTA-4)</strong>, <strong>Staggered Echelon</strong>, or an alternate route.`;
  }

  el.plannerBlufBanner.style.setProperty("--bluf-color", blufColor);
  el.plannerBlufBanner.innerHTML = `
    <div class="bluf-content">
      <div class="bluf-kicker">MISSION SUMMARY • ${plan.name} • ${plan.unitId}</div>
      <div class="bluf-text">${verdictText}</div>
    </div>
  `;

  // Rehearsal Scrubber & Interactive Route Map
  el.coaNoteText.textContent = `${forecast.terrain.note} ${forecast.weather.note}`;
  el.rehearsalPlayBtn.textContent = plan.playing ? "⏸ Pause Walkthrough" : "▶ Play Walkthrough";
  el.rehearsalScrubSlider.max = String(plan.duration);
  el.rehearsalScrubSlider.value = String(plan.currentHour);
  el.rehearsalHourBadge.textContent = `H+${String(curPt.hour).padStart(2, "0")} (${curPt.clockLabel})`;
  el.rehearsalPhaseBadge.textContent = `${curPt.phaseName} • Avg Fatigue ${curPt.mitigated}/100`;

  renderMissionRouteMapSvg(
    el.plannerRouteMapContainer,
    forecast,
    { currentHour: plan.currentHour, viewMode: state.viewMode, unitName: plan.unitId },
    {
      onSelectRoute: (routeId) => {
        state.planner.routeId = routeId;
        state.planner.saveStatusMsg = "Unsaved edits";
        renderPlannerView();
      },
      onSelectTarget: (targetId) => {
        state.planner.targetId = targetId;
        state.planner.saveStatusMsg = "Unsaved edits";
        renderPlannerView();
      }
    }
  );

  // Soldier-by-Soldier Simulated Walkthrough List at currentHour
  el.walkthroughTitle.textContent = `${plan.unitId} Simulated Personnel at H+${String(curPt.hour).padStart(2, "0")} (${curPt.clockLabel})`;
  el.plannerWalkthroughList.innerHTML = curPt.soldiers
    .map((m) => {
      const col = getTierColor(m.mitigated);
      const delta = m.unmitigated - m.mitigated;
      return `
        <div class="wt-row" style="--wt-color:${col}">
          <div>
            <div class="wt-name">${m.callsign} <span class="badge ${tierBadgeClass(m.tier)}">${displayTier(m.tier)}</span></div>
            <div class="wt-sub">${m.rank} • ${m.role}</div>
            <div class="wt-sub">Strained: <strong style="color:#e2e8f0">${displayRegionShort(m.peakRegion)}</strong></div>
          </div>
          <div class="wt-right">
            <div class="wt-score" style="color:${col}">${m.mitigated}</div>
            <div class="wt-sub mono">${delta > 0 ? `was ${m.unmitigated} (-${delta})` : "unprepared"}</div>
          </div>
        </div>
      `;
    })
    .join("");

  el.plannerChartTitle.textContent = `${plan.unitId} — ${forecast.template.name} (${forecast.route.shortName} • ${forecast.formation.shortName} → ${forecast.target.code})`;
  el.plannerChartSub.textContent = forecast.template.summary;

  // 4 Compact Forecast KPIs
  el.plannerKpiRow.innerHTML = `
    <div class="fkpi">
      <div class="fkpi-k">Without Prep Peak</div>
      <div class="fkpi-v" style="color:${getTierColor(st.peakUnmit)}">${st.peakUnmit} / 100</div>
      <div class="fkpi-sub">At H+${st.peakUnmitHour} (${st.peakUnmitClock}) • ${st.peakUnmitPhase}</div>
    </div>
    <div class="fkpi">
      <div class="fkpi-k">With Prep Peak</div>
      <div class="fkpi-v" style="color:${getTierColor(st.peakMit)}">${st.peakMit} / 100</div>
      <div class="fkpi-sub">${st.peakReduction > 0 ? `-${st.peakReduction} pts lower` : "No prep selected yet"}</div>
    </div>
    <div class="fkpi">
      <div class="fkpi-k">Hours Above Red Line</div>
      <div class="fkpi-v" style="color:${st.hoursCritMit === 0 ? "#34d399" : "#f87171"}">${st.hoursCritMit}h <span style="font-size:12px; color:#94a3b8">(was ${st.hoursCritUnmit}h)</span></div>
      <div class="fkpi-sub">${st.hoursCritMit === 0 ? "0 hours above 72" : `First red hour: H+${st.firstCritMit.hour}`}</div>
    </div>
    <div class="fkpi">
      <div class="fkpi-k">Most Tired Brain Area</div>
      <div class="fkpi-v" style="color:#38bdf8; font-size:15px">${officer ? BRAIN_REGIONS[st.peakUnmitRegion].plainShort : st.peakUnmitRegion}</div>
      <div class="fkpi-sub">${peakRegName}</div>
    </div>
  `;

  // Comparative Forecast SVG Chart (synced with playhead)
  renderForecastChartSvg(el.plannerChartContainer, forecast, state.viewMode, plan.currentHour);

  // Prep Toggles List
  el.prepActiveCount.textContent = `${plan.activePrep.size} of ${PREP_INTERVENTIONS.length} Active`;
  el.prepToggleList.innerHTML = PREP_INTERVENTIONS.map((item) => {
    const active = plan.activePrep.has(item.id);
    const protectsText = item.protects
      .map((code) => (officer ? BRAIN_REGIONS[code].plainShort : code))
      .join(", ");
    return `
      <label class="prep-toggle-item ${active ? "is-active" : ""}">
        <input type="checkbox" data-prep-id="${item.id}" ${active ? "checked" : ""} />
        <div class="prep-body">
          <div class="prep-top-row">
            <span class="prep-title">${item.title}</span>
            <span class="badge ${item.timing === "BEFORE" ? "badge-ok" : "badge-accent"}">${item.timing === "BEFORE" ? `BEFORE • ${item.timeTag}` : `DURING • ${item.timeTag}`}</span>
          </div>
          <div class="prep-desc">${item.plainDesc}</div>
          <div style="font-size:11px; color:#64748b; margin-top:4px">
            Protects: <strong style="color:#cbd5e1">${protectsText}</strong>${officer ? "" : ` • ${item.labRef}`}
          </div>
        </div>
      </label>
    `;
  }).join("");

  el.prepToggleList.querySelectorAll("[data-prep-id]").forEach((cb) => {
    cb.addEventListener("change", (e) => {
      const id = e.target.dataset.prepId;
      if (e.target.checked) plan.activePrep.add(id);
      else plan.activePrep.delete(id);
      renderPlannerView();
    });
  });

  // Auto-Generated Officer Preparation & Action Schedule
  el.checklistCountBadge.textContent = `${forecast.checklist.length} Scheduled`;
  if (!forecast.checklist.length) {
    el.plannerChecklist.innerHTML =
      '<div class="empty-state">No pre-mission or in-mission countermeasures selected. Toggle interventions on the left or click <strong>Apply Recommended Prep</strong> above to generate a timeline order.</div>';
  } else {
    el.plannerChecklist.innerHTML = forecast.checklist
      .map(
        (step) => `
          <div class="check-step ${step.timing === "BEFORE" ? "is-before" : ""}">
            <div class="check-step-top">
              <span class="check-when">${step.when}</span>
              <span class="badge badge-muted">Protects ${displayRegionShort(step.region)}</span>
            </div>
            <div class="check-title">${step.title}</div>
            <div class="check-detail">${step.detail}</div>
          </div>
        `
      )
      .join("");
  }
}

function renderAll() {
  renderHeaderStatus();
  if (state.activeView === "map") renderMapView();
  if (state.activeView === "overview") renderOverview();
  if (state.activeView === "soldier") renderSoldierDiagnostics();
  if (state.activeView === "planner") renderPlannerView();
  if (state.activeView === "telemetry") renderTelemetryView();
}

/* ==================== EVENT WIRING & BOOTSTRAP ==================== */

function bindEvents() {
  el.modeCommanderBtn.addEventListener("click", () => setViewMode("commander"));
  el.modeTechnicalBtn.addEventListener("click", () => setViewMode("technical"));

  el.guideToggleBtn.addEventListener("click", () => {
    state.showGuide = !state.showGuide;
    renderHeaderStatus();
  });

  el.dismissGuideBtn.addEventListener("click", () => {
    state.showGuide = false;
    renderHeaderStatus();
  });

  document.querySelectorAll(".nav-tab, .nav-view-btn").forEach((btn) => {
    btn.addEventListener("click", () => switchView(btn.dataset.view));
  });

  el.backToMapBtn.addEventListener("click", () => switchView("map"));

  // Mission Forecast & Prep Planner Controls
  el.newPlanBtn.addEventListener("click", createBlankPlan);
  el.savePlanBtn.addEventListener("click", () => saveCurrentPlannerSimulation(false));
  el.saveAsNewBtn.addEventListener("click", () => saveCurrentPlannerSimulation(true));
  el.exportBriefBtn.addEventListener("click", exportMissionBrief);
  el.briefCloseBtn.addEventListener("click", () => el.briefModal.classList.add("hidden"));
  el.briefModal.addEventListener("click", (e) => {
    if (e.target === el.briefModal) el.briefModal.classList.add("hidden");
  });
  el.briefPrintBtn.addEventListener("click", () => window.print());
  el.briefDownloadBtn.addEventListener("click", () => {
    const blob = new Blob([latestBriefHtmlDoc], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = latestBriefFilename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  el.planNameInput.addEventListener("input", (e) => {
    state.planner.name = e.target.value;
    state.planner.saveStatusMsg = "Unsaved edits";
  });

  el.planObjectiveInput.addEventListener("input", (e) => {
    state.planner.objectiveLabel = e.target.value;
    state.planner.saveStatusMsg = "Unsaved edits";
    renderPlannerView();
  });

  el.planTerrainSelect.addEventListener("change", (e) => {
    state.planner.terrainId = e.target.value;
    state.planner.saveStatusMsg = "Unsaved edits";
    renderPlannerView();
  });

  el.planWeatherSelect.addEventListener("change", (e) => {
    state.planner.weatherId = e.target.value;
    state.planner.saveStatusMsg = "Unsaved edits";
    renderPlannerView();
  });

  el.planUnitSelect.addEventListener("change", (e) => {
    state.planner.unitId = e.target.value;
    state.planner.saveStatusMsg = "Unsaved edits";
    renderPlannerView();
  });

  el.planTemplateSelect.addEventListener("change", (e) => {
    const tpl = MISSION_TEMPLATES[e.target.value];
    state.planner.templateId = e.target.value;
    if (tpl) {
      state.planner.startHour = tpl.defaultStartHour;
      state.planner.duration = tpl.defaultDuration;
      if (tpl.defaultRoute) state.planner.routeId = tpl.defaultRoute;
      if (tpl.defaultTarget) state.planner.targetId = tpl.defaultTarget;
    }
    state.planner.currentHour = 0;
    stopRehearsalPlayback();
    renderPlannerView();
  });

  el.planRouteSelect.addEventListener("change", (e) => {
    state.planner.routeId = e.target.value;
    renderPlannerView();
  });

  el.planFormationSelect.addEventListener("change", (e) => {
    state.planner.formationId = e.target.value;
    renderPlannerView();
  });

  el.planTargetSelect.addEventListener("change", (e) => {
    state.planner.targetId = e.target.value;
    renderPlannerView();
  });

  el.planStartHour.addEventListener("change", (e) => {
    state.planner.startHour = Number(e.target.value);
    renderPlannerView();
  });

  el.planDurationRange.addEventListener("input", (e) => {
    state.planner.duration = Number(e.target.value);
    if (state.planner.currentHour > state.planner.duration) {
      state.planner.currentHour = state.planner.duration;
    }
    renderPlannerView();
  });

  // Rehearsal Playback & Hour Scrubber Controls
  el.rehearsalPlayBtn.addEventListener("click", () => {
    if (state.planner.playing) {
      stopRehearsalPlayback();
    } else {
      if (state.planner.currentHour >= state.planner.duration) {
        state.planner.currentHour = 0;
      }
      state.planner.playing = true;
      renderPlannerView();
      state.planner.playTimerId = setInterval(() => {
        if (state.planner.currentHour < state.planner.duration) {
          state.planner.currentHour += 1;
          renderPlannerView();
        } else {
          stopRehearsalPlayback();
        }
      }, 650);
    }
  });

  el.rehearsalPrevBtn.addEventListener("click", () => {
    stopRehearsalPlayback();
    state.planner.currentHour = Math.max(0, state.planner.currentHour - 1);
    renderPlannerView();
  });

  el.rehearsalNextBtn.addEventListener("click", () => {
    stopRehearsalPlayback();
    state.planner.currentHour = Math.min(state.planner.duration, state.planner.currentHour + 1);
    renderPlannerView();
  });

  el.rehearsalResetBtn.addEventListener("click", () => {
    stopRehearsalPlayback();
    state.planner.currentHour = 0;
    renderPlannerView();
  });

  el.rehearsalScrubSlider.addEventListener("input", (e) => {
    stopRehearsalPlayback();
    state.planner.currentHour = Number(e.target.value);
    renderPlannerView();
  });

  el.applyRecommendedPrepBtn.addEventListener("click", () => {
    state.planner.activePrep = new Set([
      "sleep_banking",
      "thermal_preload",
      "caffeine_2balert",
      "watch_naps",
      "autonomy_offload"
    ]);
    renderPlannerView();
  });

  el.clearPrepBtn.addEventListener("click", () => {
    state.planner.activePrep = new Set();
    renderPlannerView();
  });

  el.meshOverlayToggle.addEventListener("change", (e) => {
    state.showMeshOverlay = e.target.checked;
    renderMapView();
  });

  el.scenarioSelect.addEventListener("change", async (e) => {
    state.scenarioKey = e.target.value;
    if (state.scenarioKey === "emcon_blackout") {
      state.emconSilent = true;
    } else if (state.emconSilent) {
      state.emconSilent = false;
      await flushEmconQueue();
    }
    await runTelemetryTick(true);
  });

  el.emconBtn.addEventListener("click", async () => {
    state.emconSilent = !state.emconSilent;
    if (!state.emconSilent) {
      await flushEmconQueue();
    } else {
      renderAll();
    }
  });

  el.streamToggleBtn.addEventListener("click", () => {
    state.streaming = !state.streaming;
    renderHeaderStatus();
  });

  el.sensorOverlayToggle.checked = state.showOptodes;
  el.sensorOverlayToggle.addEventListener("change", (e) => {
    state.showOptodes = e.target.checked;
    renderSoldierDiagnostics();
  });

  el.forceBurstBtn.addEventListener("click", async () => {
    if (state.emconQueue.length) {
      await flushEmconQueue();
    } else {
      await runTelemetryTick(true);
    }
  });

  el.resetDbBtn.addEventListener("click", async () => {
    state.emconQueue = [];
    state.soldiers.forEach((s) => {
      s.cumulativeDrift = 0;
      s.regionRelief = { DLPFC: 0, ACC: 0, PPC: 0, OCC: 0, PMASMA: 0, ARAS: 0 };
      s.history = [];
    });
    await storage.resetAll();
    for (let i = 0; i < 6; i++) {
      await runTelemetryTick(i === 5);
    }
  });
}

async function boot() {
  bindEvents();
  await storage.init();

  // Seed 2 contrasting sample COAs if no saved mission simulations exist yet
  if (!storage.localSimulations.length) {
    for (const sample of DEFAULT_SAVED_SIMULATIONS) {
      await storage.saveSimulation(sample);
    }
  }
  if (storage.localSimulations.length) {
    loadSimulationIntoPlanner(storage.localSimulations[0]);
    state.planner.saveStatusMsg = "";
  }

  for (let i = 0; i < 6; i++) {
    await runTelemetryTick(i === 5);
  }

  state.timerId = setInterval(() => {
    if (state.streaming) {
      runTelemetryTick(true);
    }
  }, 3500);
}

boot();
