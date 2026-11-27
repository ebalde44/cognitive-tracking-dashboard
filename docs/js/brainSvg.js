/**
 * SENTINEL-NEURO — Realistic Anatomical Human Brain Visualizers & Trend Charts (Pure SVG)
 *
 * Includes:
 *  1. renderBrainMap: Dual-view (Left Lateral + Dorsal Top-Down) human brain with
 *     realistic gyri/sulci cortical folds, foliated cerebellum, contoured pons/medulla,
 *     and 6 clearly distinguishable, clickable anatomical lobes aligned to real fissures.
 *  2. renderSquadTrendSvg: Zero-dependency live multi-soldier cognitive fatigue chart.
 *  3. renderSoldierFigureSvg: Realistic tactical warfighter bust with a realistic folded
 *     human mini-brain above the helmet and a vertical 0-100 graduated fatigue scale.
 */

import { BRAIN_REGIONS, getTierColor } from "./neuroModel.js";

function scoreFill(score, alpha = 0.56) {
  if (score >= 72) return `rgba(239, 68, 68, ${alpha})`;
  if (score >= 46) return `rgba(245, 158, 11, ${alpha})`;
  return `rgba(16, 185, 129, ${alpha})`;
}

export function renderBrainMap(container, corticalMap, selectedRegion, showOptodes, onSelectRegion, viewMode = "commander") {
  const s = (code) => (corticalMap && corticalMap[code] ? corticalMap[code].fatigue_score : 30);
  const isCmd = viewMode === "commander";
  const lbl = (code) => {
    if (!isCmd) return code === "PMASMA" ? "PMA/SMA" : code === "DLPFC" ? "dlPFC" : code;
    return (
      {
        DLPFC: "Decision",
        ACC: "Focus",
        PMASMA: "Motor",
        PPC: "Spatial",
        OCC: "Vision",
        ARAS: "Sleep"
      }[code] || code
    );
  };

  const regionClass = (code) => {
    const score = s(code);
    const parts = ["brain-region-shape"];
    if (code === selectedRegion) parts.push("selected");
    if (score >= 72) parts.push("pulse-crit");
    return parts.join(" ");
  };

  // Authentic scalloped human left-lateral cerebrum silhouette
  const lateralCerebrumOutline =
    "M 68 164 C 60 144, 64 118, 76 98 C 88 78, 110 62, 138 54 C 164 46, 198 44, 232 50 C 266 56, 294 72, 312 96 C 328 118, 336 146, 332 174 C 328 198, 314 212, 294 216 C 276 219, 258 214, 240 212 C 214 218, 180 220, 150 210 C 130 203, 124 190, 118 184 C 98 184, 76 180, 68 164 Z";

  // Authentic scalloped top-down twin human cerebral hemispheres
  const dorsalLeftHemi =
    "M 122 58 C 102 58, 86 70, 76 92 C 66 116, 62 146, 64 176 C 66 206, 76 232, 92 248 C 102 257, 114 260, 122 256 Z";
  const dorsalRightHemi =
    "M 128 58 C 148 58, 164 70, 174 92 C 184 116, 188 146, 186 176 C 184 206, 174 232, 158 248 C 148 257, 136 260, 128 256 Z";

  const optodeLayer = showOptodes
    ? `
      <g class="optodes-layer" pointer-events="none">
        <!-- Lateral 10-20 / fNIRS optodes -->
        <g>
          <circle cx="106" cy="112" r="4.4" fill="#38bdf8" stroke="#06101c" stroke-width="1.5"/>
          <rect x="78" y="92" width="56" height="13" rx="3" fill="#07101c" fill-opacity="0.88" stroke="#38bdf8" stroke-width="0.6"/>
          <text x="106" y="101.5" text-anchor="middle" fill="#bae6fd" font-size="8" font-family="monospace">F3/fNIRS</text>

          <circle cx="152" cy="59" r="4" fill="#38bdf8" stroke="#06101c" stroke-width="1.5"/>
          <text x="152" y="49" text-anchor="middle" fill="#bae6fd" font-size="8.5" font-family="monospace">Fz</text>

          <circle cx="204" cy="54" r="4" fill="#38bdf8" stroke="#06101c" stroke-width="1.5"/>
          <text x="204" y="44" text-anchor="middle" fill="#bae6fd" font-size="8.5" font-family="monospace">C3</text>

          <circle cx="272" cy="79" r="4" fill="#38bdf8" stroke="#06101c" stroke-width="1.5"/>
          <text x="281" y="69" text-anchor="middle" fill="#bae6fd" font-size="8.5" font-family="monospace">P3</text>

          <circle cx="318" cy="156" r="4" fill="#38bdf8" stroke="#06101c" stroke-width="1.5"/>
          <text x="328" y="159" text-anchor="start" fill="#bae6fd" font-size="8.5" font-family="monospace">O1</text>
        </g>

        <!-- Dorsal bilateral optodes -->
        <g transform="translate(390,0)">
          <circle cx="96" cy="96" r="4" fill="#38bdf8" stroke="#06101c" stroke-width="1.4"/>
          <circle cx="154" cy="96" r="4" fill="#38bdf8" stroke="#06101c" stroke-width="1.4"/>
          <circle cx="125" cy="108" r="3.6" fill="#38bdf8" stroke="#06101c" stroke-width="1.3"/>
          <text x="125" y="86" text-anchor="middle" fill="#bae6fd" font-size="8" font-family="monospace">F3 · Fz · F4</text>

          <circle cx="88" cy="144" r="4" fill="#38bdf8" stroke="#06101c" stroke-width="1.4"/>
          <circle cx="162" cy="144" r="4" fill="#38bdf8" stroke="#06101c" stroke-width="1.4"/>
          <text x="125" y="148" text-anchor="middle" fill="#bae6fd" font-size="8" font-family="monospace">C3 · C4</text>

          <circle cx="92" cy="194" r="4" fill="#38bdf8" stroke="#06101c" stroke-width="1.4"/>
          <circle cx="158" cy="194" r="4" fill="#38bdf8" stroke="#06101c" stroke-width="1.4"/>
          <circle cx="125" cy="194" r="3.6" fill="#38bdf8" stroke="#06101c" stroke-width="1.3"/>
          <text x="125" y="183" text-anchor="middle" fill="#bae6fd" font-size="8" font-family="monospace">P3 · Pz · P4</text>

          <circle cx="106" cy="238" r="4" fill="#38bdf8" stroke="#06101c" stroke-width="1.4"/>
          <circle cx="144" cy="238" r="4" fill="#38bdf8" stroke="#06101c" stroke-width="1.4"/>
          <text x="125" y="252" text-anchor="middle" fill="#bae6fd" font-size="8" font-family="monospace">O1 · O2</text>
        </g>
      </g>
    `
    : "";

  container.innerHTML = `
    <svg class="brain-svg" viewBox="0 0 650 318" role="img" aria-label="Realistic Interactive Human Brain Cortical Fatigue Map">
      <defs>
        <pattern id="tacGridLarge" width="22" height="22" patternUnits="userSpaceOnUse">
          <path d="M 22 0 L 0 0 0 22" fill="none" stroke="rgba(56, 189, 248, 0.05)" stroke-width="1"/>
        </pattern>
        <radialGradient id="cortexBaseGrad" cx="42%" cy="35%" r="65%">
          <stop offset="0%" stop-color="#253750"/>
          <stop offset="60%" stop-color="#142032"/>
          <stop offset="100%" stop-color="#0b131f"/>
        </radialGradient>
        <linearGradient id="cerebellumGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#1e2e44"/>
          <stop offset="100%" stop-color="#0f1826"/>
        </linearGradient>
        <clipPath id="lateralCerebrumClip">
          <path d="${lateralCerebrumOutline}"/>
        </clipPath>
        <clipPath id="dorsalHemiClip">
          <path d="${dorsalLeftHemi} ${dorsalRightHemi}"/>
        </clipPath>
      </defs>

      <rect x="0" y="0" width="650" height="318" rx="8" fill="url(#tacGridLarge)"/>

      <!-- VIEW LABELS -->
      <text x="18" y="24" fill="#94a3b8" font-size="11" font-weight="700" letter-spacing="1.1">LEFT LATERAL HUMAN BRAIN VIEW</text>
      <text x="415" y="24" fill="#94a3b8" font-size="11" font-weight="700" letter-spacing="1.1">TOP-DOWN (DORSAL) HEMISPHERES</text>
      <line x1="382" y1="18" x2="382" y2="300" stroke="#1e2d40" stroke-width="1" stroke-dasharray="4 4"/>

      <!-- ==================== LEFT LATERAL ANATOMICAL BRAIN ==================== -->
      <g id="lateral-brain">
        <!-- Subtle cranial reference arc -->
        <path d="M 55 186 C 46 116, 92 42, 188 38 C 280 34, 344 90, 344 166 C 344 214, 312 248, 264 256"
              fill="none" stroke="#203147" stroke-width="1.2" stroke-dasharray="4 4"/>

        <!-- 6. ARAS (Anatomical Brainstem: Midbrain -> Pons Bulge -> Medulla Oblongata) -->
        <path data-region="ARAS" class="${regionClass("ARAS")}"
              d="M 196 196 L 228 202 C 234 212, 232 224, 224 234 C 228 250, 226 272, 220 294 L 198 290 C 202 268, 200 248, 195 234 C 188 224, 189 208, 196 196 Z"
              fill="${scoreFill(s("ARAS"), 0.58)}" stroke="${getTierColor(s("ARAS"))}" stroke-width="1.8" stroke-dasharray="4 2">
          <title>${BRAIN_REGIONS.ARAS.plainName} (ARAS): ${s("ARAS")}/100</title>
        </path>
        <!-- Pons & medullary anatomical ridges -->
        <g pointer-events="none" fill="none" stroke="#09111c" stroke-width="1.1" opacity="0.6">
          <path d="M 193 214 C 204 210, 218 212, 229 218"/>
          <path d="M 194 226 C 204 222, 217 224, 226 229"/>
          <path d="M 209 235 C 210 255, 209 274, 207 288"/>
        </g>

        <!-- Foliated Cerebellum (Anatomical Context) -->
        <path d="M 229 214 C 248 206, 294 206, 308 226 C 316 242, 298 265, 264 264 C 242 263, 226 246, 229 214 Z"
              fill="url(#cerebellumGrad)" stroke="#334a66" stroke-width="1.4"/>
        <!-- Realistic cerebellar folia striations -->
        <g pointer-events="none" fill="none" stroke="#476385" stroke-width="0.95" opacity="0.55">
          <path d="M 236 223 C 256 218, 284 219, 302 228"/>
          <path d="M 234 232 C 256 227, 286 229, 305 237"/>
          <path d="M 235 241 C 256 237, 285 239, 302 246"/>
          <path d="M 240 249 C 258 247, 280 248, 294 253"/>
          <path d="M 248 256 C 262 256, 276 256, 286 258"/>
        </g>
        <text x="270" y="244" text-anchor="middle" fill="#64748b" font-size="8.5" font-family="monospace" pointer-events="none">Cerebellum</text>

        <!-- Base 3D Cerebral Tissue -->
        <path d="${lateralCerebrumOutline}" fill="url(#cortexBaseGrad)"/>

        <!-- Clickable Anatomical Lobes Clipped Cleanly Inside Human Cerebrum Contour -->
        <g clip-path="url(#lateralCerebrumClip)">
          <!-- Temporal Lobe (Anatomical Context below Sylvian Fissure) -->
          <path d="M 122 184 C 154 166, 206 154, 256 152 L 266 216 C 216 222, 162 220, 128 202 Z"
                fill="#162334" stroke="#2c415c" stroke-width="1.2"/>

          <!-- 1. DLPFC (Anterior Frontal Lobe) -->
          <path data-region="DLPFC" class="${regionClass("DLPFC")}"
                d="M 56 184 L 56 50 L 164 44 C 156 80, 148 118, 140 162 C 132 174, 124 182, 118 188 Z"
                fill="${scoreFill(s("DLPFC"))}" stroke="${getTierColor(s("DLPFC"))}" stroke-width="2">
            <title>${BRAIN_REGIONS.DLPFC.plainName} (dlPFC): ${s("DLPFC")}/100 — Click for recovery actions</title>
          </path>

          <!-- 3. PMA/SMA (Premotor & Precentral Motor Strip anterior to Central Sulcus) -->
          <path data-region="PMASMA" class="${regionClass("PMASMA")}"
                d="M 164 44 L 222 44 C 212 80, 200 116, 190 156 L 140 162 C 148 118, 156 80, 164 44 Z"
                fill="${scoreFill(s("PMASMA"))}" stroke="${getTierColor(s("PMASMA"))}" stroke-width="2">
            <title>${BRAIN_REGIONS.PMASMA.plainName} (PMA/SMA): ${s("PMASMA")}/100</title>
          </path>

          <!-- 4. PPC (Posterior Parietal Lobe between Central Sulcus & Parieto-Occipital Sulcus) -->
          <path data-region="PPC" class="${regionClass("PPC")}"
                d="M 222 44 L 296 68 C 284 102, 272 134, 260 158 L 190 156 C 200 116, 212 80, 222 44 Z"
                fill="${scoreFill(s("PPC"))}" stroke="${getTierColor(s("PPC"))}" stroke-width="2">
            <title>${BRAIN_REGIONS.PPC.plainName} (PPC): ${s("PPC")}/100</title>
          </path>

          <!-- 5. OCC (Occipital Lobe posterior to Parieto-Occipital Sulcus) -->
          <path data-region="OCC" class="${regionClass("OCC")}"
                d="M 296 68 L 344 96 L 340 222 L 254 218 L 260 158 C 272 134, 284 102, 296 68 Z"
                fill="${scoreFill(s("OCC"))}" stroke="${getTierColor(s("OCC"))}" stroke-width="2">
            <title>${BRAIN_REGIONS.OCC.plainName} (Occipital): ${s("OCC")}/100</title>
          </path>

          <!-- 2. ACC (Medial Frontal Cingulate Projection — distinctive dashed medial cutaway) -->
          <path data-region="ACC" class="${regionClass("ACC")}"
                d="M 134 128 C 148 102, 182 98, 206 112 L 198 150 C 176 144, 154 148, 136 160 Z"
                fill="${scoreFill(s("ACC"), 0.72)}" stroke="${getTierColor(s("ACC"))}" stroke-width="2" stroke-dasharray="4 2.5">
            <title>${BRAIN_REGIONS.ACC.plainName} (ACC): ${s("ACC")}/100</title>
          </path>

          <!-- ==================== REALISTIC HUMAN CORTICAL GYRI & SULCI FOLDS ==================== -->
          <g pointer-events="none" fill="none" stroke="#070d16" stroke-linecap="round">
            <!-- Major Primary Fissures (thicker) -->
            <!-- Lateral (Sylvian) Fissure -->
            <path d="M 120 183 C 154 166, 206 154, 264 142 C 276 139, 288 134, 296 126" stroke-width="2.6" opacity="0.82"/>
            <!-- Central Sulcus (of Rolando) -->
            <path d="M 220 48 C 212 78, 202 110, 192 146" stroke-width="2.4" opacity="0.8"/>
            <!-- Parieto-Occipital Sulcus -->
            <path d="M 293 74 C 282 104, 272 130, 262 154" stroke-width="2.1" opacity="0.74"/>

            <!-- Secondary Frontal, Parietal, Occipital & Temporal Gyral Folds -->
            <g stroke-width="1.65" opacity="0.68">
              <!-- Superior & Inferior Frontal Sulci -->
              <path d="M 162 52 C 155 78, 148 102, 142 124"/>
              <path d="M 88 98 C 110 86, 134 86, 152 96"/>
              <path d="M 74 134 C 94 124, 116 126, 134 136"/>
              <path d="M 80 162 C 98 156, 114 160, 126 168"/>
              <!-- Precentral & Postcentral folds -->
              <path d="M 192 52 C 184 74, 178 92, 174 106"/>
              <path d="M 244 56 C 236 82, 228 108, 218 134"/>
              <!-- Intraparietal & Supramarginal folds -->
              <path d="M 228 96 C 248 92, 268 96, 282 108"/>
              <path d="M 234 126 C 250 124, 264 128, 274 136"/>
              <!-- Occipital folds -->
              <path d="M 284 124 C 302 124, 316 132, 326 144"/>
              <path d="M 272 162 C 292 160, 310 166, 324 176"/>
              <path d="M 268 188 C 286 188, 302 192, 314 198"/>
              <!-- Temporal Superior & Middle Sulci -->
              <path d="M 142 194 C 174 182, 214 174, 254 168"/>
              <path d="M 164 208 C 194 200, 226 194, 256 192"/>
            </g>

            <!-- Soft 3D Specular Gyral Ridge Highlights -->
            <g stroke="#cbd5e1" stroke-width="0.9" opacity="0.22">
              <path d="M 124 179 C 158 162, 208 150, 264 138"/>
              <path d="M 216 52 C 208 82, 198 112, 189 144"/>
              <path d="M 92 94 C 112 83, 134 83, 150 92"/>
              <path d="M 232 92 C 250 88, 268 92, 280 103"/>
              <path d="M 286 120 C 302 120, 316 128, 324 139"/>
              <path d="M 146 190 C 176 178, 214 171, 252 165"/>
            </g>
          </g>
        </g>

        <!-- Outer Cerebral Cortex Crisp Rim -->
        <path d="${lateralCerebrumOutline}" fill="none" stroke="#476282" stroke-width="1.8" pointer-events="none"/>

        <!-- Crisp Legible Pill Labels Over Each Lobe -->
        <g pointer-events="none">
          <!-- DLPFC Label -->
          <rect x="78" y="122" width="60" height="31" rx="5" fill="#070e18" fill-opacity="0.78" stroke="${getTierColor(s("DLPFC"))}" stroke-width="0.9"/>
          <text x="108" y="135" text-anchor="middle" fill="#f8fafc" font-size="10" font-weight="700">${lbl("DLPFC")}</text>
          <text x="108" y="148" text-anchor="middle" fill="${getTierColor(s("DLPFC"))}" font-size="10" font-weight="700" font-family="monospace">${s("DLPFC")}</text>

          <!-- ACC Label -->
          <rect x="148" y="116" width="50" height="29" rx="5" fill="#070e18" fill-opacity="0.8" stroke="${getTierColor(s("ACC"))}" stroke-width="0.9"/>
          <text x="173" y="128" text-anchor="middle" fill="#f8fafc" font-size="9.5" font-weight="700">${lbl("ACC")}</text>
          <text x="173" y="140" text-anchor="middle" fill="${getTierColor(s("ACC"))}" font-size="9.5" font-weight="700" font-family="monospace">${s("ACC")}</text>

          <!-- PMA/SMA Label -->
          <rect x="158" y="64" width="54" height="29" rx="5" fill="#070e18" fill-opacity="0.78" stroke="${getTierColor(s("PMASMA"))}" stroke-width="0.9"/>
          <text x="185" y="76" text-anchor="middle" fill="#f8fafc" font-size="9.5" font-weight="700">${lbl("PMASMA")}</text>
          <text x="185" y="88" text-anchor="middle" fill="${getTierColor(s("PMASMA"))}" font-size="9.5" font-weight="700" font-family="monospace">${s("PMASMA")}</text>

          <!-- PPC Label -->
          <rect x="224" y="94" width="54" height="30" rx="5" fill="#070e18" fill-opacity="0.78" stroke="${getTierColor(s("PPC"))}" stroke-width="0.9"/>
          <text x="251" y="106" text-anchor="middle" fill="#f8fafc" font-size="10" font-weight="700">${lbl("PPC")}</text>
          <text x="251" y="119" text-anchor="middle" fill="${getTierColor(s("PPC"))}" font-size="10" font-weight="700" font-family="monospace">${s("PPC")}</text>

          <!-- OCC Label -->
          <rect x="272" y="156" width="50" height="30" rx="5" fill="#070e18" fill-opacity="0.78" stroke="${getTierColor(s("OCC"))}" stroke-width="0.9"/>
          <text x="297" y="168" text-anchor="middle" fill="#f8fafc" font-size="9.8" font-weight="700">${lbl("OCC")}</text>
          <text x="297" y="181" text-anchor="middle" fill="${getTierColor(s("OCC"))}" font-size="9.8" font-weight="700" font-family="monospace">${s("OCC")}</text>

          <!-- Temporal Context Label -->
          <text x="196" y="191" text-anchor="middle" fill="#64748b" font-size="8.8" font-family="monospace">Temporal</text>

          <!-- ARAS Callout -->
          <text x="172" y="256" text-anchor="end" fill="#e2e8f0" font-size="10" font-weight="700">${lbl("ARAS")} (${s("ARAS")})</text>
          <text x="172" y="268" text-anchor="end" fill="#64748b" font-size="8.5">${isCmd ? "Sleep Debt Estimate" : "Inferred Sleep/Arousal"}</text>
          <line x1="177" y1="254" x2="200" y2="254" stroke="#64748b" stroke-width="1"/>

          <!-- Orientation cues -->
          <text x="16" y="148" fill="#64748b" font-size="9" font-family="monospace">${isCmd ? "FRONT" : "ANT"}</text>
          <text x="342" y="148" fill="#64748b" font-size="9" font-family="monospace">${isCmd ? "BACK" : "POST"}</text>
        </g>
      </g>

      <!-- ==================== RIGHT DORSAL (TOP-DOWN) HUMAN HEMISPHERES ==================== -->
      <g id="dorsal-brain" transform="translate(390, 0)">
        <!-- Nose / Anterior indicator -->
        <path d="M 116 52 L 125 40 L 134 52" fill="none" stroke="#38bdf8" stroke-width="1.5"/>
        <text x="125" y="36" text-anchor="middle" fill="#64748b" font-size="8.5" font-family="monospace">FRONT / NVG MOUNT</text>

        <!-- Base 3D Tissue for Both Hemispheres -->
        <path d="${dorsalLeftHemi} ${dorsalRightHemi}" fill="url(#cortexBaseGrad)"/>

        <!-- Clickable Bilateral Lobes Clipped to Organic Twin Hemispheres -->
        <g clip-path="url(#dorsalHemiClip)">
          <!-- Dorsal dlPFC bilateral -->
          <path data-region="DLPFC" class="${regionClass("DLPFC")}"
                d="M 55 54 L 195 54 L 195 122 L 55 122 Z"
                fill="${scoreFill(s("DLPFC"))}" stroke="${getTierColor(s("DLPFC"))}" stroke-width="1.8"/>

          <!-- Dorsal PMA/SMA bilateral central strip -->
          <path data-region="PMASMA" class="${regionClass("PMASMA")}"
                d="M 55 122 L 195 122 L 195 162 L 55 162 Z"
                fill="${scoreFill(s("PMASMA"))}" stroke="${getTierColor(s("PMASMA"))}" stroke-width="1.8"/>

          <!-- Dorsal PPC bilateral parietal bosses -->
          <path data-region="PPC" class="${regionClass("PPC")}"
                d="M 55 162 L 195 162 L 195 222 L 55 222 Z"
                fill="${scoreFill(s("PPC"))}" stroke="${getTierColor(s("PPC"))}" stroke-width="1.8"/>

          <!-- Dorsal Occipital bilateral poles -->
          <path data-region="OCC" class="${regionClass("OCC")}"
                d="M 55 222 L 195 222 L 195 266 L 55 266 Z"
                fill="${scoreFill(s("OCC"))}" stroke="${getTierColor(s("OCC"))}" stroke-width="1.8"/>

          <!-- Dorsal ACC midline arch -->
          <rect data-region="ACC" class="${regionClass("ACC")}"
                x="109" y="96" width="32" height="36" rx="11"
                fill="${scoreFill(s("ACC"), 0.74)}" stroke="${getTierColor(s("ACC"))}" stroke-width="1.8" stroke-dasharray="3.5 2"/>

          <!-- Realistic Bilateral Dorsal Gyri & Sulci Folds -->
          <g pointer-events="none" fill="none" stroke="#070d16" stroke-linecap="round">
            <!-- Bilateral Central Sulci -->
            <path d="M 122 154 C 106 148, 88 144, 68 136" stroke-width="2.1" opacity="0.78"/>
            <path d="M 128 154 C 144 148, 162 144, 182 136" stroke-width="2.1" opacity="0.78"/>
            <!-- Bilateral Superior Frontal & Precentral Sulci -->
            <g stroke-width="1.45" opacity="0.64">
              <path d="M 96 68 C 92 88, 90 108, 92 126"/>
              <path d="M 154 68 C 158 88, 160 108, 158 126"/>
              <path d="M 112 78 C 100 84, 86 92, 76 102"/>
              <path d="M 138 78 C 150 84, 164 92, 174 102"/>
              <!-- Parietal & Occipital Sulci -->
              <path d="M 114 176 C 100 184, 86 196, 78 210"/>
              <path d="M 136 176 C 150 184, 164 196, 172 210"/>
              <path d="M 118 206 C 106 216, 96 226, 90 238"/>
              <path d="M 132 206 C 144 216, 154 226, 160 238"/>
              <path d="M 116 234 C 108 242, 102 248, 98 252"/>
              <path d="M 134 234 C 142 242, 148 248, 152 252"/>
            </g>
            <!-- Soft specular highlights -->
            <g stroke="#cbd5e1" stroke-width="0.8" opacity="0.2">
              <path d="M 120 151 C 105 145, 88 141, 70 133"/>
              <path d="M 130 151 C 145 145, 162 141, 180 133"/>
              <path d="M 94 72 C 90 90, 88 108, 90 124"/>
              <path d="M 156 72 C 160 90, 162 108, 160 124"/>
            </g>
          </g>
        </g>

        <!-- Crisp Twin Hemisphere Outlines & Longitudinal Fissure -->
        <path d="${dorsalLeftHemi}" fill="none" stroke="#476282" stroke-width="1.6" pointer-events="none"/>
        <path d="${dorsalRightHemi}" fill="none" stroke="#476282" stroke-width="1.6" pointer-events="none"/>
        <line x1="125" y1="58" x2="125" y2="257" stroke="#08101a" stroke-width="3" pointer-events="none"/>

        <!-- Legend note -->
        <text x="125" y="288" text-anchor="middle" fill="#64748b" font-size="9">
          ${showOptodes ? "Blue markers = Helmet 10-20 Dry-EEG & fNIRS sites" : "Click any lobe on either view to inspect"}
        </text>
      </g>

      ${optodeLayer}
    </svg>
  `;

  container.querySelectorAll("[data-region]").forEach((el) => {
    el.addEventListener("click", () => {
      const code = el.getAttribute("data-region");
      if (code && BRAIN_REGIONS[code]) {
        onSelectRegion(code);
      }
    });
  });
}

