/* HIP One case study: interactions
   Motion purpose (R-19): reveals pace the story one beat at a time; pins and notes point at design decisions. Reduced motion honored. */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var slides = $$('.slide');
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };

  /* ---------- progress, chapter, counter ---------- */
  var root = document.documentElement;
  var chapterEl = $('#chapter'), countEl = $('#count'), progressEl = $('#progress');
  var current = 0, target = 0, animating = false;
  var TOP = 0; /* slides start at the top of the viewport; the fixed bar sits over their top padding */
  function setCurrent(idx) {
    current = idx;
    var s = slides[idx];
    chapterEl.textContent = s.getAttribute('data-chapter') || '';
    countEl.textContent = pad(idx + 1) + ' / ' + pad(slides.length);
    progressEl.style.width = ((idx + 1) / slides.length * 100) + '%';
    if (location.hash !== '#' + s.id && history.replaceState) history.replaceState(null, '', '#' + s.id);
  }
  function present() { return root.classList.contains('present'); }

  /* which slide is on screen: the one covering the reading line just below the top bar */
  function slideAtLine() {
    var line = Math.min(window.innerHeight * 0.4, 320), best = 0;
    for (var i = 0; i < slides.length; i++) {
      var r = slides[i].getBoundingClientRect();
      if (r.top <= line) best = i; else break;
    }
    return best;
  }
  var ticking = false;
  window.addEventListener('scroll', function () {
    if (animating || ticking) return;
    ticking = true;
    requestAnimationFrame(function () { ticking = false; if (!animating) { var i = slideAtLine(); target = i; if (i !== current) setCurrent(i); } });
  }, { passive: true });

  if ('IntersectionObserver' in window) {
    var revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) e.target.classList.add('in'); });
    }, { threshold: 0.15 });
    slides.forEach(function (s) { revealIO.observe(s); });
  } else {
    slides.forEach(function (s) { s.classList.add('in'); });
  }

  /* ---------- smooth scrolling we control (native smooth + snap fight over key repeats) ---------- */
  var raf = 0;
  function easeInOut(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
  function scrollToY(y, done) {
    cancelAnimationFrame(raf);
    var ease = animating ? easeOut : easeInOut; /* a retarget mid-scroll keeps its speed */
    var max = document.documentElement.scrollHeight - window.innerHeight;
    y = Math.max(0, Math.min(max, Math.round(y)));
    var from = window.scrollY, dist = y - from;
    root.style.scrollSnapType = 'none';
    root.style.scrollBehavior = 'auto';
    var finish = function () {
      window.scrollTo(0, y);
      animating = false;
      root.style.scrollSnapType = ''; root.style.scrollBehavior = '';
      if (done) done();
    };
    if (reduce || Math.abs(dist) < 2) { animating = true; return finish(); }
    var dur = Math.min(900, Math.max(ease === easeOut ? 320 : 480, Math.abs(dist) * 0.45)), t0 = performance.now();
    animating = true;
    (function step(now) {
      var t = Math.min(1, (now - t0) / dur);
      window.scrollTo(0, from + dist * ease(t));
      if (t < 1) raf = requestAnimationFrame(step); else finish();
    })(t0);
  }
  function topOf(i) { return slides[i].getBoundingClientRect().top + window.scrollY - TOP; }
  function go(idx) {
    idx = Math.max(0, Math.min(slides.length - 1, idx));
    target = idx;
    setCurrent(idx);
    scrollToY(topOf(idx), function () { setCurrent(target); });
  }
  /* step: in normal mode a tall slide is read in screens before moving on */
  function step(dir) {
    var base = animating ? target : current;
    if (!present() && !animating) {
      var r = slides[base].getBoundingClientRect(), vh = window.innerHeight, page = vh - 140;
      if (dir > 0 && r.bottom > vh + 8) { scrollToY(window.scrollY + Math.min(page, r.bottom - vh)); return; }
      if (dir < 0 && r.top < TOP - 8) { scrollToY(window.scrollY - Math.min(page, TOP - r.top)); return; }
    }
    go(base + dir);
  }
  $('#prevBtn').addEventListener('click', function () { step(-1); });
  $('#nextBtn').addEventListener('click', function () { step(1); });
  document.addEventListener('keydown', function (e) {
    var t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.getAttribute('role') === 'tab' || (t.classList && t.classList.contains('screen')))) return;
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    var k = e.key;
    var onControl = t && /^(BUTTON|A|SUMMARY)$/.test(t.tagName);
    if (k === 'ArrowDown' || k === 'PageDown' || k === 'ArrowRight' || (k === ' ' && !onControl)) { e.preventDefault(); step(1); }
    else if (k === 'ArrowUp' || k === 'PageUp' || k === 'ArrowLeft') { e.preventDefault(); step(-1); }
    else if (k === 'Home') { e.preventDefault(); go(0); }
    else if (k === 'End') { e.preventDefault(); go(slides.length - 1); }
  });
  /* in-page links (#s-...) use the same smooth scroll and keep the bar in step */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#s-"]');
    if (!a) return;
    var i = slides.indexOf(document.getElementById(a.getAttribute('href').slice(1)));
    if (i < 0) return;
    e.preventDefault(); go(i);
  });

  /* ---------- present mode: one slide per screen, scaled to fit, one slide per wheel gesture ---------- */
  function fit() {
    slides.forEach(function (s) {
      var w = s.querySelector('.wrap');
      if (!w) return;
      w.style.transform = '';
      if (!present()) return;
      var cs = getComputedStyle(s);
      var avail = window.innerHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      var h = w.scrollHeight;
      if (h > avail) w.style.transform = 'scale(' + Math.max(.5, avail / h).toFixed(4) + ')';
    });
  }
  var wheelLock = 0;
  window.addEventListener('wheel', function (e) {
    if (!present() || e.ctrlKey) return;
    if (e.target.closest && e.target.closest('.screen, .jmap-scroll')) return; /* let screenshots scroll inside */
    e.preventDefault();
    var now = Date.now();
    if (animating || now < wheelLock || Math.abs(e.deltaY) < 4) return;
    wheelLock = now + 450;
    step(e.deltaY > 0 ? 1 : -1);
  }, { passive: false });

  var presentBtn = $('#presentBtn');
  function setPresent(on) {
    var keep = animating ? target : current;
    root.classList.toggle('present', on);
    presentBtn.setAttribute('aria-pressed', String(on));
    presentBtn.textContent = on ? 'Exit' : 'Present';
    fit();
    requestAnimationFrame(function () { fit(); window.scrollTo(0, topOf(keep)); setCurrent(keep); target = keep; });
  }
  presentBtn.addEventListener('click', function () {
    var on = !present();
    setPresent(on);
    if (on && root.requestFullscreen && !document.fullscreenElement) root.requestFullscreen().catch(function () {});
    if (!on && document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(function () {});
  });
  document.addEventListener('fullscreenchange', function () {
    if (!document.fullscreenElement && present()) setPresent(false);
    else if (present()) setTimeout(function () { fit(); window.scrollTo(0, topOf(current)); }, 120);
  });
  var resizeT = 0;
  window.addEventListener('resize', function () {
    clearTimeout(resizeT);
    resizeT = setTimeout(function () { fit(); if (present()) window.scrollTo(0, topOf(current)); }, 120);
  });
  if (/[?&]present\b/.test(location.search)) setPresent(true);

  /* ---------- tab sets (competitors, personas) ---------- */
  $$('.tabset').forEach(function (set) {
    var tabs = $$('[role="tab"]', set), panels = $$('.tp', set);
    var uid = 'ts' + Math.random().toString(36).slice(2, 7);
    tabs.forEach(function (t, i) {
      t.id = uid + '-t' + i; t.setAttribute('aria-controls', uid + '-p' + i); t.tabIndex = i ? -1 : 0;
      panels[i].id = uid + '-p' + i; panels[i].setAttribute('role', 'tabpanel'); panels[i].setAttribute('aria-labelledby', t.id);
    });
    function sel(i, focus) {
      tabs.forEach(function (t, j) { t.setAttribute('aria-selected', String(i === j)); t.tabIndex = i === j ? 0 : -1; });
      panels.forEach(function (p, j) { p.hidden = i !== j; });
      if (focus) tabs[i].focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { sel(i, false); });
      t.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); sel((i + 1) % tabs.length, true); }
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); sel((i - 1 + tabs.length) % tabs.length, true); }
      });
    });
  });

  /* ---------- research methods track ---------- */
  var methods = window.METHODS || [];
  var trackSteps = $('#trackSteps'), trackPanel = $('#trackPanel'), trackFill = $('#trackFill');
  var esc = function (s) { var d = document.createElement('div'); d.textContent = s; return d.innerHTML; };
  methods.forEach(function (m, i) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'track-step'; b.setAttribute('role', 'tab');
    b.id = 'method-tab-' + i; b.setAttribute('aria-controls', 'trackPanel');
    b.innerHTML = '<span class="lbl">' + esc(m[0]) + '</span><span class="sub">0' + (i + 1) + '</span>';
    b.addEventListener('click', function () { selectMethod(i, false); });
    b.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); selectMethod((i + 1) % methods.length, true); }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); selectMethod((i - 1 + methods.length) % methods.length, true); }
    });
    trackSteps.appendChild(b);
  });
  function list(xs) { return '<ul>' + xs.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>'; }
  function selectMethod(i, focus) {
    $$('.track-step', trackSteps).forEach(function (tb, j) {
      tb.setAttribute('aria-selected', String(j === i)); tb.tabIndex = j === i ? 0 : -1;
    });
    if (focus) trackSteps.children[i].focus();
    var m = methods[i];
    trackPanel.setAttribute('aria-labelledby', 'method-tab-' + i);
    trackPanel.innerHTML = '<div class="fade"><h3>' + esc(m[0]) + '</h3><p>' + esc(m[1]) + '</p></div>' +
      '<div class="fade"><div class="col"><h5>' + esc(m[4]) + '</h5>' + list(m[2]) + '</div><div class="col"><h5>' + esc(m[5]) + '</h5>' + list(m[3]) + '</div></div>';
    trackFill.style.width = ((i + 1) / methods.length * 100) + '%';
  }
  if (methods.length) selectMethod(0, false);

  /* ---------- IA sitemap connectors, drawn from the real box positions ---------- */
  var sitemap = $('#sitemap');
  if (sitemap) {
    var svg = $('.links', sitemap);
    var edges = sitemap.getAttribute('data-edges').split(',').map(function (e) { return e.split('>'); });
    var draw = function () {
      var box = sitemap.getBoundingClientRect();
      if (getComputedStyle(svg).display === 'none') return;
      svg.setAttribute('viewBox', '0 0 ' + box.width + ' ' + box.height);
      svg.innerHTML = edges.map(function (e) {
        var a = $('[data-id="' + e[0] + '"]', sitemap).getBoundingClientRect();
        var b = $('[data-id="' + e[1] + '"]', sitemap).getBoundingClientRect();
        var vertical = Math.abs(a.left - b.left) < 4;
        var x1, y1, x2, y2, d;
        if (vertical) {
          x1 = a.left - box.left + 24; y1 = a.bottom - box.top; x2 = x1; y2 = b.top - box.top;
          d = 'M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2;
        } else {
          x1 = a.right - box.left; y1 = a.top + a.height / 2 - box.top; x2 = b.left - box.left; y2 = b.top + b.height / 2 - box.top;
          var mx = (x1 + x2) / 2;
          d = 'M' + x1 + ' ' + y1 + 'C' + mx + ' ' + y1 + ' ' + mx + ' ' + y2 + ' ' + x2 + ' ' + y2;
        }
        return '<path data-a="' + e[0] + '" data-b="' + e[1] + '" d="' + d + '"/>';
      }).join('');
    };
    var siteRO = new ResizeObserver(draw);
    siteRO.observe(sitemap);
    $$('.node', sitemap).forEach(function (n) {
      var id = n.getAttribute('data-id');
      var hot = function (on) { $$('path', svg).forEach(function (p) { if (p.getAttribute('data-a') === id || p.getAttribute('data-b') === id) p.classList.toggle('hot', on); }); };
      n.addEventListener('mouseenter', function () { hot(true); });
      n.addEventListener('mouseleave', function () { hot(false); });
      n.addEventListener('focus', function () { hot(true); });
      n.addEventListener('blur', function () { hot(false); });
    });
  }

  /* ---------- pins and notes, linked both ways ---------- */
  $$('.screen[data-notes]').forEach(function (screen) {
    var slide = screen.closest('.slide');
    var pins = $$('.pin', screen), notes = $$('.annot', slide);
    function activate(i, scrollPin) {
      pins.forEach(function (p, j) { p.classList.toggle('on', j === i); p.setAttribute('aria-pressed', String(j === i)); });
      notes.forEach(function (n, j) { n.classList.toggle('on', j === i); n.setAttribute('aria-pressed', String(j === i)); });
      if (scrollPin && pins[i]) {
        var top = pins[i].offsetTop - screen.clientHeight / 2;
        screen.scrollTo({ top: Math.max(0, top), behavior: reduce ? 'auto' : 'smooth' });
      }
    }
    pins.forEach(function (p, i) { p.addEventListener('click', function () { activate(i, false); }); });
    notes.forEach(function (n, i) {
      n.setAttribute('aria-pressed', 'false');
      n.addEventListener('click', function () { activate(i, true); });
      n.addEventListener('mouseenter', function () { pins[i] && pins[i].classList.add('on'); });
      n.addEventListener('mouseleave', function () { if (!n.classList.contains('on') && pins[i]) pins[i].classList.remove('on'); });
    });
  });

    var startIdx = slides.findIndex(function (s) { return '#' + s.id === location.hash; });
  if (startIdx > 0) { requestAnimationFrame(function () { window.scrollTo(0, topOf(startIdx)); }); }
  target = startIdx > -1 ? startIdx : 0;
  setCurrent(target);
})();
