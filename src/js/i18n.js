// Bilingual EN / zh-CN runtime controller (runs synchronously on defer before DOMContentLoaded)

(function () {
  const LANG_KEY = "hfxLang";
  const initialTitle = document.title;
  let currentLang = "en";

  function readLangCookie() {
    const match = document.cookie.match(/(?:^|;\s*)hfxLang=(en|zh-CN)/);
    return match ? match[1] : null;
  }

  function resolveInitialLang() {
    let saved = null;
    try {
      saved = window.localStorage.getItem(LANG_KEY);
    } catch (_) {
      saved = null;
    }
    const candidate = saved || readLangCookie() || document.documentElement.getAttribute("data-lang") || "en";
    return candidate === "zh-CN" ? "zh-CN" : "en";
  }

  function resolvePageTitleKey() {
    const path = (window.location.pathname || "").toLowerCase();
    if (path.endsWith("architecture.html")) return "title.architecture";
    if (path.endsWith("simulator.html")) return "title.simulator";
    if (path.endsWith("roadmap.html")) return "title.roadmap";
    if (path.endsWith("workshop.html")) return "title.workshop";
    return "title.index";
  }

  function t(key, enFallback) {
    if (currentLang === "zh-CN" && window.HFX_ZH && Object.prototype.hasOwnProperty.call(window.HFX_ZH, key)) {
      return window.HFX_ZH[key];
    }
    return enFallback;
  }

  function applyDomTranslations() {
    document.title = t(resolvePageTitleKey(), initialTitle);

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (!Object.prototype.hasOwnProperty.call(el.dataset, "i18nEn")) {
        el.dataset.i18nEn = el.textContent;
      }
      el.textContent = t(key, el.dataset.i18nEn);
    });

    document.querySelectorAll("[data-lang-toggle]").forEach((btn) => {
      const label = btn.querySelector("[data-lang-label]");
      const isZh = currentLang === "zh-CN";
      btn.setAttribute("aria-pressed", String(isZh));
      btn.setAttribute("aria-label", isZh ? "Switch language to English" : "Switch language to Chinese");
      if (label) {
        label.textContent = isZh ? "EN" : ((window.HFX_ZH && window.HFX_ZH["ui.langButtonToZh"]) || "ZH");
      }
    });
  }

  function setLang(lang, emitEvent = true) {
    currentLang = lang === "zh-CN" ? "zh-CN" : "en";
    document.documentElement.lang = currentLang;
    document.documentElement.setAttribute("data-lang", currentLang);

    try {
      window.localStorage.setItem(LANG_KEY, currentLang);
    } catch (_) {
      /* Ignore restricted storage */
    }
    document.cookie = `hfxLang=${currentLang}; path=/; max-age=31536000; SameSite=Lax`;

    applyDomTranslations();
    if (emitEvent) {
      window.dispatchEvent(new CustomEvent("hfx:langchange", { detail: { lang: currentLang } }));
    }
  }

  window.HFX_I18N = {
    getLang: () => currentLang,
    isZh: () => currentLang === "zh-CN",
    setLang,
    t,
    applyDomTranslations
  };

  // Apply persisted language immediately at defer execution (DOM parsed, before first paint & page scripts)
  setLang(resolveInitialLang(), false);

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-lang-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        setLang(currentLang === "en" ? "zh-CN" : "en", true);
      });
    });
  });

  // Re-sync language cleanly when returning via browser Back/Forward bfcache
  window.addEventListener("pageshow", (event) => {
    if (!event.persisted) return;
    const latest = resolveInitialLang();
    if (latest !== currentLang) {
      setLang(latest, true);
    }
  });
})();
