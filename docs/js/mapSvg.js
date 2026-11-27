/**
 * SENTINEL-NEURO — Interactive Tactical Topographical Unit Map (Pure SVG)
 *
 * ATAK / MIL-STD-2525 inspired Area of Operations map displaying live unit
 * positions, MGRS grid overlays, CoT-PLI telemetry mesh links, and real-time
 * unit cognitive fatigue status. Clicking any unit navigates directly to that
 * unit's Unit Command Overview.
 */

import { BRAIN_REGIONS, getTierColor } from "./neuroModel.js";

function unitSymbolGraphic(symbolType, strokeColor) {
  if (symbolType === "INF") {
    return `
      <rect x="-22" y="-14" width="44" height="28" rx="3" fill="#0b1522" stroke="${strokeColor}" stroke-width="2"/>
      <line x1="-22" y1="-14" x2="22" y2="14" stroke="${strokeColor}" stroke-width="1.4" opacity="0.85"/>
      <line x1="22" y1="-14" x2="-22" y2="14" stroke="${strokeColor}" stroke-width="1.4" opacity="0.85"/>
    `;
  }
  if (symbolType === "RECON") {
    return `
      <rect x="-22" y="-14" width="44" height="28" rx="3" fill="#0b1522" stroke="${strokeColor}" stroke-width="2"/>
      <line x1="-22" y1="14" x2="22" y2="-14" stroke="${strokeColor}" stroke-width="1.6"/>
      <circle cx="0" cy="0" r="4.5" fill="none" stroke="${strokeColor}" stroke-width="1.4"/>
    `;
  }
  if (symbolType === "AVN") {
    return `
      <rect x="-22" y="-14" width="44" height="28" rx="3" fill="#0b1522" stroke="${strokeColor}" stroke-width="2"/>
      <path d="M -13 -6 L 13 6 L 13 -6 L -13 6 Z" fill="none" stroke="${strokeColor}" stroke-width="1.5"/>
    `;
  }
  // MECH
  return `
    <rect x="-22" y="-14" width="44" height="28" rx="3" fill="#0b1522" stroke="${strokeColor}" stroke-width="2"/>
    <rect x="-14" y="-7" width="28" height="14" rx="7" fill="none" stroke="${strokeColor}" stroke-width="1.5"/>
  `;
}

