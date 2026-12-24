// Home page: crisp native-DOM vector multi-rail lane preview, KPI roll & 4-step flow switcher

function getBenchCopy(scenario) {
  const isZh = window.HFX_I18N && window.HFX_I18N.isZh();
  const zhItem = isZh && window.HFX_ZH_REPORT && window.HFX_ZH_REPORT.benchmarks
    ? window.HFX_ZH_REPORT.benchmarks[scenario.id]
    : null;
  return {
    badge: zhItem ? zhItem.badge : scenario.badge,
    summary: zhItem ? zhItem.summary : scenario.summary
  };
}

function initHeroVisualizer() {
  const board = document.getElementById("heroRailLanes");
  const modeButtons = document.querySelectorAll("[data-hero-mode]");
  const pauseBtn = document.getElementById("heroPauseBtn");
  const speedEl = document.getElementById("heroSpeedReadout");
  const noteEl = document.getElementById("heroModeNote");
  const badgeEl = document.getElementById("heroModeBadge");
  if (!board || !window.HFX_DATA) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let activeKey = "combined5g";
  let paused = reducedMotion;
  let shownSpeed = 511.2;
  let speedRaf = null;

  const ICON_PATH_PAUSE = "M610.76-177.41q-34.24 0-58.62-24.38-24.38-24.39-24.38-58.62v-439.18q0-34.23 24.38-58.62 24.38-24.38 58.62-24.38h88.83q34.23 0 58.62 24.38 24.38 24.39 24.38 58.62v439.18q0 34.23-24.38 58.62-24.39 24.38-58.62 24.38h-88.83Zm-350.35 0q-34.23 0-58.62-24.38-24.38-24.39-24.38-58.62v-439.18q0-34.23 24.38-58.62 24.39-24.38 58.62-24.38h88.83q34.24 0 58.62 24.38 24.38 24.39 24.38 58.62v439.18q0 34.23-24.38 58.62-24.38 24.38-58.62 24.38h-88.83Zm350.35-83h88.83v-439.18h-88.83v439.18Zm-350.35 0h88.83v-439.18h-88.83v439.18Zm0-439.18v439.18-439.18Zm350.35 0v439.18-439.18Z";
  const ICON_PATH_PLAY = "M327.87-277.7v-404.6q0-18.87 12.6-30.31 12.6-11.43 29.33-11.43 5.27 0 11.11 1.62 5.85 1.62 11.25 4.97l312.49 202.91q9.2 6.04 14.42 15.34 5.21 9.29 5.21 19.36t-5.21 19.37q-5.22 9.3-14.42 15.01l-312.5 203.04q-5.4 3.35-11.39 4.91-5.99 1.55-11.39 1.55-16.55 0-29.03-11.43-12.47-11.44-12.47-30.31Zm84-203.3Zm-1 127.5L606.5-480 410.87-606.5v253Z";

  function syncPauseLabel() {
    if (!pauseBtn) return;
    const i18n = window.HFX_I18N;
    const labelTarget = pauseBtn.querySelector(".m3-btn__label") || pauseBtn;
    const iconPath = pauseBtn.querySelector("svg path");
    pauseBtn.setAttribute("aria-pressed", String(paused));
    pauseBtn.setAttribute("aria-label", paused ? "Resume lane motion" : "Pause lane motion");
    labelTarget.textContent = paused
      ? (i18n ? i18n.t("ui.resumeMotion", "Resume") : "Resume")
      : (i18n ? i18n.t("ui.pauseMotion", "Pause") : "Pause");
    if (iconPath) iconPath.setAttribute("d", paused ? ICON_PATH_PLAY : ICON_PATH_PAUSE);
    board.classList.toggle("is-paused", paused);
  }

  function animateSpeed(target, instant) {
    if (!speedEl) return;
    if (speedRaf) {
      window.cancelAnimationFrame(speedRaf);
      speedRaf = null;
    }
    if (instant || reducedMotion || Math.abs(target - shownSpeed) < 0.2) {
      shownSpeed = target;
      speedEl.textContent = `${target.toFixed(1)} MB/s`;
      return;
    }
    const startVal = shownSpeed;
    const startTs = performance.now();
    const duration = 260;

    function tick(now) {
      const t = Math.min(1, (now - startTs) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      shownSpeed = startVal + (target - startVal) * eased;
      speedEl.textContent = `${shownSpeed.toFixed(1)} MB/s`;
      if (t < 1) {
        speedRaf = window.requestAnimationFrame(tick);
      } else {
        shownSpeed = target;
        speedEl.textContent = `${target.toFixed(1)} MB/s`;
        speedRaf = null;
      }
    }
    speedRaf = window.requestAnimationFrame(tick);
  }

  function syncLaneSpans() {
    board.querySelectorAll(".hfx-lane-track").forEach((track) => {
      const span = Math.max(120, track.clientWidth + 12);
      track.style.setProperty("--lane-span", `${span}px`);
    });
  }

  function renderLanes(scenario) {
    const idleLabel = window.HFX_I18N ? window.HFX_I18N.t("ui.idle", "Idle") : "Idle";
    board.innerHTML = "";

    scenario.rails.forEach((rail) => {
      const row = document.createElement("div");
      row.className = "hfx-lane-row";

      const name = document.createElement("span");
      name.className = "hfx-lane-name";
      name.textContent = rail.name;

      const track = document.createElement("div");
      track.className = "hfx-lane-track";
      track.style.setProperty("--lane-color", `var(${rail.colorToken})`);

      const fillRatio = rail.mbps > 0 ? Math.min(100, Math.max(8, Math.round((rail.mbps / 460) * 100))) : 0;
      const fill = document.createElement("div");
      fill.className = "hfx-lane-fill";
      fill.style.setProperty("--lane-pct", `${fillRatio}%`);
      track.appendChild(fill);

      if (rail.mbps > 0 && !reducedMotion) {
        const packetCount = Math.max(1, Math.min(5, Math.round(rail.mbps / 75)));
        const durSec = Math.max(1.35, Math.min(4.6, 4.6 - (rail.mbps / 460) * 3.1));
        for (let p = 0; p < packetCount; p += 1) {
          const pkt = document.createElement("span");
          pkt.className = "hfx-lane-packet";
          pkt.setAttribute("aria-hidden", "true");
          pkt.style.setProperty("--pkt-dur", `${durSec.toFixed(2)}s`);
          pkt.style.setProperty("--pkt-delay", `-${((p / packetCount) * durSec).toFixed(2)}s`);
          track.appendChild(pkt);
        }
      }

      const val = document.createElement("span");
      val.className = `hfx-lane-val${rail.mbps > 0 ? "" : " is-idle"}`;
      val.textContent = rail.mbps > 0 ? `${rail.mbps.toFixed(1)} MB/s` : idleLabel;

      row.append(name, track, val);
      board.appendChild(row);
    });

    syncLaneSpans();
    board.classList.toggle("is-paused", paused);
  }

  function applyMode(key, animate = false) {
    const scenario = window.HFX_DATA.benchmarks[key] || window.HFX_DATA.benchmarks.combined5g;
    const copy = getBenchCopy(scenario);
    activeKey = scenario.id;

    modeButtons.forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.heroMode === activeKey));
    });

    animateSpeed(scenario.totalMBps, !animate);
    if (noteEl) noteEl.textContent = copy.summary;
    if (badgeEl) {
      const toneClass = scenario.tone === "ok"
        ? "m3-chip--ok"
        : scenario.tone === "wifi"
          ? "m3-chip--wifi"
          : "m3-chip--warn";
      badgeEl.className = `m3-chip m3-chip--telemetry ${toneClass}`;
      badgeEl.textContent = copy.badge;
    }

    renderLanes(scenario);
    syncPauseLabel();
  }

  modeButtons.forEach((btn) => {
    btn.addEventListener("click", () => applyMode(btn.dataset.heroMode, true));
  });

  if (pauseBtn) {
    pauseBtn.addEventListener("click", () => {
      paused = !paused;
      syncPauseLabel();
    });
  }

  if ("ResizeObserver" in window) {
    const obs = new ResizeObserver(syncLaneSpans);
    obs.observe(board);
  } else {
    window.addEventListener("resize", syncLaneSpans);
  }

  window.addEventListener("hfx:langchange", () => applyMode(activeKey, false));
  applyMode("combined5g", false);
}

