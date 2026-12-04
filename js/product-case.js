/* ============================================================
   PRODUCT CASE STUDIES — behaviour
   Reveals on approach, stagger indexes, and numbers that count
   once. Pages are complete without script; this only animates.
   ============================================================ */
(function () {
  'use strict';

  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- Stagger indexes ------------------------------------ */
  function index(selector) {
    document.querySelectorAll(selector).forEach(function (el, i, all) {
      var siblings = Array.prototype.indexOf.call(el.parentNode.children, el);
      el.style.setProperty('--i', siblings < 0 ? i : siblings);
    });
  }
  index('.pc-bars .pc-bar');
  index('.pc-callouts .pc-callout');
  index('.pc-pos .pc-pos__mark');
  index('.pc-timeline li');
  index('.pc-palette li');
  index('.pc-wipe');
  index('.pc-fog');

  /* The waffle fills in order, from the last dot back */
  document.querySelectorAll('.pc-waffle').forEach(function (w) {
    var on = w.querySelectorAll('i.is-on');
    on.forEach(function (dot, n) { dot.style.setProperty('--i', on.length - 1 - n); });
  });

  /* ---- Count up ------------------------------------------- */
  function countUp(el) {
    var target = parseFloat(el.getAttribute('data-count'));
    if (isNaN(target)) return;
    var dec = (el.getAttribute('data-count').split('.')[1] || '').length;
    var pre = el.getAttribute('data-pre') || '';
    var suf = el.getAttribute('data-suf') || '';
    if (still) { el.textContent = pre + target.toFixed(dec) + suf; return; }
    var t0 = null, dur = 1400;
    function step(t) {
      if (t0 === null) t0 = t;
      var p = Math.min(1, (t - t0) / dur);
      var e = 1 - Math.pow(1 - p, 3);
      el.textContent = pre + (target * e).toFixed(dec) + suf;
      if (p < 1) requestAnimationFrame(step);
    }
    el.textContent = pre + (0).toFixed(dec) + suf;
    requestAnimationFrame(step);
  }

  /* ---- Reveal on approach --------------------------------- */
  var targets = [
    '.pc-fog', '.pc-stagger', '.pc-bars', '.pc-callouts',
    '.pc-spec', '.pc-grills', '.pc-how', '.pc-pos', '.pc-timeline',
    '.pc-palette', '.pc-statband', '.pc-cartons', '.pc-statement', '[data-count]'
  ].join(',');

  function show(el) {
    el.classList.add('is-visible');
    if (el.hasAttribute('data-count')) countUp(el);
  }

  var io = still || !('IntersectionObserver' in window)
    ? null
    : new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          show(e.target);
          io.unobserve(e.target);
        });
      }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });

  document.querySelectorAll(targets).forEach(function (el) {
    if (io) io.observe(el);
    else show(el);
  });

  /* A wiped frame starts fully clipped, which the observer reads
     as off screen, so watch its parent and open the frame from it */
  var wio = io && new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.querySelectorAll('.pc-wipe').forEach(function (w) { w.classList.add('is-visible'); });
      wio.unobserve(e.target);
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });

  document.querySelectorAll('.pc-wipe').forEach(function (w) {
    if (wio) wio.observe(w.parentElement);
    else w.classList.add('is-visible');
  });
})();
