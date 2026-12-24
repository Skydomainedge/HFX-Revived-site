// Shared site shell: pre-paint theme sync, M3E gliding indicators, drawer, copy & reveals

const HFX_THEME_KEY = "hfxTheme";
const HFX_NAV_PILL_KEY = "hfxPrevNavPill";
const SVG_NS = "http://www.w3.org/2000/svg";
// Official Google Material Symbols Rounded (wght500, opsz20, viewBox 0 -960 960 960)
const ICON_PATH_LIGHT_MODE = "M557.23-402.77Q589-434.54 589-480q0-45.46-31.77-77.23Q525.46-589 480-589q-45.46 0-77.23 31.77Q371-525.46 371-480q0 45.46 31.77 77.23Q434.54-371 480-371q45.46 0 77.23-31.77ZM344-344.23q-56-56.22-56-136Q288-560 344.23-616q56.22-56 136-56Q560-672 616-615.77q56 56.22 56 136Q672-400 615.77-344q-56.22 56-136 56Q400-288 344-344.23ZM84-438.5q-17.45 0-29.48-11.96-12.02-11.97-12.02-29.33t12.02-29.54Q66.55-521.5 84-521.5h96q17.45 0 29.48 11.96 12.02 11.97 12.02 29.33t-12.02 29.54Q197.45-438.5 180-438.5H84Zm696 0q-17.45 0-29.48-11.96-12.02-11.97-12.02-29.33t12.02-29.54Q762.55-521.5 780-521.5h96q17.45 0 29.48 11.96 12.02 11.97 12.02 29.33t-12.02 29.54Q893.45-438.5 876-438.5h-96ZM450.67-750.52Q438.5-762.55 438.5-780v-96q0-17.45 11.96-29.48 11.97-12.02 29.33-12.02t29.54 12.02Q521.5-893.45 521.5-876v96q0 17.45-11.96 29.48-11.97 12.02-29.33 12.02t-29.54-12.02Zm0 696Q438.5-66.55 438.5-84v-96q0-17.45 11.96-29.48 11.97-12.02 29.33-12.02t29.54 12.02Q521.5-197.45 521.5-180v96q0 17.45-11.96 29.48-11.97 12.02-29.33 12.02t-29.54-12.02Zm-212.5-608.41-50-51q-12.67-11.68-12.67-28.33t12.67-29.57q11.87-12.67 28.81-12.67 16.93 0 28.85 12.67l51.24 50q12.67 12.38 12.55 29.24-.12 16.86-12.55 29.48-11.68 12.61-28.95 12.85-17.27.24-29.95-12.67Zm476 474.76-51.24-50q-12.67-12.11-12.67-28.92 0-16.82 12.67-29.74 11.68-12.67 28.95-12.67t29.95 12.67l50 50.76q12.67 11.68 12.67 28.33t-12.2 29.57q-12.91 12.67-29.06 12.67t-29.07-12.67Zm-51.06-474.76q-12.61-11.68-12.61-28.95t12.67-29.95l50.76-50q12.68-12.67 28.83-12.17t29.07 12.22q12.67 12.39 12.67 28.54t-12.67 29.07l-50 51.24q-12.38 12.67-29.24 12.55-16.86-.12-29.48-12.55ZM188.17-188.17q-12.67-11.87-12.67-28.81 0-16.93 12.67-28.85l50-51.24q12.11-11.67 28.92-11.67 16.82 0 29.74 11.67 12.67 12.68 12.21 29.62-.46 16.94-12.21 29.28l-50.76 50q-11.68 12.67-28.33 12.67t-29.57-12.67ZM480-480Z";
const ICON_PATH_DARK_MODE = "M480.24-140.41q-142.63 0-241.23-98.48t-98.6-241.14q0-123.9 78.74-218.9t205.41-115.65q14.29-3.33 25.94 1.95 11.65 5.28 18.52 14.52 6.87 9.24 8.61 22.2 1.74 12.95-3.83 26.11-10.89 22.04-17.31 46.15-6.42 24.11-6.42 48 0 86.69 59.82 146.38 59.83 59.68 146.72 59.68 24.32 0 48.46-5.94 24.13-5.95 45.93-17.08 12.91-5.8 25.13-3.61 12.22 2.2 20.63 8.63 9.35 6.44 14.63 17.73 5.28 11.3 2.09 25.45Q795.17-300 700.63-220.21q-94.54 79.8-220.39 79.8Zm-1-83q76.7 0 138.72-41.23 62.02-41.22 92.41-108.27-17.61 4.04-34.1 6.32-16.49 2.29-32.86 1.81-113.31-4.07-193.08-83.35-79.76-79.28-84.31-194.68-.24-15.97 1.93-32.58 2.16-16.61 6.44-33.98-66.82 30.48-108.28 92.58-41.46 62.11-41.46 138.53 0 106.19 74.56 180.52 74.56 74.33 180.03 74.33Zm-11.11-243.48Z";
const ICON_PATH_TRANSLATE = "m607.04-194.83-27.97 78.9q-4.48 12.91-15.54 20.48-11.05 7.58-23.96 7.58-22.87 0-34.93-18.27-12.05-18.27-4.34-38.9l139.66-379.33q5.71-13.63 17.25-22.06 11.53-8.44 26.16-8.44h33.02q14.63 0 26.16 8.44 11.54 8.43 17.25 22.06l140.66 379.85q7.71 20.87-5.46 38.76-13.17 17.89-35.28 17.89-13.68 0-24.97-8.08-11.29-8.07-15.77-20.98l-26.74-77.9h-185.2ZM354.26-393.04 194-234.54q-12.91 12.91-28.95 12.17-16.03-.74-28.7-13.41-12.92-12.92-12.92-28.95t12.92-28.94l161.5-159.5q-38.39-40.87-69.99-81.99-31.6-41.12-53.64-86.97h95.87q16.08 28.17 33.84 49.48 17.77 21.3 50.81 58.58 37.52-42.47 68.44-85.94 30.93-43.47 50.21-93.12H79.93q-17.15 0-29.32-12.17-12.18-12.18-12.18-29.33t12.18-29.33q12.17-12.17 29.32-12.17h234.5v-54.5q0-17.15 12.18-29.33 12.17-12.17 29.32-12.17 17.16 0 29.33 12.17 12.17 12.18 12.17 29.33v54.5h234.5q17.16 0 29.33 12.17 12.17 12.18 12.17 29.33t-12.17 29.33q-12.17 12.17-29.33 12.17h-69.15q-21.48 67.8-61.83 126.06-40.36 58.27-89.8 113.66l79.52 78.28-32.06 86.2-104.35-104.11Zm280.13 121.21h130.26l-63.13-182.78-67.13 182.78Z";
const indicatorRefreshers = [];
let pendingNavGlide = null;

