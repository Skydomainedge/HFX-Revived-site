// Simulator: strict dual-bus model (Path A: Wireless -> 5GbE/10GbE NIC; Path B: Direct USB Gen 1 / Gen 2 / USB4)

const SIM_STORAGE_KEY = "hfxSimPresetV4";

const USB_SPECS = {
  gen1: { label: "USB 3.2 Gen 1 (5 Gbps)", ceiling: 450.0, nicRate: 420.0, adbSolo: 120.0, adbShared: 30.0 },
  gen2: { label: "USB 3.2 Gen 2 (10 Gbps)", ceiling: 960.0, nicRate: 880.0, adbSolo: 240.0, adbShared: 45.0 },
  usb4: { label: "USB4 / 20-40 Gbps (Tablet & Next-Gen Mobile)", ceiling: 2200.0, nicRate: 1850.0, adbSolo: 420.0, adbShared: 70.0 }
};

const DEFAULT_STATE = {
  wifi7: true,
  wifi5Mlo: false,
  rndis0: true,
  adb: true,
  colorOsCap: true,
  l4Guard: false,
  hostNic: "5gbe",
  clientMimo: "2x2",
  usbGen: "gen1"
};

const PRESETS = {
  measured5g: { wifi7: true, wifi5Mlo: false, rndis0: true, adb: true, colorOsCap: true, l4Guard: false, hostNic: "5gbe", clientMimo: "2x2", usbGen: "gen1" },
  wifi7Solo:  { wifi7: true, wifi5Mlo: false, rndis0: false, adb: false, colorOsCap: true, l4Guard: false, hostNic: "5gbe", clientMimo: "2x2", usbGen: "gen1" },
  guarded:    { wifi7: true, wifi5Mlo: false, rndis0: true, adb: true, colorOsCap: true, l4Guard: true, hostNic: "5gbe", clientMimo: "2x2", usbGen: "gen1" },
  mlo2x2:     { wifi7: true, wifi5Mlo: true, rndis0: true, adb: false, colorOsCap: false, l4Guard: true, hostNic: "10gbe", clientMimo: "2x2", usbGen: "gen2" },
  mlo4x4:     { wifi7: true, wifi5Mlo: true, rndis0: true, adb: false, colorOsCap: false, l4Guard: true, hostNic: "10gbe", clientMimo: "4x4", usbGen: "usb4" }
};

