(function () {
  "use strict";
  var root = document.documentElement;
  var THEME_KEY = "chenhua-theme";

  function readCookie(name) {
    try {
      var hit = document.cookie.match(new RegExp("(?:^|; )" + name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "=([^;]*)"));
      return hit ? decodeURIComponent(hit[1]) : "";
    } catch (e) { return ""; }
  }

  function cookieDomain() {
    var host = location.hostname;
    if (host === "chenhua.net" || host.slice(-12) === ".chenhua.net") return ".chenhua.net";
    return "";
  }

  function writeCookie(name, value) {
    try {
      var domain = cookieDomain();
      document.cookie = name + "=" + encodeURIComponent(value) +
        "; path=/; max-age=31536000; SameSite=Lax" + (domain ? "; domain=" + domain : "");
    } catch (e) {}
  }

  function meta() { return document.querySelector('meta[name="theme-color"]'); }

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    try { localStorage.setItem(THEME_KEY, theme); } catch (e) {}
    writeCookie(THEME_KEY, theme);
    var m = meta();
    if (m) m.setAttribute("content", theme === "light" ? "#f6f2ea" : "#0d0c0b");
    var b = document.querySelector("[data-themebtn]");
    if (b) {
      var en = (root.getAttribute("data-lang") || "zh") === "en";
      b.setAttribute("aria-label", theme === "light"
        ? (en ? "Switch to dark" : "切换到深色")
        : (en ? "Switch to light" : "切换到浅色"));
    }
  }

  var initial = readCookie(THEME_KEY);
  if (initial !== "light" && initial !== "dark") {
    try { initial = localStorage.getItem(THEME_KEY) || ""; } catch (e) { initial = ""; }
  }
  if (initial !== "light" && initial !== "dark") {
    initial = root.getAttribute("data-theme") || "dark";
  }
  applyTheme(initial);

  var btn = document.querySelector("[data-themebtn]");
  if (btn) {
    btn.addEventListener("click", function () {
      applyTheme(root.getAttribute("data-theme") === "light" ? "dark" : "light");
    });
  }

  var langLink = document.querySelector("[data-lang-link]");
  if (langLink) {
    langLink.addEventListener("click", function () {
      try {
        localStorage.setItem("chenhua-lang", root.getAttribute("data-lang") === "en" ? "zh" : "en");
      } catch (e) {}
    });
  }
})();
(function () {
  function pickRandom() {
    var nodes = document.querySelectorAll("img[data-cat-pool]");
    for (var i = 0; i < nodes.length; i++) {
      var img = nodes[i];
      try {
        var pool = JSON.parse(img.getAttribute("data-cat-pool") || "[]");
        if (!Array.isArray(pool) || pool.length < 2) continue;
        var alts = null;
        try { alts = JSON.parse(img.getAttribute("data-cat-alt-pool") || "null"); } catch (e) { alts = null; }
        var cur = img.getAttribute("src");
        var choices = [];
        for (var j = 0; j < pool.length; j++) if (pool[j] && pool[j] !== cur) choices.push(j);
        if (!choices.length) { for (var k = 0; k < pool.length; k++) if (pool[k]) choices.push(k); }
        if (!choices.length) continue;
        var pick = choices[Math.floor(Math.random() * choices.length)];
        var next = pool[pick];
        var nextAlt = (alts && typeof alts[pick] === "string") ? alts[pick] : "";
        var pre = new Image();
        pre.onload = (function (node, url, alt) { return function () { node.src = url; if (alt) node.setAttribute("alt", alt); }; })(img, next, nextAlt);
        pre.src = next;
      } catch (e) {}
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", pickRandom);
  else pickRandom();
})();

/* Round 50 — explicit (sexual-act) records: the image is blurred until the reader chooses to reveal it */
(function () {
  function bindSensitive() {
    var figs = document.querySelectorAll("[data-sens-figure]");
    for (var i = 0; i < figs.length; i++) {
      (function (fig) {
        var btn = fig.querySelector("[data-sens-reveal]");
        if (!btn) return;
        btn.addEventListener("click", function () {
          var shown = fig.classList.toggle("is-revealed");
          btn.setAttribute("aria-pressed", shown ? "true" : "false");
          var en = (document.documentElement.getAttribute("data-lang") || "zh") === "en";
          if (shown) btn.textContent = en ? "Hide image" : "隐藏原图";
          else btn.textContent = en ? "Show image" : "显示原图";
        });
      })(figs[i]);
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bindSensitive);
  else bindSensitive();
})();