// Four-step transfer & recovery stepper
function initFlowStepper() {
  const buttons = document.querySelectorAll("[data-flow-step]");
  if (!buttons.length || !window.HFX_DATA) return;

  const chipEl = document.getElementById("flowDetailChip");
  const titleEl = document.getElementById("flowDetailTitle");
  const bodyEl = document.getElementById("flowDetailBody");
  const metricEl = document.getElementById("flowDetailMetric");
  let activeIndex = 0;

  function selectStep(index, animate = false) {
    activeIndex = index;
    const step = window.HFX_DATA.flowSteps[index] || window.HFX_DATA.flowSteps[0];
    const i18n = window.HFX_I18N;

    buttons.forEach((btn, idx) => {
      btn.setAttribute("aria-selected", String(idx === index));
    });
    if (chipEl) chipEl.textContent = i18n ? i18n.t(`flow.${index}.chip`, step.chip) : step.chip;
    if (titleEl) titleEl.textContent = i18n ? i18n.t(`flow.${index}.title`, `${step.num} · ${step.title}`) : `${step.num} · ${step.title}`;
    if (bodyEl) bodyEl.textContent = i18n ? i18n.t(`flow.${index}.detail`, step.detail) : step.detail;
    if (metricEl) metricEl.textContent = i18n ? i18n.t(`flow.${index}.metric`, step.metric) : step.metric;

    if (animate && titleEl && titleEl.closest(".m3-card")) {
      const card = titleEl.closest(".m3-card");
      card.classList.remove("m3-panel-enter");
      void card.offsetWidth;
      card.classList.add("m3-panel-enter");
    }
  }

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => selectStep(Number(btn.dataset.flowStep), true));
  });
  window.addEventListener("hfx:langchange", () => selectStep(activeIndex, false));
  selectStep(0, false);
}

document.addEventListener("DOMContentLoaded", () => {
  initHeroVisualizer();
  initFlowStepper();
});