function createMaterialIcon(pathData, dataAttr) {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("class", "m3-btn__icon");
  svg.setAttribute("viewBox", "0 -960 960 960");
  svg.setAttribute("fill", "currentColor");
  svg.setAttribute("aria-hidden", "true");
  if (dataAttr) svg.setAttribute(dataAttr, "");
  const path = document.createElementNS(SVG_NS, "path");
  path.setAttribute("d", pathData);
  svg.appendChild(path);
  return svg;
}

function ensureButtonIcon(btn, selector, dataAttr, pathData) {
  let svg = btn.querySelector(selector) || btn.querySelector("svg.m3-btn__icon");
  if (!svg) {
    svg = createMaterialIcon(pathData, dataAttr);
    btn.prepend(svg);
  }
  let path = svg.querySelector("path");
  if (!path) {
    path = document.createElementNS(SVG_NS, "path");
    svg.appendChild(path);
  }
  path.setAttribute("d", pathData);
  return svg;
}

function readThemeCookie() {
  const match = document.cookie.match(/(?:^|;\s*)hfxTheme=(dark|light)/);
  return match ? match[1] : null;
}

function resolvePersistedTheme() {
  let saved = null;
  try {
    saved = window.localStorage.getItem(HFX_THEME_KEY);
  } catch (_) {
    saved = null;
  }
  const attr = document.documentElement.getAttribute("data-theme");
  const candidate = saved || readThemeCookie() || attr || "dark";
  return candidate === "light" ? "light" : "dark";
}

function updateThemeButtonLabels(resolvedTheme) {
  const i18n = window.HFX_I18N;
  const nextLabel = resolvedTheme === "dark"
    ? (i18n ? i18n.t("theme.toLight", "Light") : "Light")
    : (i18n ? i18n.t("theme.toDark", "Dark") : "Dark");
  const iconPath = resolvedTheme === "dark" ? ICON_PATH_LIGHT_MODE : ICON_PATH_DARK_MODE;

  document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
    ensureButtonIcon(btn, "[data-theme-icon]", "data-theme-icon", iconPath);
    const label = btn.querySelector("[data-theme-label]") || btn.querySelector(".m3-btn__label");
    btn.setAttribute("aria-pressed", String(resolvedTheme === "light"));
    btn.setAttribute("aria-label", `Switch to ${resolvedTheme === "dark" ? "Light" : "Dark"} theme`);
    if (label) label.textContent = nextLabel;
  });
}