function getCssVar(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

function tr(key, fallback) {
  return window.HFX_I18N ? window.HFX_I18N.t(key, fallback) : fallback;
}

// Compute Path A (Wireless -> PC NIC) and Path B (Direct USB) completely independently
function computeThroughput(state) {
  const is4x4 = state.clientMimo === "4x4";
  const usbSpec = USB_SPECS[state.usbGen] || USB_SPECS.gen1;
  const isMeasured2x2Base = !is4x4 && !state.wifi5Mlo && state.colorOsCap && state.hostNic === "5gbe" && state.usbGen === "gen1";

  // --- PATH A: Wireless Air Link -> PC 5GbE / 10GbE NIC ---
  let wifi6 = 0;
  let wifi5 = 0;
  let phyGbps = 0;

  if (state.wifi7) {
    phyGbps += is4x4 ? 11.53 : 5.76;
    if (isMeasured2x2Base) {
      wifi6 = state.rndis0 && state.adb && !state.l4Guard ? 381.2 : 383.0;
    } else {
      wifi6 = is4x4 ? 905.0 : 465.0;
    }
  }

  if (state.wifi5Mlo) {
    phyGbps += is4x4 ? 5.76 : 2.88;
    wifi5 = is4x4 ? 455.0 : 235.0;
  }

  const wifiNicCeiling = state.hostNic === "10gbe" ? 1150.0 : 585.0;
  const rawWireless = wifi6 + wifi5;
  let nicCapped = false;

  if (rawWireless > wifiNicCeiling) {
    const scale = wifiNicCeiling / rawWireless;
    wifi6 = Number((wifi6 * scale).toFixed(1));
    wifi5 = Number((wifi5 * scale).toFixed(1));
    nicCapped = true;
  }
  const wirelessTotal = Number((wifi6 + wifi5).toFixed(1));

  // --- PATH B: Independent Direct USB Bus (Gen 1 / Gen 2 / USB4) ---
  let rndis = 0;
  let adb = 0;
  let adbQuarantined = false;

  if (state.rndis0) {
    rndis = state.colorOsCap && state.usbGen === "gen1"
      ? 110.0
      : (state.colorOsCap ? Number((usbSpec.nicRate * 0.35).toFixed(1)) : usbSpec.nicRate);
  }

  if (state.adb) {
    const rawAdb = state.colorOsCap
      ? 20.0
      : (state.rndis0 ? usbSpec.adbShared : usbSpec.adbSolo);
    if (state.l4Guard && rawAdb < 35.0) {
      adb = 0;
      adbQuarantined = true;
    } else {
      adb = rawAdb;
    }
  }

  let usbCapped = false;
  if (rndis + adb > usbSpec.ceiling) {
    const scale = usbSpec.ceiling / (rndis + adb);
    rndis = Number((rndis * scale).toFixed(1));
    adb = Number((adb * scale).toFixed(1));
    usbCapped = true;
  }
  const usbTotal = Number((rndis + adb).toFixed(1));

  // Combined Dual-Bus Total = Path A + Path B (independent hardware interfaces)
  const total = Number((wirelessTotal + usbTotal).toFixed(1));
  const nicTag = state.hostNic.toUpperCase();
  const capWord = tr("sim.capPrefix", "cap ~");
  const satWord = tr("sim.saturated", "SATURATED");
  const usbLabel = tr(`sim.usbSpec.${state.usbGen}`, usbSpec.label);

  const busWifiMeta = phyGbps > 0
    ? `${state.clientMimo.toUpperCase()} ${phyGbps.toFixed(2)} Gbps PHY -> ${nicTag} (${capWord}${wifiNicCeiling} MB/s${nicCapped ? `, ${satWord}` : ""})`
    : `${nicTag} · ${tr("sim.wirelessIdle", "Wireless idle")}`;

  const busUsbMeta = `${usbLabel} (${capWord}${usbSpec.ceiling} MB/s${usbCapped ? `, ${satWord}` : ""})`;

  // Verdict badge & explanation
  let badge = tr("sim.v.standbyBadge", "Standby");
  let badgeTone = "m3-chip--assist";
  let note = tr("sim.v.standbyNote", "Enable at least one physical rail to simulate multi-rail aggregation.");

  if (total === 0) {
    return { wifi6, wifi5, rndis, adb, wirelessTotal, usbTotal, total, adbQuarantined, busWifiMeta, busUsbMeta, badge, badgeTone, note };
  }

  if (isMeasured2x2Base && state.wifi7 && state.rndis0 && state.adb && !state.l4Guard) {
    badge = tr("sim.v.measuredBadge", "Early Baseline");
    badgeTone = "m3-chip--warn";
    note = tr("sim.v.measuredNote", "Matches current 3-rail observation: Wi-Fi 7 carries 381.2 MB/s alongside rndis0 (110.0 MB/s) and throttled ADB (20.0 MB/s).");
  } else if (isMeasured2x2Base && state.wifi7 && !state.rndis0 && !state.adb) {
    badge = tr("sim.v.wifiBadge", "Wi-Fi 7 Solo");
    badgeTone = "m3-chip--wifi";
    note = tr("sim.v.wifiNote", "Single 320 MHz Wi-Fi 7 6 GHz wireless baseline at 383.0 MB/s with 5GbE headroom remaining.");
  } else if (state.usbGen === "usb4" && is4x4 && state.wifi7 && state.wifi5Mlo && state.hostNic === "10gbe") {
    badge = tr("sim.v.futureUsb4Badge", "4x4 MLO + USB4");
    badgeTone = "m3-chip--mlo";
    note = tr("sim.v.futureUsb4Note", "Next-gen projection for 4x4 MLO + USB4 phones and tablets: wireless saturates 10GbE (1,150 MB/s) while USB4 adds ~1,850 MB/s.");
  } else if (state.usbGen === "gen2" && !is4x4 && state.wifi7 && state.wifi5Mlo && state.hostNic === "10gbe") {
    badge = tr("sim.v.mlo2Gen2Badge", "2x2 MLO + Gen 2");
    badgeTone = "m3-chip--mlo";
    note = tr("sim.v.mlo2Gen2Note", "Projection combining 2x2 dual-band MLO (~700 MB/s over 10GbE) with USB 3.2 Gen 2 (~880 MB/s).");
  } else if (nicCapped) {
    badge = tr("sim.v.nicCapBadge", `${nicTag} Saturated`);
    badgeTone = "m3-chip--warn";
    note = tr("sim.v.nicCapNote", `Wireless air throughput (${rawWireless.toFixed(0)} MB/s) reaches the ${nicTag} backhaul ceiling (~${wifiNicCeiling} MB/s) while wired USB adds ${usbTotal.toFixed(1)} MB/s.`);
  } else if (adbQuarantined) {
    badge = tr("sim.v.guardBadge", "L4 Guard Active");
    badgeTone = "m3-chip--ok";
    note = tr("sim.v.guardNote", "L4 detects ADB below 35 MB/s and isolates it so tail chunks finish cleanly on fast rails.");
  } else if (!state.colorOsCap) {
    badge = tr("sim.v.unresBadge", "Unthrottled");
    badgeTone = "m3-chip--ok";
    note = tr("sim.v.unresNote", `Projected unthrottled aggregate: ${wirelessTotal.toFixed(1)} MB/s wireless + ${usbTotal.toFixed(1)} MB/s over ${usbSpec.label}.`);
  } else {
    badge = tr("sim.v.mixBadge", "Active Rail Mix");
    badgeTone = "m3-chip--usb";
    note = tr("sim.v.mixNote", `Active combination delivering ${wirelessTotal.toFixed(1)} MB/s wireless + ${usbTotal.toFixed(1)} MB/s wired USB under the simulated ColorOS throttle profile.`);
  }

  return { wifi6, wifi5, rndis, adb, wirelessTotal, usbTotal, total, adbQuarantined, busWifiMeta, busUsbMeta, badge, badgeTone, note };
}

function initSimulator() {
  const swWifi = document.getElementById("simWifi7");
  const swMlo5 = document.getElementById("simWifi5Mlo");
  const swRndis = document.getElementById("simRndis0");
  const swAdb = document.getElementById("simAdb");
  const swCap = document.getElementById("simColorOsCap");
  const swGuard = document.getElementById("simL4Guard");
  const hostButtons = document.querySelectorAll("[data-host-nic]");
  const mimoButtons = document.querySelectorAll("[data-client-mimo]");
  const usbButtons = document.querySelectorAll("[data-usb-gen]");
  const presetButtons = document.querySelectorAll("[data-sim-preset]");
  const burstBtn = document.getElementById("simBurstBtn");
  const resetBtn = document.getElementById("simResetBtn");
  const chunkTrack = document.getElementById("simChunkTrack");
  const idmCanvas = document.getElementById("simIdmCanvas");
  const chunkPctEl = document.getElementById("simChunkPct");
  const chunkLegendEl = document.getElementById("simChunkLegend");
  const burstLoaderEl = document.getElementById("simBurstLoader");
  const burstDoneEl = document.getElementById("simBurstDoneFocal");
  const standbyFocalEl = document.getElementById("simStandbyFocal");
  const canvas = document.getElementById("simHistoryCanvas");
  if (!swWifi || !swMlo5 || !canvas) return;

  const ctx = canvas.getContext("2d");
  const idmCtx = idmCanvas ? idmCanvas.getContext("2d") : null;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const history = [];
  const maxPoints = 20;
  let state = { ...DEFAULT_STATE };

  // 20 GB IDM-style random-breakpoint dynamic range-splitting state (rail-agnostic)
  const DATASET_GB = 20.0;
  const DATASET_MB = 20480;
  let idmSegments = [];
  let idmInitialCount = 0;
  let idmDynamicSplits = 0;
  let burstRealElapsed = 0;
  let burstTimeWarp = 6;

  // Discrete packet sampling animation state (unified column rise + calm 1-slot shift)
  let displayScale = 650;
  let shiftProgress = 1; // 0 -> 1 over 240ms when existing bars step left by 1 discrete slot
  let exitingBar = null; // Outgoing leftmost sample shrinking cleanly top-to-bottom
  let burstActive = false;
  let burstCompleted = false;
  let burstElapsed = 0;

  function syncBurstFocal() {
    if (burstLoaderEl) burstLoaderEl.hidden = !burstActive;
    if (burstDoneEl) burstDoneEl.hidden = !(burstCompleted && !burstActive);
  }
  let burstSentMB = 0;
  let burstSampleAcc = 0;
  let sampleTick = 0;
  let lastTs = 0;
  let rafId = null;

  // Smooth M3E emphasized deceleration (zero intra-segment overshoot collision)
  function easeOutEmphasized(t) {
    const c = Math.max(0, Math.min(1, t));
    return 1 - Math.pow(1 - c, 3.2);
  }

  function easeOutCubic(t) {
    const c = Math.max(0, Math.min(1, t));
    return 1 - Math.pow(1 - c, 3);
  }

  // Deterministic independent per-rail discrete packet variance
  function railJitter(tick, seed, spread) {
    const h = Math.sin(tick * 12.9898 + seed * 78.233) * 43758.5453;
    const frac = (h - Math.floor(h)) * 2 - 1;
    return 1 + frac * spread;
  }

  try {
    const raw = window.localStorage.getItem(SIM_STORAGE_KEY);
    if (raw) state = { ...DEFAULT_STATE, ...JSON.parse(raw) };
  } catch (_) {
    state = { ...DEFAULT_STATE };
  }

  function saveState() {
    try {
      window.localStorage.setItem(SIM_STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      /* Ignore restricted storage */
    }
  }

  function centerPresetInDock(btn, instant = false) {
    const dockBar = btn && btn.closest(".m3-segmented");
    if (!dockBar || dockBar.scrollWidth <= dockBar.clientWidth) return;
    const targetLeft = Math.max(0, btn.offsetLeft - (dockBar.clientWidth - btn.offsetWidth) / 2);
    dockBar.scrollTo({ left: targetLeft, behavior: instant || reducedMotion ? "auto" : "smooth" });
  }

  function syncPresetButtons(instantCenter = false) {
    let activeBtn = null;
    presetButtons.forEach((btn) => {
      const preset = PRESETS[btn.dataset.simPreset];
      const matches = Boolean(preset) && Object.keys(preset).every((k) => state[k] === preset[k]);
      btn.setAttribute("aria-pressed", String(matches));
      if (matches) activeBtn = btn;
    });
    if (activeBtn) centerPresetInDock(activeBtn, instantCenter);
  }

  function syncInputs() {
    swWifi.checked = state.wifi7;
    swMlo5.checked = state.wifi5Mlo;
    swRndis.checked = state.rndis0;
    swAdb.checked = state.adb;
    swCap.checked = state.colorOsCap;
    swGuard.checked = state.l4Guard;
    hostButtons.forEach((btn) => btn.setAttribute("aria-pressed", String(btn.dataset.hostNic === state.hostNic)));
    mimoButtons.forEach((btn) => btn.setAttribute("aria-pressed", String(btn.dataset.clientMimo === state.clientMimo)));
    usbButtons.forEach((btn) => btn.setAttribute("aria-pressed", String(btn.dataset.usbGen === state.usbGen)));
    syncPresetButtons();
  }

  function makeSample(base, tickIndex, initialAge = 1) {
    return {
      wifi6: base.wifi6 > 0 ? Number((base.wifi6 * railJitter(tickIndex, 1.3, 0.065)).toFixed(1)) : 0,
      wifi5: base.wifi5 > 0 ? Number((base.wifi5 * railJitter(tickIndex, 2.7, 0.08)).toFixed(1)) : 0,
      rndis: base.rndis > 0 ? Number((base.rndis * railJitter(tickIndex, 4.1, 0.035)).toFixed(1)) : 0,
      adb: base.adb > 0 ? Number((base.adb * railJitter(tickIndex, 5.9, 0.1)).toFixed(1)) : 0,
      age: initialAge
    };
  }

  function computeTargetScale() {
    const peak = history.reduce((acc, s) => Math.max(acc, s.wifi6 + s.wifi5 + s.rndis + s.adb), 0);
    if (peak > 2000) return 3200;
    if (peak > 1200) return 2000;
    if (peak > 650) return 1200;
    return 650;
  }

  // Draw one discrete sample column using unified combined-height rise (zero segment collision)
  function drawSampleColumn(sample, x, barW, padT, plotH, scale, colors, exitScale = 1, exitAlpha = 1) {
    const segs = [
      { val: sample.wifi6, color: colors.wifi },
      { val: sample.wifi5, color: colors.mlo },
      { val: sample.rndis, color: colors.usb },
      { val: sample.adb, color: colors.adb }
    ].filter((s) => s.val > 0);
    if (!segs.length) return;

    const segGap = 3;
    const availH = Math.max(20, plotH - Math.max(0, segs.length - 1) * segGap);
    const riseDur = 0.24; // Crisp 240ms unified combined-height upward draw
    const rawT = reducedMotion ? 1 : Math.max(0, Math.min(1, sample.age / riseDur));
    if (rawT <= 0) return;

    const heights = segs.map((s) => Math.max(4, (s.val / scale) * availH));
    const totalH = heights.reduce((acc, h) => acc + h, 0) + Math.max(0, segs.length - 1) * segGap;
    const riseFactor = reducedMotion ? 1 : easeOutEmphasized(rawT);
    let budget = totalH * riseFactor * exitScale;

    const radiusMax = Math.min(4, barW * 0.4);
    let yCursor = padT + plotH;
    ctx.globalAlpha = Math.min(1, rawT * 4) * exitAlpha;

    for (let i = 0; i < segs.length; i += 1) {
      if (budget <= 0.5) break;
      const targetH = heights[i];
      const drawnH = Math.min(targetH, budget);
      const r = Math.min(radiusMax, drawnH * 0.45);

      ctx.fillStyle = segs[i].color;
      ctx.beginPath();
      ctx.roundRect(x, yCursor - drawnH, barW, drawnH, r);
      ctx.fill();

      yCursor -= drawnH + segGap;
      budget -= targetH + segGap;
    }
    ctx.globalAlpha = 1;
  }

  // HiDPI-sharp discrete spaced packet telemetry chart (240ms unified upward draw, up to 3x DPR)
  function drawChart() {
    const cssW = canvas.clientWidth || 560;
    const cssH = 190;
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const targetW = Math.round(cssW * dpr);
    const targetH = Math.round(cssH * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const bg = getCssVar("--md-sys-color-surface-container-lowest");
    const gridColor = getCssVar("--md-sys-color-outline-variant");
    const textMuted = getCssVar("--md-sys-color-on-surface-variant");
    const colors = {
      wifi: getCssVar("--hfx-rail-wifi"),
      mlo: getCssVar("--hfx-rail-mlo"),
      usb: getCssVar("--hfx-rail-usb"),
      adb: getCssVar("--hfx-rail-adb")
    };

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, cssW, cssH);

    const padL = 46;
    const padR = 14;
    const padT = 18;
    const padB = 24;
    const plotW = cssW - padL - padR;
    const plotH = cssH - padT - padB;
    const scale = Math.max(200, displayScale);

    // Subtle reference gridlines
    ctx.strokeStyle = gridColor;
    ctx.lineWidth = 1;
    ctx.fillStyle = textMuted;
    ctx.font = "500 11px 'JetBrains Mono', 'Cascadia Mono', Consolas, 'PingFang SC', 'Microsoft YaHei UI', sans-serif";
    ctx.textBaseline = "middle";

    [0, 0.5, 1].forEach((ratio) => {
      const y = Math.round(padT + plotH * (1 - ratio)) + 0.5;
      ctx.globalAlpha = ratio === 0 ? 0.85 : 0.38;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(padL + plotW, y);
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.fillText(String(Math.round(scale * ratio)), 6, y);
    });

    // Discrete slot geometry with airy horizontal spacing & baseline sampling ticks
    const step = plotW / maxPoints;
    const barW = Math.max(6, Math.min(16, step * 0.56));
    const slotX = (slotIdx) => padL + (slotIdx + 0.5) * step - barW / 2;

    ctx.fillStyle = gridColor;
    ctx.globalAlpha = 0.55;
    for (let s = 0; s < maxPoints; s += 1) {
      const cx = padL + (s + 0.5) * step;
      ctx.beginPath();
      ctx.arc(cx, padT + plotH + 7, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Outgoing leftmost sample fades & shrinks cleanly inside slot 0
    if (exitingBar) {
      const ep = easeOutCubic(exitingBar.progress);
      const ex = slotX(0) - ep * step * 0.35;
      drawSampleColumn(exitingBar, ex, barW, padT, plotH, scale, colors, 1 - ep * 0.72, 1 - ep);
    }

    // Active discrete samples: old slots glide 1 step left, newest pops in-place at rightmost slot
    const shiftRem = (1 - easeOutCubic(shiftProgress)) * step;
    const lastIdx = history.length - 1;
    const baseOffset = maxPoints - history.length;

    for (let i = 0; i < history.length; i += 1) {
      const sample = history[i];
      const slot = baseOffset + i;
      const isNewestPop = i === lastIdx && sample.age < 0.45 && shiftProgress < 1;
      const x = slotX(slot) + (isNewestPop ? 0 : shiftRem);
      drawSampleColumn(sample, x, barW, padT, plotH, scale, colors, 1, 1);
    }
  }

  // Unified 60fps discrete animation driver (stops cleanly once settled)
  function ensureFrameLoop() {
    if (rafId !== null) return;
    lastTs = performance.now();
    rafId = window.requestAnimationFrame(stepFrame);
  }

  function pushDiscreteSample(base) {
    if (history.length >= maxPoints) {
      const oldest = history.shift();
      exitingBar = reducedMotion ? null : { ...oldest, progress: 0 };
    }
    sampleTick += 1;
    history.push(makeSample(base, sampleTick, reducedMotion ? 1 : 0));
    shiftProgress = reducedMotion ? 1 : 0;
    ensureFrameLoop();
  }

  // IDM-style dynamic range-splitting engine (random uneven breakpoints + mid-flight halving)
  function resetIdmIdle(base) {
    idmSegments = [];
    idmInitialCount = 0;
    idmDynamicSplits = 0;
    burstSentMB = 0;
    burstCompleted = false;
    syncBurstFocal();
    drawIdmBar(base);
  }

  function initIdmRandomRanges() {
    const count = 5 + Math.floor(Math.random() * 4); // 5..8 uneven initial breakpoints
    const rawWeights = [];
    let wSum = 0;
    for (let i = 0; i < count; i += 1) {
      const w = 0.45 + Math.random() * 1.15;
      rawWeights.push(w);
      wSum += w;
    }

    idmSegments = [];
    let cursor = 0;
    for (let i = 0; i < count; i += 1) {
      const span = i === count - 1 ? DATASET_MB - cursor : (rawWeights[i] / wSum) * DATASET_MB;
      const end = Math.min(DATASET_MB, cursor + span);
      idmSegments.push({
        start: cursor,
        cur: cursor,
        end,
        done: false,
        weight: 0.65 + Math.random() * 0.95
      });
      cursor = end;
    }
    idmInitialCount = count;
    idmDynamicSplits = 0;
    burstSentMB = 0;
  }

  function drawIdmBar(base) {
    const totalDoneMB = idmSegments.reduce((acc, s) => acc + Math.max(0, s.cur - s.start), 0);
    const pct = Math.min(100, Math.round((totalDoneMB / DATASET_MB) * 100));
    const doneGB = Math.min(DATASET_GB, totalDoneMB / 1024);

    if (chunkTrack) chunkTrack.setAttribute("aria-valuenow", String(pct));
    if (chunkPctEl) chunkPctEl.textContent = `${pct}% · ${doneGB.toFixed(1)} / ${DATASET_GB.toFixed(1)} GB`;

    if (idmCanvas && idmCtx) {
      const cssW = idmCanvas.clientWidth || 440;
      const cssH = 18;
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      const targetW = Math.round(cssW * dpr);
      const targetH = Math.round(cssH * dpr);
      if (idmCanvas.width !== targetW || idmCanvas.height !== targetH) {
        idmCanvas.width = targetW;
        idmCanvas.height = targetH;
      }

      idmCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const trackBg = getCssVar("--md-sys-color-surface-container-highest");
      const fillPrimary = getCssVar("--md-sys-color-primary");
      const headTint = getCssVar("--md-sys-color-on-primary");
      const tickColor = getCssVar("--md-sys-color-outline-variant");

      idmCtx.clearRect(0, 0, cssW, cssH);
      idmCtx.save();
      idmCtx.beginPath();
      idmCtx.roundRect(0, 0, cssW, cssH, cssH / 2);
      idmCtx.clip();

      // Solid tonal unfilled track
      idmCtx.fillStyle = trackBg;
      idmCtx.fillRect(0, 0, cssW, cssH);

      // Subtle breakpoint guide ticks across uneven ranges
      idmCtx.fillStyle = tickColor;
      idmCtx.globalAlpha = 0.5;
      idmSegments.forEach((seg) => {
        if (seg.start <= 0) return;
        const bx = Math.round((seg.start / DATASET_MB) * cssW);
        idmCtx.fillRect(bx, 2, 1, cssH - 4);
      });
      idmCtx.globalAlpha = 1;

      // Solid M3E primary fills for each active/completed byte range
      idmSegments.forEach((seg) => {
        const downloaded = Math.max(0, seg.cur - seg.start);
        if (downloaded <= 0.1) return;
        const x1 = (seg.start / DATASET_MB) * cssW;
        const w = (downloaded / DATASET_MB) * cssW + (seg.done ? 0.6 : 0);
        const rLeft = seg.start <= 0.5 ? cssH / 2 : 1.5;
        const rRight = seg.done ? 0 : Math.min(3, w * 0.4);

        idmCtx.fillStyle = fillPrimary;
        idmCtx.beginPath();
        idmCtx.roundRect(x1, 0, w, cssH, [rLeft, rRight, rRight, rLeft]);
        idmCtx.fill();

        // Crisp advancing head marker on active unfinished segments
        if (!seg.done && w > 4) {
          idmCtx.fillStyle = headTint;
          idmCtx.globalAlpha = 0.45;
          idmCtx.beginPath();
          idmCtx.roundRect(x1 + w - 3, 3, 2, cssH - 6, 1);
          idmCtx.fill();
          idmCtx.globalAlpha = 1;
        }
      });

      idmCtx.restore();
    }

    if (chunkLegendEl) {
      if (base.total <= 0) {
        chunkLegendEl.textContent = tr("sim.chunkIdle", "Standby (no active rail)");
      } else {
        const estSec = (DATASET_MB / base.total).toFixed(1);
        const estText = `${tr("sim.chunkEst", "Est.")} ${estSec}s`;
        if (!idmSegments.length) {
          chunkLegendEl.innerHTML = `<span>${tr("sim.chunkReady", "Random breakpoints generated on start")}</span><span>${estText}</span>`;
        } else if (pct >= 100) {
          const splitNote = idmDynamicSplits > 0 ? ` (+${idmDynamicSplits})` : "";
          chunkLegendEl.innerHTML = `<span>${tr("sim.chunkDoneSummary", "All dynamic ranges merged")} · ${idmSegments.length}${splitNote}</span><span>${estText}</span>`;
        } else {
          const activeCount = idmSegments.filter((s) => !s.done).length;
          const splitLabel = idmDynamicSplits > 0
            ? ` · ${tr("sim.chunkSplits", "Dynamic splits")} +${idmDynamicSplits}`
            : "";
          chunkLegendEl.innerHTML = `<span>${tr("sim.chunkActive", "Active ranges")}: ${activeCount}/${idmSegments.length}${splitLabel}</span><span>${estText}</span>`;
        }
      }
    }
  }

  function stepIdmSegments(simDt, base) {
    const active = idmSegments.filter((s) => !s.done);
    if (!active.length || base.total <= 0) return;

    const totalWeight = active.reduce((acc, s) => acc + s.weight, 0) || 1;
    const newlyFinished = [];

    active.forEach((seg) => {
      const sliceMB = base.total * (seg.weight / totalWeight) * simDt;
      seg.cur = Math.min(seg.end, seg.cur + sliceMB);
      if (seg.cur >= seg.end - 0.5) {
        seg.cur = seg.end;
        seg.done = true;
        newlyFinished.push(seg);
      }
    });

    // Authentic IDM dynamic halving: finished worker splits the largest remaining undownloaded gap
    newlyFinished.forEach(() => {
      if (idmSegments.length >= 14) return;
      const open = idmSegments.filter((s) => !s.done && (s.end - s.cur) >= 720);
      if (!open.length) return;
      open.sort((a, b) => (b.end - b.cur) - (a.end - a.cur));
      const target = open[0];
      const gap = target.end - target.cur;
      const splitAt = target.cur + gap * (0.45 + Math.random() * 0.1);
      const oldEnd = target.end;
      target.end = splitAt;
      idmSegments.push({
        start: splitAt,
        cur: splitAt,
        end: oldEnd,
        done: false,
        weight: 0.7 + Math.random() * 0.9
      });
      idmDynamicSplits += 1;
    });

    burstSentMB = idmSegments.reduce((acc, s) => acc + Math.max(0, s.cur - s.start), 0);
    drawIdmBar(base);
  }

  function stepFrame(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
    lastTs = now;

    // 1. Critically damped Y-axis scale transition
    const targetScale = computeTargetScale();
    if (reducedMotion) {
      displayScale = targetScale;
    } else {
      displayScale += (targetScale - displayScale) * Math.min(1, dt * 7.0);
      if (Math.abs(targetScale - displayScale) < 1) displayScale = targetScale;
    }

    // 2. Advance discrete horizontal 1-slot shift & outgoing top-down retract
    if (shiftProgress < 1) {
      shiftProgress = reducedMotion ? 1 : Math.min(1, shiftProgress + dt / 0.18);
    }
    if (exitingBar) {
      exitingBar.progress = reducedMotion ? 1 : exitingBar.progress + dt / 0.16;
      if (exitingBar.progress >= 1) exitingBar = null;
    }

    // 3. Advance per-sample unified-height rise ages (240ms duration)
    let animatingBars = false;
    for (let i = 0; i < history.length; i += 1) {
      if (history[i].age < 0.34) {
        history[i].age = reducedMotion ? 1 : history[i].age + dt;
        animatingBars = true;
      }
    }

    // 4. Discrete sampling clock (280ms) + 20 GB IDM dynamic range engine
    const burstIntervalSec = 0.28;
    if (burstActive) {
      const base = computeThroughput(state);
      const statusEl = document.getElementById("simBurstStatus");

      burstElapsed += dt;
      burstSampleAcc += dt;

      const simDt = dt * burstTimeWarp;
      burstRealElapsed += simDt;
      stepIdmSegments(simDt, base);

      if (burstSampleAcc >= burstIntervalSec) {
        burstSampleAcc -= burstIntervalSec;
        pushDiscreteSample(base);
      }

      const pct = Math.min(100, Math.round((burstSentMB / DATASET_MB) * 100));
      const doneGB = Math.min(DATASET_GB, burstSentMB / 1024);
      const wifiTag = tr("sim.burstWifiTag", "Wi-Fi");
      const usbTag = tr("sim.burstUsbTag", "USB");
      const realTag = tr("sim.burstRealTime", "Sim");
      if (statusEl) {
        statusEl.textContent = `${tr("sim.burstLabel", "20 GB chunk burst")}: ${pct}% (${doneGB.toFixed(1)} / ${DATASET_GB.toFixed(1)} GB) · ${wifiTag} ${base.wirelessTotal.toFixed(0)} + ${usbTag} ${base.usbTotal.toFixed(0)} MB/s`;
      }

      const allDone = idmSegments.length > 0 && idmSegments.every((s) => s.done);
      if (allDone || burstSentMB >= DATASET_MB - 1 || base.total <= 0) {
        idmSegments.forEach((s) => {
          s.cur = s.end;
          s.done = true;
        });
        burstSentMB = DATASET_MB;
        drawIdmBar(base);
        burstActive = false;
        burstCompleted = base.total > 0;
        syncBurstFocal();
        if (burstBtn) burstBtn.disabled = false;
        if (statusEl) {
          statusEl.textContent = `${tr("sim.burstDone", "20 GB burst complete")} · ${realTag} ${burstRealElapsed.toFixed(1)}s · ${wifiTag} ${base.wirelessTotal.toFixed(1)} + ${usbTag} ${base.usbTotal.toFixed(1)} MB/s`;
        }
      }
    }

    drawChart();

    const needsMore = burstActive
      || animatingBars
      || shiftProgress < 1
      || exitingBar !== null
      || Math.abs(targetScale - displayScale) >= 1;

    if (needsMore) {
      rafId = window.requestAnimationFrame(stepFrame);
    } else {
      rafId = null;
    }
  }

  function pushSampleAnimated(base) {
    pushDiscreteSample(base);
  }

  const kpiVals = { total: null, wifi: null, usb: null };
  let kpiRaf = null;

  function animateKpiReadouts(res, instant) {
    const elTotal = document.getElementById("simTotalValue");
    const elWifi = document.getElementById("simBusWifiSpeed");
    const elUsb = document.getElementById("simBusUsbSpeed");
    if (kpiRaf) {
      window.cancelAnimationFrame(kpiRaf);
      kpiRaf = null;
    }

    if (instant || reducedMotion || kpiVals.total === null) {
      kpiVals.total = res.total;
      kpiVals.wifi = res.wirelessTotal;
      kpiVals.usb = res.usbTotal;
      if (elTotal) elTotal.textContent = res.total.toFixed(1);
      if (elWifi) elWifi.textContent = `${res.wirelessTotal.toFixed(1)} MB/s`;
      if (elUsb) elUsb.textContent = `${res.usbTotal.toFixed(1)} MB/s`;
      return;
    }

    const from = { ...kpiVals };
    const startTs = performance.now();
    const duration = 240;

    function tick(now) {
      const t = Math.min(1, (now - startTs) / duration);
      const e = 1 - Math.pow(1 - t, 3);
      kpiVals.total = from.total + (res.total - from.total) * e;
      kpiVals.wifi = from.wifi + (res.wirelessTotal - from.wifi) * e;
      kpiVals.usb = from.usb + (res.usbTotal - from.usb) * e;
      if (elTotal) elTotal.textContent = kpiVals.total.toFixed(1);
      if (elWifi) elWifi.textContent = `${kpiVals.wifi.toFixed(1)} MB/s`;
      if (elUsb) elUsb.textContent = `${kpiVals.usb.toFixed(1)} MB/s`;
      if (t < 1) {
        kpiRaf = window.requestAnimationFrame(tick);
      } else {
        kpiVals.total = res.total;
        kpiVals.wifi = res.wirelessTotal;
        kpiVals.usb = res.usbTotal;
        if (elTotal) elTotal.textContent = res.total.toFixed(1);
        if (elWifi) elWifi.textContent = `${res.wirelessTotal.toFixed(1)} MB/s`;
        if (elUsb) elUsb.textContent = `${res.usbTotal.toFixed(1)} MB/s`;
        kpiRaf = null;
      }
    }
    kpiRaf = window.requestAnimationFrame(tick);
  }

  function render(addSample = true, resetChunks = true) {
    const res = computeThroughput(state);
    const setText = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };

    const isBooting = document.documentElement.classList.contains("hfx-booting");
    animateKpiReadouts(res, isBooting || !resetChunks);
    setText("simBusWifiMeta", res.busWifiMeta);
    setText("simBusUsbMeta", res.busUsbMeta);
    setText("simDiagnosticNote", res.note);
    if (standbyFocalEl) standbyFocalEl.hidden = res.total > 0;

    setText("simWifiVal", `${res.wifi6.toFixed(1)} MB/s`);
    setText("simMlo5Val", `${res.wifi5.toFixed(1)} MB/s`);
    setText("simRndisVal", `${res.rndis.toFixed(1)} MB/s`);
    setText("simAdbVal", res.adbQuarantined ? tr("sim.quarantined", "Quarantined") : `${res.adb.toFixed(1)} MB/s`);

    const badge = document.getElementById("simStatusBadge");
    if (badge) {
      badge.className = `m3-chip m3-chip--telemetry hfx-sim-status-chip ${res.badgeTone}`;
      badge.textContent = res.badge;
    }

    const wifiScale = state.hostNic === "10gbe" ? 1150 : 585;
    const usbScale = (USB_SPECS[state.usbGen] || USB_SPECS.gen1).ceiling;
    const setGauge = (id, val, cap) => {
      const el = document.getElementById(id);
      if (el) el.style.setProperty("--gauge-pct", `${Math.min(100, Math.round((val / cap) * 100))}%`);
    };
    setGauge("simWifiBar", res.wifi6, wifiScale);
    setGauge("simMlo5Bar", res.wifi5, wifiScale);
    setGauge("simRndisBar", res.rndis, usbScale);
    setGauge("simAdbBar", res.adb, usbScale);

    if (!burstActive && resetChunks) {
      resetIdmIdle(res);
    } else if (!burstActive) {
      drawIdmBar(res);
    }

    if (addSample) {
      pushSampleAnimated(res);
    } else {
      ensureFrameLoop();
    }
  }

  function seedHistory(cascade = false) {
    history.length = 0;
    exitingBar = null;
    shiftProgress = 1;
    const base = computeThroughput(state);
    for (let i = 0; i < maxPoints; i += 1) {
      sampleTick += 1;
      const startAge = cascade && !reducedMotion ? -i * 0.015 : 1;
      history.push(makeSample(base, sampleTick, startAge));
    }
    if (!cascade) {
      displayScale = computeTargetScale();
    }
  }

  [swWifi, swMlo5, swRndis, swAdb, swCap, swGuard].forEach((input) => {
    input.addEventListener("change", () => {
      state.wifi7 = swWifi.checked;
      state.wifi5Mlo = swMlo5.checked;
      state.rndis0 = swRndis.checked;
      state.adb = swAdb.checked;
      state.colorOsCap = swCap.checked;
      state.l4Guard = swGuard.checked;
      syncPresetButtons();
      saveState();
      render(true);
    });
  });

  hostButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.hostNic = btn.dataset.hostNic;
      syncInputs();
      saveState();
      render(true);
    });
  });

  mimoButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.clientMimo = btn.dataset.clientMimo;
      syncInputs();
      saveState();
      render(true);
    });
  });

  usbButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.usbGen = btn.dataset.usbGen;
      syncInputs();
      saveState();
      render(true);
    });
  });

  presetButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.simPreset;
      if (!PRESETS[key]) return;
      burstActive = false;
      burstCompleted = false;
      syncBurstFocal();
      if (burstBtn) burstBtn.disabled = false;
      presetButtons.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      centerPresetInDock(btn, false);
      state = { ...PRESETS[key] };
      syncInputs();
      saveState();
      seedHistory(true);
      render(false, true);
    });
  });

  if (burstBtn) {
    burstBtn.addEventListener("click", () => {
      const base = computeThroughput(state);
      const statusEl = document.getElementById("simBurstStatus");
      if (base.total <= 0) {
        if (statusEl) statusEl.textContent = tr("sim.v.standbyNote", "Enable at least one rail before running a burst.");
        return;
      }

      // Compute monotonic speed-aware playback warp so fast configs finish clearly faster
      const realSec = DATASET_MB / Math.max(1, base.total);
      const visualSec = Math.max(3.2, Math.min(7.2, 2.4 + Math.sqrt(realSec) * 0.48));
      burstTimeWarp = realSec / visualSec;

      initIdmRandomRanges();
      drawIdmBar(base);
      burstActive = true;
      burstCompleted = false;
      syncBurstFocal();
      burstElapsed = 0;
      burstRealElapsed = 0;
      burstSentMB = 0;
      burstSampleAcc = 0;
      burstBtn.disabled = true;
      // Fire the first discrete packet sample immediately on click
      pushDiscreteSample(base);
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      burstActive = false;
      burstCompleted = false;
      syncBurstFocal();
      if (burstBtn) burstBtn.disabled = false;
      state = { ...DEFAULT_STATE };
      try { window.localStorage.removeItem(SIM_STORAGE_KEY); } catch (_) { /* noop */ }
      syncInputs();
      seedHistory(true);
      render(false, true);
    });
  }

  const redrawCanvases = () => {
    drawChart();
    drawIdmBar(computeThroughput(state));
  };

  // Reallocate HiDPI Canvas buffers cleanly whenever browser zoom / DPR changes
  function watchDprChange() {
    const mq = window.matchMedia(`(resolution: ${window.devicePixelRatio || 1}dppx)`);
    const onDpr = () => {
      redrawCanvases();
      watchDprChange();
    };
    if (mq.addEventListener) mq.addEventListener("change", onDpr, { once: true });
  }
  watchDprChange();

  window.addEventListener("resize", redrawCanvases);
  window.addEventListener("hfx:themechange", redrawCanvases);
  window.addEventListener("hfx:langchange", () => render(false, false));
  syncInputs();
  seedHistory();
  render(false);
}

