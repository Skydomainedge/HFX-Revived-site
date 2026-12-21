// Pre-paint lifecycle boot: resolve persisted theme & language before first CSS paint
(function () {
  var root = document.documentElement;

  function readCookie(name) {
    var m = document.cookie.match(new RegExp("(?:^|;\\s*)" + name + "=([^;]+)"));
    return m ? m[1] : null;
  }

  var theme = null;
  try {
    theme = window.localStorage.getItem("hfxTheme");
  } catch (_) {
    theme = null;
  }
  theme = (theme || readCookie("hfxTheme")) === "light" ? "light" : "dark";
  root.setAttribute("data-theme", theme);
  root.style.colorScheme = theme;

  var lang = null;
  try {
    lang = window.localStorage.getItem("hfxLang");
  } catch (_) {
    lang = null;
  }
  lang = (lang || readCookie("hfxLang")) === "zh-CN" ? "zh-CN" : "en";
  root.lang = lang;
  root.setAttribute("data-lang", lang);

  // Suppress accidental CSS transitions during initial hydration
  root.classList.add("hfx-booting");

  // Hold body paint briefly until defer i18n dictionary translates DOM in zh-CN mode
  if (lang === "zh-CN") {
    root.classList.add("hfx-i18n-pending");
    window.setTimeout(function () {
      root.classList.remove("hfx-i18n-pending");
      root.classList.remove("hfx-booting");
    }, 1200);
  }
})();