function ensureLangButtonIcons() {
  document.querySelectorAll("[data-lang-toggle]").forEach((btn) => {
    ensureButtonIcon(btn, "[data-lang-icon]", "data-lang-icon", ICON_PATH_TRANSLATE);
  });
}

function setSiteTheme(theme, emitEvent = true) {
  const resolved = theme === "light" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", resolved);
  document.documentElement.style.colorScheme = resolved;

  try {
    window.localStorage.setItem(HFX_THEME_KEY, resolved);
  } catch (_) {
    /* Ignore restricted storage */
  }
  document.cookie = `hfxTheme=${resolved}; path=/; max-age=31536000; SameSite=Lax`;

  updateThemeButtonLabels(resolved);
  if (emitEvent) {
    window.dispatchEvent(new CustomEvent("hfx:themechange", { detail: { theme: resolved } }));
  }
}

function initSiteTheme() {
  const initial = resolvePersistedTheme();
  setSiteTheme(initial, false);

  document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme") || "dark";
      setSiteTheme(current === "dark" ? "light" : "dark", true);
    });
  });

  window.addEventListener("hfx:langchange", () => {
    const current = document.documentElement.getAttribute("data-theme") || "dark";
    updateThemeButtonLabels(current);
  });

  // Keyboard shortcut: press "t" outside form fields to toggle theme
  document.addEventListener("keydown", (event) => {
    const tag = (event.target && event.target.tagName) || "";
    if (event.key.toLowerCase() !== "t" || event.ctrlKey || event.metaKey || event.altKey) return;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    const current = document.documentElement.getAttribute("data-theme") || "dark";
    setSiteTheme(current === "dark" ? "light" : "dark", true);
  });

  // Keep theme aligned when returning through browser Back/Forward bfcache
  window.addEventListener("pageshow", (event) => {
    if (!event.persisted) return;
    const latest = resolvePersistedTheme();
    if (latest !== document.documentElement.getAttribute("data-theme")) {
      document.documentElement.classList.add("hfx-booting");
      setSiteTheme(latest, true);
      window.requestAnimationFrame(() => {
        document.documentElement.classList.remove("hfx-booting");
      });
    }
  });
}

// M3E gliding pill indicators for v5 sidebar tabs and desktop topbar nav
// (Connected Button Groups use discrete 2px-gap full-pill morphing, not an overlapping indicator)
function attachGlidingIndicator(container, activeSelector, indicatorClass, options = {}) {
  if (!container || container.classList.contains("has-indicator")) return null;

  const indicator = document.createElement("span");
  indicator.className = indicatorClass;
  indicator.setAttribute("aria-hidden", "true");
  container.prepend(indicator);
  container.classList.add("has-indicator");

  let lastGeo = "";

  function setGeometry(x, y, w, h, instant) {
    const geoKey = `${x}|${y}|${w}|${h}`;
    if (geoKey === lastGeo && indicator.classList.contains("is-ready")) return;
    lastGeo = geoKey;

    if (instant && !indicator.classList.contains("is-instant")) {
      indicator.classList.add("is-instant");
    }
    indicator.style.setProperty("--ind-x", `${x}px`);
    indicator.style.setProperty("--ind-y", `${y}px`);
    indicator.style.setProperty("--ind-w", `${w}px`);
    indicator.style.setProperty("--ind-h", `${h}px`);
    if (!indicator.classList.contains("is-ready")) {
      indicator.classList.add("is-ready");
    }
    if (instant) {
      // Force layout flush so the instant jump commits before transitions re-enable
      void indicator.offsetWidth;
      indicator.classList.remove("is-instant");
    }
  }

  function sync(instant = false) {
    const active = container.querySelector(activeSelector);
    if (!active || active.offsetWidth === 0 || active.offsetHeight === 0) {
      lastGeo = "";
      indicator.classList.remove("is-ready");
      return;
    }
    const isBooting = document.documentElement.classList.contains("hfx-booting");
    setGeometry(active.offsetLeft, active.offsetTop, active.offsetWidth, active.offsetHeight, instant || isBooting);
  }

  const observer = new MutationObserver((mutations) => {
    const hasRelevant = mutations.some((m) => m.target !== indicator && m.target !== container);
    if (!hasRelevant) return;
    sync(false);
  });
  observer.observe(container, {
    attributes: true,
    subtree: true,
    attributeFilter: ["aria-pressed", "aria-selected", "aria-current"]
  });

  if ("ResizeObserver" in window) {
    let firstObserve = true;
    const resizeObs = new ResizeObserver(() => {
      if (firstObserve) {
        firstObserve = false;
        if (options.enableCrossPageNav && pendingNavGlide) return;
      }
      if (options.enableCrossPageNav && pendingNavGlide) return;
      sync(true);
    });
    resizeObs.observe(container);
  }

  indicatorRefreshers.push(() => {
    if (options.enableCrossPageNav && pendingNavGlide) return;
    sync(true);
  });

  if (options.enableCrossPageNav) {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    container.querySelectorAll("a.m3-nav__link").forEach((link) => {
      link.addEventListener("click", () => {
        const active = container.querySelector(activeSelector);
        if (!active || active === link) return;
        try {
          window.sessionStorage.setItem(
            HFX_NAV_PILL_KEY,
            JSON.stringify({
              x: active.offsetLeft,
              y: active.offsetTop,
              w: active.offsetWidth,
              h: active.offsetHeight,
              ts: Date.now()
            })
          );
        } catch (_) {
          /* Ignore restricted storage */
        }
      });
    });

    let prev = null;
    try {
      const raw = window.sessionStorage.getItem(HFX_NAV_PILL_KEY);
      if (raw) {
        window.sessionStorage.removeItem(HFX_NAV_PILL_KEY);
        const parsed = JSON.parse(raw);
        if (parsed && Date.now() - parsed.ts < 1800 && parsed.w > 0 && parsed.h > 0) {
          prev = parsed;
        }
      }
    } catch (_) {
      prev = null;
    }

    if (prev && !reducedMotion) {
      setGeometry(prev.x, prev.y, prev.w, prev.h, true);
      pendingNavGlide = () => sync(false);
    } else {
      sync(true);
    }
  } else {
    sync(true);
  }

  return sync;
}