// Interactive v5 M3E UI shell concept tabs + automatic real screenshot swap when backfilled
function initV5ShellPreview() {
  const navButtons = document.querySelectorAll("[data-v5-tab]");
  const panels = document.querySelectorAll("[data-v5-panel]");
  navButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.v5Tab;
      navButtons.forEach((b) => b.setAttribute("aria-selected", String(b === btn)));
      panels.forEach((panel) => {
        panel.hidden = panel.dataset.v5Panel !== target;
      });
    });
  });

  const realSlot = document.getElementById("v5RealPreviewSlot");
  const conceptFrame = document.getElementById("v5ConceptFrame");
  const captionEl = document.getElementById("v5PreviewCaption");
  if (!realSlot || !window.HFX_DATA || !window.HFX_DATA.previewAssets) return;

  function syncPreviewSlot() {
    const asset = window.HFX_DATA.previewAssets.desktopShell;
    const isZh = window.HFX_I18N && window.HFX_I18N.isZh();
    const zhAsset = isZh && window.HFX_ZH_REPORT && window.HFX_ZH_REPORT.previewAssets
      ? window.HFX_ZH_REPORT.previewAssets.desktopShell
      : null;
    if (captionEl) captionEl.textContent = zhAsset ? zhAsset.caption : asset.caption;

    if (asset.kind === "real_screenshot" && asset.path) {
      if (conceptFrame) conceptFrame.hidden = true;
      realSlot.hidden = false;
      realSlot.innerHTML = `<img class="hfx-preview-img" src="${asset.path}" alt="${asset.caption}"><p class="m3-body-small m3-mono m3-muted">Commit: ${asset.commitSha}</p>`;
    } else {
      if (conceptFrame) conceptFrame.hidden = false;
      realSlot.hidden = true;
    }
  }

  window.addEventListener("hfx:langchange", syncPreviewSlot);
  syncPreviewSlot();
}

document.addEventListener("DOMContentLoaded", () => {
  initSimulator();
  initV5ShellPreview();
});
