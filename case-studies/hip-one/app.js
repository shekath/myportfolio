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
  var chapterEl = $('#chapter'), countEl = $('#count'), progressEl = $('#progress');
  var current = 0;
  function setCurrent(idx) {
    current = idx;
    var s = slides[idx];
    chapterEl.textContent = s.getAttribute('data-chapter') || '';
    countEl.textContent = pad(idx + 1) + ' / ' + pad(slides.length);
    progressEl.style.width = ((idx + 1) / slides.length * 100) + '%';
    if (location.hash !== '#' + s.id && history.replaceState) history.replaceState(null, '', '#' + s.id);
  }

  if ('IntersectionObserver' in window) {
    var revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) e.target.classList.add('in'); });
    }, { threshold: 0.15 });
    var currentIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) setCurrent(slides.indexOf(e.target)); });
    }, { rootMargin: '-50% 0px -50% 0px' });
    slides.forEach(function (s) { revealIO.observe(s); currentIO.observe(s); });
  } else {
    slides.forEach(function (s) { s.classList.add('in'); });
  }

  /* ---------- navigation ---------- */
  function go(idx) {
    idx = Math.max(0, Math.min(slides.length - 1, idx));
    slides[idx].scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }
  $('#prevBtn').addEventListener('click', function () { go(current - 1); });
  $('#nextBtn').addEventListener('click', function () { go(current + 1); });
  document.addEventListener('keydown', function (e) {
    var t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.getAttribute('role') === 'tab' || t.classList.contains('screen'))) return;
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    var k = e.key;
    var onControl = t && /^(BUTTON|A|SUMMARY)$/.test(t.tagName);
    if (k === 'ArrowDown' || k === 'PageDown' || k === 'ArrowRight' || (k === ' ' && !onControl)) { e.preventDefault(); go(current + 1); }
    else if (k === 'ArrowUp' || k === 'PageUp' || k === 'ArrowLeft') { e.preventDefault(); go(current - 1); }
    else if (k === 'Home') { e.preventDefault(); go(0); }
    else if (k === 'End') { e.preventDefault(); go(slides.length - 1); }
  });

  var presentBtn = $('#presentBtn');
  function setPresent(on) {
    document.documentElement.classList.toggle('present', on);
    presentBtn.setAttribute('aria-pressed', String(on));
    presentBtn.textContent = on ? 'Exit' : 'Present';
    var keep = current;
    requestAnimationFrame(function () { slides[keep].scrollIntoView({ block: 'start' }); });
  }
  presentBtn.addEventListener('click', function () {
    var on = !document.documentElement.classList.contains('present');
    setPresent(on);
    var de = document.documentElement;
    if (on && de.requestFullscreen && !document.fullscreenElement) de.requestFullscreen().catch(function () {});
    if (!on && document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(function () {});
  });
  document.addEventListener('fullscreenchange', function () {
    if (!document.fullscreenElement && document.documentElement.classList.contains('present')) setPresent(false);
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
  setCurrent(startIdx > -1 ? startIdx : 0);
})();