export function renderTacticalUnitMap(container, unitSummaries, options, onSelectUnit) {
  const { showMeshOverlay = true, emconSilent = false, selectedUnitId = null, viewMode = "commander" } = options;
  const isCmd = viewMode === "commander";

  // Command Post / TOC anchor point
  const tocPos = { x: 425, y: 268 };

  const meshLines = showMeshOverlay
    ? unitSummaries
        .map((u) => {
          const lineColor = emconSilent ? "#f59e0b" : "#38bdf8";
          const dash = emconSilent ? "3 6" : "6 4";
          const label = emconSilent
            ? isCmd ? "RADIO SILENT" : "EMCON BUF"
            : isCmd ? "RADIO SAFE" : "24B CoT-PLI";
          const mx = (u.mapPos.x + tocPos.x) / 2;
          const my = (u.mapPos.y + tocPos.y) / 2;
          return `
            <g class="mesh-link" pointer-events="none">
              <line x1="${u.mapPos.x}" y1="${u.mapPos.y}" x2="${tocPos.x}" y2="${tocPos.y}"
                    stroke="${lineColor}" stroke-width="1.4" stroke-dasharray="${dash}" opacity="0.58"/>
              <rect x="${mx - 36}" y="${my - 8}" width="72" height="14" rx="3" fill="#08101a" opacity="0.88" stroke="${lineColor}" stroke-width="0.6"/>
              <text x="${mx}" y="${my + 2}" text-anchor="middle" fill="${lineColor}" font-size="7.5" font-family="monospace">${label}</text>
            </g>
          `;
        })
        .join("")
    : "";

  const unitNodes = unitSummaries
    .map((u) => {
      const color = getTierColor(u.avgFatigue);
      const isCrit = u.avgFatigue >= 72 || u.criticalCount > 0;
      const isSelected = u.id === selectedUnitId;
      const regMeta = BRAIN_REGIONS[u.dominantRegion];
      const domLabel = regMeta ? (isCmd ? regMeta.plainShort : regMeta.code) : u.dominantRegion;
      const statusLine = isCmd
        ? `READY ${u.readiness}% · ${u.criticalCount > 0 ? `${u.criticalCount} NEED REST` : "ALL CLEAR"}`
        : `READY ${u.readiness}% · PEAK ${domLabel}${u.criticalCount > 0 ? ` · ${u.criticalCount} CRIT` : ""}`;
      return `
        <g class="map-unit-node ${isSelected ? "is-selected" : ""}" data-unit-id="${u.id}" transform="translate(${u.mapPos.x}, ${u.mapPos.y})">
          <!-- Readiness Aura Ring -->
          <circle cx="0" cy="0" r="38" fill="${color}" opacity="0.11"/>
          <circle cx="0" cy="0" r="30" fill="none" stroke="${color}" stroke-width="1.5" opacity="0.55"
                  class="${isCrit ? "map-pulse-ring" : ""}"/>
          ${isSelected ? `<circle cx="0" cy="0" r="35" fill="none" stroke="#38bdf8" stroke-width="1.6" stroke-dasharray="4 3"/>` : ""}

          <!-- MIL-STD-2525 Style Unit Box -->
          ${unitSymbolGraphic(u.symbolType, color)}

          <!-- Live Fatigue Score Pill (top-right corner) -->
          <rect x="14" y="-23" width="28" height="15" rx="7" fill="${color}" stroke="#08101a" stroke-width="1.4"/>
          <text x="28" y="-12.5" text-anchor="middle" fill="#061019" font-size="9.5" font-weight="800" font-family="monospace">${u.avgFatigue}</text>

          <!-- Unit Callsign & Tactical Readout Tag -->
          <g transform="translate(0, 26)">
            <rect x="-78" y="-8" width="156" height="39" rx="5" fill="#09121e" fill-opacity="0.93" stroke="${isSelected ? "#38bdf8" : "#263850"}" stroke-width="1.2"/>
            <text x="0" y="5" text-anchor="middle" fill="#f8fafc" font-size="11" font-weight="700" font-family="monospace">${u.name} · ${u.symbolType}</text>
            <text x="0" y="17" text-anchor="middle" fill="#94a3b8" font-size="8.5" font-family="monospace">${u.mgrs} · ${u.soldierCount} PAX</text>
            <text x="0" y="27" text-anchor="middle" fill="${color}" font-size="8.1" font-weight="700" font-family="monospace">
              ${statusLine}
            </text>
          </g>
          <title>Click to open Unit Command Overview for ${u.name} (${u.designation}) — Readiness ${u.readiness}%</title>
        </g>
      `;
    })
    .join("");

  container.innerHTML = `
    <svg class="tac-map-svg" viewBox="0 0 920 450" role="img" aria-label="Interactive Tactical Area Map of Unit Locations and Cognitive Readiness">
      <defs>
        <radialGradient id="mapVignette" cx="50%" cy="50%" r="72%">
          <stop offset="0%" stop-color="#0d1724"/>
          <stop offset="100%" stop-color="#060b12"/>
        </radialGradient>
        <pattern id="mgrsSubGrid" width="46" height="45" patternUnits="userSpaceOnUse">
          <path d="M 46 0 L 0 0 0 45" fill="none" stroke="rgba(56, 189, 248, 0.06)" stroke-width="0.8"/>
        </pattern>
      </defs>

      <!-- Base Terrain Surface -->
      <rect x="0" y="0" width="920" height="450" rx="8" fill="url(#mapVignette)"/>
      <rect x="0" y="0" width="920" height="450" rx="8" fill="url(#mgrsSubGrid)"/>

      <!-- Topographical Elevation Contours -->
      <g fill="none" stroke="#1b3048" stroke-width="1.1" opacity="0.72" pointer-events="none">
        <!-- Northern Ridge -->
        <path d="M 90 190 C 180 110, 290 82, 415 104 C 520 122, 625 90, 790 140"/>
        <path d="M 135 208 C 215 135, 315 112, 408 130 C 495 148, 608 122, 745 162"/>
        <path d="M 210 185 C 265 142, 340 132, 392 152 C 425 165, 385 205, 310 206 C 245 207, 185 206, 210 185 Z"/>
        <text x="330" y="102" fill="#3b5b7c" font-size="8.5" font-family="monospace">ELEV 420m · NORTH RIDGE</text>

        <!-- Eastern Urban Basin -->
        <path d="M 590 132 L 725 132 L 740 228 L 580 228 Z" stroke="#26405e" stroke-dasharray="4 3" fill="rgba(56, 189, 248, 0.025)"/>
        <text x="660" y="124" text-anchor="middle" fill="#3b5b7c" font-size="8.5" font-family="monospace">URBAN CORRIDOR (MOUT)</text>

        <!-- Southern Valley Contours -->
        <path d="M 75 360 C 210 302, 360 330, 515 300 C 660 272, 780 310, 880 278"/>
        <path d="M 110 402 C 250 350, 395 376, 560 342 C 690 315, 800 355, 895 330"/>
      </g>

      <!-- River / Water Feature -->
      <path d="M 0 272 C 115 262, 185 232, 290 250 C 405 270, 495 215, 620 245 C 725 270, 825 240, 920 264"
            fill="none" stroke="rgba(56, 189, 248, 0.22)" stroke-width="5" stroke-linecap="round" pointer-events="none"/>
      <path d="M 0 272 C 115 262, 185 232, 290 250 C 405 270, 495 215, 620 245 C 725 270, 825 240, 920 264"
            fill="none" stroke="rgba(56, 189, 248, 0.42)" stroke-width="1.2" pointer-events="none"/>

      <!-- MSR Tampa Supply Road -->
      <path d="M 120 448 C 225 380, 330 352, 430 335 C 540 316, 650 326, 785 448"
            fill="none" stroke="#475569" stroke-width="2.4" stroke-dasharray="10 5" opacity="0.55" pointer-events="none"/>
      <text x="455" y="346" fill="#64748b" font-size="8.5" font-family="monospace" pointer-events="none">MSR TAMPA</text>

      <!-- Major MGRS Grid Lines & Coordinate Labels -->
      <g stroke="rgba(148, 163, 184, 0.14)" stroke-width="1" pointer-events="none">
        ${[138, 276, 414, 552, 690, 828]
          .map(
            (x, i) => `
              <line x1="${x}" y1="0" x2="${x}" y2="450"/>
              <text x="${x + 4}" y="14" fill="#475569" font-size="9" font-family="monospace">4${i + 1}E</text>
            `
          )
          .join("")}
        ${[90, 180, 270, 360]
          .map(
            (y, i) => `
              <line x1="0" y1="${y}" x2="920" y2="${y}"/>
              <text x="8" y="${y - 4}" fill="#475569" font-size="9" font-family="monospace">8${4 - i}N</text>
            `
          )
          .join("")}
      </g>

      <!-- Sector Boundary Dividers -->
      <line x1="460" y1="24" x2="460" y2="426" stroke="#23364d" stroke-width="1" stroke-dasharray="6 6" pointer-events="none"/>
      <line x1="24" y1="248" x2="896" y2="248" stroke="#23364d" stroke-width="1" stroke-dasharray="6 6" pointer-events="none"/>

      <!-- CoT-PLI Mesh Telemetry Overlay -->
      ${meshLines}

      <!-- Tactical Operations Center (TOC / Database Anchor) -->
      <g transform="translate(${tocPos.x}, ${tocPos.y})" pointer-events="none">
        <polygon points="0,-13 12,0 0,13 -12,0" fill="#0f1e30" stroke="#38bdf8" stroke-width="1.8"/>
        <circle cx="0" cy="0" r="3" fill="#38bdf8"/>
        <rect x="-46" y="16" width="92" height="16" rx="3" fill="#07101b" stroke="#23364d" stroke-width="1"/>
        <text x="0" y="27" text-anchor="middle" fill="#38bdf8" font-size="8.5" font-weight="700" font-family="monospace">BN TOC · DB HUB</text>
      </g>

      <!-- Interactive Unit Markers -->
      ${unitNodes}

      <!-- HUD Compass & Scale Bar -->
      <g transform="translate(866, 46)" pointer-events="none">
        <circle cx="0" cy="0" r="20" fill="#08101a" fill-opacity="0.85" stroke="#263850" stroke-width="1.2"/>
        <polygon points="0,-14 4,-2 0,-5 -4,-2" fill="#38bdf8"/>
        <polygon points="0,14 4,2 0,5 -4,2" fill="#475569"/>
        <text x="0" y="-23" text-anchor="middle" fill="#94a3b8" font-size="9" font-weight="700" font-family="monospace">N</text>
      </g>

      <g transform="translate(22, 422)" pointer-events="none">
        <rect x="-6" y="-14" width="214" height="24" rx="4" fill="#08101a" fill-opacity="0.88" stroke="#233247" stroke-width="1"/>
        <line x1="4" y1="1" x2="74" y2="1" stroke="#94a3b8" stroke-width="2"/>
        <line x1="4" y1="-3" x2="4" y2="5" stroke="#94a3b8" stroke-width="1.5"/>
        <line x1="74" y1="-3" x2="74" y2="5" stroke="#94a3b8" stroke-width="1.5"/>
        <text x="82" y="4" fill="#94a3b8" font-size="9" font-family="monospace">2.0 km · MGRS 18S UJ</text>
      </g>

      <g transform="translate(650, 422)" pointer-events="none">
        <rect x="-8" y="-14" width="254" height="24" rx="4" fill="#08101a" fill-opacity="0.88" stroke="#233247" stroke-width="1"/>
        <text x="119" y="2" text-anchor="middle" fill="#cbd5e1" font-size="9" font-family="monospace">CLICK ANY UNIT MARKER TO INSPECT UNIT</text>
      </g>
    </svg>
  `;

  container.querySelectorAll("[data-unit-id]").forEach((node) => {
    node.addEventListener("click", () => {
      const unitId = node.getAttribute("data-unit-id");
      if (unitId) onSelectUnit(unitId);
    });
  });
}
