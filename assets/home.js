/* Frame & Grain — Round 20 atlas homepage interactions (vanilla, progressive). */
(function () {
  'use strict';

  /* 1. Atlas lenses: tabs keep every panel in HTML; only one is shown when JS is on. */
  var lensRoots = document.querySelectorAll('[data-atlas]');
  Array.prototype.forEach.call(lensRoots, function (root) {
    var tabs = Array.prototype.slice.call(root.querySelectorAll('[data-atlas-tab]'));
    var panels = Array.prototype.slice.call(root.querySelectorAll('[data-atlas-panel]'));
    if (!tabs.length || !panels.length) return;
    function activate(key) {
      tabs.forEach(function (btn) {
        var on = btn.getAttribute('data-atlas-tab') === key;
        btn.classList.toggle('is-on', on);
        btn.setAttribute('aria-selected', on ? 'true' : 'false');
        btn.setAttribute('tabindex', on ? '0' : '-1');
      });
      panels.forEach(function (p) {
        var on = p.getAttribute('data-atlas-panel') === key;
        p.classList.toggle('is-on', on);
        if (on) { p.removeAttribute('hidden'); } else { p.setAttribute('hidden', ''); }
      });
    }
    tabs.forEach(function (btn) {
      btn.addEventListener('click', function () { activate(btn.getAttribute('data-atlas-tab')); });
      btn.addEventListener('keydown', function (ev) {
        var idx = tabs.indexOf(btn), next = null;
        if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') next = tabs[(idx + 1) % tabs.length];
        if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') next = tabs[(idx - 1 + tabs.length) % tabs.length];
        if (next) { ev.preventDefault(); next.focus(); activate(next.getAttribute('data-atlas-tab')); }
      });
    });
    activate(tabs[0].getAttribute('data-atlas-tab'));
  });

  /* 2. Photography timeline lane filter. */
  var laneScopes = document.querySelectorAll('[data-lane-scope]');
  Array.prototype.forEach.call(laneScopes, function (scope) {
    var btns = Array.prototype.slice.call(scope.querySelectorAll('[data-lane-btn]'));
    var nodes = Array.prototype.slice.call(scope.querySelectorAll('[data-lane]'));
    if (!btns.length || !nodes.length) return;
    btns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.getAttribute('data-lane-btn');
        btns.forEach(function (b) {
          var on = b === btn;
          b.classList.toggle('is-on', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        nodes.forEach(function (n) {
          var show = key === 'all' || n.getAttribute('data-lane') === key;
          if (show) { n.removeAttribute('hidden'); } else { n.setAttribute('hidden', ''); }
        });
      });
    });
  });

  /* 3. Section rail: mark the band currently in view. */
  var rail = document.querySelector('.atl-rail');
  if (rail && 'IntersectionObserver' in window) {
    var links = Array.prototype.slice.call(rail.querySelectorAll('a[href^="#"]'));
    var byId = {};
    links.forEach(function (a) {
      var id = a.getAttribute('href').slice(1), el = document.getElementById(id);
      if (el) byId[id] = { link: a, el: el };
    });
    var visible = {};
    if (Object.keys(byId).length) {
      var obs = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { visible[en.target.id] = en.isIntersecting ? en.intersectionRatio : 0; });
        var best = null, bestRatio = 0;
        Object.keys(visible).forEach(function (id) {
          if (visible[id] > bestRatio) { bestRatio = visible[id]; best = id; }
        });
        links.forEach(function (a) { a.classList.remove('is-active'); });
        if (best && byId[best]) byId[best].link.classList.add('is-active');
      }, { rootMargin: '-18% 0px -55% 0px', threshold: [0, 0.05, 0.2, 0.5] });
      Object.keys(byId).forEach(function (id) { obs.observe(byId[id].el); });
    }
  }

  /* 4. Daily hero rotation (legacy data payload; only pages with #hd-data). */
  var el = document.getElementById('hd-data');
  if (!el) return;
  var D;
  try { D = JSON.parse(el.textContent || '{}'); } catch (e) { return; }
  var root = document.querySelector('[data-hd-hero]');
  if (!root) return;
  var imgEl = root.querySelector('[data-hd-img]');
  var tEl = root.querySelector('[data-hd-title]');
  var dEl = root.querySelector('[data-hd-dek]');
  var mEl = root.querySelector('[data-hd-meta]');
  var lEl = root.querySelector('[data-hd-link]');
  var dateEl = root.querySelector('[data-hd-date]');
  var strips = document.querySelectorAll('[data-hd-strip]');
  var en = document.documentElement.getAttribute('data-lang') === 'en';

  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function keyOf(d) { return pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function dayIndex(d) { return Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 864e5); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function renderStrip(strip, list) {
    if (!strip || !list || !list.length) return;
    strip.innerHTML = list.map(function (x) {
      var sub = x.s || (x.m && x.m[0]) || '';
      return '<a class="hd-tile" href="' + esc(x.u || '#') + '"><img src="' + esc(x.i) + '" alt="' + esc(x.t) +
        '" loading="lazy" decoding="async"><span class="cap"><b>' + esc(x.t) + '</b><span>' + esc(sub) + '</span></span></a>';
    }).join('');
  }
  function setHero(x) {
    if (!x) return;
    if (imgEl && x.i) { imgEl.src = x.i; imgEl.alt = x.t || ''; imgEl.style.display = ''; }
    if (tEl) tEl.textContent = x.t || '';
    if (dEl && (x.d || x.x)) dEl.textContent = x.d || x.x;
    if (mEl) {
      var m = x.m || [];
      mEl.innerHTML = m.slice(0, 4).map(function (v) { return '<span>' + esc(v) + '</span>'; }).join('');
    }
    if (lEl) lEl.href = x.u || '#';
    var now = new Date();
    if (dateEl && D.live !== false) {
      dateEl.textContent = en
        ? now.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
        : (now.getFullYear() + '年' + (now.getMonth() + 1) + '月' + now.getDate() + '日');
    }
    if (strips.length) {
      var list = null;
      if (x.k && D.sets && D.sets[x.k]) { list = D.sets[x.k]; }
      else if (x.g) { list = x.g; }
      if (list) {
        Array.prototype.forEach.call(strips, function (s) { renderStrip(s, list); });
      }
    }
  }
  function pick(off) {
    var now = new Date(), k = keyOf(now), di = dayIndex(now);
    if (D.days && D.days.length) {
      var hit = null;
      for (var i = 0; i < D.days.length; i++) { if (D.days[i].d === k) { hit = D.days[i]; break; } }
      if (hit) return hit;
      return D.days[(di + off) % D.days.length];
    }
    if (D.items && D.items.length) return D.items[(di + off) % D.items.length];
    return null;
  }
  var off = 0;
  if (D.live !== false) setHero(pick(0));
  var swap = root.querySelector('[data-hd-swap]');
  if (swap) swap.addEventListener('click', function () { off++; setHero(pick(off)); });
})();