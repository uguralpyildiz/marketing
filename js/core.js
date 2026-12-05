/* ============================================================
   BRAND & PSYCHE — core.js (every page)
   Settings bindings, icons, navigation, text reveal, the living eye,
   accordions, tabs and form handling.
   ============================================================ */
(function () {
  'use strict';

  var d = document;
  var root = d.documentElement;
  var CFG = window.BRAND_PSYCHE || window.STARSTRUCK || {};
  var motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  var qs = function (sel, ctx) { return (ctx || d).querySelector(sel); };
  var qsa = function (sel, ctx) { return Array.prototype.slice.call((ctx || d).querySelectorAll(sel)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };

  function cfg(path) {
    return path.split('.').reduce(function (o, k) { return o == null ? o : o[k]; }, CFG);
  }

  var SS = window.SS = {
    qs: qs, qsa: qsa, clamp: clamp, lerp: lerp, cfg: cfg,
    reduced: function () { return motionQuery.matches; }
  };

  /* ---------- Settings → page ---------- */
  function bindSettings() {
    if (CFG.instagram && CFG.instagram.handle) {
      CFG.instagram.handleBare = CFG.instagram.handle.replace(/^@/, '');
    }
    qsa('[data-bind]').forEach(function (el) {
      var v = cfg(el.getAttribute('data-bind'));
      if (v) {
        el.textContent = v;
        el.classList.remove('todo');
      }
    });
    qsa('[data-bind-href]').forEach(function (el) {
      var v = cfg(el.getAttribute('data-bind-href'));
      if (v) el.setAttribute('href', v);
    });
    qsa('[data-bind-mailto]').forEach(function (el) {
      var v = cfg(el.getAttribute('data-bind-mailto'));
      if (v) el.setAttribute('href', 'mailto:' + v);
    });
    qsa('[data-show-if]').forEach(function (el) {
      if (cfg(el.getAttribute('data-show-if'))) el.hidden = false;
    });
    qsa('[data-hide-if]').forEach(function (el) {
      if (cfg(el.getAttribute('data-hide-if'))) el.hidden = true;
    });
    qsa('[data-year]').forEach(function (el) { el.textContent = String(new Date().getFullYear()); });

    var booking = cfg('booking.url');
    if (booking) {
      qsa('[data-booking]').forEach(function (el) {
        el.setAttribute('href', booking);
        el.setAttribute('target', '_blank');
        el.setAttribute('rel', 'noopener');
        el.removeAttribute('data-prefill');
      });
    }
  }

  /* ---------- Icons (Lucide subset, see js/icons.js) ---------- */
  function icons(ctx) {
    if (window.lucideSubset) window.lucideSubset.createIcons(ctx || d);
  }
  SS.icons = icons;

  /* ---------- Navigation ---------- */
  function nav() {
    var el = qs('[data-nav]');
    if (!el) return;

    var stuck = null;
    function onScroll() {
      var s = window.scrollY > 24;
      if (s !== stuck) { stuck = s; el.classList.toggle('is-stuck', s); }
    }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    /* current section marker */
    var links = qsa('[data-spy]', el);
    if (links.length && 'IntersectionObserver' in window) {
      var byId = {};
      links.forEach(function (a) { byId[a.getAttribute('data-spy')] = a; });
      var current = null;
      var spy = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          /* a section may point at another nav item with data-spy-as */
          var id = e.target.getAttribute('data-spy-as') || e.target.id;
          if (!byId[id] || current === id) return;
          current = id;
          links.forEach(function (a) { a.removeAttribute('aria-current'); });
          byId[id].setAttribute('aria-current', 'true');
        });
      }, { rootMargin: '-45% 0px -50% 0px' });
      qsa('main section[id]').forEach(function (sec) {
        if (byId[sec.getAttribute('data-spy-as') || sec.id]) spy.observe(sec);
      });
    }

    /* mobile menu */
    var toggle = qs('[data-menu-toggle]');
    var menu = qs('[data-menu]');
    if (!toggle || !menu) return;

    function setOpen(open) {
      root.classList.toggle('menu-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      menu.inert = !open;
      if (open) {
        var first = qs('a', menu);
        if (first) window.setTimeout(function () { first.focus({ preventScroll: true }); }, 60);
      }
    }
    toggle.addEventListener('click', function () {
      setOpen(!root.classList.contains('menu-open'));
    });
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) setOpen(false);
    });
    d.addEventListener('keydown', function (e) {
      if (!root.classList.contains('menu-open')) return;
      if (e.key === 'Escape') { setOpen(false); toggle.focus(); return; }
      if (e.key !== 'Tab') return;
      var items = [toggle].concat(qsa('a, button', menu));
      var i = items.indexOf(d.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); items[items.length - 1].focus(); }
      else if (!e.shiftKey && i === items.length - 1) { e.preventDefault(); items[0].focus(); }
    });
    window.matchMedia('(min-width: 1001px)').addEventListener('change', function (m) {
      if (m.matches) setOpen(false);
    });
  }

  /* ---------- Editorial text reveal ---------- */
  function splitWords(el) {
    var i = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (child) {
        if (child.nodeType === 3) {
          var frag = d.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(d.createTextNode(' ')); return; }
            var w = d.createElement('span');
            var inner = d.createElement('span');
            w.className = 'w';
            inner.textContent = part;
            inner.style.setProperty('--i', String(i++));
            w.appendChild(inner);
            frag.appendChild(w);
          });
          node.replaceChild(frag, child);
        } else if (child.nodeType === 1 && child.tagName !== 'svg') {
          walk(child);
        }
      });
    })(el);
  }

  function reveals() {
    var els = qsa('[data-reveal]');
    if (!els.length) return;
    if (motionQuery.matches || !('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('is-in'); });
      return;
    }
    els.forEach(splitWords);
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      });
    }, { threshold: 0.2, rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (el) { io.observe(el); });
  }

  /* Generic "has entered the viewport" flag: [data-inview] → .is-in */
  function inview() {
    var els = qsa('[data-inview], [data-constellation]');
    if (!els.length) return;
    if (!('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('is-in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      });
    }, { threshold: 0.3 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------- The living eye ----------
     Markup: [data-eye] > [data-eye-blink] > … [data-eye-pupil] > [data-eye-star]
     data-gaze-x / data-gaze-y  how far the star may travel (logo units)
     data-spin                  degrees per second
     data-star-scale            base scale of the star
     data-blink                 blink now and then                        */
  var eyes = [];
  var pointer = { x: 0, y: 0, active: false, last: 0 };
  var eyeLoop = 0;
  var eyeLast = 0;

  /* The star is wider than it is tall, so it tucks in slightly as it turns
     and never crosses the eyelids. */
  function starDip(angleDeg) {
    return 1 - 0.15 * Math.abs(Math.sin(angleDeg * Math.PI / 180));
  }
  SS.starDip = starDip;

  function Eye(el) {
    this.el = el;
    this.blinkEl = qs('[data-eye-blink]', el);
    this.pupil = qs('[data-eye-pupil]', el);
    this.star = qs('[data-eye-star]', el);
    this.gx = parseFloat(el.getAttribute('data-gaze-x')) || 0;
    this.gy = parseFloat(el.getAttribute('data-gaze-y')) || 0;
    this.spin = parseFloat(el.getAttribute('data-spin')) || 0;
    this.k = parseFloat(el.getAttribute('data-star-scale')) || 1;
    this.blinks = el.hasAttribute('data-blink');
    this.angle = 0;
    this.x = 0; this.y = 0;
    this.visible = false;
    this.blinkAt = 0;
    this.nextBlink = 0;
    this.phase = Math.random() * 1000;
    this.draw();
  }
  Eye.prototype.draw = function (sy) {
    if (this.star) {
      this.star.setAttribute('transform',
        'rotate(' + this.angle.toFixed(2) + ') scale(' + (this.k * starDip(this.angle)).toFixed(4) + ')');
    }
    if (this.pupil) {
      this.pupil.setAttribute('transform', 'translate(' + this.x.toFixed(2) + ' ' + this.y.toFixed(2) + ')');
    }
    if (this.blinkEl) {
      if (sy == null || sy > 0.999) this.blinkEl.removeAttribute('transform');
      else this.blinkEl.setAttribute('transform', 'scale(1 ' + sy.toFixed(4) + ')');
    }
  };
  Eye.prototype.tick = function (now, dt) {
    var tx = 0, ty = 0;
    if (pointer.active && now - pointer.last < 4000) {
      var r = this.el.getBoundingClientRect();
      var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      var reach = Math.max(r.width * 0.9, 420);
      var nx = (pointer.x - cx) / reach, ny = (pointer.y - cy) / reach;
      var len = Math.hypot(nx, ny);
      if (len > 1) { nx /= len; ny /= len; }
      tx = nx * this.gx; ty = ny * this.gy;
    } else {
      /* no pointer (touch, or idle): the eye looks around slowly */
      var t = (now + this.phase) / 1000;
      tx = Math.sin(t * 0.42) * this.gx * 0.55;
      ty = Math.cos(t * 0.31) * this.gy * 0.4;
    }
    var f = 1 - Math.pow(0.001, dt / 1000);   /* frame-rate independent easing */
    this.x = lerp(this.x, tx, f * 0.9);
    this.y = lerp(this.y, ty, f * 0.9);
    this.angle = (this.angle + this.spin * dt / 1000) % 360;

    var sy = 1;
    if (this.blinks) {
      if (!this.nextBlink) this.nextBlink = now + 2600 + Math.random() * 4000;
      if (!this.blinkAt && now > this.nextBlink) this.blinkAt = now;
      if (this.blinkAt) {
        var b = (now - this.blinkAt) / 260;
        if (b >= 1) { this.blinkAt = 0; this.nextBlink = now + 4200 + Math.random() * 6200; }
        else sy = 1 - 0.95 * Math.sin(Math.PI * b);
      }
    }
    this.draw(sy);
  };

  function eyeFrame(now) {
    eyeLoop = 0;
    var dt = Math.min(now - (eyeLast || now), 64);
    eyeLast = now;
    var any = false;
    var paused = root.classList.contains('intro-on');
    eyes.forEach(function (eye) {
      if (!eye.visible) return;
      any = true;
      if (!paused) eye.tick(now, dt);
    });
    if (any) eyeLoop = window.requestAnimationFrame(eyeFrame);
    else eyeLast = 0;
  }
  function startEyes() {
    if (!eyeLoop && !motionQuery.matches) eyeLoop = window.requestAnimationFrame(eyeFrame);
  }
  function initEyes() {
    var els = qsa('[data-eye]');
    if (!els.length) return;
    eyes = els.map(function (el) { return new Eye(el); });
    if (motionQuery.matches || !('IntersectionObserver' in window)) return;

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        eyes.forEach(function (eye) { if (eye.el === e.target) eye.visible = e.isIntersecting; });
      });
      startEyes();
    }, { rootMargin: '80px' });
    els.forEach(function (el) { io.observe(el); });

    window.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      pointer.x = e.clientX; pointer.y = e.clientY;
      pointer.active = true; pointer.last = performance.now();
    }, { passive: true });
    d.addEventListener('pointerleave', function () { pointer.active = false; });

    /* orbiting dots (SMIL) rest with the page */
    qsa('[data-observatory]').forEach(function (svg) {
      var sio = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!svg.pauseAnimations) return;
          if (e.isIntersecting) svg.unpauseAnimations(); else svg.pauseAnimations();
        });
      });
      sio.observe(svg);
    });
  }
  function stillLife() {
    /* reduced motion: stop SMIL motion too */
    if (!motionQuery.matches) return;
    qsa('svg').forEach(function (svg) { if (svg.pauseAnimations) svg.pauseAnimations(); });
  }

  /* ---------- Accordions ---------- */
  function accordions() {
    qsa('[data-accordion]').forEach(function (group) {
      var single = group.getAttribute('data-accordion') !== 'multi';
      var buttons = qsa('button[aria-controls]', group);
      function item(btn) { return btn.closest('[data-item], .service, .faq__item'); }
      function set(btn, open) {
        btn.setAttribute('aria-expanded', String(open));
        var it = item(btn);
        if (it) it.classList.toggle('is-open', open);
      }
      buttons.forEach(function (btn) {
        btn.addEventListener('click', function () {
          var open = btn.getAttribute('aria-expanded') !== 'true';
          if (open && single) buttons.forEach(function (b) { if (b !== btn) set(b, false); });
          set(btn, open);
        });
      });
    });
  }

  /* ---------- Tabs ---------- */
  function tabs() {
    qsa('[data-tabs]').forEach(function (wrap) {
      var list = qsa('[role="tab"]', wrap);
      list.forEach(function (t) {
        var panel = d.getElementById(t.getAttribute('aria-controls'));
        if (panel) panel.hidden = t.getAttribute('aria-selected') !== 'true';
      });
      wrap.classList.add('is-live');
      function select(tab, focus) {
        list.forEach(function (t) {
          var on = t === tab;
          var panel = d.getElementById(t.getAttribute('aria-controls'));
          t.setAttribute('aria-selected', String(on));
          t.tabIndex = on ? 0 : -1;
          if (!panel) return;
          panel.hidden = !on;
          panel.classList.remove('is-entering');
          if (on) {
            void panel.offsetWidth;
            panel.classList.add('is-entering');
          }
        });
        if (focus) tab.focus();
        if (tab.scrollIntoView) tab.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
      }
      list.forEach(function (tab, i) {
        tab.addEventListener('click', function () { select(tab, false); });
        tab.addEventListener('keydown', function (e) {
          var next = null;
          if (e.key === 'ArrowRight') next = list[(i + 1) % list.length];
          else if (e.key === 'ArrowLeft') next = list[(i - 1 + list.length) % list.length];
          else if (e.key === 'Home') next = list[0];
          else if (e.key === 'End') next = list[list.length - 1];
          if (next) { e.preventDefault(); select(next, true); }
        });
      });
    });
  }

  /* ---------- Forms ---------- */
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function fieldOf(input) { return input.closest('.field'); }

  function checkInput(input) {
    var field = fieldOf(input);
    if (!field) return true;
    var ok = true;
    var value = (input.value || '').trim();
    if (input.type === 'checkbox') ok = !input.required || input.checked;
    else if (input.required && !value) ok = false;
    else if (value && input.type === 'email') ok = EMAIL.test(value);
    else if (value && input.hasAttribute('data-handle-or-url')) ok = value.length >= 3 && !/\s/.test(value);

    field.classList.toggle('is-invalid', !ok);
    var err = qs('.field__error', field);
    if (!ok) {
      input.setAttribute('aria-invalid', 'true');
      if (err && err.id) input.setAttribute('aria-describedby', err.id);
    } else {
      input.removeAttribute('aria-invalid');
      if (err && err.id && input.getAttribute('aria-describedby') === err.id) input.removeAttribute('aria-describedby');
    }
    return ok;
  }

  function collect(form) {
    var data = {};
    var fd = new FormData(form);
    fd.forEach(function (value, key) {
      if (key === 'company_site') return;
      if (data[key] === undefined) data[key] = value;
      else data[key] = [].concat(data[key], value);
    });
    Object.keys(data).forEach(function (k) {
      if (Array.isArray(data[k])) data[k] = data[k].join(', ');
    });
    return data;
  }

  function forms() {
    qsa('form[data-form]').forEach(function (form) {
      var name = form.getAttribute('data-form');
      var status = qs('[data-form-status]', form);
      var submit = qs('[type="submit"]', form);
      var inputs = qsa('input, textarea, select', form).filter(function (i) { return i.name !== 'company_site'; });

      inputs.forEach(function (input) {
        input.addEventListener('blur', function () {
          if (input.required || input.value) checkInput(input);
        });
        input.addEventListener('input', function () {
          var field = fieldOf(input);
          if (field && field.classList.contains('is-invalid')) checkInput(input);
        });
        input.addEventListener('change', function () {
          var field = fieldOf(input);
          if (field && field.classList.contains('is-invalid')) checkInput(input);
        });
      });

      function say(html) {
        if (!status) return;
        status.innerHTML = html;
        status.classList.toggle('is-shown', !!html);
      }

      form.addEventListener('submit', function (e) {
        e.preventDefault();
        say('');

        var trap = qs('[name="company_site"]', form);
        if (trap && trap.value) return;                 /* spam bot: drop silently */

        var firstBad = null;
        inputs.forEach(function (input) {
          if (!checkInput(input) && !firstBad) firstBad = input;
        });
        if (firstBad) { firstBad.focus(); return; }

        var data = collect(form);
        var endpoint = cfg('forms.' + name + 'Endpoint');
        var handle = cfg('instagram.handle') || 'Instagram';

        if (!endpoint) {
          /* Preview mode: nothing is sent, and the page says so. */
          form.dispatchEvent(new CustomEvent('ss:submitted', { detail: { preview: true, data: data } }));
          if (!form.hasAttribute('data-quiet')) {
            say('<b>Preview mode.</b> This form is not connected to an inbox yet, so nothing was sent. To reach the studio now, message ' + handle + ' on Instagram.');
          }
          return;
        }

        var label = submit ? submit.firstChild : null;
        var labelText = label ? label.textContent : '';
        if (submit) { submit.disabled = true; if (label) label.textContent = 'Sending… '; }

        fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify(data)
        }).then(function (res) {
          if (!res.ok) throw new Error('HTTP ' + res.status);
          form.dispatchEvent(new CustomEvent('ss:submitted', { detail: { preview: false, data: data } }));
          if (!form.hasAttribute('data-quiet')) {
            say('<b>Inquiry sent.</b> We will reply to ' + String(data.email || 'you').replace(/[<>&]/g, '') + ' by email.');
            form.reset();
          }
        }).catch(function () {
          say('<b>Your message was not sent.</b> Check your connection and send it again, or message ' + handle + ' on Instagram.');
        }).then(function () {
          if (submit) { submit.disabled = false; if (label) label.textContent = labelText; }
        });
      });
    });

    /* "Request this service" links tick the matching option in the inquiry form. */
    d.addEventListener('click', function (e) {
      var link = e.target.closest('[data-prefill]');
      if (!link) return;
      var want = link.getAttribute('data-prefill');
      qsa('#inquiry-form input[name="services"]').forEach(function (box) {
        if (box.value === want) box.checked = true;
      });
    });
  }

  /* ---------- Start ---------- */
  function start() {
    bindSettings();
    icons();
    nav();
    reveals();
    inview();
    initEyes();
    stillLife();
    accordions();
    tabs();
    forms();
    /* pages without an opening animation are ready as soon as they have painted once */
    if (!root.classList.contains('intro-on')) {
      window.requestAnimationFrame(function () {
        window.requestAnimationFrame(function () { root.classList.add('is-ready'); });
      });
    }
    d.dispatchEvent(new CustomEvent('ss:ready'));
  }

  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', start);
  else start();
})();
