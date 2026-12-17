/* Medicare Analytics case study: interactions
   Motion purpose (R-19): reveals pace the story one beat at a time; the journey line
   draws the emotional arc; pins and notes point at design decisions. Reduced motion honored. */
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

  /* ---------- context: rating scale ---------- */
  var slider = $('#starSlider'), sliderVal = $('#sliderVal'), tier = $('#tier'), verdict = $('#verdict');
  for (var t = 0; t < 9; t++) {
    var cell = document.createElement('span');
    var v = 1 + t * 0.5;
    if (v % 1 === 0) { var sm = document.createElement('small'); sm.textContent = v.toFixed(0); cell.appendChild(sm); }
    tier.appendChild(cell);
  }
  var line = document.createElement('div');
  line.className = 'line';
  line.style.left = 'calc(' + (6 / 9 * 100) + '% - 2px)';
  line.innerHTML = '<em>Bonus threshold</em>';
  tier.appendChild(line);
  function renderSlider() {
    var val = parseFloat(slider.value);
    sliderVal.textContent = val.toFixed(1);
    slider.setAttribute('aria-valuetext', val.toFixed(1) + ' stars');
    $$('span', tier).forEach(function (el, i) {
      var step = 1 + i * 0.5;
      el.classList.toggle('on', step <= val);
      el.classList.toggle('bonus', step >= 4 && step <= val);
    });
    var msg;
    if (val >= 5) msg = '<strong>Bonus eligible,</strong> plus year-round enrollment through the 5-star Special Enrollment Period.';
    else if (val >= 4) msg = '<strong>Bonus eligible.</strong> The plan qualifies for Quality Bonus Payments.';
    else if (val >= 3) msg = '<strong>No bonus.</strong> Below the 4-star line, which is where most of our users start.';
    else msg = '<strong>No bonus,</strong> and plans rated low for several years running are flagged by CMS as low performing.';
    verdict.innerHTML = msg;
  }
  slider.addEventListener('input', renderSlider);
  renderSlider();

  /* ---------- process (tabs) ---------- */
  var phases = [
    { lbl: 'Discover', sub: 'Domain and data', title: 'Learn how a star is made',
      body: 'Before sketching, I needed to understand the CMS Star Ratings methodology well enough to explain it back to the team.',
      items: ['Read the PRD end to end with the product owners', 'Walked through CMS Star Ratings data files', 'Mapped Part C and Part D measures, domains and cut points', 'Reviewed how quality teams use reports today'],
      art: 'Artifacts: domain glossary, measure map' },
    { lbl: 'Define', sub: 'User and intent', title: 'One user, many intents',
      body: 'The PRD frames the Quality Manager\u2019s needs as intents. I turned them into a journey and the questions each screen must answer.',
      items: ['Proto-persona for the Quality Manager', 'Five-stage journey from assessment to implementation', 'Intent-to-screen mapping', 'Scope agreed with product'],
      art: 'Artifacts: persona, journey map, scope matrix' },
    { lbl: 'Ideate', sub: 'Principles and IA', title: 'Principles before pixels',
      body: 'Four principles came out of the journey pain points. The information architecture followed: one intent per screen.',
      items: ['How might we statements per stage', 'Four design principles', 'Sitemap and navigation model', 'Low-fidelity wireframes'],
      art: 'Artifacts: HMW board, sitemap, wireframes' },
    { lbl: 'Design', sub: 'UI and data viz', title: 'A chart system with a job each',
      body: 'Each chart type got one job: stars for ratings, a cut-off bar for distance to the next star, maps for geography, lines for history.',
      items: ['High-fidelity screens inside the HIP One shell', 'Reusable contracts table, sunburst and filters', 'Chart rules: stars, cut-off bars, national average lines', 'Chatbot entry point on every analytics screen'],
      art: 'Artifacts: Figma screens, component library, style guide' },
    { lbl: 'Validate', sub: 'Test and iterate', title: 'Test against the success criteria',
      body: 'The PRD release criteria (CMS validation, data accuracy, UAT, performance, security) became the checklist for every review.',
      items: ['Design reviews with product and data teams', 'Calculation checks against CMS data', 'User acceptance testing', 'Iteration on findings'],
      art: 'Artifacts: UAT feedback, iteration log' }
  ];
  var trackSteps = $('#trackSteps'), trackPanel = $('#trackPanel'), trackFill = $('#trackFill');
  phases.forEach(function (p, i) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'track-step'; b.setAttribute('role', 'tab');
    b.id = 'phase-tab-' + i; b.setAttribute('aria-controls', 'trackPanel');
    b.innerHTML = '<span class="lbl">' + p.lbl + '</span><span class="sub">' + p.sub + '</span>';
    b.addEventListener('click', function () { selectPhase(i, false); });
    b.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); selectPhase((i + 1) % phases.length, true); }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); selectPhase((i - 1 + phases.length) % phases.length, true); }
    });
    trackSteps.appendChild(b);
  });
  function selectPhase(i, focus) {
    $$('.track-step', trackSteps).forEach(function (tb, j) {
      tb.setAttribute('aria-selected', String(j === i)); tb.tabIndex = j === i ? 0 : -1;
    });
    if (focus) trackSteps.children[i].focus();
    var p = phases[i];
    trackPanel.setAttribute('aria-labelledby', 'phase-tab-' + i);
    trackPanel.innerHTML = '<div class="fade"><h3>' + p.title + '</h3><p>' + p.body + '</p><p class="art">' + p.art + '</p></div>' +
      '<ul class="fade">' + p.items.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>';
    trackFill.style.width = ((i + 1) / phases.length * 100) + '%';
  }
  selectPhase(0, false);

  /* ---------- journey ---------- */
  var stages = [
    { t: 'Initial assessment', q: 'Where do we stand?', doing: 'Opens Medicare Analytics from HIP One and scans every contract on the overview.', feel: 'Fine at first glance, but one number hides which contracts are at risk.', resp: 'Overall Star Rating: KPI cards, enrollment map and contracts table.', go: 's-dashboard' },
    { t: 'Data analysis', q: 'Where is it happening?', doing: 'Narrows down by state, month and enrollment to find patterns.', feel: 'Overloaded. Fifty states, dozens of contracts, years of data.', resp: 'State-wise Contracts and Enrollment, with filters and history.', go: 's-statewise' },
    { t: 'Root cause', q: 'Why did it drop?', doing: 'Opens one contract, then one measure, to find what pulls the rating down.', feel: 'Lowest point. Measures, cut points and CAI are hard to read in raw CMS files.', resp: 'Contract Details and Measure Details, against national averages and cut-offs.', go: 's-contract', low: true },
    { t: 'Strategic planning', q: 'What do we fix first?', doing: 'Sets goals per measure and checks what CMS will rate next.', feel: 'Regaining control once the gap to the next star is visible.', resp: 'Cut point trends and Display Measures (HEDIS and HPMS).', go: 's-display' },
    { t: 'Implementation', q: 'How do I rally the team?', doing: 'Works with stakeholders on targeted interventions.', feel: 'Confident, if the numbers can be explained to anyone, on demand.', resp: 'The chatbot, one tap away on every analytics screen.', go: 's-assistant' }
  ];
  var stagesEl = $('#stages'), detail = $('#journeyDetail');
  stages.forEach(function (s, i) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'stage' + (s.low ? ' low' : '');
    b.setAttribute('aria-pressed', 'false');
    b.innerHTML = '<strong>' + s.t + '</strong><span>' + s.q + '</span>';
    b.addEventListener('click', function () { selectStage(i); });
    stagesEl.appendChild(b);
  });
  function selectStage(i) {
    $$('.stage', stagesEl).forEach(function (b, j) { b.setAttribute('aria-pressed', String(i === j)); });
    var s = stages[i];
    detail.innerHTML = '<div class="fade"><h4>Doing</h4><p>' + s.doing + '</p></div>' +
      '<div class="fade"><h4>Feeling</h4><p>' + s.feel + '</p></div>' +
      '<div class="fade"><h4>Design response</h4><p>' + s.resp + ' <a href="#' + s.go + '">See the screen</a></p></div>';
  }
  selectStage(2);

  /* ---------- IA filter ---------- */
  var iaTree = $('#iaTree');
  $$('.ia-head .seg button').forEach(function (b, _, all) {
    b.addEventListener('click', function () {
      all.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      iaTree.setAttribute('data-show', b.getAttribute('data-show'));
    });
  });

  /* ---------- IA sitemap connectors, drawn from the real box positions ---------- */
  var sitemap = $('#sitemap');
  if (sitemap) {
    var svg = $('.links', sitemap);
    var edges = [['login', 'modules'], ['modules', 'overall'], ['overall', 'state'], ['overall', 'contract'], ['state', 'contract'], ['contract', 'measure'], ['contract', 'display'], ['contract', 'enroll']];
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

  /* ---------- screen tabs (measure trends, HEDIS/HPMS) ---------- */
  $$('.screen-tabs').forEach(function (group) {
    var fig = group.closest('.stage-shot');
    var img = $('.shot img', fig), cap = $('.tab-caption', fig);
    $$('.screen-tab', group).forEach(function (b) {
      b.addEventListener('click', function () {
        $$('.screen-tab', group).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        img.src = b.getAttribute('data-src');
        cap.textContent = b.getAttribute('data-caption');
      });
    });
  });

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

  /* ---------- scripted chatbot concept ---------- */
  var qa = [
    { q: 'How many contracts are low performing this year?',
      a: '82 of 254 contracts are low performing in 2024, and 172 are high performing.',
      src: 'Overall Star Rating, 2024 (design sample data)', link: 's-dashboard', linkText: 'Open Overall Star Rating' },
    { q: 'Why do members leave H0251?',
      a: 'The top reason is problems with coverage of doctors and hospitals (31%), then financial reasons (21%) and prescription drug benefits (17%).',
      src: 'Contract Details, disenrollment reasons (design sample data)', link: 's-contract', linkText: 'Open Contract Details' },
    { q: 'How is H0251 doing on C10 Diabetes Care?',
      a: 'Measure star is 3.0 against a national average of 3.5. The score is 75%, inside the 68% to 85% cut-off band, against a 70% national average.',
      src: 'Measure Details, 2023 (design sample data)', link: 's-measures', linkText: 'Open Measure Details' }
  ];
  var log = $('#chatLog'), sugg = $('#chatSugg'), busy = false;
  qa.forEach(function (item) {
    var b = document.createElement('button');
    b.type = 'button'; b.textContent = item.q;
    b.addEventListener('click', function () { ask(item, b); });
    sugg.appendChild(b);
  });
  var reset = document.createElement('button');
  reset.type = 'button'; reset.textContent = 'Clear';
  reset.addEventListener('click', function () {
    if (busy) return;
    log.innerHTML = '<p class="empty">No questions yet. Choose one below.</p>';
    $$('button', sugg).forEach(function (x) { x.disabled = false; });
  });
  sugg.appendChild(reset);

  function ask(item, btn) {
    if (busy) return;
    busy = true;
    $$('button', sugg).forEach(function (x) { x.disabled = true; });
    var empty = $('.empty', log); if (empty) empty.remove();
    var u = document.createElement('div'); u.className = 'msg user'; u.textContent = item.q; log.appendChild(u);
    var bot = document.createElement('div'); bot.className = 'msg bot';
    bot.innerHTML = '<span class="typing" aria-label="Typing"><i></i><i></i><i></i></span>';
    log.appendChild(bot); log.scrollTop = log.scrollHeight;
    setTimeout(function () {
      bot.textContent = '';
      var text = document.createElement('span'); bot.appendChild(text);
      var i = 0, words = item.a.split(' ');
      function done() {
        var src = document.createElement('span'); src.className = 'src';
        src.appendChild(document.createTextNode('Source: ' + item.src + ' \u00B7 '));
        var a = document.createElement('a'); a.href = '#' + item.link; a.textContent = item.linkText;
        src.appendChild(a); bot.appendChild(src);
        log.scrollTop = log.scrollHeight;
        busy = false;
        $$('button', sugg).forEach(function (x) { x.disabled = false; });
        btn.disabled = true;
      }
      function type() {
        if (reduce) { text.textContent = item.a; return done(); }
        text.textContent = words.slice(0, ++i).join(' ');
        log.scrollTop = log.scrollHeight;
        if (i < words.length) setTimeout(type, 40); else done();
      }
      type();
    }, reduce ? 0 : 700);
  }

  var startIdx = slides.findIndex(function (s) { return '#' + s.id === location.hash; });
  setCurrent(startIdx > -1 ? startIdx : 0);
})();