function initGlidingIndicators() {
  document.querySelectorAll(".hfx-v5-sidebar").forEach((sidebar) => {
    attachGlidingIndicator(
      sidebar,
      '.hfx-v5-nav-item[aria-selected="true"]',
      "m3-v-indicator"
    );
  });

  const desktopNav = document.querySelector(".m3-topbar .m3-nav");
  if (desktopNav) {
    attachGlidingIndicator(
      desktopNav,
      '.m3-nav__link[aria-current="page"], .m3-nav__link.is-active',
      "m3-nav__indicator",
      { enableCrossPageNav: true }
    );
  }

  const refreshAllInstant = () => {
    indicatorRefreshers.forEach((fn) => fn());
  };

  window.addEventListener("resize", refreshAllInstant);
  window.addEventListener("hfx:langchange", () => {
    window.requestAnimationFrame(refreshAllInstant);
  });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(refreshAllInstant);
  }
}

// SplitButtonLayout dropdown menus ([data-split-trigger] + click-outside / Escape / arrow keys)
function initSplitButtons() {
  const triggers = Array.from(document.querySelectorAll("[data-split-trigger]"));
  if (!triggers.length) return;

  const entries = triggers
    .map((trigger) => {
      const container = trigger.closest(".m3-split-btn");
      const controlsId = trigger.getAttribute("aria-controls");
      const menu = (controlsId && document.getElementById(controlsId))
        || (container && container.querySelector(".m3-split-btn__menu"));
      return menu ? { container, trigger, menu } : null;
    })
    .filter(Boolean);

  if (!entries.length) return;

  const setExpanded = (entry, isOpen) => {
    entry.trigger.setAttribute("aria-expanded", String(isOpen));
    entry.menu.hidden = !isOpen;
  };

  const closeAll = (exceptEntry = null) => {
    entries.forEach((entry) => {
      if (entry !== exceptEntry && entry.trigger.getAttribute("aria-expanded") === "true") {
        setExpanded(entry, false);
      }
    });
  };

  entries.forEach((entry) => {
    setExpanded(entry, entry.trigger.getAttribute("aria-expanded") === "true");

    entry.trigger.addEventListener("click", (event) => {
      event.stopPropagation();
      const willOpen = entry.trigger.getAttribute("aria-expanded") !== "true";
      closeAll(entry);
      setExpanded(entry, willOpen);
    });

    entry.menu.addEventListener("click", (event) => {
      const item = event.target.closest('.m3-split-btn__item, [role="menuitem"]');
      if (!item) return;
      setExpanded(entry, false);
      if (entry.container) {
        entry.container.dispatchEvent(new CustomEvent("hfx:splitselect", {
          bubbles: true,
          detail: {
            trigger: entry.trigger,
            item,
            value: item.dataset.splitValue || item.textContent.trim()
          }
        }));
      }
    });

    entry.menu.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
      const items = Array.from(entry.menu.querySelectorAll('.m3-split-btn__item, [role="menuitem"]'));
      if (!items.length) return;
      event.preventDefault();
      const idx = items.indexOf(document.activeElement);
      const next = event.key === "ArrowDown"
        ? (idx + 1) % items.length
        : (idx - 1 + items.length) % items.length;
      items[next].focus();
    });
  });

  document.addEventListener("click", (event) => {
    const insideAny = entries.some((entry) => (
      (entry.container && entry.container.contains(event.target))
      || entry.menu.contains(event.target)
    ));
    if (!insideAny) closeAll();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    const openEntry = entries.find((entry) => entry.trigger.getAttribute("aria-expanded") === "true");
    if (!openEntry) return;
    setExpanded(openEntry, false);
    openEntry.trigger.focus();
  });
}

