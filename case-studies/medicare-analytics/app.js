/* Medicare Analytics case study: interactions
   Motion purpose (R-19): reveals pace the story one beat at a time, chart draws show
   "how the data moves", pins pull attention to design decisions. All honor reduced motion. */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var slides = Array.prototype.slice.call(document.querySelectorAll('.slide'));
  var STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#star"/></svg>';

  /* ---------- star widget helper ---------- */
  function makeStars(container, count) {
    var html = '';
    for (var i = 0; i < count; i++) {
      html += '<span class="st" style="--i:' + i + '">' + STAR + '<span class="fgw">' + STAR + '</span></span>';
    }
    container.innerHTML = html;
    return Array.prototype.slice.call(container.querySelectorAll('.fgw'));
  }
  function setStars(fills, value) {
    fills.forEach(function (f, i) {
      var part = Math.max(0, Math.min(1, value - i));
      f.style.width = (part * 100) + '%';
    });
  }

  /* ---------- progress meter + chapter ---------- */
  var meterFills = makeStars(document.getElementById('meter'), 5);
  var meterLabel = document.getElementById('meterLabel');
  var chapterEl = document.getElementById('chapter');
  var current = 0;

  function setCurrent(idx) {
    current = idx;
    var s = slides[idx];
    chapterEl.textContent = s.getAttribute('data-chapter') || '';
    meterLabel.textContent = (idx + 1) + '/' + slides.length;
    setStars(meterFills, slides.length > 1 ? (idx / (slides.length - 1)) * 5 : 5);
    document.getElementById('meter').setAttribute('aria-label', 'Story progress: slide ' + (idx + 1) + ' of ' + slides.length);
    document.body.classList.toggle('on-dark', s.classList.contains('dark'));
    if (location.hash !== '#' + s.id && history.replaceState) history.replaceState(null, '', '#' + s.id);
  }

  /* reveal once when a slide enters; track the slide that owns the middle of the viewport */
  if ('IntersectionObserver' in window) {
    var revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); onEnter(e.target); }
      });
    }, { threshold: 0.18 });
    slides.forEach(function (s) { revealIO.observe(s); });

    var currentIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) setCurrent(slides.indexOf(e.target));
      });
    }, { rootMargin: '-50% 0px -50% 0px' });
    slides.forEach(function (s) { currentIO.observe(s); });
  } else {
    slides.forEach(function (s) { s.classList.add('in'); onEnter(s); });
  }

  var entered = {};
  function onEnter(slide) {
    if (entered[slide.id]) return;
    entered[slide.id] = true;
    if (slide.id === 's-cover') setTimeout(function () { setStars(coverFills, coverValue); }, reduce ? 0 : 500);
    if (slide.id === 's-end') setTimeout(function () { setStars(endFills, 5); }, reduce ? 0 : 400);
  }

  /* ---------- navigation ---------- */
  function go(idx) {
    idx = Math.max(0, Math.min(slides.length - 1, idx));
    slides[idx].scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }
  document.getElementById('prevBtn').addEventListener('click', function () { go(current - 1); });
  document.getElementById('nextBtn').addEventListener('click', function () { go(current + 1); });

  document.addEventListener('keydown', function (e) {
    var t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.getAttribute('role') === 'tab')) return;
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    var k = e.key;
    if (k === 'ArrowDown' || k === 'PageDown' || k === 'ArrowRight' || (k === ' ' && t.tagName !== 'BUTTON' && t.tagName !== 'A' && t.tagName !== 'SUMMARY')) {
      e.preventDefault(); go(current + 1);
    } else if (k === 'ArrowUp' || k === 'PageUp' || k === 'ArrowLeft') {
      e.preventDefault(); go(current - 1);
    } else if (k === 'Home') { e.preventDefault(); go(0); }
    else if (k === 'End') { e.preventDefault(); go(slides.length - 1); }
  });

  /* present mode: one slide per screen + fullscreen */
  var presentBtn = document.getElementById('presentBtn');
  function setPresent(on) {
    document.documentElement.classList.toggle('present', on);
    presentBtn.setAttribute('aria-pressed', String(on));
    presentBtn.textContent = on ? 'Exit presentation' : 'Present';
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

  /* ---------- cover: raise the rating ---------- */
  var coverFills = makeStars(document.getElementById('coverStars'), 5);
  var coverVal = document.getElementById('coverVal');
  var coverBtn = document.getElementById('coverPlay');
  var coverValue = 3.5;
  function countTo(el, from, to, ms) {
    if (reduce) { el.textContent = to.toFixed(1); return; }
    var start = null;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min(1, (ts - start) / ms);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = (from + (to - from) * eased).toFixed(1);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  coverBtn.addEventListener('click', function () {
    var next = coverValue === 3.5 ? 4.5 : 3.5;
    countTo(coverVal, coverValue, next, 1100);
    coverValue = next;
    setStars(coverFills, next);
    coverBtn.textContent = next === 4.5 ? 'Reset to 3.5' : 'Raise the rating';
  });

  var endFills = makeStars(document.getElementById('endStars'), 5);

  /* ---------- stakes slider ---------- */
  var slider = document.getElementById('starSlider');
  var sliderVal = document.getElementById('sliderVal');
  var tier = document.getElementById('tier');
  var verdict = document.getElementById('verdict');
  for (var t = 0; t < 9; t++) tier.appendChild(document.createElement('span'));
  function renderSlider() {
    var v = parseFloat(slider.value);
    sliderVal.textContent = v.toFixed(1);
    slider.setAttribute('aria-valuetext', v.toFixed(1) + ' stars');
    Array.prototype.forEach.call(tier.children, function (el, i) {
      var stepVal = 1 + i * 0.5;
      el.classList.toggle('on', stepVal <= v);
      el.classList.toggle('bonus', stepVal >= 4 && stepVal <= v);
    });
    verdict.classList.remove('good', 'best');
    if (v >= 5) { verdict.classList.add('best'); verdict.textContent = '5 stars: Quality Bonus Payment eligible, plus year-round enrollment through the 5-star Special Enrollment Period.'; }
    else if (v >= 4) { verdict.classList.add('good'); verdict.textContent = v.toFixed(1) + ' stars: eligible for Quality Bonus Payments.'; }
    else if (v >= 3) { verdict.textContent = v.toFixed(1) + ' stars: below the 4 star line. No Quality Bonus Payment. This is where most of our users start.'; }
    else { verdict.textContent = v.toFixed(1) + ' stars: no bonus, and plans rated low for several years in a row are flagged by CMS as low performing.'; }
  }
  slider.addEventListener('input', renderSlider);
  renderSlider();

  /* ---------- process track (tabs) ---------- */
  var phases = [
    { n: 'i', lbl: 'Discover', sub: 'Domain and data', title: 'Learn how a star is made',
      body: 'Before sketching, I needed to understand the CMS Star Ratings methodology well enough to explain it back to the team.',
      items: ['Read the PRD end to end with the product owners', 'Walked through CMS Star Ratings data files and technical notes', 'Mapped Part C and Part D measures, domains and cut points', 'Reviewed how quality teams use existing reports today'],
      art: 'Artifacts: domain glossary, measure map' },
    { n: 'ii', lbl: 'Define', sub: 'User and intent', title: 'One user, eight intents',
      body: 'The PRD frames the Quality Manager\u2019s needs as intents. I turned them into a journey and a set of questions each screen must answer.',
      items: ['Proto-persona for the Quality Manager', 'Five-stage journey from assessment to implementation', 'Intent to dashboard mapping', 'Phase 1 scope agreed with product'],
      art: 'Artifacts: persona, journey map, scope matrix' },
    { n: 'iii', lbl: 'Ideate', sub: 'Principles and IA', title: 'Principles before pixels',
      body: 'I wrote four design principles from the journey pain points, then built the information architecture around one intent per dashboard.',
      items: ['How might we statements per journey stage', 'Four design principles', 'Sitemap and navigation model', 'Low-fidelity wireframes of key flows'],
      art: 'Artifacts: HMW board, sitemap, wireframes' },
    { n: 'iv', lbl: 'Design', sub: 'UI and data viz', title: 'A chart system with a job each',
      body: 'Each chart type got one job: stars for ratings, a cut-off bar for distance to the next star, maps for geography, trend lines for history.',
      items: ['High-fidelity screens in Figma, inside the HIP One shell', 'Reusable components: contracts table, sunburst, filters', 'Chart rules: stars, cut-off bars, trends against national average', 'Chatbot entry point on every screen'],
      art: 'Artifacts: Figma screens, component library, style guide' },
    { n: 'v', lbl: 'Validate', sub: 'Test and iterate', title: 'Test against the success criteria',
      body: 'The PRD release criteria (CMS validation, data accuracy, UAT, performance, security) became the checklist for each design review.',
      items: ['Design reviews with product and data teams', 'Validation of calculations against CMS data', 'User acceptance testing', 'Iteration on findings'],
      art: 'Artifacts: UAT feedback, iteration log' }
  ];
  var trackSteps = document.getElementById('trackSteps');
  var trackPanel = document.getElementById('trackPanel');
  var trackFill = document.getElementById('trackFill');
  phases.forEach(function (p, i) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'track-step'; b.setAttribute('role', 'tab');
    b.id = 'phase-tab-' + i;
    b.setAttribute('aria-controls', 'trackPanel');
    b.innerHTML = '<span class="dot" aria-hidden="true">' + p.n + '</span><span class="lbl">' + p.lbl + '</span><span class="sub">' + p.sub + '</span>';
    b.addEventListener('click', function () { selectPhase(i, false); });
    b.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); selectPhase((i + 1) % phases.length, true); }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); selectPhase((i - 1 + phases.length) % phases.length, true); }
    });
    trackSteps.appendChild(b);
  });
  function selectPhase(i, focus) {
    var tabs = trackSteps.children;
    for (var j = 0; j < tabs.length; j++) {
      tabs[j].setAttribute('aria-selected', String(j === i));
      tabs[j].tabIndex = j === i ? 0 : -1;
    }
    if (focus) tabs[i].focus();
    var p = phases[i];
    trackPanel.setAttribute('aria-labelledby', 'phase-tab-' + i);
    trackPanel.innerHTML = '<div class="panel-anim"><h3>' + p.title + '</h3><p>' + p.body + '</p><p class="art">' + p.art + '</p></div>' +
      '<ul class="panel-anim">' + p.items.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>';
    trackFill.style.width = (i / (phases.length - 1) * 100) + '%';
  }
  selectPhase(0, false);

  /* ---------- journey ---------- */
  var stages = [
    { t: 'Initial assessment', q: 'Where do we stand?', doing: 'Opens Medicare Analytics from HIP One and scans every contract on the overview.', feel: 'Fine at first glance, but one number hides which contracts are at risk.', resp: 'Overall Star Rating: KPI cards, enrollment map and contracts table.', go: 's-dashboard' },
    { t: 'Data analysis', q: 'Where is it happening?', doing: 'Narrows down by state, month and enrollment to find patterns.', feel: 'Overloaded. Fifty states, dozens of contracts, years of data.', resp: 'State-wise Contracts and Enrollment, with filters and history.', go: 's-statewise' },
    { t: 'Root cause', q: 'Why did it drop?', doing: 'Opens one contract, then one measure, to find what pulls the rating down.', feel: 'Lowest point. Measures, cut points and CAI are hard to read in raw CMS files.', resp: 'Contract Details and Measure Details, against national averages and cut-offs.', go: 's-contract' },
    { t: 'Strategic planning', q: 'What do we fix first?', doing: 'Sets goals per measure and checks what CMS will rate next.', feel: 'Regaining control once the gap to the next star is visible.', resp: 'Cut point trends and Display Measures (HEDIS and HPMS).', go: 's-display' },
    { t: 'Implementation', q: 'How do I rally the team?', doing: 'Works with stakeholders on targeted interventions.', feel: 'Confident, if the numbers can be explained to anyone, on demand.', resp: 'The chatbot, one tap away on every screen.', go: 's-assistant' }
  ];
  var stagesEl = document.getElementById('stages');
  var detail = document.getElementById('journeyDetail');
  stages.forEach(function (s, i) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'stage rv'; b.style.setProperty('--d', i + 2);
    b.setAttribute('aria-pressed', 'false');
    b.innerHTML = '<span class="n">0' + (i + 1) + '</span><strong>' + s.t + '</strong><span class="q">\u201C' + s.q + '\u201D</span>';
    b.addEventListener('click', function () { selectStage(i); });
    stagesEl.appendChild(b);
  });
  function selectStage(i) {
    Array.prototype.forEach.call(stagesEl.children, function (b, j) { b.setAttribute('aria-pressed', String(i === j)); });
    var s = stages[i];
    detail.innerHTML = '<div class="panel-anim"><h4>Doing</h4><p>' + s.doing + '</p></div>' +
      '<div class="panel-anim"><h4>Feeling</h4><p>' + s.feel + '</p></div>' +
      '<div class="panel-anim"><h4>Design response</h4><p>' + s.resp + ' <a href="#' + s.go + '">See the screen</a></p></div>';
  }
  selectStage(2);

  /* ---------- IA filter ---------- */
  var iaTree = document.getElementById('iaTree');
  Array.prototype.forEach.call(document.querySelectorAll('.seg button'), function (b, _, all) {
    b.addEventListener('click', function () {
      Array.prototype.forEach.call(document.querySelectorAll('.seg button'), function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      iaTree.setAttribute('data-show', b.getAttribute('data-show'));
    });
  });

  /* ---------- screen state tabs (measure trends, HEDIS/HPMS) ---------- */
  Array.prototype.forEach.call(document.querySelectorAll('.screen-tabs'), function (group) {
    var slide = group.closest('.slide');
    var img = slide.querySelector('.shot img');
    var cap = slide.querySelector('.tab-caption');
    Array.prototype.forEach.call(group.querySelectorAll('.screen-tab'), function (b) {
      b.addEventListener('click', function () {
        Array.prototype.forEach.call(group.children, function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        img.src = b.getAttribute('data-src');
        if (cap) cap.textContent = b.getAttribute('data-caption');
      });
    });
  });

  /* ---------- hotspot pins ---------- */
  Array.prototype.forEach.call(document.querySelectorAll('.frame-body[data-notes]'), function (body) {
    var out = document.querySelector('[data-notes-for="' + body.getAttribute('data-notes') + '"]');
    var pins = body.querySelectorAll('.pin');
    Array.prototype.forEach.call(pins, function (pin) {
      pin.setAttribute('aria-pressed', 'false');
      pin.setAttribute('aria-label', 'Design note ' + pin.textContent + ': ' + pin.getAttribute('data-title'));
      pin.addEventListener('click', function () {
        Array.prototype.forEach.call(pins, function (p) { p.setAttribute('aria-pressed', String(p === pin)); });
        out.innerHTML = '';
        var st = document.createElement('strong'); st.textContent = pin.textContent + '. ' + pin.getAttribute('data-title');
        out.appendChild(st);
        out.appendChild(document.createTextNode(pin.getAttribute('data-note')));
      });
    });
  });

  /* phones: pins cannot line up with a reflowed mockup, so list the same notes under the screen */
  Array.prototype.forEach.call(document.querySelectorAll('.frame-body[data-notes]'), function (body) {
    var ol = document.createElement('ol'); ol.className = 'notes-list';
    Array.prototype.forEach.call(body.querySelectorAll('.pin'), function (pin) {
      var li = document.createElement('li');
      var b = document.createElement('b'); b.textContent = pin.textContent;
      var st = document.createElement('strong'); st.textContent = pin.getAttribute('data-title') + '. ';
      li.appendChild(b); li.appendChild(st); li.appendChild(document.createTextNode(pin.getAttribute('data-note')));
      ol.appendChild(li);
    });
    body.closest('.wrap').appendChild(ol);
  });

  /* ---------- swap in real Figma exports ----------
     Export a screen from Figma into assets/screens/, then set data-img="assets/screens/<file>"
     on its .frame-body. The image replaces the coded mockup; without data-img the mockup stays. */
  Array.prototype.forEach.call(document.querySelectorAll('.frame-body[data-img]'), function (body) {
    var src = body.getAttribute('data-img');
    if (!src) return;
    var label = body.querySelector('[aria-label]');
    var img = new Image();
    img.onload = function () {
      img.className = 'figma';
      img.alt = label ? label.getAttribute('aria-label').replace('Mockup of', 'Screen:') : 'Product screen';
      img.width = img.naturalWidth; img.height = img.naturalHeight;
      body.insertBefore(img, body.firstChild);
      body.classList.add('has-img');
    };
    img.src = src;
  });

  /* ---------- scripted assistant demo ---------- */
  var qa = [
    { q: 'How many contracts are low performing this year?',
      a: '82 of 254 contracts are low performing in 2024, and 172 are high performing.',
      src: 'Source: Overall Star Rating, 2024 (design sample data)', link: 's-dashboard', linkText: 'Open Overall Star Rating' },
    { q: 'Why do members leave H0251?',
      a: 'The top reason is problems with coverage of doctors and hospitals (31%), then financial reasons (21%) and prescription drug benefits (17%).',
      src: 'Source: Contract Details, disenrollment reasons (design sample data)', link: 's-contract', linkText: 'Open Contract Details' },
    { q: 'How is H0251 doing on C10 Diabetes Care?',
      a: 'Measure star is 3.0 against a national average of 3.5. The score is 75%, inside the 68% to 85% cut-off band, compared with a 70% national average.',
      src: 'Source: Measure Details, 2023 (design sample data)', link: 's-measures', linkText: 'Open Measure Details' }
  ];
  var log = document.getElementById('chatLog');
  var sugg = document.getElementById('chatSugg');
  var busy = false;
  qa.forEach(function (item) {
    var b = document.createElement('button');
    b.type = 'button'; b.textContent = item.q;
    b.addEventListener('click', function () { ask(item, b); });
    sugg.appendChild(b);
  });
  var reset = document.createElement('button');
  reset.type = 'button'; reset.textContent = 'Clear chat';
  reset.addEventListener('click', function () {
    if (busy) return;
    log.innerHTML = '<p class="empty">No questions yet. Choose one below to see how the assistant answers.</p>';
    Array.prototype.forEach.call(sugg.children, function (x) { x.disabled = false; });
  });
  sugg.appendChild(reset);

  function ask(item, btn) {
    if (busy) return;
    busy = true;
    Array.prototype.forEach.call(sugg.children, function (x) { x.disabled = true; });
    var empty = log.querySelector('.empty'); if (empty) empty.remove();
    var u = document.createElement('div'); u.className = 'msg user'; u.textContent = item.q; log.appendChild(u);
    var bot = document.createElement('div'); bot.className = 'msg bot';
    bot.innerHTML = '<span class="typing" aria-label="Assistant is typing"><i></i><i></i><i></i></span>';
    log.appendChild(bot); log.scrollTop = log.scrollHeight;
    setTimeout(function () {
      bot.textContent = '';
      var text = document.createElement('span'); bot.appendChild(text);
      var i = 0, words = item.a.split(' ');
      function type() {
        if (reduce) { text.textContent = item.a; return done(); }
        text.textContent = words.slice(0, ++i).join(' ');
        log.scrollTop = log.scrollHeight;
        if (i < words.length) setTimeout(type, 45); else done();
      }
      function done() {
        var src = document.createElement('span'); src.className = 'src';
        src.appendChild(document.createTextNode(item.src + ' \u00B7 '));
        var a = document.createElement('a'); a.href = '#' + item.link; a.textContent = item.linkText;
        src.appendChild(a); bot.appendChild(src);
        log.scrollTop = log.scrollHeight;
        busy = false;
        Array.prototype.forEach.call(sugg.children, function (x) { x.disabled = false; });
        btn.disabled = true;
      }
      type();
    }, reduce ? 0 : 900);
  }

  /* initial state from hash */
  var startIdx = slides.findIndex(function (s) { return '#' + s.id === location.hash; });
  setCurrent(startIdx > -1 ? startIdx : 0);
})();
