/* Pearl Beauty 'n' Spa — μικρά, χωρίς εξαρτήσεις. */
(function () {
  'use strict';

  /* ---------------------------------------------- header σε κύλιση ------ */
  var head = document.querySelector('.head');
  if (head) {
    var stuck = false;
    var onScroll = function () {
      var now = window.scrollY > 24;
      if (now !== stuck) {
        stuck = now;
        head.classList.toggle('head--stuck', stuck);
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------------------------------------------- μενού σε κινητό ------- */
  var burger = document.querySelector('.burger');
  var nav = document.getElementById('nav');
  if (burger && nav) {
    var setOpen = function (open) {
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      nav.setAttribute('data-open', open ? 'true' : 'false');
      document.documentElement.style.overflow = open ? 'hidden' : '';
      burger.setAttribute('aria-label', open ? 'Κλείσιμο μενού' : 'Άνοιγμα μενού');
    };
    burger.addEventListener('click', function () {
      setOpen(burger.getAttribute('aria-expanded') !== 'true');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        burger.focus();
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 900) setOpen(false);
    });
  }

  /* ------------------------------- προεπισκόπηση στο ευρετήριο θεραπειών  */
  var preview = document.querySelector('.idx__preview');
  if (preview && window.matchMedia('(min-width: 1081px)').matches) {
    var slides = {};
    Array.prototype.forEach.call(preview.querySelectorAll('img'), function (img) {
      slides[img.dataset.key] = img;
    });
    var current = preview.querySelector('img.is-on');
    var show = function (key) {
      var next = slides[key];
      if (!next || next === current) return;
      if (current) current.classList.remove('is-on');
      next.classList.add('is-on');
      current = next;
    };
    Array.prototype.forEach.call(document.querySelectorAll('.row[data-key]'), function (row) {
      row.addEventListener('mouseenter', function () { show(row.dataset.key); });
      row.addEventListener('focus', function () { show(row.dataset.key); });
    });
  }

  /* ------------------------------------------ κίνηση και αλληλεπίδραση --- */
  var root = document.documentElement;
  var mm = function (q) { return window.matchMedia && window.matchMedia(q).matches; };
  var calm = mm('(prefers-reduced-motion: reduce)');
  var fine = mm('(hover: hover) and (pointer: fine)');
  var each = function (list, fn) { Array.prototype.forEach.call(list, fn); };

  if (calm || !('IntersectionObserver' in window)) {
    root.classList.add('no-fx');
  } else {
    /* εμφάνιση στην κύλιση: κρύβουμε μόνο ό,τι είναι ήδη κάτω από την οθόνη */
    var sel = '.sec__head,.card2,.door,.row,.feat a,.facts > div,.prose > *,' +
              '.gal > *,.callout,.stats > div,.claim > *,.offer,.pfig,' +
              '.cta .wrap > *,.band .wrap > *,.foot__top > div,.idx__preview';
    var vh = window.innerHeight;
    var io = new IntersectionObserver(function (entries) {
      each(entries, function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        io.unobserve(el);
        el.classList.add('rv-in', 'fx-on');
        var wait = (parseFloat(el.style.transitionDelay) || 0) * 1000 + 1000;
        setTimeout(function () {       /* επιστρέφουν οι δικές του μεταβάσεις */
          el.classList.remove('rv', 'rv-in');
          el.style.transitionDelay = '';
        }, wait);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    var count = new Map();
    each(document.querySelectorAll(sel), function (el) {
      if (el.closest('.hero,.phead,.head')) return;
      if (el.parentElement && el.parentElement.closest('.rv')) return;
      if (el.getBoundingClientRect().top < vh * 0.92) {
        el.classList.add('fx-on');
        return;
      }
      var n = count.get(el.parentElement) || 0;
      count.set(el.parentElement, n + 1);
      el.style.transitionDelay = Math.min(n, 5) * 0.07 + 's';
      el.classList.add('rv');
      io.observe(el);
    });

    /* αριθμοί που μετρούν */
    each(document.querySelectorAll('.stats dd, .stats dt'), function (el) {
      var m = /^(\D*)(\d+)(\D*)$/.exec(el.textContent.trim());
      if (!m || +m[2] < 5) return;
      var end = +m[2], done = false;
      new IntersectionObserver(function (es, o) {
        if (!es[0].isIntersecting || done) return;
        done = true; o.disconnect();
        var t0 = performance.now();
        (function tick(t) {
          var k = Math.min(1, (t - t0) / 1400);
          k = 1 - Math.pow(1 - k, 3);
          el.textContent = m[1] + Math.round(end * k) + m[3];
          if (k < 1) requestAnimationFrame(tick);
        })(t0);
      }, { threshold: 0.6 }).observe(el);
    });
  }

  /* πρόοδος κύλισης + παράλλαξη, σε ένα rAF */
  var prog = document.createElement('div');
  prog.className = 'prog';
  prog.setAttribute('aria-hidden', 'true');
  document.body.appendChild(prog);
  var plx = calm ? [] : Array.prototype.slice.call(
    document.querySelectorAll('.hero__bg img,.band__bg img,.pfig img,.claim__fig img'));
  each(plx, function (img) { img.classList.add('plx'); });
  var ticking = false;
  var frame = function () {
    ticking = false;
    var max = root.scrollHeight - window.innerHeight;
    prog.style.setProperty('--p', max > 0 ? (window.scrollY / max).toFixed(4) : 0);
    var h = window.innerHeight;
    each(plx, function (img) {
      var r = img.parentElement.getBoundingClientRect();
      if (r.bottom < -80 || r.top > h + 80) return;
      var k = (r.top + r.height / 2 - h / 2) / h;          /* -1 … 1 */
      img.style.transform = 'translate3d(0,' + (k * -5).toFixed(2) + '%,0) scale(1.12)';
    });
  };
  var onFrame = function () {
    if (!ticking) { ticking = true; requestAnimationFrame(frame); }
  };
  frame();
  window.addEventListener('scroll', onFrame, { passive: true });
  window.addEventListener('resize', onFrame);

  if (fine && !calm) {
    /* φως που ακολουθεί τον δείκτη στις σκούρες ζώνες */
    each(document.querySelectorAll('.sec--dark,.phead'), function (sec) {
      var spot = document.createElement('span');
      spot.className = 'spot';
      spot.setAttribute('aria-hidden', 'true');
      sec.insertBefore(spot, sec.firstChild);
      sec.addEventListener('pointermove', function (e) {
        var r = sec.getBoundingClientRect();
        spot.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        spot.style.setProperty('--my', (e.clientY - r.top) + 'px');
        sec.classList.add('is-lit');
      });
      sec.addEventListener('pointerleave', function () { sec.classList.remove('is-lit'); });
    });

    /* κάρτες που γέρνουν προς τον δείκτη */
    each(document.querySelectorAll('.card2,.door,.kit figure'), function (el) {
      el.classList.add('tilt');
      el.addEventListener('pointermove', function (e) {
        if (el.classList.contains('rv')) return;
        var r = el.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        el.classList.add('is-tilting');
        el.style.transform = 'perspective(900px) rotateX(' + (-y * 5).toFixed(2) +
          'deg) rotateY(' + (x * 6).toFixed(2) + 'deg) translateZ(0)';
      });
      el.addEventListener('pointerleave', function () {
        el.classList.remove('is-tilting');
        el.style.transform = '';
      });
    });

    /* κουμπιά που «τραβιούνται» ελαφρά */
    each(document.querySelectorAll('.btn'), function (b) {
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect();
        var x = (e.clientX - r.left - r.width / 2) / r.width;
        var y = (e.clientY - r.top - r.height / 2) / r.height;
        b.style.transform = 'translate(' + (x * 8).toFixed(1) + 'px,' + (y * 6).toFixed(1) + 'px)';
      });
      b.addEventListener('pointerleave', function () { b.style.transform = ''; });
    });
  }

  /* ---------------------------------------------- futuristic πινελιές ---- */
  if (!calm) {
    /* οι λέξεις του κεντρικού τίτλου ανεβαίνουν μία μία */
    var h1 = document.querySelector('.hero h1');
    if (h1) {
      var n = 0;
      var wrap = function (node) {
        each(Array.prototype.slice.call(node.childNodes), function (c) {
          if (c.nodeType === 3) {
            var frag = document.createDocumentFragment();
            c.textContent.split(/(\s+)/).forEach(function (part) {
              if (!part) return;
              if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
              var w = document.createElement('span'); w.className = 'w';
              var inner = document.createElement('span');
              inner.textContent = part; inner.style.setProperty('--i', n++);
              w.appendChild(inner); frag.appendChild(w);
            });
            node.replaceChild(frag, c);
          } else if (c.nodeType === 1) { wrap(c); }
        });
      };
      wrap(h1);
      h1.classList.remove('rise');
      h1.classList.add('fx-words');
    }
  }

  if (fine && !calm) {
    /* το φως του hero γέρνει προς τον δείκτη */
    var hero = document.querySelector('.hero');
    if (hero) {
      hero.addEventListener('pointermove', function (e) {
        var r = hero.getBoundingClientRect();
        hero.style.setProperty('--hx', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
        hero.style.setProperty('--hy', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
      });
    }

    /* λάμψη στις κάρτες */
    each(document.querySelectorAll('.card2,.door'), function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        el.style.setProperty('--gx', (e.clientX - r.left) + 'px');
        el.style.setProperty('--gy', (e.clientY - r.top) + 'px');
      });
    });

    /* δακτύλιος δείκτη */
    var cur = document.createElement('div');
    cur.className = 'cur';
    cur.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cur);
    var tx = 0, ty = 0, cx = 0, cy = 0, moving = false;
    var loop = function () {
      cx += (tx - cx) * 0.2; cy += (ty - cy) * 0.2;
      cur.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0)';
      if (Math.abs(tx - cx) > 0.3 || Math.abs(ty - cy) > 0.3) requestAnimationFrame(loop);
      else moving = false;
    };
    window.addEventListener('pointermove', function (e) {
      tx = e.clientX; ty = e.clientY;
      cur.classList.add('is-on');
      cur.classList.toggle('is-hot', !!(e.target.closest && e.target.closest('a,button,summary')));
      if (!moving) { moving = true; requestAnimationFrame(loop); }
    }, { passive: true });
    document.addEventListener('pointerleave', function () { cur.classList.remove('is-on'); });
  }

})();
