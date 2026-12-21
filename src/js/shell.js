// Shared site shell: pre-paint theme sync, M3E gliding indicators, drawer, copy & reveals

const HFX_THEME_KEY = "hfxTheme";
const HFX_NAV_PILL_KEY = "hfxPrevNavPill";
const indicatorRefreshers = [];
let pendingNavGlide = null;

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

  document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
    const label = btn.querySelector("[data-theme-label]");
    btn.setAttribute("aria-pressed", String(resolvedTheme === "light"));
    btn.setAttribute("aria-label", `Switch to ${resolvedTheme === "dark" ? "Light" : "Dark"} theme`);
    if (label) label.textContent = nextLabel;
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

// M3E gliding pill indicators for segmented bars, v5 sidebar tabs, and desktop topbar nav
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
  document.querySelectorAll(".m3-segmented").forEach((group) => {
    attachGlidingIndicator(
      group,
      '.m3-segmented__btn[aria-pressed="true"], .m3-segmented__btn[aria-selected="true"]',
      "m3-segmented__indicator"
    );
  });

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

// Copy-to-clipboard controls
function initSiteCopyButtons() {
  document.querySelectorAll("[data-copy-target]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const source = document.getElementById(btn.dataset.copyTarget);
      if (!source) return;
      const i18n = window.HFX_I18N;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(source.textContent || "");
        }
        btn.textContent = i18n ? i18n.t("ui.copied", "Copied") : "Copied";
      } catch (_) {
        btn.textContent = "OK";
      }
      window.setTimeout(() => {
        btn.textContent = i18n ? i18n.t("ui.copy", "Copy") : "Copy";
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
  initGlidingIndicators();
  initSiteDrawer();
  initSiteCopyButtons();
  initSiteReveals();
  syncDataStatusBanners();
  window.addEventListener("hfx:langchange", syncDataStatusBanners);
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
