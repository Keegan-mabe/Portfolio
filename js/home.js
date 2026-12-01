/* ============================================================
   HOME — lead switch
   ------------------------------------------------------------
   Decides which discipline the homepage opens with. Both
   sections always show; only their order changes. UI/UX leads
   by default; ?lead=physical opens with products.
   ============================================================ */
(function () {
  'use strict';

  document.documentElement.classList.add('uc-js');

  var bar = document.querySelector('[data-home-lead]');
  var wrap = document.querySelector('[data-home-sections]');
  if (!bar || !wrap) return;

  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var radios = Array.prototype.slice.call(bar.querySelectorAll('[role="radio"]'));
  var status = bar.querySelector('[data-home-status]');
  var LABEL = { digital: 'UI/UX Design', physical: 'Product Design' };
  var current = null;

  function section(name) { return wrap.querySelector('[data-sec="' + name + '"]'); }

  function apply(lead, animate) {
    if (lead !== 'physical') lead = 'digital';
    if (lead === current) return;
    var first = current !== null;
    current = lead;

    bar.setAttribute('data-on', lead);
    wrap.setAttribute('data-lead', lead);
    radios.forEach(function (r) {
      var on = r.getAttribute('data-lead') === lead;
      r.setAttribute('aria-checked', on ? 'true' : 'false');
      r.tabIndex = on ? 0 : -1;
    });

    /* Move the node, not just the paint, so reading and tab
       order follow what is on screen. */
    var lead_ = section(lead);
    if (wrap.firstElementChild !== lead_) wrap.insertBefore(lead_, wrap.firstElementChild);

    Array.prototype.forEach.call(wrap.children, function (sec, i) {
      var num = sec.querySelector('[data-sec-num]');
      if (num) num.textContent = '0' + (i + 1);
      if (animate && !still) {
        sec.classList.remove('is-entering');
        void sec.offsetWidth;
        sec.classList.add('is-entering');
      }
    });

    if (first && status) status.textContent = LABEL[lead] + ' shown first';
  }

  /* Initial state from the URL; no animation on load. */
  var params = new URLSearchParams(window.location.search);
  apply(params.get('lead'), false);

  function choose(lead) {
    apply(lead, true);
    var url = new URL(window.location.href);
    if (lead === 'physical') url.searchParams.set('lead', 'physical');
    else url.searchParams.delete('lead');
    history.replaceState(null, '', url.pathname + url.search + url.hash);
  }

  radios.forEach(function (r, i) {
    r.addEventListener('click', function () { choose(r.getAttribute('data-lead')); });
    r.addEventListener('keydown', function (e) {
      var next = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = radios[(i + 1) % radios.length];
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = radios[(i - 1 + radios.length) % radios.length];
      else if (e.key === 'Home') next = radios[0];
      else if (e.key === 'End') next = radios[radios.length - 1];
      if (!next) return;
      e.preventDefault();
      next.focus();
      choose(next.getAttribute('data-lead'));
    });
  });

  wrap.addEventListener('animationend', function (e) {
    if (e.target.parentNode === wrap) e.target.classList.remove('is-entering');
  });

  /* Fit the fixed 660px SAA / Smart Steps compositions to their cards. */
  var thumbs = document.querySelectorAll('.home-thumb');
  function fit() {
    Array.prototype.forEach.call(thumbs, function (t) {
      var w = t.clientWidth;
      if (w) t.style.setProperty('--thumb-scale', Math.min(1, w / 700).toFixed(3));
    });
  }
  var hoverReady = false;
  function fitThenEase() {
    fit();
    if (hoverReady) return;
    hoverReady = true;
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        Array.prototype.forEach.call(thumbs, function (t) { t.classList.add('is-fit'); });
      });
    });
  }
  if ('ResizeObserver' in window) {
    var ro = new ResizeObserver(fitThenEase);
    Array.prototype.forEach.call(thumbs, function (t) { ro.observe(t); });
  } else {
    fitThenEase();
    window.addEventListener('resize', fit);
  }
}());