// M3E Stop-Indicator Slider auto-sync (--slider-pct + discrete stop dots)
function initM3ESliders() {
  document.querySelectorAll(".m3-slider-m3e").forEach((wrap) => {
    const input = wrap.querySelector('input[type="range"]');
    if (!input) return;

    const min = Number(input.min === "" ? 0 : input.min);
    const max = Number(input.max === "" ? 100 : input.max);
    const step = Number(input.step || 1);
    const span = max - min;

    let stopsEl = wrap.querySelector(".m3-slider-m3e__stops");
    if (!stopsEl) {
      stopsEl = document.createElement("span");
      stopsEl.className = "m3-slider-m3e__stops";
      stopsEl.setAttribute("aria-hidden", "true");
      wrap.prepend(stopsEl);
    }

    if (stopsEl.children.length === 0) {
      const explicitStops = Number(wrap.dataset.stops || 0);
      const stepCount = span > 0 && step > 0 ? Math.round(span / step) + 1 : 0;
      const count = explicitStops >= 2
        ? explicitStops
        : (stepCount >= 2 && stepCount <= 10 ? stepCount : 5);

      for (let i = 0; i < count; i += 1) {
        const pct = count === 1 ? 0 : (i / (count - 1)) * 100;
        const dot = document.createElement("span");
        dot.className = "m3-slider-m3e__stop";
        dot.dataset.stopPct = String(pct);
        dot.style.setProperty("--stop-pct", `${pct}%`);
        stopsEl.appendChild(dot);
      }
    }

    const dots = Array.from(stopsEl.querySelectorAll(".m3-slider-m3e__stop"));

    const sync = () => {
      const val = Number(input.value);
      const pct = span > 0 ? Math.max(0, Math.min(100, ((val - min) / span) * 100)) : 0;
      wrap.style.setProperty("--slider-pct", `${pct.toFixed(2)}%`);
      dots.forEach((dot) => {
        const dotPct = Number(dot.dataset.stopPct || parseFloat(dot.style.getPropertyValue("--stop-pct")) || 0);
        dot.classList.toggle("is-active", dotPct < pct - 3.5);
        dot.classList.toggle("is-covered", Math.abs(dotPct - pct) <= 4.5);
      });
    };

    input.addEventListener("input", sync);
    input.addEventListener("change", sync);
    sync();
  });
}

