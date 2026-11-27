/**
 * SENTINEL-NEURO — Hybrid Storage & Telemetry Ingestion Adapter
 *
 * Automatically detects whether the local full-stack REST API + SQLite backend is reachable:
 *  - LOCAL FULL-STACK MODE: Persists 24-byte packets and interventions to /api/telemetry & /api/interventions
 *  - GITHUB PAGES DEMO MODE: Seamlessly falls back to in-browser LocalStorage/Indexed-style ring buffer
 *    so SMART Scholarship reviewers get a 100% functional live web experience with zero backend setup.
 */

const LS_PACKETS_KEY = "sentinel_neuro_packets_v1";
const LS_INTERVENTIONS_KEY = "sentinel_neuro_interventions_v1";
const LS_SIMULATIONS_KEY = "sentinel_neuro_simulations_v1";

export class StorageAdapter {
  constructor() {
    this.mode = "BROWSER_DEMO"; // 'LOCAL_API' | 'BROWSER_DEMO'
    this.engineLabel = "GitHub Pages In-Browser DB";
    this.localPackets = [];
    this.localInterventions = [];
    this.localSimulations = [];
    this.totalPersisted = 0;
  }

  async init() {
    // Only probe local API when served via http(s) and not explicitly on github.io
    const isGitHubPages = window.location.hostname.endsWith("github.io");
    const isHttp = window.location.protocol === "http:" || window.location.protocol === "https:";

    if (isHttp && !isGitHubPages) {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 900);
        const resp = await fetch("/api/health", { signal: controller.signal });
        clearTimeout(timer);
        if (resp.ok) {
          const info = await resp.json();
          this.mode = "LOCAL_API";
          this.engineLabel = info.engine || "SQLite 3 Local API";
          this.totalPersisted = info.packetCount || 0;
          await this._hydrateFromApi();
          return { mode: this.mode, engineLabel: this.engineLabel };
        }
      } catch {
        // Silently fall back to browser mode
      }
    }

    this.mode = "BROWSER_DEMO";
    this.engineLabel = isGitHubPages
      ? "GitHub Pages Live Mode (In-Browser Edge DB)"
      : "Standalone Static Mode (In-Browser Edge DB)";
    this._hydrateFromBrowser();
    return { mode: this.mode, engineLabel: this.engineLabel };
  }

  async _hydrateFromApi() {
    try {
      const [pResp, iResp, sResp] = await Promise.all([
        fetch("/api/packets?limit=60"),
        fetch("/api/interventions"),
        fetch("/api/simulations")
      ]);
      if (pResp.ok) {
        const pData = await pResp.json();
        this.localPackets = pData.packets || [];
      }
      if (iResp.ok) {
        const iData = await iResp.json();
        this.localInterventions = iData.interventions || [];
      }
      if (sResp.ok) {
        const sData = await sResp.json();
        this.localSimulations = sData.simulations || [];
      }
    } catch {
      // Keep empty
    }
  }

  _hydrateFromBrowser() {
    try {
      const pRaw = localStorage.getItem(LS_PACKETS_KEY);
      const iRaw = localStorage.getItem(LS_INTERVENTIONS_KEY);
      const sRaw = localStorage.getItem(LS_SIMULATIONS_KEY);
      this.localPackets = pRaw ? JSON.parse(pRaw) : [];
      this.localInterventions = iRaw ? JSON.parse(iRaw) : [];
      this.localSimulations = sRaw ? JSON.parse(sRaw) : [];
      this.totalPersisted = this.localPackets.length;
    } catch {
      this.localPackets = [];
      this.localInterventions = [];
      this.localSimulations = [];
    }
  }

  _saveBrowser() {
    try {
      localStorage.setItem(LS_PACKETS_KEY, JSON.stringify(this.localPackets.slice(0, 80)));
      localStorage.setItem(LS_INTERVENTIONS_KEY, JSON.stringify(this.localInterventions.slice(0, 50)));
      localStorage.setItem(LS_SIMULATIONS_KEY, JSON.stringify(this.localSimulations.slice(0, 40)));
    } catch {
      // Ignore storage quota errors in private browsing
    }
  }

  async ingestPackets(packets) {
    if (!packets.length) return;
    this.totalPersisted += packets.length;

    const stamped = packets.map((p, idx) => ({
      ...p,
      id: p.id || Date.now() + idx,
      received_at: new Date().toISOString()
    }));
    this.localPackets = [...stamped.reverse(), ...this.localPackets].slice(0, 80);

    if (this.mode === "LOCAL_API") {
      try {
        await fetch("/api/telemetry", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ packets })
        });
      } catch {
        // Fallback if server stopped mid-session
        this.mode = "BROWSER_DEMO";
        this.engineLabel = "Offline Fallback (In-Browser Edge DB)";
        this._saveBrowser();
      }
    } else {
      this._saveBrowser();
    }
  }

  async logIntervention(intervention) {
    const record = {
      ...intervention,
      id: Date.now(),
      applied_at: new Date().toISOString()
    };
    this.localInterventions = [record, ...this.localInterventions].slice(0, 50);

    if (this.mode === "LOCAL_API") {
      try {
        const resp = await fetch("/api/interventions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(intervention)
        });
        if (resp.ok) {
          const data = await resp.json();
          if (data.intervention) {
            this.localInterventions[0] = data.intervention;
          }
        }
      } catch {
        this._saveBrowser();
      }
    } else {
      this._saveBrowser();
    }
    return this.localInterventions[0];
  }

  async saveSimulation(sim) {
    const record = {
      ...sim,
      updated_at: new Date().toISOString()
    };
    const filtered = this.localSimulations.filter((s) => s.id !== record.id);
    this.localSimulations = [record, ...filtered];

    if (this.mode === "LOCAL_API") {
      try {
        const resp = await fetch("/api/simulations", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(record)
        });
        if (resp.ok) {
          const data = await resp.json();
          if (data.simulation) {
            this.localSimulations = [data.simulation, ...filtered];
          }
        }
      } catch {
        this._saveBrowser();
      }
    } else {
      this._saveBrowser();
    }
    return this.localSimulations[0];
  }

  async deleteSimulation(simId) {
    this.localSimulations = this.localSimulations.filter((s) => s.id !== simId);
    if (this.mode === "LOCAL_API") {
      try {
        await fetch(`/api/simulations?id=${encodeURIComponent(simId)}`, { method: "DELETE" });
      } catch {
        this._saveBrowser();
      }
    } else {
      this._saveBrowser();
    }
  }

  async resetAll() {
    this.localPackets = [];
    this.localInterventions = [];
    this.totalPersisted = 0;
    if (this.mode === "LOCAL_API") {
      try {
        await fetch("/api/reset", { method: "POST" });
      } catch {
        // ignore
      }
    }
    try {
      localStorage.removeItem(LS_PACKETS_KEY);
      localStorage.removeItem(LS_INTERVENTIONS_KEY);
    } catch {
      // ignore
    }
  }
}
