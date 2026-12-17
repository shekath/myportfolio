/* Shaik Shekath Ali: portfolio interactions
   Motion purpose (R-19): ribbons draw in once to set the mood, then stay still; reveals
   pace each section; the case card previews real screens so visitors see the work before
   they click. Reduced motion turns all of it off. */
{
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(pointer: fine)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  /* ---------- swoosh ribbons ----------
     Each ribbon: a bundle of fine curves that spread apart in the middle (the twist) and
     fade at both ends, coloured violet to blue along its direction of travel. */
  const SETS = {
    hero: [
      { a: [0.08, 1.04], c1: [0.46, 0.98], c2: [0.58, 0.22], b: [1.06, 0.06], n: 64, tw: 190, op: 0.6 },
      { a: [1.06, 0.66], c1: [0.78, 0.42], c2: [0.5, 0.92], b: [0.26, 1.04], n: 40, tw: 120, op: 0.38 },
      { a: [1.06, 0.14], c1: [0.86, 0.22], c2: [0.72, 0.46], b: [0.5, 0.6], n: 26, tw: 70, op: 0.34 }
    ],
    practice: [{ a: [-0.05, 1.02], c1: [0.3, 0.8], c2: [0.7, 1.14], b: [1.05, 0.88], n: 36, tw: 90, op: 0.26 }],
    card: [{ a: [-0.05, 1.05], c1: [0.42, 1.0], c2: [0.66, 0.2], b: [1.05, 0.06], n: 44, tw: 150, op: 0.55 }],
    slotA: [{ a: [-0.05, 1.08], c1: [0.45, 1.0], c2: [0.68, 0.1], b: [1.05, 0.02], n: 40, tw: 120, op: 0.6 }],
    slotB: [{ a: [-0.05, -0.08], c1: [0.42, 0.02], c2: [0.66, 0.92], b: [1.05, 0.98], n: 40, tw: 120, op: 0.6 }],
    approach: [{ a: [1.05, 0.62], c1: [0.72, 1.12], c2: [0.38, 0.82], b: [-0.05, 1.04], n: 40, tw: 130, op: 0.24 }],
    contact: [
      { a: [0.42, 1.08], c1: [0.62, 0.66], c2: [0.8, 0.12], b: [1.06, -0.06], n: 56, tw: 170, op: 0.5 },
      { a: [1.06, 0.78], c1: [0.86, 0.5], c2: [0.7, 0.2], b: [0.56, -0.06], n: 30, tw: 90, op: 0.3 }
    ]
  };
  let gid = 0;
  const f = (v) => v.toFixed(1);
  function drawSwoosh(svg) {
    const box = svg.getBoundingClientRect();
    const W = Math.max(box.width, 200), H = Math.max(box.height, 160);
    const set = SETS[svg.dataset.set] || [];
    let defs = '', body = '';
    set.forEach((c, gi) => {
      const id = 'sw' + (++gid);
      const ax = c.a[0] * W, ay = c.a[1] * H, bx = c.b[0] * W, by = c.b[1] * H;
      defs += '<linearGradient id="' + id + '" gradientUnits="userSpaceOnUse" x1="' + f(ax) + '" y1="' + f(ay) + '" x2="' + f(bx) + '" y2="' + f(by) + '">' +
        '<stop offset="0" stop-color="#7c3aff" stop-opacity="0"/><stop offset=".22" stop-color="#7c3aff"/>' +
        '<stop offset=".55" stop-color="#5a03ee"/><stop offset=".8" stop-color="#2f6bff"/><stop offset="1" stop-color="#004bee" stop-opacity="0"/></linearGradient>';
      const core = 'M' + f(ax) + ' ' + f(ay) + 'C' + f(c.c1[0] * W) + ' ' + f(c.c1[1] * H) + ' ' + f(c.c2[0] * W) + ' ' + f(c.c2[1] * H) + ' ' + f(bx) + ' ' + f(by);
      body += '<path class="core" d="' + core + '" fill="none" stroke="url(#' + id + ')" stroke-width="' + f(c.tw * 0.55) + '" stroke-opacity="' + (c.op * 0.2).toFixed(3) + '" filter="url(#blur)"/>';
      let lines = '';
      for (let i = 0; i < c.n; i++) {
        const t = i / (c.n - 1), spread = Math.sin(t * Math.PI);
        const o1 = (t - 0.5) * c.tw, o2 = -(t - 0.5) * c.tw * 0.8;
        const d = 'M' + f(ax) + ' ' + f(ay + o1 * 0.2) + 'C' + f(c.c1[0] * W + o1 * 0.15) + ' ' + f(c.c1[1] * H + o1) + ' ' + f(c.c2[0] * W - o2 * 0.15) + ' ' + f(c.c2[1] * H + o2) + ' ' + f(bx) + ' ' + f(by - o1 * 0.15);
        lines += '<path pathLength="1" style="--i:' + i + '" d="' + d + '" stroke-opacity="' + (c.op * (0.3 + 0.7 * spread)).toFixed(3) + '"/>';
      }
      body += '<g class="r" style="--g:' + gi + '" fill="none" stroke="url(#' + id + ')" stroke-width="1">' + lines + '</g>';
    });
    svg.setAttribute('viewBox', '0 0 ' + f(W) + ' ' + f(H));
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.innerHTML = '<defs><filter id="blur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="22"/></filter>' + defs + '</defs>' + body;
  }
  const swooshes = $$('svg.swoosh');
  swooshes.forEach(drawSwoosh);
  // redraw on resize without replaying the draw-in
  let rt;
  const swRO = new ResizeObserver(() => {
    clearTimeout(rt);
    rt = setTimeout(() => swooshes.forEach((s) => { if (s.classList.contains('drawn')) s.classList.add('static'); drawSwoosh(s); }), 150);
  });
  swooshes.forEach((s) => swRO.observe(s.parentElement));
  const staticStyle = document.createElement('style');
  staticStyle.textContent = '.swoosh.static .r path{animation:none;stroke-dashoffset:0}.swoosh.static .core{opacity:1;transition:none}';
  document.head.appendChild(staticStyle);

  /* ---------- reveal and draw-in ---------- */
  if ('IntersectionObserver' in window && !reduce) {
    const revealIO = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); revealIO.unobserve(e.target); } });
    }, { threshold: 0.12 });
    $$('.rv').forEach((el) => revealIO.observe(el));
    const drawIO = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('drawn'); drawIO.unobserve(e.target); } });
    }, { threshold: 0.2 });
    swooshes.forEach((s) => drawIO.observe(s));
  } else {
    $$('.rv').forEach((el) => el.classList.add('in'));
    swooshes.forEach((s) => s.classList.add('drawn', 'static'));
  }

  /* ---------- hero parallax: portrait and ribbons drift apart slightly ---------- */
  const hero = $('.hero');
  if (fine && !reduce && hero) {
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      hero.style.setProperty('--px', (x * 10).toFixed(1) + 'px');
      hero.style.setProperty('--py', (y * 8).toFixed(1) + 'px');
    });
    hero.addEventListener('pointerleave', () => { hero.style.setProperty('--px', '0px'); hero.style.setProperty('--py', '0px'); });
  }

  /* ---------- nav ---------- */
  const nav = $('#nav'), menuBtn = $('#menuBtn'), links = $('#navLinks');
  const onScroll = () => nav.classList.toggle('solid', window.scrollY > 40);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  const setMenu = (open) => {
    links.classList.toggle('open', open);
    nav.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.textContent = open ? 'Close' : 'Menu';
  };
  menuBtn.addEventListener('click', () => setMenu(!links.classList.contains('open')));
  $$('a', links).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && links.classList.contains('open')) { setMenu(false); menuBtn.focus(); } });

  /* ---------- case card: preview real screens, cursor label ---------- */
  $$('.case').forEach((card) => {
    const frames = $$('.frames img', card), shot = $('.shot', card), follow = $('.follow', card);
    let i = 0, timer = null;
    const show = (k) => frames.forEach((img, j) => img.classList.toggle('on', j === k));
    const start = () => { if (reduce || timer || frames.length < 2) return; timer = setInterval(() => { i = (i + 1) % frames.length; show(i); }, 1600); };
    const stop = () => { clearInterval(timer); timer = null; i = 0; show(0); };
    card.addEventListener('mouseenter', start);
    card.addEventListener('mouseleave', () => { stop(); card.classList.remove('hovering'); });
    card.addEventListener('focus', start);
    card.addEventListener('blur', stop);
    if (fine) {
      shot.addEventListener('pointermove', (e) => {
        const r = shot.getBoundingClientRect();
        follow.style.left = (e.clientX - r.left) + 'px';
        follow.style.top = (e.clientY - r.top) + 'px';
        card.classList.add('hovering');
      });
      shot.addEventListener('pointerleave', () => card.classList.remove('hovering'));
    }
  });

  /* ---------- copy email ---------- */
  const copyBtn = $('#copyEmail'), toast = $('#toast');
  let tt;
  copyBtn.addEventListener('click', () => {
    const email = copyBtn.dataset.email;
    const say = (msg) => { toast.textContent = msg; clearTimeout(tt); tt = setTimeout(() => { toast.textContent = ''; }, 2600); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(email).then(() => say('Email copied'), () => say('Copy blocked. The address is ' + email));
    } else {
      say('Copy unavailable. The address is ' + email);
    }
  });
}