// Authentic Material 3 Expressive 7-polygon ContainedLoadingIndicator morph engine
// Matches androidx.compose.material3.LoadingIndicatorDefaults.IndeterminateIndicatorPolygons:
// SoftBurst -> Cookie9Sided -> Pentagon -> Pill -> Sunny -> Cookie4Sided -> Oval
// MorphIntervalMillis = 650ms, damped spring (zeta=0.6, stiffness=200), +50deg/beat drift + +90deg/beat spring kick
function initM3ELoaders() {
  const loaderEls = Array.from(document.querySelectorAll(".m3-loader"));
  if (!loaderEls.length) return;

  const SAMPLES = 60;
  const BEAT_MS = 650;
  const ZETA = 0.6;
  const STIFFNESS = 200;
  const WN = Math.sqrt(STIFFNESS);
  const WD = WN * Math.sqrt(1 - ZETA * ZETA);
  const ALPHA = ZETA * WN;
  const ALPHA_OVER_WD = ALPHA / WD;

  function rawSpring(tSec) {
    const decay = Math.exp(-ALPHA * tSec);
    return 1 - decay * (Math.cos(WD * tSec) + ALPHA_OVER_WD * Math.sin(WD * tSec));
  }
  const SPRING_END = rawSpring(BEAT_MS / 1000);
  function springProgress(localMs) {
    const tSec = Math.max(0, Math.min(BEAT_MS, localMs)) / 1000;
    return rawSpring(tSec) / SPRING_END;
  }

  const cosTable = new Float32Array(SAMPLES);
  const sinTable = new Float32Array(SAMPLES);
  const thetas = new Float32Array(SAMPLES);
  for (let i = 0; i < SAMPLES; i += 1) {
    const theta = (2 * Math.PI * i) / SAMPLES;
    thetas[i] = theta;
    cosTable[i] = Math.cos(theta);
    sinTable[i] = Math.sin(theta);
  }

  function rSoftBurst(t) {
    return 39.8 + 6.7 * Math.cos(10 * t);
  }

  function rCookie9Sided(t) {
    return 41.2 + 4.4 * Math.cos(9 * t) - 0.7 * Math.cos(18 * t);
  }

  function rPentagon(t) {
    const sides = 5;
    const rOuter = 46.5;
    const rc = 10.5;
    const half = Math.PI / sides;
    const rcCenter = rOuter - rc;
    const period = 2 * half;
    let ang = (((t + Math.PI / 2) % period) + period) % period;
    if (ang > half) ang = period - ang;
    const apothem = rcCenter * Math.cos(half) + rc;
    const tTrans = Math.atan2(rc * Math.sin(half), rcCenter + rc * Math.cos(half));
    if (ang <= tTrans) {
      const b = rcCenter * Math.cos(ang);
      return b + Math.sqrt(Math.max(0, b * b - (rcCenter * rcCenter - rc * rc)));
    }
    return apothem / Math.cos(half - ang);
  }

  function rPill(t) {
    const halfLen = 45.8;
    const halfH = 25.5;
    const offset = halfLen - halfH;
    let a = Math.abs((((t + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI) - Math.PI);
    if (a > Math.PI / 2) a = Math.PI - a;
    if (a <= Math.atan2(halfH, offset)) {
      const b = offset * Math.cos(a);
      return b + Math.sqrt(Math.max(0, b * b - (offset * offset - halfH * halfH)));
    }
    return halfH / Math.sin(a);
  }

  function rSunny(t) {
    return 41.2 + 5.2 * Math.cos(8 * t);
  }

  function rCookie4Sided(t) {
    const u = t - Math.PI / 4;
    return 38.8 + 7.6 * Math.cos(4 * u) - 0.8 * Math.cos(8 * u);
  }

  function rOval(t) {
    const rx = 46.0;
    const ry = 29.0;
    const ct = Math.cos(t);
    const st = Math.sin(t);
    return (rx * ry) / Math.hypot(ry * ct, rx * st);
  }

  const SHAPE_DEFS = [
    ["SoftBurst", rSoftBurst],
    ["Cookie9Sided", rCookie9Sided],
    ["Pentagon", rPentagon],
    ["Pill", rPill],
    ["Sunny", rSunny],
    ["Cookie4Sided", rCookie4Sided],
    ["Oval", rOval]
  ];

  const SHAPE_NAMES = SHAPE_DEFS.map((def) => def[0]);
  const SHAPE_RADII = SHAPE_DEFS.map((def) => {
    const arr = new Float32Array(SAMPLES);
    for (let i = 0; i < SAMPLES; i += 1) {
      arr[i] = def[1](thetas[i]);
    }
    return arr;
  });

  const px = new Float32Array(SAMPLES);
  const py = new Float32Array(SAMPLES);

  function buildMorphPath(radiiA, radiiB, factor) {
    for (let i = 0; i < SAMPLES; i += 1) {
      const r = radiiA[i] + (radiiB[i] - radiiA[i]) * factor;
      px[i] = 50 + r * cosTable[i];
      py[i] = 50 + r * sinTable[i];
    }

    const parts = new Array(SAMPLES + 1);
    parts[0] = `M${px[0].toFixed(2)} ${py[0].toFixed(2)}`;
    for (let i = 0; i < SAMPLES; i += 1) {
      const prev = (i - 1 + SAMPLES) % SAMPLES;
      const next = (i + 1) % SAMPLES;
      const next2 = (i + 2) % SAMPLES;
      const c1x = px[i] + (px[next] - px[prev]) / 6;
      const c1y = py[i] + (py[next] - py[prev]) / 6;
      const c2x = px[next] - (px[next2] - px[i]) / 6;
      const c2y = py[next] - (py[next2] - py[i]) / 6;
      parts[i + 1] = `C${c1x.toFixed(2)} ${c1y.toFixed(2)} ${c2x.toFixed(2)} ${c2y.toFixed(2)} ${px[next].toFixed(2)} ${py[next].toFixed(2)}`;
    }
    return `${parts.join("")}Z`;
  }

  const staticPath = buildMorphPath(SHAPE_RADII[0], SHAPE_RADII[0], 0);
  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  const instances = loaderEls.map((el) => {
    const legacyBlob = el.querySelector(".m3-loader__blob");
    if (legacyBlob) legacyBlob.remove();

    let svgEl = el.querySelector("svg.m3-loader__svg");
    if (!svgEl) {
      svgEl = document.createElementNS(SVG_NS, "svg");
      svgEl.setAttribute("class", "m3-loader__svg");
      svgEl.setAttribute("viewBox", "0 0 100 100");
      svgEl.setAttribute("aria-hidden", "true");
      el.appendChild(svgEl);
    }

    let pathEl = svgEl.querySelector("path.m3-loader__path");
    if (!pathEl) {
      pathEl = document.createElementNS(SVG_NS, "path");
      pathEl.setAttribute("class", "m3-loader__path");
      svgEl.appendChild(pathEl);
    }

    pathEl.setAttribute("d", staticPath);
    svgEl.style.transform = "rotate(0deg)";
    el.dataset.loaderShape = SHAPE_NAMES[0];

    return {
      el,
      svgEl,
      pathEl,
      slot: el.closest(".m3-focal-slot"),
      elapsedMs: 0,
      lastTs: null,
      active: false
    };
  });

  function isLoaderActive(inst) {
    if (reducedMotionQuery.matches || document.hidden) return false;
    if (inst.el.hidden || inst.el.closest("[hidden]")) return false;
    if (inst.el.classList.contains("is-paused")) return false;
    if (inst.slot && inst.slot.dataset.state !== "running") return false;
    return true;
  }

  function renderInstance(inst) {
    const totalBeats = inst.elapsedMs / BEAT_MS;
    const beatIndex = Math.floor(totalBeats);
    const localMs = inst.elapsedMs - beatIndex * BEAT_MS;
    const localFrac = localMs / BEAT_MS;
    const s = springProgress(localMs);

    const idxA = beatIndex % SHAPE_RADII.length;
    const idxB = (idxA + 1) % SHAPE_RADII.length;
    const angleDeg = ((beatIndex + localFrac) * 50 + (beatIndex + s) * 90) % 360;

    inst.pathEl.setAttribute("d", buildMorphPath(SHAPE_RADII[idxA], SHAPE_RADII[idxB], s));
    inst.svgEl.style.transform = `rotate(${angleDeg.toFixed(2)}deg)`;
    inst.el.dataset.loaderShape = SHAPE_NAMES[s >= 0.5 ? idxB : idxA];
  }

  let rafId = null;

  function tick(now) {
    let anyActive = false;
    for (let i = 0; i < instances.length; i += 1) {
      const inst = instances[i];
      if (!inst.active) continue;
      anyActive = true;
      if (inst.lastTs !== null) {
        const dt = Math.min(64, Math.max(0, now - inst.lastTs));
        inst.elapsedMs += dt;
      }
      inst.lastTs = now;
      renderInstance(inst);
    }
    rafId = anyActive ? window.requestAnimationFrame(tick) : null;
  }

  function syncActiveState() {
    let anyActive = false;
    const isReduced = reducedMotionQuery.matches;
    instances.forEach((inst) => {
      const nextActive = isLoaderActive(inst);
      inst.active = nextActive;
      if (!nextActive) {
        inst.lastTs = null;
        if (isReduced) {
          inst.pathEl.setAttribute("d", staticPath);
          inst.svgEl.style.transform = "rotate(0deg)";
          inst.el.dataset.loaderShape = SHAPE_NAMES[0];
        }
      } else {
        anyActive = true;
      }
      inst.el.dataset.loaderState = isReduced ? "static" : (nextActive ? "running" : "paused");
    });

    if (anyActive && rafId === null) {
      rafId = window.requestAnimationFrame(tick);
    } else if (!anyActive && rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  const observedSlots = new Set();
  instances.forEach((inst) => {
    const selfObserver = new MutationObserver(syncActiveState);
    selfObserver.observe(inst.el, { attributes: true, attributeFilter: ["class", "hidden"] });

    if (inst.slot && !observedSlots.has(inst.slot)) {
      observedSlots.add(inst.slot);
      const slotObserver = new MutationObserver(syncActiveState);
      slotObserver.observe(inst.slot, { attributes: true, attributeFilter: ["data-state", "hidden"] });
    }
  });

  document.addEventListener("visibilitychange", syncActiveState);
  if (reducedMotionQuery.addEventListener) {
    reducedMotionQuery.addEventListener("change", syncActiveState);
  }
  syncActiveState();
}

// Render provisional/verified data banner driven by HFX_DATA
function syncDataStatusBanners() {
  if (!window.HFX_DATA) return;
  const isZh = window.HFX_I18N && window.HFX_I18N.isZh();
  const text = isZh && window.HFX_ZH_REPORT
    ? window.HFX_ZH_REPORT.statusLabel
    : window.HFX_DATA.statusLabel;

  document.querySelectorAll("[data-report-status]").forEach((el) => {
    el.textContent = text;
  });
}

// Mobile navigation drawer
function initSiteDrawer() {
  const openBtn = document.getElementById("drawerOpenBtn");
  const closeBtn = document.getElementById("drawerCloseBtn");
  const drawer = document.getElementById("mobileDrawer");
  const backdrop = document.getElementById("drawerBackdrop");
  if (!openBtn || !drawer || !backdrop) return;

  const setOpen = (isOpen) => {
    drawer.classList.toggle("is-open", isOpen);
    backdrop.classList.toggle("is-open", isOpen);
    drawer.setAttribute("aria-hidden", String(!isOpen));
    openBtn.setAttribute("aria-expanded", String(isOpen));
  };

  openBtn.addEventListener("click", () => setOpen(true));
  if (closeBtn) closeBtn.addEventListener("click", () => setOpen(false));
  backdrop.addEventListener("click", () => setOpen(false));
  drawer.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => setOpen(false)));

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && drawer.classList.contains("is-open")) {
      setOpen(false);
      openBtn.focus();
    }
  });
}

