// Stage 3 Workshop interactive logic (reads dynamic HFX_DATA + bilingual HFX_ZH_REPORT)

function wsTr(key, fallback) {
  return window.HFX_I18N ? window.HFX_I18N.t(key, fallback) : fallback;
}

// Spring comparison tester
function initMotionTester() {
  const triggerBtn = document.getElementById("springTriggerBtn");
  const tracks = document.querySelectorAll("[data-spring-track]");
  const stateLabel = document.getElementById("springStateLabel");
  if (!triggerBtn || tracks.length === 0) return;

  let toggled = false;
  const syncTravel = () => {
    tracks.forEach((track) => {
      const travel = Math.max(80, track.clientWidth - 46);
      track.style.setProperty("--puck-travel", `${travel}px`);
    });
  };
  const syncLabel = () => {
    if (!stateLabel) return;
    stateLabel.textContent = toggled
      ? wsTr("ws.springMoved", "Displaced: compare Spatial overshoot against critically damped Effects.")
      : wsTr("ws.springRest", 'Click "Replay Springs" to compare both curves. Automatically collapses under prefers-reduced-motion.');
  };

  syncTravel();
  window.addEventListener("resize", syncTravel);
  window.addEventListener("hfx:langchange", syncLabel);

  triggerBtn.addEventListener("click", () => {
    syncTravel();
    toggled = !toggled;
    tracks.forEach((track) => track.classList.toggle("is-triggered", toggled));
    syncLabel();
  });
}

// Filter chips
function initFilterChips() {
  const chips = document.querySelectorAll("[data-filter-chip]");
  const readout = document.getElementById("chipFilterReadout");
  if (chips.length === 0) return;

  const sync = () => {
    const active = Array.from(chips)
      .filter((chip) => chip.getAttribute("aria-pressed") === "true")
      .map((chip) => chip.dataset.filterChip);
    if (readout) readout.textContent = active.length ? active.join(" · ") : "None";
  };

  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      chip.setAttribute("aria-pressed", String(chip.getAttribute("aria-pressed") !== "true"));
      sync();
    });
  });
  sync();
}

// Switches & concurrency slider
function initControlsSandbox() {
  const usbSwitch = document.getElementById("wsSwitchUsb");
  const adbSwitch = document.getElementById("wsSwitchAdb");
  const guardSwitch = document.getElementById("wsSwitchGuard");
  const streamSlider = document.getElementById("wsStreamSlider");
  const streamValue = document.getElementById("wsStreamValue");
  const policySummary = document.getElementById("wsPolicySummary");
  if (!usbSwitch || !adbSwitch || !guardSwitch || !streamSlider) return;

  const sync = () => {
    const streams = Number(streamSlider.value);
    const unit = wsTr("ws.streamUnit", streams > 1 ? "streams" : "stream");
    if (streamValue) streamValue.textContent = `${streams} ${unit}`;
    if (!policySummary) return;

    if (usbSwitch.checked && adbSwitch.checked && !guardSwitch.checked) {
      policySummary.textContent = wsTr("ws.polWarn", "Warning: rndis0 (~110 MB/s) + throttled ADB (~20 MB/s) active without guard.");
    } else if (usbSwitch.checked && adbSwitch.checked && guardSwitch.checked) {
      policySummary.textContent = wsTr("ws.polGuard", `L4 Guard active: rndis0 uses ${streams} streams; 20 MB/s ADB quarantined.`).replace("{n}", String(streams));
    } else if (usbSwitch.checked) {
      policySummary.textContent = wsTr("ws.polUsb", `Wired NIC active with ${streams} streams alongside Wi-Fi 7 6 GHz.`).replace("{n}", String(streams));
    } else if (adbSwitch.checked) {
      policySummary.textContent = wsTr("ws.polAdb", `Fallback ADB active with ${streams} streams.`).replace("{n}", String(streams));
    } else {
      policySummary.textContent = wsTr("ws.polWifi", "Wired rails off: wireless Wi-Fi 7 6 GHz solo (~383 MB/s).");
    }
  };

  [usbSwitch, adbSwitch, guardSwitch, streamSlider].forEach((el) => {
    el.addEventListener("input", sync);
    el.addEventListener("change", sync);
  });
  window.addEventListener("hfx:langchange", sync);
  sync();
}

