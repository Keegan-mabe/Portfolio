/* ============================================================
   CLAUDE2BLENDER — portfolio demonstration
   A simulation of the add-on's review-first flow using pre-
   rendered states. It calls no service and needs no Blender,
   Claude account or key. The statuses and labels are the ones
   the add-on shows (Connecting, Processing "Looking at …",
   Completed, Staged for review, Preview, Original / Proposed,
   Apply, History).
   ============================================================ */
(function () {
  'use strict';

  var demo = document.querySelector('[data-c2b-demo]');
  if (!demo) return;

  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s) { return demo.querySelector(s); };

  var LOOKS = {
    studio:   { file: 'studio.png',  summary: 'Large soft key upper left, soft fill, cool rim', history: 'Studio lighting' },
    daylight: { file: 'window.png',  summary: 'Warm, harder key from the right, cool fill',     history: 'Window light' },
    dark:     { file: 'night.png',   summary: 'Two strip rims, dim top light, dark backdrop',   history: 'Dark studio' }
  };

  var views = {};
  demo.querySelectorAll('[data-view]').forEach(function (img) { views[img.dataset.view] = img; });
  var badge = $('[data-view-badge]');
  var hint = $('[data-c2b-hint]');
  var refs = Array.prototype.slice.call(demo.querySelectorAll('[data-ref]'));
  var gen = $('[data-c2b-generate]');
  var genLabel = $('[data-c2b-generate-label]');
  var card = $('[data-c2b-card]');
  var statusEl = $('[data-c2b-status]');
  var statusIco = $('[data-c2b-status-ico]');
  var timeEl = $('[data-c2b-time]');
  var detail = $('[data-c2b-detail]');
  var done = $('[data-c2b-done]');
  var summary = $('[data-c2b-summary]');
  var empty = $('[data-c2b-empty]');
  var review = $('[data-c2b-review]');
  var previewBtn = $('[data-c2b-preview]');
  var applyBtn = $('[data-c2b-apply]');
  var compare = $('[data-c2b-compare]');
  var previewHint = $('[data-c2b-preview-hint]');
  var applied = $('[data-c2b-applied]');
  var history = $('[data-c2b-history]');

  var chosen = null;      /* reference picked in the sidebar */
  var staged = null;      /* look waiting in Review & Apply */
  var current = 'before'; /* what the scene really is */
  var timers = [];
  var later = function (fn, ms) { timers.push(setTimeout(fn, still ? Math.min(ms, 60) : ms)); };
  var stop = function () { timers.forEach(clearTimeout); timers = []; };

  function show(view, proposed) {
    Object.keys(views).forEach(function (k) { views[k].classList.toggle('is-shown', k === view); });
    badge.textContent = proposed ? 'Proposed' : 'Original';
    badge.classList.toggle('is-proposed', !!proposed);
  }
  function setStatus(text, ico) {
    statusEl.textContent = text;
    statusIco.className = 'bp__ico bp__ico--' + ico;
  }
  function resetReview() {
    staged = null;
    review.hidden = true;
    compare.hidden = true;
    previewHint.hidden = true;
    applied.hidden = true;
    empty.hidden = false;
    previewBtn.textContent = 'Preview';
    show(current, false);
  }

  refs.forEach(function (btn) {
    btn.addEventListener('click', function () {
      chosen = btn.dataset.ref;
      refs.forEach(function (b) { b.setAttribute('aria-checked', String(b === btn)); });
      gen.disabled = false;
      if (!staged) hint.textContent = 'Now press Generate with Claude.';
    });
  });

  gen.addEventListener('click', function () {
    if (!chosen) return;
    stop();
    resetReview();
    var look = LOOKS[chosen];
    var t0 = Date.now();
    gen.disabled = true;
    genLabel.textContent = 'Cancel';
    card.hidden = false;
    done.hidden = true;
    timeEl.textContent = '';
    detail.textContent = '';
    setStatus('Connecting', 'spin');
    hint.textContent = 'Blender stays usable while Claude works.';
    later(function () {
      setStatus('Processing', 'spin');
      detail.textContent = 'Looking at ' + look.file + '…';
    }, 700);
    later(function () {
      setStatus('Completed', 'check');
      timeEl.textContent = Math.max(1, Math.round((Date.now() - t0) / 1000)) + 's';
      detail.textContent = '';
      done.hidden = false;
      summary.textContent = look.summary;
      genLabel.textContent = 'Refine with Claude';
      gen.disabled = false;
      staged = chosen;
      empty.hidden = true;
      review.hidden = false;
      hint.textContent = 'Nothing has changed yet. The proposal is staged. Press Preview to see it on the scene.';
    }, 2500);
  });

  previewBtn.addEventListener('click', function () {
    if (!staged) return;
    var previewing = !compare.hidden;
    if (previewing) {            /* End Preview */
      compare.hidden = true;
      previewHint.hidden = true;
      previewBtn.textContent = 'Preview';
      show(current, false);
      hint.textContent = 'Preview ended. The change is still staged.';
      return;
    }
    compare.hidden = false;
    previewHint.hidden = false;
    previewBtn.textContent = 'End Preview';
    setCompare('proposed');
    hint.textContent = 'Flip between Original and Proposed, then Apply or Discard.';
  });

  function setCompare(which) {
    compare.querySelectorAll('button').forEach(function (b) {
      var on = b.dataset.compare === which;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', String(on));
    });
    if (which === 'proposed') show(staged, true);
    else show(current, false);
  }
  compare.addEventListener('click', function (e) {
    var b = e.target.closest('[data-compare]');
    if (b) setCompare(b.dataset.compare);
  });

  applyBtn.addEventListener('click', function () {
    if (!staged) return;
    current = staged;
    var look = LOOKS[staged];
    staged = null;
    review.hidden = true;
    compare.hidden = true;
    previewHint.hidden = true;
    applied.hidden = false;
    show(current, false);
    badge.textContent = 'Applied';
    var emptyRow = history.querySelector('.bp__history-empty');
    if (emptyRow) emptyRow.remove();
    history.querySelectorAll('li').forEach(function (li) { li.classList.remove('is-current'); });
    var li = document.createElement('li');
    li.className = 'is-current is-new';
    var now = new Date();
    li.innerHTML = '<span class="bp__ico bp__ico--check"></span><span></span><span></span>';
    li.children[1].textContent = look.history;
    li.children[2].textContent = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
    history.insertBefore(li, history.firstChild);
    while (history.children.length > 4) history.removeChild(history.lastChild);
    hint.textContent = 'Applied as one undo step and kept in History. Try another reference.';
  });

  show('before', false);
})();
