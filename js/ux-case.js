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
     SMART STEPS — system workflow
     ============================================================ */
  var ssw = document.querySelector('[data-ssw]');

  if (ssw) {
    var canvas = ssw.querySelector('.ssw__canvas');
    var stages = ssw.querySelectorAll('.ssw-stage');
    var STAGE_W = [327, 412, 395];

    /* Drawn at 1295 px; zoomed to the column, or stacked on phones */
    function fitWorkflow() {
      var w = ssw.clientWidth;
      var stacked = w < 700;
      ssw.classList.toggle('is-stacked', stacked);
      if (stacked) {
        canvas.style.zoom = '';
        stages.forEach(function (s, i) {
          s.style.zoom = Math.min(1.1, (w - 40) / STAGE_W[i]).toFixed(4);
        });
      } else {
        stages.forEach(function (s) { s.style.zoom = ''; });
        canvas.style.zoom = (w / 1295).toFixed(4);
      }
    }
    fitWorkflow();
    onResize(fitWorkflow);

    /* The chart reproduces the look of the original's pressure trace:
       a quiet baseline with bursts of load. Seeded, so it is the same
       on every visit. Illustrative, not recorded data. */
    var seed = 7;
    var rand = function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    var N = 140;
    var PROFILE = {
      ih: { base: 30, noise: 70,  bursts: 9, peak: 250 },
      oh: { base: 20, noise: 40,  bursts: 7, peak: 560 },
      it: { base: 25, noise: 50,  bursts: 7, peak: 600 },
      ot: { base: 60, noise: 80,  bursts: 8, peak: 220 }
    };
    var data = {};
    Object.keys(PROFILE).forEach(function (k) {
      var p = PROFILE[k];
      var v = [];
      for (var i = 0; i < N; i++) v.push(p.base + rand() * p.noise);
      for (var b = 0; b < p.bursts; b++) {
        var at = Math.floor(rand() * (N - 12)) + 2;
        var len = 2 + Math.floor(rand() * 6);
        var top = p.peak * (0.55 + rand() * 0.45);
        for (var j = 0; j < len + 6; j++) {
          /* soft shoulders, a slightly uneven top */
          var t = j < 3 ? Math.sin(((j + 1) / 4) * Math.PI / 2) :
                  j > len + 2 ? Math.sin(((len + 6 - j) / 4) * Math.PI / 2) : 0.92 + rand() * 0.08;
          if (at + j < N) v[at + j] = Math.max(v[at + j], top * t);
        }
      }
      data[k] = v;
    });

    /* Smoothed with a Catmull-Rom spline, as charting libraries do */
    function line(v, x0, w, h, max) {
      var pts = v.map(function (y, i) {
        return [x0 + (i / (v.length - 1)) * w, h - (Math.min(y, max) / max) * h];
      });
      var f = function (n) { return n.toFixed(1); };
      var d = 'M' + f(pts[0][0]) + ' ' + f(pts[0][1]);
      for (var i = 0; i < pts.length - 1; i++) {
        var p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
        var c1y = Math.min(h, Math.max(0, p1[1] + (p2[1] - p0[1]) / 6));
        var c2y = Math.min(h, Math.max(0, p2[1] - (p3[1] - p1[1]) / 6));
        d += 'C' + f(p1[0] + (p2[0] - p0[0]) / 6) + ' ' + f(c1y) + ' ' +
             f(p2[0] - (p3[0] - p1[0]) / 6) + ' ' + f(c2y) + ' ' + f(p2[0]) + ' ' + f(p2[1]);
      }
      return d;
    }
    ssw.querySelectorAll('[data-ssw-series]').forEach(function (p) {
      p.setAttribute('d', line(data[p.dataset.sswSeries], 29, 315, 98, 600));
      p.style.setProperty('--len', Math.ceil(p.getTotalLength()) + 2);
    });
    ssw.querySelectorAll('[data-ssw-spark]').forEach(function (p) {
      var v = data[p.dataset.sswSpark].slice(-36);
      var max = Math.max.apply(null, v) || 1;
      p.setAttribute('d', line(v, 0, 80, 20, max));
      p.style.setProperty('--len', Math.ceil(p.getTotalLength()) + 2);
    });

    /* One sensor, followed through tile, trace, legend and dashboard */
    var sensorEls = ssw.querySelectorAll('[data-ssw-sensor]');
    var traceEls = ssw.querySelectorAll('[data-ssw-series]');
    var statEls = ssw.querySelectorAll('[data-ssw-stat]');
    function focusSensor(key) {
      if (key) ssw.dataset.active = key; else delete ssw.dataset.active;
      sensorEls.forEach(function (el) {
        var on = el.dataset.sswSensor === key;
        el.classList.toggle('is-active', on);
        el.setAttribute('aria-pressed', String(on));
      });
      traceEls.forEach(function (el) {
        var on = el.dataset.sswSeries === key;
        el.classList.toggle('is-active', on);
        if (on) el.parentNode.appendChild(el);
      });
      statEls.forEach(function (el) { el.classList.toggle('is-active', el.dataset.sswStat === key); });
    }
    sensorEls.forEach(function (el) {
      var key = el.dataset.sswSensor;
      el.setAttribute('aria-pressed', 'false');
      el.addEventListener('mouseenter', function () { focusSensor(key); });
      el.addEventListener('focus', function () { focusSensor(key); });
      el.addEventListener('click', function () {
        focusSensor(ssw.dataset.active === key && el.matches(':focus-visible') ? null : key);
      });
      el.addEventListener('mouseleave', function () { if (document.activeElement !== el) focusSensor(null); });
      el.addEventListener('blur', function () { focusSensor(null); });
    });

    reveal(ssw);
  }

  /* ============================================================
     UX INDEX — Hush card. Hover and focus are handled in CSS; on
     touch screens, with no hover, Hush switches on by itself once
     the card is mostly in view.
     ============================================================ */
  var hushCard = document.querySelector('[data-hush-card]');
  if (hushCard && window.matchMedia('(hover: none)').matches && 'IntersectionObserver' in window) {
    var hushIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        setTimeout(function () { hushCard.classList.add('is-on'); }, still ? 0 : 700);
        hushIo.disconnect();
      });
    }, { threshold: 0.6 });
    hushIo.observe(hushCard);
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