/**
 * Renders a crisp, zero-dependency multi-soldier SVG line chart showing cognitive fatigue trends.
 */
export function renderSquadTrendSvg(container, soldiers) {
  const width = 680;
  const height = 225;
  const padL = 38;
  const padR = 16;
  const padT = 18;
  const padB = 28;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const palette = ["#38bdf8", "#f59e0b", "#10b981", "#ef4444", "#a78bfa", "#2dd4bf"];

  const maxLen = Math.max(2, ...soldiers.map((s) => s.history.length));
  const xFor = (i, len) => padL + (len <= 1 ? plotW : (i / (maxLen - 1)) * plotW);
  const yFor = (val) => padT + plotH - (Math.max(0, Math.min(100, val)) / 100) * plotH;

  const critY = yFor(72);
  const elevY = yFor(46);

  const lines = soldiers
    .map((s, idx) => {
      if (!s.history.length) return "";
      const pts = s.history.map((h, i) => `${xFor(i, s.history.length).toFixed(1)},${yFor(h.score).toFixed(1)}`).join(" ");
      const last = s.history[s.history.length - 1];
      const lx = xFor(s.history.length - 1, s.history.length);
      const ly = yFor(last.score);
      const color = palette[idx % palette.length];
      return `
        <polyline fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round" points="${pts}" opacity="0.9"/>
        <circle cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="3.2" fill="${color}"/>
      `;
    })
    .join("");

  const legend = soldiers
    .map((s, idx) => {
      const color = palette[idx % palette.length];
      const x = padL + idx * 105;
      return `
        <g transform="translate(${x}, ${height - 10})">
          <rect x="0" y="-7" width="9" height="4" rx="2" fill="${color}"/>
          <text x="13" y="-2" fill="#94a3b8" font-size="9.5" font-family="monospace">${s.callsign}</text>
        </g>
      `;
    })
    .join("");

  container.innerHTML = `
    <svg viewBox="0 0 ${width} ${height}" width="100%" height="225" role="img" aria-label="Unit Cognitive Fatigue Trend Chart">
      <rect x="${padL}" y="${padT}" width="${plotW}" height="${critY - padT}" fill="rgba(239, 68, 68, 0.08)"/>
      <rect x="${padL}" y="${critY}" width="${plotW}" height="${elevY - critY}" fill="rgba(245, 158, 11, 0.05)"/>

      ${[0, 25, 50, 75, 100]
        .map((v) => {
          const y = yFor(v);
          return `
            <line x1="${padL}" y1="${y}" x2="${padL + plotW}" y2="${y}" stroke="#1e2d40" stroke-width="1"/>
            <text x="${padL - 8}" y="${y + 3}" text-anchor="end" fill="#64748b" font-size="9.5" font-family="monospace">${v}</text>
          `;
        })
        .join("")}

      <line x1="${padL}" y1="${critY}" x2="${padL + plotW}" y2="${critY}" stroke="#ef4444" stroke-width="1.2" stroke-dasharray="5 4"/>
      <text x="${padL + plotW - 4}" y="${critY - 4}" text-anchor="end" fill="#f87171" font-size="9" font-family="monospace">NEEDS REST THRESHOLD (72)</text>

      <line x1="${padL}" y1="${elevY}" x2="${padL + plotW}" y2="${elevY}" stroke="#f59e0b" stroke-width="1" stroke-dasharray="3 4" opacity="0.7"/>

      ${lines}
      ${legend}
    </svg>
  `;
}

