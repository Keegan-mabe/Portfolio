/* ============================================================
   HUSH — portfolio demonstration
   A self-contained simulation. It does not use extension APIs,
   load trackers, read browsing data or touch the visitor's own
   browser. The sequence mirrors what Hush does on a real page:
   network-blocked ads leave an empty box, which then collapses;
   cosmetic rules hide the rest; switching off reloads the page.
   ============================================================ */
(function () {
  'use strict';

  var demo = document.querySelector('[data-hush-demo]');
  if (!demo) return;

  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s) { return demo.querySelector(s); };
  var page = $('[data-hush-page]');
  var popup = $('[data-hush-popup]');
  var toggle = $('[data-hush-toggle]');
  var dot = $('[data-hush-dot]');
  var status = $('[data-hush-status]');
  var badge = $('[data-hush-badge]');
  var hint = $('[data-hush-hint]');
  var out = { big: $('[data-hush-big]'), ads: $('[data-hush-ads]'), trk: $('[data-hush-trk]'), hid: $('[data-hush-hid]') };
  var networkAds = Array.prototype.slice.call(demo.querySelectorAll('[data-ad="network"]'));
  var cosmetic = Array.prototype.slice.call(demo.querySelectorAll('[data-ad="cosmetic"]'));
  var trackers = Array.prototype.slice.call(demo.querySelectorAll('[data-tracker]'));
  var pickBtn = $('[data-hush-pick]');
  var restore = $('[data-hush-restore]');
  var timers = [];
  var counts = { ads: 0, trk: 0, hid: 0 };

  function later(fn, ms) { timers.push(setTimeout(fn, still ? 0 : ms)); }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }

  /* popup.js's set(): change the text, then give it the small tick */
  function set(el, value) {
    var text = String(value);
    if (el.textContent === text) return;
    el.textContent = text;
    if (still) return;
    el.classList.remove('bump');
    void el.offsetWidth;
    el.classList.add('bump');
  }
  function render() {
    set(out.ads, counts.ads);
    set(out.trk, counts.trk);
    set(out.hid, counts.hid);
    set(out.big, counts.ads + counts.trk);
    badge.textContent = counts.ads + counts.trk;
    badge.hidden = counts.ads + counts.trk === 0;
  }

  function turnOn() {
    clearTimers();
    popup.classList.add('is-on');
    dot.classList.remove('off');
    status.textContent = 'Protection on';
    demo.dataset.state = 'on';

    /* 1. Requests stop: trackers in the log, then ad boxes empty */
    trackers.forEach(function (li, i) {
      later(function () {
        li.classList.add('is-blocked');
        li.querySelector('em').textContent = 'blocked';
        counts.trk++; render();
      }, 120 + i * 140);
    });
    networkAds.forEach(function (slot, i) {
      later(function () { slot.classList.add('is-emptied'); counts.ads++; render(); }, 200 + i * 160);
      /* 2. The empty box closes once Hush is sure it held only the ad */
      later(function () { slot.classList.add('is-closed'); }, 900 + i * 160);
    });
    /* 3. Cosmetic rules hide what came with the page */
    cosmetic.forEach(function (slot, i) {
      later(function () { slot.classList.add('is-hidden'); counts.hid++; render(); }, 1300 + i * 180);
    });
    later(function () {
      hint.textContent = 'Same page, nothing missing that you came for. Switch it off to see it reload with the ads back.';
    }, 1700);
  }

  function turnOff() {
    clearTimers();
    popup.classList.remove('is-on');
    dot.classList.add('off');
    status.textContent = 'Paused on this site';
    demo.dataset.state = 'off';
    /* Hush reloads the tab when you pause a site */
    demo.classList.add('is-reloading');
    later(function () {
      networkAds.concat(cosmetic).forEach(function (slot) {
        slot.classList.remove('is-emptied', 'is-closed', 'is-hidden');
      });
      trackers.forEach(function (li) {
        li.classList.remove('is-blocked');
        li.querySelector('em').textContent = 'loaded';
      });
      counts = { ads: 0, trk: 0, hid: 0 };
      render();
      demo.classList.remove('is-reloading');
      hint.textContent = 'Flip the switch to turn Hush on for this page.';
    }, 260);
  }

  toggle.addEventListener('change', function () { (toggle.checked ? turnOn : turnOff)(); });

  /* ---- Hide an element: the picker, simplified --------------- */
  var hl = document.createElement('div');
  hl.className = 'hush-pick-hl';
  hl.hidden = true;
  var tag = document.createElement('div');
  tag.className = 'hush-pick-tag';
  tag.hidden = true;
  page.appendChild(hl);
  page.appendChild(tag);
  var picking = false;
  var hiddenByUser = [];

  function candidate(target) {
    var el = target.closest('.rr__p, .rr__dek, .rr__title, .rr__img, .rr__related, .rr__mast, .ad-slot');
    return el && page.contains(el) ? el : null;
  }
  function label(el) {
    if (el.classList.contains('ad-slot')) return 'div.ad-slot';
    if (el.classList.contains('rr__related')) return 'aside .related';
    return el.tagName.toLowerCase() + '.' + el.className.split(' ')[0].replace('rr__', '');
  }
  function stopPicking() {
    picking = false;
    demo.classList.remove('is-picking');
    pickBtn.setAttribute('aria-pressed', 'false');
    hl.hidden = true;
    tag.hidden = true;
  }
  pickBtn.setAttribute('aria-pressed', 'false');
  pickBtn.addEventListener('click', function () {
    if (picking) { stopPicking(); return; }
    picking = true;
    demo.classList.add('is-picking');
    pickBtn.setAttribute('aria-pressed', 'true');
    hint.textContent = 'Hover the page and click anything to hide it. Esc cancels.';
  });
  page.addEventListener('mousemove', function (e) {
    if (!picking) return;
    var el = candidate(e.target);
    if (!el) { hl.hidden = true; tag.hidden = true; return; }
    var p = page.getBoundingClientRect();
    var r = el.getBoundingClientRect();
    hl.hidden = false;
    tag.hidden = false;
    hl.style.left = (r.left - p.left) + 'px';
    hl.style.top = (r.top - p.top) + 'px';
    hl.style.width = r.width + 'px';
    hl.style.height = r.height + 'px';
    tag.textContent = label(el);
    tag.style.left = (r.left - p.left) + 'px';
    tag.style.top = Math.max(0, r.top - p.top - 22) + 'px';
  });
  page.addEventListener('click', function (e) {
    if (!picking) return;
    var el = candidate(e.target);
    if (!el) return;
    e.preventDefault();
    el.classList.add('hush-picked');
    hiddenByUser.push(el);
    counts.hid++; render();
    stopPicking();
    restore.hidden = false;
    restore.textContent = 'Restore ' + hiddenByUser.length + ' hidden element' + (hiddenByUser.length === 1 ? '' : 's') + ' on this site';
    hint.textContent = 'Hidden. In Hush this is remembered for the site, and you can bring it back here.';
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && picking) stopPicking(); });
  restore.addEventListener('click', function () {
    hiddenByUser.forEach(function (el) { el.classList.remove('hush-picked'); });
    counts.hid = Math.max(0, counts.hid - hiddenByUser.length);
    hiddenByUser = [];
    render();
    restore.hidden = true;
  });

  render();
})();