// Copy-to-clipboard controls (preserves leading SVG icons via .m3-btn__label)
function initSiteCopyButtons() {
  document.querySelectorAll("[data-copy-target]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const source = document.getElementById(btn.dataset.copyTarget);
      if (!source) return;
      const i18n = window.HFX_I18N;
      const labelEl = btn.querySelector(".m3-btn__label") || btn;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(source.textContent || "");
        }
        labelEl.textContent = i18n ? i18n.t("ui.copied", "Copied") : "Copied";
      } catch (_) {
        labelEl.textContent = "OK";
      }
      window.setTimeout(() => {
        labelEl.textContent = i18n ? i18n.t("ui.copy", "Copy") : "Copy";
      }, 1400);
    });
  });
}

// Scroll reveal observer (immediately reveals above-the-fold cards to prevent navigation blink)
function initSiteReveals() {
  const nodes = document.querySelectorAll(".m3-reveal");
  if (!nodes.length || !("IntersectionObserver" in window)) {
    nodes.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const vh = window.innerHeight || 900;
  nodes.forEach((el) => {
    const rect = el.getBoundingClientRect();
    if (rect.top < vh * 1.05) {
      el.classList.add("is-visible");
    }
  });

  document.documentElement.classList.add("js-motion-ready");
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.06, rootMargin: "0px 0px -16px 0px" }
  );
  nodes.forEach((el) => {
    if (!el.classList.contains("is-visible")) observer.observe(el);
  });
}

