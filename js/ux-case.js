/* ============================================================
   UX CASE STUDIES — behaviour
   Reveals, the Study Abroad "How it works" graphic and the
   Smart Steps dashboard breakdown. Everything here enhances
   content that is already complete without script.
   ============================================================ */
(function () {
  'use strict';

  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- Reveals: once, on approach ------------------------- */
  var io = still || !('IntersectionObserver' in window)
    ? null
    : new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          e.target.classList.add('is-visible');
          e.target.dispatchEvent(new CustomEvent('uc:visible'));
          io.unobserve(e.target);
        });
      }, { threshold: 0.18, rootMargin: '0px 0px -6% 0px' });

  function reveal(el) {
    if (io) io.observe(el);
    else {
      el.classList.add('is-visible');
      el.dispatchEvent(new CustomEvent('uc:visible'));
    }
  }

  document.querySelectorAll('.uc-reveal').forEach(reveal);

  /* Keep things that resize in step without thrashing layout */
  function onResize(fn) {
    var queued = false;
    var run = function () {
      if (queued) return;
      queued = true;
      requestAnimationFrame(function () { queued = false; fn(); });
    };
    if ('ResizeObserver' in window) new ResizeObserver(run).observe(document.body);
    else window.addEventListener('resize', run);
  }

  /* ============================================================
     STUDY ABROAD — How it works
     ============================================================ */
  var how = document.querySelector('[data-saa-how]');

  if (how) {
    var svg = how.querySelector('.saa-how__link');
    var source = how.querySelector('[data-saa-source]');
    var panels = Array.prototype.slice.call(how.querySelectorAll('[data-saa-panel]'));
    var paths = {};
    svg.querySelectorAll('path').forEach(function (p) { paths[p.dataset.branch] = p; });
    var docs = how.querySelector('[data-saa-docs]');
    var docStage = docs && docs.querySelector('.saa-docs__stage');

    /* The document stack is drawn at 400 px and scaled to its column */
    function fitDocs() {
      if (!docs || !docStage) return;
      var s = Math.min(1, docs.clientWidth / 400);
      docStage.style.transform = s < 1 ? 'scale(' + s + ')' : '';
      docs.style.height = (352 * s) + 'px';
    }

    /* One trunk out of the application's AI Assist field, a spine,
       and a branch into each of the three panels. Measured from
       the live layout so it holds at every width. */
    function drawLink() {
      if (getComputedStyle(svg).display === 'none' || !source || !panels.length) return;
      var box = how.getBoundingClientRect();
      var s = source.getBoundingClientRect();
      var first = panels[0].getBoundingClientRect();
      var x0 = s.right - box.left;
      var y0 = s.top + s.height / 2 - box.top;
      var xp = first.left - box.left;
      var spine = xp - Math.max(20, Math.min(32, (xp - x0) / 3));
      var ys = panels.map(function (p) {
        var r = p.getBoundingClientRect();
        return r.top + r.height / 2 - box.top;
      });
      var r = function (n) { return Math.round(n * 10) / 10; };

      svg.setAttribute('viewBox', '0 0 ' + r(box.width) + ' ' + r(box.height));
      paths.trunk.setAttribute('d', 'M' + r(x0) + ' ' + r(y0) + 'H' + r(spine) +
        'M' + r(spine) + ' ' + r(ys[0]) + 'V' + r(ys[ys.length - 1]));
      ys.forEach(function (y, i) {
        paths[i].setAttribute('d', 'M' + r(spine) + ' ' + r(y) + 'H' + r(xp));
      });
      Object.keys(paths).forEach(function (k) {
        var len = paths[k].getTotalLength ? paths[k].getTotalLength() : 600;
        paths[k].style.setProperty('--len', Math.ceil(len) + 1);
      });
    }

    function layout() { fitDocs(); drawLink(); }
    layout();
    onResize(layout);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);

    /* Panels light their own branch and the field they come from */
    function setActive(i) {
      how.classList.toggle('is-linking', i !== null);
      panels.forEach(function (p, n) { p.classList.toggle('is-active', n === i); });
      [0, 1, 2].forEach(function (n) {
        if (!paths[n]) return;
        paths[n].classList.toggle('is-dim', i !== null && n !== i);
      });
    }
    panels.forEach(function (p, i) {
      p.addEventListener('mouseenter', function () { setActive(i); });
      p.addEventListener('mouseleave', function () { setActive(null); });
      p.addEventListener('focus', function () { setActive(i); });
      p.addEventListener('blur', function () { setActive(null); });
    });
    if (source) {
      source.addEventListener('mouseenter', function () { setActive(0); });
      source.addEventListener('mouseleave', function () { setActive(null); });
    }

    how.addEventListener('uc:visible', function () {
      /* After the entrance, hand the documents back to their hover timing */
      setTimeout(function () { how.classList.add('is-settled'); }, still ? 0 : 2200);
    });
    reveal(how);
  }

  /* ============================================================
     ADAPTIVE RECOVERY WEAR — password gate
     There is no password yet and nothing leaves the page: every
     attempt gets the same answer, after a short check.
     ============================================================ */
  var gate = document.querySelector('[data-arw-form]');

  if (gate) {
    var field = gate.querySelector('input');
    var button = gate.querySelector('button');
    var error = document.getElementById('arw-error');
    var checking = false;

    var say = function (msg) {
      error.textContent = msg;
      error.classList.toggle('is-shown', !!msg);
      field.setAttribute('aria-invalid', String(!!msg));
    };

    gate.addEventListener('submit', function (e) {
      e.preventDefault();
      if (checking) return;
      if (!field.value) {
        say('Enter the password to continue.');
        field.focus();
        return;
      }
      checking = true;
      button.setAttribute('aria-busy', 'true');
      button.textContent = 'Checking…';
      setTimeout(function () {
        checking = false;
        button.removeAttribute('aria-busy');
        button.textContent = 'View project';
        field.value = '';
        say('That password isn’t right. Try again.');
        field.focus();
      }, still ? 0 : 600);
    });

    field.addEventListener('input', function () {
      if (field.getAttribute('aria-invalid') === 'true') say('');
    });
  }

  /* ============================================================
     SMART STEPS — From pressure to insight
     ============================================================ */
  var ss = document.querySelector('[data-ss]');

  if (ss) {
    /* Illustrative gait cycle: five steps across 150 frames, one
       pulse per sensor per step. Peaks follow the dashboard's
       pressure-over-time chart; nothing here is measured data. */
    var SERIES = {
      'inside-heel':  { phase: 13.4, half: 13.4, peak: 300 },
      'outside-heel': { phase: 9.5,  half: 11.5, peak: 240 },
      'outside-toe':  { phase: 29.6, half: 14.2, peak: 188 },
      'inside-toe':   { phase: 33.5, half: 14.5, peak: 576 }
    };
    var X0 = 32, W = 286, BASE = 190, SCALE = 180 / 600, STEP = 57.6;

    function seriesPath(cfg) {
      var d = '';
      for (var i = 0; i <= 150; i++) {
        var x = (i / 150) * W;
        var v = 0;
        for (var k = 0; k < 6; k++) {
          var c = cfg.phase + k * STEP;
          var dx = Math.abs(x - c);
          if (dx < cfg.half) {
            var t = Math.cos((Math.PI / 2) * (dx / cfg.half));
            v = Math.max(v, cfg.peak * t * t);
          }
        }
        d += (i ? 'L' : 'M') + (X0 + x).toFixed(1) + ' ' + (BASE - v * SCALE).toFixed(1);
      }
      return d;
    }

    var chart = ss.querySelector('.ss-chart');
    ss.querySelectorAll('[data-series]').forEach(function (p) {
      var cfg = SERIES[p.dataset.series];
      if (!cfg) return;
      p.setAttribute('d', seriesPath(cfg));
      p.style.setProperty('--len', Math.ceil(p.getTotalLength()) + 2);
    });
    if (chart) reveal(chart);

    /* One reading lit across all four panels */
    var DEFAULT = 'inside-toe';
    var current = DEFAULT;
    var sensorButtons = ss.querySelectorAll('[data-sensor-button]');
    var readings = ss.querySelectorAll('[data-reading]');
    var heat = ss.querySelectorAll('[data-heat]');
    var series = ss.querySelectorAll('[data-series]');
    var insights = ss.querySelector('.ss-insights');
    var insightItems = ss.querySelectorAll('[data-insight]');
    var status = ss.querySelector('[data-ss-status]');
    var seriesLayer = series.length ? series[0].parentNode : null;

    function select(key, announce) {
      current = key;
      ss.dataset.active = key;
      sensorButtons.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.sensorButton === key)); });
      readings.forEach(function (r) {
        var on = r.dataset.reading === key;
        r.classList.toggle('is-active', on);
        r.setAttribute('aria-pressed', String(on));
      });
      /* The default view matches the page as designed; any other
         choice lets the other zones step back */
      heat.forEach(function (g) { g.style.opacity = key === DEFAULT || g.dataset.heat === key ? 1 : 0.3; });
      series.forEach(function (p) {
        var on = p.dataset.series === key;
        p.classList.toggle('is-active', on);
        if (on && seriesLayer) seriesLayer.appendChild(p);   /* lit line on top */
      });
      /* Insights light only where the dashboard's own wording names
         that part of the foot; the others step back */
      insightItems.forEach(function (li) {
        li.classList.toggle('is-active', li.dataset.insight.split(' ').indexOf(key) > -1);
      });
      if (insights) insights.toggleAttribute('data-dim', key !== DEFAULT);
      if (announce && status) {
        var r = ss.querySelector('[data-reading="' + key + '"]');
        status.textContent = r ? r.getAttribute('aria-label') : '';
      }
    }

    function bind(el, key) {
      el.addEventListener('mouseenter', function () { select(key); });
      el.addEventListener('focus', function () { select(key); });
      el.addEventListener('click', function () { select(key, true); });
    }
    sensorButtons.forEach(function (b) { bind(b, b.dataset.sensorButton); });
    readings.forEach(function (r) { bind(r, r.dataset.reading); });

    /* Leaving the graphic returns to the reading the page is about */
    ss.addEventListener('mouseleave', function () {
      if (!ss.contains(document.activeElement)) select(DEFAULT);
    });
    ss.addEventListener('focusout', function (e) {
      if (!ss.contains(e.relatedTarget)) select(DEFAULT);
    });

    select(DEFAULT);
  }
})();
