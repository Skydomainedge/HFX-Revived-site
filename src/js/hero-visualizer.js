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

  function syncPauseLabel() {
    if (!pauseBtn) return;
    const i18n = window.HFX_I18N;
    pauseBtn.setAttribute("aria-pressed", String(paused));
    pauseBtn.textContent = paused
      ? (i18n ? i18n.t("ui.resumeMotion", "Resume Motion") : "Resume Motion")
      : (i18n ? i18n.t("ui.pauseMotion", "Pause Motion") : "Pause Motion");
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
