/* ============================================================
   BRAND & PSYCHE — home.js
   The opening animation, the perception demo, the process timeline,
   the floating offer and the case-study thumbnails.
   ============================================================ */
(function () {
  'use strict';

  var SS = window.SS;
  if (!SS) return;
  var d = document;
  var root = d.documentElement;
  var qs = SS.qs, qsa = SS.qsa, clamp = SS.clamp, lerp = SS.lerp;

  /* ---------- easing ---------- */
  var seg = function (t, a, b) { return clamp((t - a) / (b - a), 0, 1); };
  var outCubic = function (x) { return 1 - Math.pow(1 - x, 3); };
  var inOutCubic = function (x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  var inOutQuart = function (x) { return x < 0.5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2; };
  var outBack = function (x) { var c = 1.35; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };

  /* ============================================================
     Opening animation
     A line (a closed eye) opens into the logo, the star turns into
     place, then the eye opens onto the site and the mark settles as
     the hero's centrepiece.
     ============================================================ */
  var LID = [
    [-400.2, 0], [-312.2, -97], [-189.7, -191.4], [0, -191.4],
    [189.7, -191.4], [312.2, -97], [400.2, 0],
    [312.2, 97], [189.7, 191.4], [0, 191.4],
    [-189.7, 191.4], [-312.2, 97], [-400.2, 0]
  ];
  function lidPath(cx, cy, s) {
    var p = LID.map(function (q) { return (cx + q[0] * s).toFixed(2) + ' ' + (cy + q[1] * s).toFixed(2); });
    return 'M' + p[0] +
      'C' + p[1] + ' ' + p[2] + ' ' + p[3] +
      'C' + p[4] + ' ' + p[5] + ' ' + p[6] +
      'C' + p[7] + ' ' + p[8] + ' ' + p[9] +
      'C' + p[10] + ' ' + p[11] + ' ' + p[12] + 'Z';
  }

  var T = {
    bar: [0, 380],        /* the closed eye draws out from the centre */
    open: [300, 920],     /* the lids open */
    star: [560, 1340],    /* the star spins in */
    word: [780, 1280],    /* wordmark */
    turn: [1400, 1820],   /* one quarter turn */
    reveal: [1820, 2780], /* the eye opens onto the site */
    ready: 2300           /* hero copy starts to arrive, once the opening is wide */
  };

  var introBusy = false;

  function runIntro() {
    var el = d.getElementById('intro');
    if (!el || introBusy) return;
    introBusy = true;

    var svg = qs('[data-intro-svg]', el);
    var grad = qs('#intro-field', el);
    var veil = qs('[data-intro-veil]', el);
    var edge = qs('[data-intro-edge]', el);
    var logo = qs('[data-intro-logo]', el);
    var lids = qs('[data-intro-lids]', el);
    var lidLine = qs('path', lids);
    var star = qs('[data-intro-star]', el);
    var word = qs('.intro__word', el);
    var figure = qs('[data-observatory]');
    var heroEye = figure ? qs('[data-eye]', figure) : null;
    var kHero = heroEye ? (parseFloat(heroEye.getAttribute('data-star-scale')) || 1) : 1;

    try { if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; } catch (e) {}
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });

    var vw, vh, c0, s0, w0, c1, s1, holeMax;
    function measure() {
      vw = window.innerWidth; vh = window.innerHeight;
      svg.setAttribute('viewBox', '0 0 ' + vw + ' ' + vh);
      grad.setAttribute('cx', vw / 2);
      grad.setAttribute('cy', vh * 0.48);
      grad.setAttribute('r', Math.hypot(vw / 2, vh * 0.52));

      var width = clamp(vw * 0.22, 184, 300);         /* logo width on screen */
      s0 = width / 846;
      w0 = 34 * s0;
      c0 = { x: vw / 2, y: vh * 0.48 - 14 };
      word.style.top = (c0.y + 226 * s0 + 26) + 'px';

      if (figure) {
        var r = figure.getBoundingClientRect();
        c1 = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
        s1 = r.width / 1200;
      } else {
        c1 = c0; s1 = s0 * 2;
      }
      /* how large the eye-shaped opening must grow to clear the whole viewport */
      var dx = Math.max(c1.x, vw - c1.x), dy = Math.max(c1.y, vh - c1.y);
      holeMax = Math.max(dx / 197, dy / 150) * 1.08;
    }
    measure();
    window.addEventListener('resize', measure);

    var t = 0, last = 0, rate = 1, raf = 0, readied = false;

    function skip() { if (t < T.reveal[0]) { t = T.reveal[0]; } rate = 1.6; }
    var skipEvents = ['pointerdown', 'keydown', 'wheel', 'touchstart'];
    skipEvents.forEach(function (name) { window.addEventListener(name, skip, { passive: true }); });

    function render() {
      var bar = outCubic(seg(t, T.bar[0], T.bar[1]));
      var open = outBack(seg(t, T.open[0], T.open[1]));
      var sIn = seg(t, T.star[0], T.star[1]);
      var turn = inOutCubic(seg(t, T.turn[0], T.turn[1]));
      var f = seg(t, T.reveal[0], T.reveal[1]);
      var p = inOutCubic(f);

      /* the mark: centre, scale, stroke */
      var cx = lerp(c0.x, c1.x, p), cy = lerp(c0.y, c1.y, p);
      var s = s0 * Math.pow(s1 / s0, p);
      logo.setAttribute('transform', 'translate(' + cx.toFixed(2) + ' ' + cy.toFixed(2) + ') scale(' + s.toFixed(5) + ')');
      lids.setAttribute('transform', 'scale(' + Math.max(bar, 0.0001).toFixed(4) + ' ' + Math.max(open, 0.002).toFixed(4) + ')');
      lidLine.style.strokeWidth = lerp(w0, 1.5, p).toFixed(2) + 'px';

      /* the star */
      var angle = -230 * (1 - outCubic(sIn)) + 90 * turn + 90 * p;
      var k = (sIn <= 0 ? 0 : outBack(sIn)) * SS.starDip(angle) * lerp(1, kHero, p);
      star.setAttribute('transform', 'rotate(' + angle.toFixed(2) + ') scale(' + Math.max(k, 0).toFixed(4) + ')');

      /* wordmark */
      var wIn = outCubic(seg(t, T.word[0], T.word[1]));
      var wOut = seg(t, T.reveal[0] - 60, T.reveal[0] + 220);
      word.style.opacity = (wIn * (1 - wOut)).toFixed(3);
      word.style.transform = 'translate(-50%, ' + (lerp(12, 0, wIn) - 10 * wOut).toFixed(2) + 'px)';

      /* the veil and its eye-shaped opening */
      var h = inOutQuart(seg(t, T.reveal[0], T.reveal[1] - 60));
      var hole = f <= 0 ? 0 : s * Math.pow(holeMax / s, h);
      veil.setAttribute('d', 'M0 0H' + vw + 'V' + vh + 'H0Z' + (hole ? lidPath(cx, cy, hole) : ''));
      if (hole) {
        edge.setAttribute('d', lidPath(cx, cy, hole));
        edge.style.strokeWidth = lerp(w0 * 0.5, 1, h).toFixed(2) + 'px';
        edge.style.opacity = (1 - seg(h, 0.55, 1)).toFixed(3);
      } else {
        edge.removeAttribute('d');
      }
    }

    function frame(now) {
      if (!last) last = now;
      t += Math.min(now - last, 50) * rate;
      last = now;
      render();
      if (!readied && t >= T.ready) { readied = true; root.classList.add('is-ready'); }
      if (t >= T.reveal[1]) { finish(); return; }
      raf = window.requestAnimationFrame(frame);
    }

    function finish() {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', measure);
      skipEvents.forEach(function (name) { window.removeEventListener(name, skip); });
      root.classList.add('is-ready');
      root.classList.remove('intro-on', 'intro-run');
      el.style.background = '';
      try { if ('scrollRestoration' in history) history.scrollRestoration = 'auto'; } catch (e) {}
      introBusy = false;
      d.dispatchEvent(new CustomEvent('ss:intro-done'));
    }

    /* first frame is drawn before the CSS backdrop is switched off: no flash */
    render();
    root.classList.add('intro-on', 'intro-run');
    el.style.background = 'none';
    raf = window.requestAnimationFrame(frame);
  }

  function intro() {
    if (root.classList.contains('intro-on')) runIntro();
    qsa('[data-replay-intro]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (introBusy) return;
        root.classList.remove('is-ready');
        root.classList.add('intro-on');
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
        window.requestAnimationFrame(runIntro);
      });
    });
  }

  /* ============================================================
     Perception demo: one fictional serum, four signals.
     The picture has two stacked screens. A flip paints the next
     state on the hidden screen and wipes it in behind a scan line.
     ============================================================ */
  function lab() {
    var wrap = qs('[data-lab]');
    if (!wrap) return;
    var specimen = qs('[data-specimen]', wrap);
    var front = qs('[data-screen]', specimen);
    var scan = qs('.specimen__scan', specimen);
    var switches = qsa('[data-signal]', wrap);
    if (!specimen || !front || !switches.length) return;

    var back = front.cloneNode(true);
    back.classList.add('is-back');
    specimen.insertBefore(back, scan);

    var state = {};
    var wipe = null;
    var timer = null;
    var io = null;
    var step = 0;
    var inView = false;
    var touched = false;
    var WIPE = { duration: 660, easing: 'cubic-bezier(.45, 0, .2, 1)', fill: 'forwards' };

    function set(btn, on) {
      state[btn.getAttribute('data-signal')] = on ? 'b' : 'a';
      btn.setAttribute('aria-checked', String(on));
      var read = qs('.switch__read', btn);
      if (read) read.textContent = read.getAttribute(on ? 'data-on' : 'data-off');
    }
    function paint(screen) {
      Object.keys(state).forEach(function (key) { screen.setAttribute('data-' + key, state[key]); });
    }
    function settle() {
      if (!wipe) return;
      wipe.forEach(function (a) { a.cancel(); });
      wipe = null;
      var old = front;
      front = back;
      back = old;
      front.classList.remove('is-top', 'is-back');
      back.classList.add('is-back');
    }
    function show(animate) {
      settle();
      if (!animate || SS.reduced() || !back.animate) { paint(front); return; }
      paint(back);
      back.classList.add('is-top');
      var w = specimen.clientWidth;
      var a = back.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], WIPE);
      var b = scan.animate([
        { transform: 'translateX(0)', opacity: 0 },
        { opacity: 1, offset: 0.1 },
        { opacity: 1, offset: 0.9 },
        { transform: 'translateX(' + w + 'px)', opacity: 0 }
      ], WIPE);
      wipe = [a, b];
      a.onfinish = settle;
    }
    function stopAuto() {
      touched = true;
      window.clearTimeout(timer);
      timer = null;
      if (io) io.disconnect();
    }

    switches.forEach(function (btn) {
      btn.addEventListener('click', function () {
        stopAuto();
        set(btn, btn.getAttribute('aria-checked') !== 'true');
        show(true);
      });
    });
    var reset = qs('[data-lab-reset]', wrap);
    if (reset) {
      reset.addEventListener('click', function () {
        stopAuto();
        switches.forEach(function (btn) { set(btn, false); });
        show(true);
      });
    }

    /* The page ships with every signal on (that is what shows without JavaScript).
       With JavaScript the demo starts from the loud version. */
    switches.forEach(function (btn) { set(btn, false); });
    show(false);
    paint(back);

    if (!('IntersectionObserver' in window)) return;

    /* decode the pictures shortly before they are needed, so the first wipe is clean */
    var warm = new IntersectionObserver(function (entries) {
      if (!entries.some(function (e) { return e.isIntersecting; })) return;
      warm.disconnect();
      qsa('img', specimen).forEach(function (img) {
        img.loading = 'eager';
        if (img.decode) img.decode().catch(function () {});
      });
    }, { rootMargin: '900px 0px' });
    warm.observe(specimen);

    /* Plays itself once, one signal at a time, while it is in view. Scrolling
       past does not start it, and scrolling away pauses it. */
    if (SS.reduced()) return;
    function advance() {
      timer = null;
      if (touched || !inView || step >= switches.length) return;
      set(switches[step], true);
      show(true);
      step += 1;
      if (step < switches.length) timer = window.setTimeout(advance, 1150);
      else io.disconnect();
    }
    io = new IntersectionObserver(function (entries) {
      inView = entries[entries.length - 1].isIntersecting;
      if (touched || step >= switches.length) return;
      if (inView && !timer) timer = window.setTimeout(advance, step === 0 ? 1000 : 700);
      if (!inView && timer) { window.clearTimeout(timer); timer = null; }
    }, { threshold: 0.6 });
    io.observe(specimen);
  }

  /* ============================================================
     One second, in real time. The run follows the clock, not a frame
     count, so it lasts one second on any display. The picture is on
     screen for the first 50 ms of it.
     ============================================================ */
  function clock() {
    var el = qs('[data-clock]');
    if (!el) return;
    var read = qs('[data-clock-read]', el);
    var flash = qs('[data-clock-flash]', el);
    var status = qs('[data-clock-status]', el);
    var label = qs('[data-clock-label]', el);
    var marks = qsa('[data-at]', el);
    var raf = 0;

    function paint(ms, running) {
      el.style.setProperty('--p', (ms / 1000).toFixed(4));
      if (read) read.textContent = ms >= 1000 ? '1,000' : String(Math.round(ms));
      marks.forEach(function (m) { m.classList.toggle('is-hit', ms >= +m.getAttribute('data-at')); });
      if (flash) flash.classList.toggle('is-on', running && ms < 50);
    }
    function finish() {
      window.cancelAnimationFrame(raf);
      paint(1000, false);
      el.classList.remove('is-running');
      el.classList.add('is-done');
      if (label) label.textContent = 'Play it again';
      if (status) status.textContent = 'One second has passed. The picture was on screen for the first 50 milliseconds of it.';
    }
    function run(rate) {
      window.cancelAnimationFrame(raf);
      if (status) status.textContent = '';
      if (SS.reduced()) { finish(); return; }
      el.classList.remove('is-done');
      el.classList.add('is-running');
      paint(0, false);
      var start = 0;
      raf = window.requestAnimationFrame(function frame(now) {
        if (!start) start = now;
        var ms = (now - start) / rate;
        if (ms >= 1000) { finish(); return; }
        paint(ms, true);
        raf = window.requestAnimationFrame(frame);
      });
    }
    function go(rate) {
      /* the picture has 50 ms to appear, so it is decoded before the run starts */
      if (flash) flash.loading = 'eager';
      var ready = flash && flash.decode ? flash.decode().catch(function () {}) : null;
      if (ready && ready.then) ready.then(function () { run(rate); }); else run(rate);
    }
    var play = qs('[data-clock-play]', el);
    var slow = qs('[data-clock-slow]', el);
    if (play) play.addEventListener('click', function () { go(1); });
    if (slow) slow.addEventListener('click', function () { go(10); });
  }

  /* ============================================================
     Process timeline: the star travels with the scroll
     ============================================================ */
  function steps() {
    var wrap = qs('[data-steps]');
    if (!wrap) return;
    var track = qs('.steps__track', wrap);
    var items = qsa('.step', wrap);
    if (SS.reduced() || !('IntersectionObserver' in window)) {
      wrap.style.setProperty('--p', '1');
      return;
    }
    wrap.classList.add('is-live');
    var near = false, queued = false;

    function update() {
      queued = false;
      var r = track.getBoundingClientRect();
      var vh = window.innerHeight;
      var vertical = r.height > r.width;
      var p;
      if (vertical) p = clamp((vh * 0.62 - r.top) / r.height, 0, 1);
      else p = clamp((vh * 0.86 - r.top) / (vh * 0.5), 0, 1);
      wrap.style.setProperty('--p', p.toFixed(4));
      items.forEach(function (item, i) {
        var at = vertical ? (item.offsetTop / Math.max(r.height, 1)) : (i / items.length);
        item.classList.toggle('is-on', p >= at + (vertical ? 0.02 : 0.03) || (i === 0 && p > 0.01));
      });
    }
    function onScroll() {
      if (!near || queued) return;
      queued = true;
      window.requestAnimationFrame(update);
    }
    new IntersectionObserver(function (entries) {
      near = entries[0].isIntersecting;
      if (near) update();
    }, { rootMargin: '20% 0px' }).observe(wrap);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
  }

  /* ============================================================
     Floating offer: a card in the hero, a pill after it,
     out of the way near the forms and the final call
     ============================================================ */
  function dock() {
    var el = qs('[data-dock]');
    var hero = qs('.hero');
    if (!el || !hero) return;
    var dismissed = false;
    try { dismissed = sessionStorage.getItem('ss-dock') === '0'; } catch (e) {}
    var blocked = 0;
    var mobile = window.matchMedia('(max-width: 1100px)');   /* no room for the card beside the hero copy */
    var live = false;

    function update() {
      if (!live) return;
      var state;
      if (dismissed || blocked > 0 || root.classList.contains('menu-open')) state = 'hidden';
      else if (window.scrollY < hero.offsetHeight * 0.45) state = mobile.matches ? 'hidden' : 'card';
      else state = 'pill';
      if (el.getAttribute('data-state') !== state) el.setAttribute('data-state', state);
    }

    qsa('[data-dock-close]', el).forEach(function (btn) {
      btn.addEventListener('click', function () {
        dismissed = true;
        try { sessionStorage.setItem('ss-dock', '0'); } catch (e) {}
        update();
      });
    });

    if ('IntersectionObserver' in window) {
      var seen = new WeakMap();
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          var was = seen.get(e.target) || false;
          if (e.isIntersecting !== was) { blocked += e.isIntersecting ? 1 : -1; seen.set(e.target, e.isIntersecting); }
        });
        update();
      }, { rootMargin: '0px 0px -20% 0px' });
      qsa('#contact, #join, .footer, [data-dock-hide]').forEach(function (sec) { io.observe(sec); });
    }

    window.addEventListener('scroll', update, { passive: true });
    mobile.addEventListener('change', update);
    new MutationObserver(update).observe(root, { attributes: true, attributeFilter: ['class'] });

    function goLive() { window.setTimeout(function () { live = true; update(); }, 900); }
    if (root.classList.contains('is-ready')) goLive();
    else {
      var mo = new MutationObserver(function () {
        if (!root.classList.contains('is-ready')) return;
        mo.disconnect();
        goLive();
      });
      mo.observe(root, { attributes: true, attributeFilter: ['class'] });
    }
  }

  /* ============================================================
     Case covers as glass: with a mouse, the cover leans a few degrees
     toward the pointer and its glare sits under it. The band of light
     that crosses on hover is plain CSS, so it also works without this.
     ============================================================ */
  function glass() {
    if (SS.reduced() || !window.matchMedia || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    qsa('.case').forEach(function (card) {
      var frame = qs('.case__frame', card);
      if (!frame) return;
      var raf = 0;
      var px = 0.5;
      var py = 0.5;
      function apply() {
        raf = 0;
        frame.style.setProperty('--gx', (px * 100).toFixed(1) + '%');
        frame.style.setProperty('--gy', (py * 100).toFixed(1) + '%');
        frame.style.setProperty('--ry', ((px - 0.5) * 7).toFixed(2) + 'deg');
        frame.style.setProperty('--rx', ((0.5 - py) * 5.5).toFixed(2) + 'deg');
      }
      card.addEventListener('pointermove', function (e) {
        var r = frame.getBoundingClientRect();
        px = clamp((e.clientX - r.left) / r.width, 0, 1);
        py = clamp((e.clientY - r.top) / r.height, 0, 1);
        if (!raf) raf = window.requestAnimationFrame(apply);
      });
      card.addEventListener('pointerleave', function () {
        if (raf) { window.cancelAnimationFrame(raf); raf = 0; }
        frame.style.removeProperty('--rx');
        frame.style.removeProperty('--ry');
      });
    });
  }

  intro();
  lab();
  clock();
  steps();
  dock();
  glass();
})();
