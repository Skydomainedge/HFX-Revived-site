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

// CTL-02 interactive showcase: 4-state switch matrix, Connected Button Group, SplitButtonLayout & Stop-Indicator Slider
function initCtl02Showcase() {
  const swOn = document.getElementById("wsCtlSwOn");
  const swOff = document.getElementById("wsCtlSwOff");
  const swNote = document.getElementById("wsCtlSwitchNote");
  const connBtns = document.querySelectorAll("[data-ctl-conn]");
  const splitBox = document.getElementById("wsSplitDemo");
  const splitMain = document.getElementById("wsSplitMainBtn");
  const splitStatus = document.getElementById("wsSplitStatus");
  const ctlSlider = document.getElementById("wsCtlSlider");
  const ctlSliderWrap = document.getElementById("wsCtlSliderWrap");
  const ctlSliderVal = document.getElementById("wsCtlSliderValue");

  if (swOn && swOff && swNote) {
    const syncSw = () => {
      const a = swOn.checked ? "ON" : "OFF";
      const b = swOff.checked ? "ON" : "OFF";
      swNote.textContent = wsTr("ws.ctlSwNote", "Interactive switches: {a} / {b} · Disabled controls locked at 38% opacity")
        .replace("{a}", a)
        .replace("{b}", b);
    };
    swOn.addEventListener("change", syncSw);
    swOff.addEventListener("change", syncSw);
    window.addEventListener("hfx:langchange", syncSw);
    syncSw();
  }

  if (connBtns.length) {
    connBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        connBtns.forEach((other) => other.setAttribute("aria-pressed", String(other === btn)));
      });
    });
  }

  if (splitBox && splitStatus) {
    let lastActionKey = "ws.splitIdle";
    let lastActionFallback = "Ready · click main action or menu";

    const renderSplitStatus = () => {
      splitStatus.textContent = wsTr(lastActionKey, lastActionFallback);
    };

    if (splitMain) {
      splitMain.addEventListener("click", () => {
        lastActionKey = "ws.splitSaved";
        lastActionFallback = "Action: Save Profile triggered";
        renderSplitStatus();
      });
    }

    splitBox.addEventListener("hfx:splitselect", (event) => {
      const val = event.detail && event.detail.value;
      if (val === "save-local") {
        lastActionKey = "ws.splitAct1";
        lastActionFallback = "Selected: Save to localStorage";
      } else if (val === "export-json") {
        lastActionKey = "ws.splitAct2";
        lastActionFallback = "Selected: Export IPC JSON";
      } else {
        lastActionKey = "ws.splitAct3";
        lastActionFallback = "Selected: Reset rail defaults";
      }
      renderSplitStatus();
    });

    window.addEventListener("hfx:langchange", renderSplitStatus);
    renderSplitStatus();
  }

  if (ctlSlider && ctlSliderWrap && ctlSliderVal) {
    const syncSlider = () => {
      const min = Number(ctlSlider.min === "" ? 0 : ctlSlider.min);
      const max = Number(ctlSlider.max === "" ? 100 : ctlSlider.max);
      const val = Number(ctlSlider.value);
      const pct = max > min ? Math.max(0, Math.min(100, ((val - min) / (max - min)) * 100)) : 0;
      ctlSliderWrap.style.setProperty("--slider-pct", `${pct.toFixed(2)}%`);
      ctlSliderVal.textContent = `${Math.round(val)}%`;
    };
    ctlSlider.addEventListener("input", syncSlider);
    ctlSlider.addEventListener("change", syncSlider);
    syncSlider();
  }
}

