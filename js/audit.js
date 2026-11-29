/* ============================================================
   STARSTRUCK LAB — audit.js
   brand-audit.html: checkout links, sample-report rail, phone buy bar.
   brand-brief.html: the confirmation that follows the brand details.
   ============================================================ */
(function () {
  'use strict';

  var SS = window.SS;
  if (!SS) return;
  var d = document;
  var qs = SS.qs, qsa = SS.qsa;

  /* ---------- Checkout ----------
     With a payment link in js/config.js every "get the audit" button goes
     to checkout. Without one (preview mode) they open the brand brief. */
  function checkout() {
    var url = SS.cfg('audit.checkoutUrl');
    if (!url) return;
    qsa('[data-checkout]').forEach(function (a) { a.setAttribute('href', url); });
  }

  /* ---------- Sample report rail ---------- */
  function rail() {
    var el = qs('[data-rail]');
    if (!el) return;
    var prev = qs('[data-rail-prev]');
    var next = qs('[data-rail-next]');
    var smooth = SS.reduced() ? 'auto' : 'smooth';

    function step() {
      var first = el.children[0];
      if (!first) return el.clientWidth;
      var gap = parseFloat(getComputedStyle(el).columnGap) || 0;
      return first.getBoundingClientRect().width + gap;
    }
    function go(dir) { el.scrollBy({ left: dir * step(), behavior: smooth }); }
    function sync() {
      var max = el.scrollWidth - el.clientWidth - 2;
      if (prev) prev.disabled = el.scrollLeft <= 2;
      if (next) next.disabled = el.scrollLeft >= max;
    }
    if (prev) prev.addEventListener('click', function () { go(-1); });
    if (next) next.addEventListener('click', function () { go(1); });
    el.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    });
    el.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    sync();
  }

  /* ---------- Phone buy bar ----------
     Appears once the hero button has scrolled away, and steps aside
     again when the final button is on screen. */
  function buybar() {
    var bar = qs('[data-buybar]');
    var anchor = qs('[data-buy-anchor]');
    var last = qs('[data-final-cta]');
    if (!bar || !anchor || !('IntersectionObserver' in window)) return;
    var anchorIn = true, lastIn = false;
    function update() { bar.classList.toggle('is-shown', !anchorIn && !lastIn); }
    new IntersectionObserver(function (entries) {
      anchorIn = entries[0].isIntersecting;
      update();
    }).observe(anchor);
    if (last) {
      new IntersectionObserver(function (entries) {
        lastIn = entries[0].isIntersecting;
        update();
      }).observe(last);
    }
  }

  /* ---------- Brand brief → confirmation ---------- */
  function brief() {
    var form = d.getElementById('brief-form');
    var stage = qs('[data-brief-stage]');
    var done = qs('[data-confirm]');
    if (!form || !stage || !done) return;

    form.addEventListener('ss:submitted', function (e) {
      var detail = e.detail || {};
      var email = qs('[data-confirm-email]', done);
      if (email && detail.data && detail.data.email) email.textContent = detail.data.email;
      var tag = qs('[data-confirm-preview]', done);
      if (tag) tag.hidden = !detail.preview;

      stage.hidden = true;
      done.hidden = false;
      var mode = qs('.brief__mode');
      if (mode) mode.hidden = true;

      var now = qs('.progress [data-step="brief"]');
      var end = qs('.progress [data-step="done"]');
      if (now && end) {
        now.classList.remove('is-now'); now.classList.add('is-done'); now.removeAttribute('aria-current');
        end.classList.add('is-now'); end.setAttribute('aria-current', 'step');
      }
      window.scrollTo({ top: 0, behavior: SS.reduced() ? 'auto' : 'smooth' });
      done.focus({ preventScroll: true });
    });
  }

  checkout();
  rail();
  buybar();
  brief();
})();