/**
 * Renders a realistic shaded tactical warfighter bust with a realistic anatomical
 * lateral human brain floating directly above the helmet (distinguishable anatomical
 * lobes, cortical gyri/sulci, cerebellum, pons/medulla, fMRI-style highlight on peak
 * fatigued lobe, and full outline colored by overall fatigue tier) paired with a
 * vertical 0-100 fatigue scale.
 */
export function renderSoldierFigureSvg(fatigueScore, dominantRegion, soldierId = "s0", viewMode = "commander") {
  const score = Math.max(0, Math.min(100, Math.round(fatigueScore)));
  const color = getTierColor(score);
  const isCrit = score >= 72;
  const uid = String(soldierId).replace(/[^a-zA-Z0-9_-]/g, "");
  const regMeta = BRAIN_REGIONS[dominantRegion];
  const captionLabel =
    viewMode === "commander" && regMeta
      ? regMeta.plainShort
      : dominantRegion === "PMASMA"
        ? "PMA/SMA"
        : dominantRegion;

  const barTop = 18;
  const barH = 108;
  const yAt = (v) => barTop + ((100 - v) / 100) * barH;
  const fillY = yAt(score);
  const fillH = Math.max(2, barTop + barH - fillY);
  const critY = yAt(72);
  const elevY = yAt(46);

  // Scalloped realistic human lateral cerebrum contour (0..64 x 0..46 local space)
  const cerebrumPath =
    "M 6 24 C 4 17, 6.5 10, 12 6 C 17 2.5, 24 1.5, 32 2 C 40 2.5, 48.5 5.5, 54.5 11.5 C 59.5 16.5, 61.2 23, 58.2 29 C 55.2 34, 49.2 36, 42 35.5 C 37 35, 34 33, 30 34 C 24 35.5, 17 35.2, 12 32.5 C 8 30.5, 6.5 27.5, 6 24 Z";

  // Anatomically bounded distinguishable lobe polygons (clipped inside cerebrumPath)
  const lobeShapes = {
    DLPFC: "M 3 34 L 3 1 L 24 1 C 22 10, 20 19, 18 28 L 12 34 Z",
    PMASMA: "M 24 1 L 35 1 C 33 10, 31 18, 29 25 L 18 28 C 20 19, 22 10, 24 1 Z",
    PPC: "M 35 1 L 51 6 C 48 13, 46 20, 44 25 L 29 25 C 31 18, 33 10, 35 1 Z",
    OCC: "M 51 6 L 63 12 L 62 37 L 43 37 L 44 25 C 46 20, 48 13, 51 6 Z",
    ACC: "M 18 16 C 21 11.5, 29 11, 33.5 14 L 32 23.5 C 27 22, 22 23, 18 25 Z"
  };

  const renderMiniLobe = (code) => {
    const isPeak = dominantRegion === code;
    const fill = isPeak ? `url(#lobeGlow-${uid})` : "#162438";
    const stroke = isPeak ? color : "#2f4663";
    const sw = isPeak ? "1.1" : "0.75";
    const dash = code === "ACC" ? 'stroke-dasharray="2 1.2"' : "";
    const cls = isPeak && isCrit ? "brain-region-shape pulse-crit" : "";
    return `<path d="${lobeShapes[code]}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${dash} class="${cls}"/>`;
  };

  const arasHighlight = dominantRegion === "ARAS";

  return `
    <svg class="soldier-fig-svg" viewBox="0 0 142 156" width="142" height="156" role="img" aria-label="Realistic warfighter cognitive fatigue visualization: ${score} out of 100, peak region ${dominantRegion}">
      <defs>
        <linearGradient id="scaleGrad-${uid}" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stop-color="#10b981"/>
          <stop offset="50%" stop-color="#f59e0b"/>
          <stop offset="78%" stop-color="#ef4444"/>
        </linearGradient>

        <radialGradient id="brainTissue-${uid}" cx="42%" cy="32%" r="65%">
          <stop offset="0%" stop-color="#273952"/>
          <stop offset="58%" stop-color="#152234"/>
          <stop offset="100%" stop-color="#0c1522"/>
        </radialGradient>

        <radialGradient id="lobeGlow-${uid}" cx="50%" cy="48%" r="64%">
          <stop offset="0%" stop-color="${color}" stop-opacity="0.96"/>
          <stop offset="72%" stop-color="${color}" stop-opacity="0.72"/>
          <stop offset="100%" stop-color="${color}" stop-opacity="0.34"/>
        </radialGradient>

        <linearGradient id="helmetGrad-${uid}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#3a4e68"/>
          <stop offset="45%" stop-color="#1f2d40"/>
          <stop offset="100%" stop-color="#101926"/>
        </linearGradient>

        <linearGradient id="skinGrad-${uid}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#4e6178"/>
          <stop offset="60%" stop-color="#334356"/>
          <stop offset="100%" stop-color="#1e2a38"/>
        </linearGradient>

        <linearGradient id="uniformGrad-${uid}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#27384d"/>
          <stop offset="100%" stop-color="#121c29"/>
        </linearGradient>

        <linearGradient id="vestGrad-${uid}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#32465e"/>
          <stop offset="55%" stop-color="#1e2c3e"/>
          <stop offset="100%" stop-color="#121c2a"/>
        </linearGradient>

        <linearGradient id="visorGrad-${uid}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.55"/>
          <stop offset="50%" stop-color="#0f2942" stop-opacity="0.9"/>
          <stop offset="100%" stop-color="#071320" stop-opacity="0.95"/>
        </linearGradient>

        <clipPath id="brainClip-${uid}">
          <path d="${cerebrumPath}"/>
        </clipPath>
      </defs>

      <!-- ==================== REALISTIC ANATOMICAL BRAIN ABOVE HEAD ==================== -->
      <g transform="translate(15, 6)">
        <ellipse cx="32" cy="21" rx="31" ry="19" fill="${color}" opacity="0.12"/>

        <!-- Brainstem (Pons + Medulla / ARAS) -->
        <path d="M 30 33 C 30 35, 29 37.5, 31 40 C 32.5 42.5, 33 45.5, 33.5 48 L 38.5 47.5 C 38.2 44.5, 38 41.5, 39.2 38.5 C 40.2 36, 39.5 34, 38 32.5 Z"
              fill="${arasHighlight ? `url(#lobeGlow-${uid})` : "#18263a"}"
              stroke="${color}" stroke-width="${arasHighlight ? "1.6" : "1.1"}"
              class="${arasHighlight && isCrit ? "brain-region-shape pulse-crit" : ""}"/>
        <path d="M 30.8 36.5 C 33 35.8, 36.5 36, 38.6 37.2" fill="none" stroke="#364e6b" stroke-width="0.7" opacity="0.8"/>

        <!-- Foliated Cerebellum -->
        <path d="M 38.5 34 C 42 32.5, 51 32.5, 54.5 36 C 56 39, 52.5 43.2, 46 43 C 41.5 42.8, 38.2 39.5, 38.5 34 Z"
              fill="#152234" stroke="${color}" stroke-width="1.25"/>
        <g stroke="#344c69" stroke-width="0.65" fill="none" opacity="0.85">
          <path d="M 40.5 36.2 C 44.5 35.4, 49.5 35.6, 53 37"/>
          <path d="M 40.5 38.5 C 44.5 37.8, 49.5 38.2, 52.5 39.4"/>
          <path d="M 41.8 40.7 C 45.2 40.3, 49 40.6, 51 41.3"/>
        </g>

        <!-- Cerebrum Base Tissue + Distinguishable Lobes + Realistic Gyri/Sulci -->
        <path d="${cerebrumPath}" fill="url(#brainTissue-${uid})"/>

        <g clip-path="url(#brainClip-${uid})">
          <!-- Temporal lobe base context -->
          <path d="M 14 28 C 22 25, 34 24, 45 24 L 46 37 L 12 37 Z" fill="#121d2d" stroke="#2c425e" stroke-width="0.75"/>

          <!-- Distinguishable Anatomical Lobes -->
          ${renderMiniLobe("DLPFC")}
          ${renderMiniLobe("PMASMA")}
          ${renderMiniLobe("PPC")}
          ${renderMiniLobe("OCC")}
          ${renderMiniLobe("ACC")}

          <!-- Realistic Cortical Sulci & Gyri Folds overlaid cleanly -->
          <g fill="none" stroke="#08101a" stroke-width="1.2" stroke-linecap="round" opacity="0.78">
            <path d="M 14 27.5 C 21 25, 30 23.5, 41 21 C 45 19.8, 48 18.5, 50 16.5"/>
            <path d="M 35 2.5 C 33 8.5, 31 14, 29 20"/>
            <path d="M 24.5 3.5 C 23 8.5, 21.5 13, 19.5 18"/>
            <path d="M 10.5 12.5 C 15 11.2, 19 11.8, 22 14"/>
            <path d="M 8 19.5 C 12 18.2, 16 19.2, 19 21.5"/>
            <path d="M 36 12 C 41 11, 45.5 12.2, 49.5 14.5"/>
            <path d="M 50.5 7.5 C 48.5 13, 46.8 18.5, 45 24"/>
            <path d="M 50.5 22 C 53.5 22.5, 56 24, 57.5 26.5"/>
            <path d="M 20 30.5 C 26 29, 33 28, 41 27.5"/>
          </g>

          <g fill="none" stroke="#8aa8cc" stroke-width="0.55" stroke-linecap="round" opacity="0.35">
            <path d="M 15 26.5 C 22 24.2, 31 22.8, 41 20"/>
            <path d="M 34 3.5 C 32 9.5, 30 14.5, 28.2 19.5"/>
            <path d="M 11 11.5 C 15.2 10.3, 19 10.9, 21.6 13"/>
          </g>
        </g>

        <!-- Entire Brain Outline Colored by Overall Soldier Fatigue Level -->
        <path d="${cerebrumPath}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round"/>
      </g>

      <!-- Subtle neural projection line connecting brain to soldier helmet -->
      <line x1="47" y1="53" x2="47" y2="59" stroke="${color}" stroke-width="1.2" stroke-dasharray="2 2" opacity="0.72"/>

      <!-- ==================== REALISTIC TACTICAL SOLDIER BUST ==================== -->
      <g class="soldier-silhouette" transform="translate(8, 0)">
        <path d="M 6 130 L 9 107 C 11 98, 17 93, 25 91 L 31 89 L 33 84 L 45 84 L 47 89 L 53 91 C 61 93, 67 98, 69 107 L 72 130 Z"
              fill="url(#uniformGrad-${uid})" stroke="#3b526e" stroke-width="1.2"/>
        <path d="M 31 86 L 39 95 L 47 86 L 45 83 L 33 83 Z" fill="#182536" stroke="#455f7e" stroke-width="0.9"/>
        <line x1="39" y1="95" x2="39" y2="101" stroke="#4f6c8e" stroke-width="0.9"/>

        <path d="M 22 91 L 28 89 L 30 98 L 48 98 L 50 89 L 56 91 L 58 103 L 61 129 L 17 129 L 20 103 Z"
              fill="url(#vestGrad-${uid})" stroke="#4c6685" stroke-width="1.15"/>
        <rect x="23" y="92.5" width="5.5" height="3.2" rx="0.8" fill="#0d1622" stroke="#6480a1" stroke-width="0.7"/>
        <rect x="49.5" y="92.5" width="5.5" height="3.2" rx="0.8" fill="#0d1622" stroke="#6480a1" stroke-width="0.7"/>
        <rect x="29.5" y="102" width="19" height="11.5" rx="1.8" fill="#0b1523" stroke="#38bdf8" stroke-width="0.95"/>
        <rect x="31.5" y="104" width="15" height="7.5" rx="0.8" fill="#102840"/>
        <line x1="33" y1="107.8" x2="44.5" y2="107.8" stroke="#38bdf8" stroke-width="0.8" opacity="0.8"/>
        <g stroke="#324762" stroke-width="0.9" fill="#182435">
          <rect x="22" y="116.5" width="10" height="11" rx="1"/>
          <rect x="34" y="116.5" width="10" height="11" rx="1"/>
          <rect x="46" y="116.5" width="10" height="11" rx="1"/>
        </g>

        <path d="M 33.5 80 L 33.5 87 C 35.5 89.5, 42.5 89.5, 44.5 87 L 44.5 80 Z"
              fill="url(#skinGrad-${uid})" stroke="#4a617c" stroke-width="0.8"/>
        <path d="M 28.5 70 C 28.5 76.5, 31.5 82.5, 35.5 84.5 C 37.5 85.4, 40.5 85.4, 42.5 84.5 C 46.5 82.5, 49.5 76.5, 49.5 70 Z"
              fill="url(#skinGrad-${uid})" stroke="#4d6582" stroke-width="1"/>
        <path d="M 39 73 L 38.2 78.2 L 40 78.6" fill="none" stroke="#223042" stroke-width="0.85" stroke-linecap="round"/>
        <path d="M 36.2 81.2 C 37.8 81.8, 40.2 81.8, 41.8 81.2" fill="none" stroke="#223042" stroke-width="0.8" stroke-linecap="round"/>

        <rect x="24.5" y="70.5" width="4.2" height="9.2" rx="2" fill="#131e2c" stroke="#536e8f" stroke-width="0.9"/>
        <rect x="49.3" y="70.5" width="4.2" height="9.2" rx="2" fill="#131e2c" stroke="#536e8f" stroke-width="0.9"/>
        <path d="M 26.8 78.5 C 28.5 82.5, 32.5 82.5, 36.5 81.5" fill="none" stroke="#64748b" stroke-width="1" stroke-linecap="round"/>
        <circle cx="36.8" cy="81.4" r="1.2" fill="#94a3b8"/>

        <path d="M 29 70.8 C 32 69.8, 36.5 70.2, 38.6 71.5 L 39.4 71.5 C 41.5 70.2, 46 69.8, 49 70.8 L 48.2 75 C 45.5 76, 41.5 75.5, 39.6 73.5 L 38.4 73.5 C 36.5 75.5, 32.5 76, 29.8 75 Z"
              fill="url(#visorGrad-${uid})" stroke="#6888ab" stroke-width="0.9"/>

        <path d="M 24.5 71 C 23.5 60.5, 29.5 54.5, 39 54.5 C 48.5 54.5, 54.5 60.5, 53.5 71 L 50.5 71.5 L 49.5 67.5 C 45 65.8, 33 65.8, 28.5 67.5 L 27.5 71.5 Z"
              fill="url(#helmetGrad-${uid})" stroke="#5e7999" stroke-width="1.25" stroke-linejoin="round"/>
        <path d="M 31 58 C 35 56, 43 56, 47 58" fill="none" stroke="#7c98b8" stroke-width="0.8" opacity="0.55" stroke-linecap="round"/>
        <path d="M 35.8 57.5 L 42.2 57.5 L 41.2 63.2 L 36.8 63.2 Z" fill="#101824" stroke="#7b96b5" stroke-width="0.85"/>
        <circle cx="39" cy="60.4" r="1.2" fill="#38bdf8" opacity="0.85"/>
        <path d="M 25.5 66.5 L 28.5 65.5 L 28.5 68.5 L 25.5 69 Z" fill="#1c2a3c" stroke="#6480a1" stroke-width="0.6"/>
        <path d="M 52.5 66.5 L 49.5 65.5 L 49.5 68.5 L 52.5 69 Z" fill="#1c2a3c" stroke="#6480a1" stroke-width="0.6"/>
        <path d="M 28.5 75.5 L 33 83.5 M 49.5 75.5 L 45 83.5" stroke="#2f4259" stroke-width="0.9"/>

        <path d="M 51 77 C 52.5 85, 50.5 96, 48.5 104" fill="none" stroke="#38bdf8" stroke-width="0.95" stroke-dasharray="2 1.8" opacity="0.8"/>
        <circle cx="48.5" cy="104" r="1.6" fill="#38bdf8"/>
      </g>

      <!-- Peak fatigued cortical region tag beneath soldier -->
      <text x="47" y="146" text-anchor="middle" fill="${color}" font-size="8.8" font-weight="700" font-family="monospace">${captionLabel}</text>

      <!-- ==================== VERTICAL FATIGUE SCALE (0-100) ==================== -->
      <g class="vertical-fatigue-scale">
        <rect x="102" y="${barTop}" width="12" height="${barH}" rx="4" fill="#0b121c" stroke="#283a52" stroke-width="1.1"/>
        <rect x="103" y="${fillY}" width="10" height="${fillH}" rx="3" fill="url(#scaleGrad-${uid})" opacity="0.92"/>
        <line x1="99" y1="${critY}" x2="117" y2="${critY}" stroke="#ef4444" stroke-width="1.2"/>
        <line x1="99" y1="${elevY}" x2="117" y2="${elevY}" stroke="#f59e0b" stroke-width="1.1" opacity="0.85"/>
        <polygon points="95,${fillY} 101,${fillY - 3.5} 101,${fillY + 3.5}" fill="${color}"/>

        <text x="119" y="${barTop + 4}" fill="#64748b" font-size="7.5" font-family="monospace">100</text>
        <text x="119" y="${critY + 3}" fill="#f87171" font-size="7.5" font-family="monospace">72</text>
        <text x="119" y="${elevY + 3}" fill="#fbbf24" font-size="7.5" font-family="monospace">46</text>
        <text x="119" y="${barTop + barH + 2}" fill="#64748b" font-size="7.5" font-family="monospace">0</text>

        <text x="108" y="146" text-anchor="middle" fill="${color}" font-size="8.5" font-weight="700" font-family="monospace">LVL</text>
      </g>
    </svg>
  `;
}