// Bootstrap shared shell (runs on document DOMContentLoaded)
document.addEventListener("DOMContentLoaded", () => {
  initSiteTheme();
  ensureLangButtonIcons();
  initGlidingIndicators();
  initSplitButtons();
  initM3ESliders();
  initM3ELoaders();
  initSiteDrawer();
  initSiteCopyButtons();
  initSiteReveals();
  syncDataStatusBanners();
  window.addEventListener("hfx:langchange", () => {
    syncDataStatusBanners();
    ensureLangButtonIcons();
  });
});

// Finalize pre-paint lifecycle strictly AFTER all page DOMContentLoaded handlers complete
window.addEventListener("DOMContentLoaded", () => {
  // Snap segmented/sidebar indicators after page scripts restore saved state (preserves pending nav glide)
  indicatorRefreshers.forEach((fn) => fn());

  // Reveal translated body immediately before first composite frame
  document.documentElement.classList.remove("hfx-i18n-pending");

  // Unlock M3E transitions after first painted frame settles, then play cross-page nav pill glide
  window.requestAnimationFrame(() => {
    window.requestAnimationFrame(() => {
      document.documentElement.classList.remove("hfx-booting");
      if (pendingNavGlide) {
        const glide = pendingNavGlide;
        pendingNavGlide = null;
        glide();
      }
    });
  });
});