// Diagnostic profile switcher driven directly by HFX_DATA + HFX_ZH_REPORT
function initTelemetrySegmented() {
  const buttons = document.querySelectorAll("[data-profile-btn]");
  if (buttons.length === 0 || !window.HFX_DATA) return;

  let activeKey = "combined5g";

  const applyProfile = (key) => {
    activeKey = key;
    const item = window.HFX_DATA.benchmarks[key] || window.HFX_DATA.benchmarks.combined5g;
    const isZh = window.HFX_I18N && window.HFX_I18N.isZh();
    const zhB = isZh && window.HFX_ZH_REPORT && window.HFX_ZH_REPORT.benchmarks
      ? window.HFX_ZH_REPORT.benchmarks[item.id]
      : null;

    buttons.forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.profileBtn === item.id));
    });

    const setText = (id, value) => {
      const node = document.getElementById(id);
      if (node) node.textContent = value;
    };

    const wifiRail = item.rails.find((r) => r.id === "wifi7") || { mbps: 0 };
    const usbRail = item.rails.find((r) => r.id === "rndis0") || { mbps: 0 };
    const adbRail = item.rails.find((r) => r.id === "adb") || { mbps: 0 };
    const maxScale = 960;

    setText("meterProfileTitle", zhB ? zhB.label : item.label);
    setText("meterTotalValue", item.totalMBps.toFixed(1));
    setText("meterCeilingNote", zhB ? zhB.summary : item.summary);
    setText("meterWifiLegend", `Wi-Fi 7 6 GHz: ${wifiRail.mbps.toFixed(1)} MB/s`);
    setText("meterUsbLegend", `rndis0 Wired: ${usbRail.mbps.toFixed(1)} MB/s`);
    setText("meterAdbLegend", `USB ADB: ${adbRail.mbps.toFixed(1)} MB/s`);
    setText("meterDiagnosticNote", `Log ref: ${item.logRef}`);

    const badge = document.getElementById("meterStatusBadge");
    if (badge) {
      const tone = item.tone === "ok" ? "m3-chip--ok" : item.tone === "wifi" ? "m3-chip--wifi" : "m3-chip--warn";
      badge.className = `m3-chip m3-chip--telemetry ${tone}`;
      badge.innerHTML = `<span class="m3-chip__dot" aria-hidden="true"></span>${zhB ? zhB.badge : item.badge}`;
    }

    const setSeg = (id, val) => {
      const seg = document.getElementById(id);
      if (seg) seg.style.setProperty("--seg-pct", `${Math.min(100, Math.round((val / maxScale) * 100))}%`);
    };
    setSeg("meterSegWifi", wifiRail.mbps);
    setSeg("meterSegUsb", usbRail.mbps);
    setSeg("meterSegAdb", adbRail.mbps);
  };

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => applyProfile(btn.dataset.profileBtn));
  });
  window.addEventListener("hfx:langchange", () => applyProfile(activeKey));
  applyProfile("combined5g");
}

// Modal dialog sheet
function initModalSheet() {
  const backdrop = document.getElementById("ipcSheetBackdrop");
  const openButtons = document.querySelectorAll("[data-open-sheet]");
  const closeButtons = document.querySelectorAll("[data-close-sheet]");
  if (!backdrop || openButtons.length === 0) return;

  let lastOpener = null;
  const closeSheet = () => {
    backdrop.hidden = true;
    if (lastOpener) {
      lastOpener.focus();
      lastOpener = null;
    }
  };

  openButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      lastOpener = btn;
      backdrop.hidden = false;
      const closeTarget = backdrop.querySelector("[data-close-sheet]");
      if (closeTarget) closeTarget.focus();
    });
  });

  closeButtons.forEach((btn) => btn.addEventListener("click", closeSheet));
  backdrop.addEventListener("click", (event) => {
    if (event.target === backdrop) closeSheet();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !backdrop.hidden) closeSheet();
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initMotionTester();
  initFilterChips();
  initControlsSandbox();
  initTelemetrySegmented();
  initModalSheet();
});