// LST-01 Segmented Asymmetrical List interactive showcase (1 / 2 / 4 item switcher + radio selection + switch list)
function initLst01Showcase() {
  const listEl = document.getElementById("wsLstRadioList");
  const countBtns = document.querySelectorAll("[data-lst-count]");
  const swMorph = document.getElementById("wsLstSwMorph");
  const swGuard = document.getElementById("wsLstSwGuard");
  const statusEl = document.getElementById("wsLstStatus");
  if (!listEl) return;

  const items = Array.from(listEl.querySelectorAll("[data-lst-item]"));
  if (!items.length) return;

  let activeCount = 4;
  let activeKey = items[0].dataset.lstItem;

  const syncStatus = () => {
    if (!statusEl) return;
    const shapeDesc = activeCount === 1
      ? wsTr("ws.lstShape1", "Solo (16px all outer)")
      : activeCount === 2
        ? wsTr("ws.lstShape2", "Caps (top/bottom 16px, inner 4px)")
        : wsTr("ws.lstShape4", "Full (16px ends, 4px inner, 20px selected)");
    const morphFlag = swMorph && swMorph.checked ? "ON" : "OFF";
    const guardFlag = swGuard && swGuard.checked ? "ON" : "OFF";
    statusEl.textContent = wsTr("ws.lstStatusTpl", "{count} visible · {shape} · Selected: {item} · Switches: {morph}/{guard}")
      .replace("{count}", String(activeCount))
      .replace("{shape}", shapeDesc)
      .replace("{item}", activeKey)
      .replace("{morph}", morphFlag)
      .replace("{guard}", guardFlag);
  };

  const applySelection = (key) => {
    activeKey = key;
    items.forEach((item) => {
      const on = item.dataset.lstItem === activeKey;
      item.setAttribute("aria-checked", String(on));
      item.setAttribute("aria-selected", String(on));
      item.classList.toggle("is-selected", on);
    });
    syncStatus();
  };

  const applyCount = (count) => {
    activeCount = Math.max(1, Math.min(items.length, Number(count) || 4));
    countBtns.forEach((btn) => {
      btn.setAttribute("aria-pressed", String(Number(btn.dataset.lstCount) === activeCount));
    });

    const visibleItems = [];
    items.forEach((item, idx) => {
      const isHidden = idx >= activeCount;
      item.hidden = isHidden;
      item.classList.remove("is-seg-first", "is-seg-last", "is-seg-only");
      if (!isHidden) visibleItems.push(item);
    });

    if (visibleItems.length === 1) {
      visibleItems[0].classList.add("is-seg-only");
    } else if (visibleItems.length > 1) {
      visibleItems[0].classList.add("is-seg-first");
      visibleItems[visibleItems.length - 1].classList.add("is-seg-last");
    }

    if (!visibleItems.some((item) => item.dataset.lstItem === activeKey)) {
      applySelection(visibleItems[0].dataset.lstItem);
    } else {
      syncStatus();
    }
  };

  items.forEach((item) => {
    item.addEventListener("click", () => applySelection(item.dataset.lstItem));
  });

  countBtns.forEach((btn) => {
    btn.addEventListener("click", () => applyCount(Number(btn.dataset.lstCount)));
  });

  if (swMorph) swMorph.addEventListener("change", syncStatus);
  if (swGuard) swGuard.addEventListener("change", syncStatus);
  window.addEventListener("hfx:langchange", syncStatus);

  applyCount(4);
  applySelection(activeKey);
}

// SHP-02 Curated Focal Shapes interactive showcase (Loader pause/resume + 4-slot budget readout)
function initShp02Showcase() {
  const tiles = Array.from(document.querySelectorAll("[data-shp-slot]"));
  const loaderEl = document.getElementById("wsShpLoader");
  const statusEl = document.getElementById("wsShpStatus");
  if (!tiles.length || !statusEl) return;

  let activeSlot = "loader";
  let loaderPaused = false;

  const renderStatus = () => {
    if (activeSlot === "loader") {
      const stateText = loaderPaused
        ? wsTr("ws.shpPaused", "Paused (click tile to resume)")
        : wsTr("ws.shpRunning", "Running (click tile to pause)");
      statusEl.textContent = wsTr(
        "ws.shpDescLoader",
        "Slot 1 · ContainedLoadingIndicator (androidx.compose.material3 / nsh07/Tomato) · 7-polygon morph (SoftBurst → Cookie9 → Pentagon → Pill → Sunny → Cookie4 → Oval), 650ms damped-spring beat + compound rotation · {state}"
      ).replace("{state}", stateText);
    } else if (activeSlot === "burst") {
      statusEl.textContent = wsTr("ws.shpDescBurst", "Slot 2 · SoftBurst (10-lobe) · Verification badges & schema milestones · Budget: <= 2 per page");
    } else if (activeSlot === "clover") {
      statusEl.textContent = wsTr("ws.shpDescClover", "Slot 3 · Clover4 (4-petal) · Identity, author & layer inspector emblems · Rotates 90deg on switch");
    } else {
      statusEl.textContent = wsTr("ws.shpDescSunny", "Slot 4 · Sunny (8-lobe) · Empty standby states & transfer completion anchors");
    }
  };

  tiles.forEach((tile) => {
    tile.addEventListener("click", () => {
      const slot = tile.dataset.shpSlot;
      activeSlot = slot;
      tiles.forEach((t) => t.setAttribute("aria-pressed", String(t === tile)));

      if (slot === "loader" && loaderEl) {
        loaderPaused = !loaderPaused;
        loaderEl.classList.toggle("is-paused", loaderPaused);
      } else {
        const focal = tile.querySelector(".m3-focal-shape");
        if (focal) {
          focal.classList.remove("is-spinning");
          void focal.offsetWidth;
          focal.classList.add("is-spinning");
        }
      }
      renderStatus();
    });
  });

  window.addEventListener("hfx:langchange", renderStatus);
  renderStatus();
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
  initCtl02Showcase();
  initLst01Showcase();
  initShp02Showcase();
  initTelemetrySegmented();
  initModalSheet();
});
