// Home page: Canvas multi-rail lane preview, 4-step flow switcher & dynamic preview slot

function readToken(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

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
  const canvas = document.getElementById("heroRailCanvas");
  const modeButtons = document.querySelectorAll("[data-hero-mode]");
  const pauseBtn = document.getElementById("heroPauseBtn");
  const speedEl = document.getElementById("heroSpeedReadout");
  const noteEl = document.getElementById("heroModeNote");
  const badgeEl = document.getElementById("heroModeBadge");
  if (!canvas || !window.HFX_DATA) return;

  const ctx = canvas.getContext("2d");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let activeKey = "combined5g";
  let paused = reducedMotion;
  let phase = 0;

  function syncPauseLabel() {
    if (!pauseBtn) return;
    const i18n = window.HFX_I18N;
    pauseBtn.textContent = paused
      ? (i18n ? i18n.t("ui.resumeMotion", "Resume Motion") : "Resume Motion")
      : (i18n ? i18n.t("ui.pauseMotion", "Pause Motion") : "Pause Motion");
  }

  function applyMode(key) {
    const scenario = window.HFX_DATA.benchmarks[key] || window.HFX_DATA.benchmarks.combined5g;
    const copy = getBenchCopy(scenario);
    activeKey = scenario.id;

    modeButtons.forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.heroMode === activeKey));
    });

    if (speedEl) speedEl.textContent = `${scenario.totalMBps.toFixed(1)} MB/s`;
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
    syncPauseLabel();
    drawFrame();
  }

  function drawFrame() {
    const scenario = window.HFX_DATA.benchmarks[activeKey];
    const w = canvas.width;
    const h = canvas.height;
    const isZh = window.HFX_I18N && window.HFX_I18N.isZh();

    const bg = readToken("--md-sys-color-surface-container-lowest");
    const trackBg = readToken("--md-sys-color-surface-container-high");
    const textMain = readToken("--md-sys-color-on-surface");
    const textMuted = readToken("--md-sys-color-on-surface-variant");

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    const rowHeight = 46;
    const startY = 18;
    const trackX = 148;
    const trackW = w - trackX - 92;

    scenario.rails.forEach((rail, idx) => {
      const y = startY + idx * rowHeight;
      const color = readToken(rail.colorToken);

      ctx.fillStyle = textMain;
      ctx.font = "600 12px Inter, 'PingFang SC', 'Microsoft YaHei UI', system-ui, sans-serif";
      ctx.textBaseline = "middle";
      ctx.fillText(rail.name, 14, y + 16);

      ctx.fillStyle = trackBg;
      ctx.beginPath();
      ctx.roundRect(trackX, y + 6, trackW, 20, 10);
      ctx.fill();

      if (rail.mbps > 0) {
        const fillRatio = Math.min(1, rail.mbps / 460);
        const packetCount = Math.max(1, Math.round(rail.mbps / 75));
        const speedFactor = 0.25 + fillRatio * 1.9;
        const barW = Math.max(14, Math.round(trackW * fillRatio));

        ctx.save();
        ctx.beginPath();
        ctx.roundRect(trackX, y + 6, trackW, 20, 10);
        ctx.clip();

        ctx.globalAlpha = 0.24;
        ctx.fillStyle = color;
        ctx.fillRect(trackX, y + 6, barW, 20);

        ctx.globalAlpha = 1;
        for (let p = 0; p < packetCount; p += 1) {
          const offset = ((phase * speedFactor * 48) + p * (trackW / packetCount)) % (trackW + 34);
          const px = trackX + offset - 28;
          ctx.beginPath();
          ctx.roundRect(px, y + 10, 26, 12, 6);
          ctx.fill();
        }
        ctx.restore();
      }

      ctx.fillStyle = rail.mbps > 0 ? textMain : textMuted;
      ctx.font = "600 12px 'JetBrains Mono', 'Cascadia Mono', Consolas, 'PingFang SC', 'Microsoft YaHei UI', sans-serif";
      const idleLabel = isZh ? "--" : "Idle";
      const valText = rail.mbps > 0 ? `${rail.mbps.toFixed(1)} MB/s` : idleLabel;
      ctx.fillText(valText, trackX + trackW + 12, y + 16);
    });
  }

  function tick() {
    if (!paused) {
      phase += 0.016;
      drawFrame();
    }
    window.requestAnimationFrame(tick);
  }

  modeButtons.forEach((btn) => {
    btn.addEventListener("click", () => applyMode(btn.dataset.heroMode));
  });

  if (pauseBtn) {
    pauseBtn.addEventListener("click", () => {
      paused = !paused;
      pauseBtn.setAttribute("aria-pressed", String(paused));
      syncPauseLabel();
      drawFrame();
    });
  }

  window.addEventListener("hfx:themechange", drawFrame);
  window.addEventListener("hfx:langchange", () => applyMode(activeKey));
  applyMode("combined5g");
  window.requestAnimationFrame(tick);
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
