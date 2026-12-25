/* KHDW · "Bold Motion" · blend motion x live-site bold red look */
(() => {
  const doc = document.documentElement;
  doc.classList.add('js');
  { const w = document.querySelector('.welc'); if (w) w.classList.add('is-ready'); } // the welcome's own animation takes over from here
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = !!(window.gsap && window.ScrollTrigger);
  const isMob = () => window.innerWidth < 761;
  const clamp01 = v => Math.min(1, Math.max(0, v));
  const sm = (a, b, v) => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const KH = window.__KH = { bp: { p: 0, step: 0, turn: 0, glow: 0 }, pano: { p: 0 } };
  if (reduced) doc.classList.add('rm');

  /* ---------------- smooth scroll ---------------- */
  let lenis = null;
  if (hasGsap) { gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true }); }
  if (!reduced && window.Lenis && hasGsap) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: 0.95 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  window.__lenis = lenis;
  window.__seek = y => {
    window.scrollTo(0, y);
    if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
    if (hasGsap) ScrollTrigger.update();
  };
  const scrollToEl = (el) => {
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { duration: 1.6, easing: t => 1 - Math.pow(1 - t, 4) });
    else el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  };

  /* ---------------- nav ---------------- */
  const nav = $('#nav');
  const layers = $$('main > section, .foot');
  let navBg = '';
  function navTheme() {
    const y = (nav.offsetHeight || 70) / 2;
    let dark = false;
    for (let i = layers.length - 1; i >= 0; i--) {
      const r = layers[i].getBoundingClientRect();
      if (r.top <= y && r.bottom >= y) {
        dark = layers[i].getAttribute('data-nav') === 'dark';
        const bg = getComputedStyle(layers[i]).backgroundColor;
        if (bg && bg !== navBg && bg !== 'rgba(0, 0, 0, 0)') { navBg = bg; nav.style.setProperty('--navbg', bg); }
        break;
      }
    }
    nav.classList.toggle('on-dark', dark);
    nav.classList.toggle('is-solid', (lenis ? lenis.scroll : window.scrollY) > 30);
  }
  if (lenis) lenis.on('scroll', navTheme); else window.addEventListener('scroll', navTheme, { passive: true });
  window.addEventListener('resize', navTheme);
  navTheme();

  const dds = $$('[data-dd]').map(el => ({ el, btn: $('.dd__btn', el), at: 0, t: 0 }));
  const ddSet = (d, on) => { d.el.classList.toggle('open', on); d.btn.setAttribute('aria-expanded', on); if (on) dds.forEach(o => o !== d && ddSet(o, false)); };
  const setDD = on => dds.forEach(d => ddSet(d, on));
  const hoverable = () => window.matchMedia('(hover:hover)').matches;
  dds.forEach(d => { // a click right after hover opened it should not shut it again
    d.btn.addEventListener('click', e => { e.stopPropagation(); if (d.el.classList.contains('open') && performance.now() - d.at < 700) return; ddSet(d, !d.el.classList.contains('open')); });
    d.el.addEventListener('mouseenter', () => { if (hoverable()) { clearTimeout(d.t); if (!d.el.classList.contains('open')) d.at = performance.now(); ddSet(d, true); } });
    d.el.addEventListener('mouseleave', () => { if (hoverable()) d.t = setTimeout(() => ddSet(d, false), 220); });
  });
  document.addEventListener('click', e => { dds.forEach(d => { if (!d.el.contains(e.target)) ddSet(d, false); }); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { setDD(false); setMenu(false); } });

  const burger = $('.burger'), mnav = $('#mnav');
  function setMenu(on) {
    document.body.classList.toggle('menu-open', on);
    burger.setAttribute('aria-expanded', on);
    burger.setAttribute('aria-label', on ? 'Close menu' : 'Open menu');
    mnav.setAttribute('aria-hidden', !on);
    if (lenis) on ? lenis.stop() : lenis.start();
  }
  burger.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    const t = $(id);
    if (!t) return;
    e.preventDefault();
    setMenu(false); setDD(false);
    scrollToEl(t);
  }));

  /* ---------------- quick-jump dock ("I'm looking for...") ---------------- */
  const dock = $('.dock');
  if (dock) {
    const dt = $('.dock-t', dock);
    const setDock = on => { dock.classList.toggle('on', on); dt.setAttribute('aria-expanded', on); };
    dt.addEventListener('click', () => setDock(!dock.classList.contains('on')));
    $$('.dock-p a, .dock-cta', dock).forEach(a => a.addEventListener('click', () => setDock(false)));
    addEventListener('click', e => { if (!e.target.closest('.dock')) setDock(false); });
    addEventListener('keydown', e => { if (e.key === 'Escape') setDock(false); });
    if (!hasGsap) dock.classList.add('show');
  }

  /* ---------------- accordions / fees / carousel / form ---------------- */
  let refreshT;
  const lateRefresh = () => { if (!hasGsap) return; clearTimeout(refreshT); refreshT = setTimeout(() => ScrollTrigger.refresh(), 600); };
  // delegated, so the copies the looping carousels make work too
  document.addEventListener('click', e => {
    const b = e.target.closest('.acc__btn');
    if (b) {
      const item = b.closest('.acc__item'), on = !item.classList.contains('open');
      item.classList.toggle('open', on); b.setAttribute('aria-expanded', on); lateRefresh(); return;
    }
    const m = e.target.closest('.acc__morebtn');
    if (m) { m.closest('.acc').classList.add('show-all'); m.setAttribute('aria-expanded', true); lateRefresh(); }
  });
  $$('.fee__row').forEach(b => b.addEventListener('click', () => {
    const f = b.closest('.fee'); const on = !f.classList.contains('open');
    f.classList.toggle('open', on); b.setAttribute('aria-expanded', on); lateRefresh();
  }));
  const swPaths = $$('.bp__swirl path').map(p => ({ el: p, u0: +p.dataset.u0, u1: +p.dataset.u1 }));
  if (swPaths.length) gsap.ticker.add(() => {
    const host = $('.bp__tooth'); if (host && host.classList.contains('gl-live')) return;
    const f = Math.min(1, ((window.__KH && __KH.bp.p) || 0) * 1.12);
    swPaths.forEach(s => { const k = Math.max(0, Math.min(1, (f - s.u0) / Math.max(1e-4, s.u1 - s.u0))); s.el.style.strokeDashoffset = (1 - k).toFixed(4); });
  });
  /* ---- auto-scrolling carousels: slow constant drift, arrows nudge one card, pause on hover/touch/focus ---- */
  $$('[data-car]').forEach(car => {
    const track = $('.car__track', car);
    const items = [...track.children];
    items.forEach(el => { const c = el.cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.querySelectorAll('a,button').forEach(a => a.tabIndex = -1); if (c.tabIndex !== undefined && c.matches('a')) c.tabIndex = -1; track.appendChild(c); });
    const gap = () => parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap) || 20;
    const loopW = () => items[items.length - 1].offsetLeft + items[items.length - 1].offsetWidth + gap() - items[0].offsetLeft;
    const step = () => items[0].getBoundingClientRect().width + gap();
    const SPEED = innerWidth < 761 ? 22 : 30;   // px per second, calm
    let paused = 0, hover = false, inView = false, nudge = null, last = performance.now(), pos = 0;
    const wrap = () => { const L = loopW(); if (pos >= L) pos -= L; if (pos < 0) pos += L; };
    const hold = (ms = 2200) => { paused = performance.now() + ms; };
    car.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hover = true; });
    car.addEventListener('pointerleave', () => { hover = false; });
    track.addEventListener('pointerdown', () => hold(3000));
    track.addEventListener('focusin', () => hold(6000));
    track.addEventListener('scroll', () => { if (!nudge && Math.abs(track.scrollLeft - pos) > 2) { pos = track.scrollLeft; hold(2500); } }, { passive: true });
    $$('.car__btn', car).forEach(b => b.addEventListener('click', () => {
      hold(2600);
      const from = pos, to = pos + step() * +b.dataset.dir, t0 = performance.now(), d = 650;
      nudge = { from, to, t0, d };
    }));
    new IntersectionObserver(es => { inView = es[0].isIntersecting; }, { rootMargin: '100px' }).observe(car);
    const tick = now => {
      requestAnimationFrame(tick);
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      if (!inView) return;
      if (nudge) {
        const k = Math.min(1, (now - nudge.t0) / nudge.d), e = 1 - Math.pow(1 - k, 3);
        pos = nudge.from + (nudge.to - nudge.from) * e;
        if (k >= 1) nudge = null;
      } else if (!reduced && !hover && now > paused && !car.querySelector('.acc__item.open')) {   // hold still while someone reads an answer
        pos += SPEED * dt;
      } else return;
      wrap(); track.scrollLeft = pos;
    };
    requestAnimationFrame(tick);
  });
  /* ---------------- text splits ---------------- */
  const belief = $('.belief');
  belief.innerHTML = belief.textContent.trim().split(/\s+/).map(w => `<span class="bw">${w}</span>`).join(' ');
  const words = $$('.bw', belief);
  // the washout line stays ONE editable string in the HTML; we only wrap its words here
  const line = $('.light__line');
  const lineText = line.textContent.trim().replace(/\s+/g, ' ');
  line.setAttribute('aria-label', lineText);
  line.innerHTML = Array.from(line.childNodes).map(n => n.textContent.trim().split(/\s+/).filter(Boolean)
    .map(w => `<span class="lw${n.nodeType === 1 ? ' lw--em' : ''}" aria-hidden="true">${w}</span>`).join(' ')).filter(Boolean).join(' ');
  const lineWords = $$('.lw', line);
  const ask = $('.light__ask'); const askText = ask.textContent.trim().replace(/\s+/g, ' '); ask.setAttribute('aria-label', askText);
  ask.innerHTML = Array.from(ask.childNodes).map(n => n.textContent.trim().split(/\s+/).filter(Boolean)
    .map(w => `<span class="aw${n.nodeType === 1 ? ' aw--em' : ''}" aria-hidden="true">${w}</span>`).join(' ')).filter(Boolean).join(' ');
  const askWords = $$('.aw', ask);

  /* ---------------- torn circle for the blueprint disc ---------------- */
  (function tearCircle(el, jag = 2.2, n = 96) {
    if (!el) return; const pts = [];
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, rr = 49.5 - Math.random() * jag; pts.push(`${(50 + rr * Math.cos(a)).toFixed(2)}% ${(50 + rr * Math.sin(a)).toFixed(2)}%`); }
    el.style.clipPath = `polygon(${pts.join(',')})`;
  })($('.bp__disc'));

  /* ---------------- scene geometry (the belief landscape) ---------------- */
  const stage = $('.scene__land');
  const svgF = $('.scene__svg--far'), svgN = $('.scene__svg--near');
  const walker = $('.walker--scene'), rocks = $('.scene__rocks'), stones = $('.scene__stones'), mountain = $('.scene__mountain');
  const G = { W: 0, H: 0, P: null };
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const bez = (t, P) => { const u = 1 - t; return [u*u*u*P[0][0] + 3*u*u*t*P[1][0] + 3*u*t*t*P[2][0] + t*t*t*P[3][0], u*u*u*P[0][1] + 3*u*u*t*P[1][1] + 3*u*t*t*P[2][1] + t*t*t*P[3][1]]; };
  function yAt(x) { const P = G.P; let a = 0, b = 1; for (let i = 0; i < 26; i++) { const m = (a + b) / 2; if (bez(m, P)[0] < x) a = m; else b = m; } return bez((a + b) / 2, P)[1]; }
  const torn = (fn, x0, x1, step, jit, close) => {
    let d = ''; seed = Math.floor(x0 * 7 + 991 + step * 13);
    for (let x = x0; x <= x1 + step; x += step * (0.6 + rnd() * 0.8)) { const y = fn(x) + (rnd() - 0.5) * jit; d += (d ? ' L' : 'M') + x.toFixed(1) + ',' + y.toFixed(1); }
    return d + close;
  };
  const setD = (sel, root, d) => $$(sel, root).forEach(p => p.setAttribute('d', d));
  function buildScene() {
    const W = stage.clientWidth, H = stage.clientHeight, mob = W < 761;
    G.W = W; G.H = H; G.mob = mob;
    svgF.setAttribute('viewBox', `0 0 ${W} ${H}`); svgN.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const lo = mob && H < 760 ? 0.035 : 0; // short phones: lift the ground so the copy, scene and bullets all fit
    G.P = mob ? [[-0.12 * W, (0.60 - lo) * H], [0.22 * W, (0.725 - lo) * H], [0.74 * W, (0.725 - lo) * H], [1.12 * W, (0.56 - lo) * H]]
              : [[-0.06 * W, 0.55 * H], [0.28 * W, 0.785 * H], [0.70 * W, 0.785 * H], [1.06 * W, 0.47 * H]];
    const close = ` L${W + 80},${H + 20} L-80,${H + 20} Z`;
    const hd = torn(x => yAt(x), -80, W + 80, mob ? 6 : 9, 3.2, close);
    setD('.hill', svgN, hd);
    $('.hill-core', svgN).setAttribute('d', torn(x => yAt(x) - 5, -80, W + 80, mob ? 5 : 7, 4.5, close));
    const ridge = x => {
      const u = Math.min(1.05, Math.max(0, x / W)); const base = mob ? 0.57 - lo : 0.585, crest = mob ? 0.495 - lo : 0.49; let y;
      if (u < 0.64) y = base - (base - crest) * Math.pow(u / 0.64, 1.6); else y = crest + (base + 0.06 - crest) * Math.min(1, (u - 0.64) / 0.16);
      return (y + Math.sin(u * 40) * 0.004 + Math.sin(u * 93) * 0.0025) * H;
    };
    const rclose = ` L${W + 60},${H} L-60,${H} Z`;
    setD('.ridge', svgF, torn(ridge, -60, W + 60, 8, 2.2, rclose));
    $('.ridge-core', svgF).setAttribute('d', torn(x => ridge(x) - 3.5, -60, W + 60, 7, 3, rclose));
    const mx0 = (mob ? 0.60 : 0.565) * W, mx1 = (mob ? 1.06 : 0.855) * W, top = (mob ? 0.565 - lo : 0.54) * H, bottom = (mob ? 0.70 - lo : 0.72) * H;
    const sl = (mx1 - mx0) * 0.16;
    const mesa = x => { if (x < mx0 + sl) return bottom - (bottom - top) * Math.pow(Math.max(0, (x - mx0) / sl), 0.7); if (x > mx1 - sl) return bottom - (bottom - top) * Math.pow(Math.max(0, (mx1 - x) / sl), 0.7); return top + Math.sin(x * 0.05) * 1.2; };
    const mclose = ` L${mx1},${H} L${mx0},${H} Z`;
    setD('.mesa', svgN, torn(mesa, mx0, mx1, 6, 2, mclose));
    $('.mesa-core', svgN).setAttribute('d', torn(x => mesa(x) - 3.5, mx0, mx1, 5, 2.6, mclose));
    let bands = '';
    [0.05, 0.1, 0.135].forEach((f, bi) => {
      const yb = top + f * H, th = [7, 4, 3][bi]; const k = Math.pow((bottom - yb) / (bottom - top), 1 / 0.7);
      const xa = mx0 + sl * k + 2, xb = mx1 - sl * k - 2; if (xb - xa < 20) return;
      const up = torn(() => yb, xa, xb, 9, 2.4, ''); let lo = ''; seed = Math.floor(yb * 3);
      for (let x = xb; x >= xa; x -= 9) lo += ' L' + x.toFixed(1) + ',' + (yb + th + (rnd() - .5) * 2.4).toFixed(1);
      bands += up + lo + ' Z ';
    });
    $('.mesa-band', svgN).setAttribute('d', bands);
    if (!hasGsap) return;
    const mwReal = mountain.offsetWidth, mhReal = mwReal * 500 / 760;
    const rw = rocks.offsetWidth, rh = rw * 294 / 560, sw = stones.offsetWidth, sh = sw * 665 / 417;
    if (mob) {
      const mxc = 0.2 * W;
      let yMax = 0; for (let k = 0; k <= 10; k++) yMax = Math.max(yMax, yAt(mxc - mwReal * 0.42 + mwReal * 0.84 * k / 10));
      gsap.set(mountain, { x: mxc - mwReal / 2, y: yMax - mhReal + 4 });
      const rx = 0.12 * W; gsap.set(rocks, { x: rx - rw / 2, y: yAt(rx) - rh * 0.55 });
      const sx = W - sw * 0.5; gsap.set(stones, { x: sx - sw / 2, y: yAt(sx) - sh * 0.86 });
    } else {
      // desktop + laptop: sun and peak sit up behind the rocks, as in the mock
      const mx = 0.068 * W;
      let yMax = 0; for (let k = 0; k <= 10; k++) yMax = Math.max(yMax, yAt(mx + mwReal * 0.85 * k / 10));
      gsap.set(mountain, { x: mx, y: yMax - mhReal * 0.83 });
      const rx = 0.094 * W; gsap.set(rocks, { x: rx - rw / 2, y: yAt(rx) - rh * 0.66 });
      const sx = 0.88 * W; gsap.set(stones, { x: sx - sw / 2, y: yAt(sx) - sh * 0.88 });
    }
    placeWalker(G.p || 0);
  }
  function placeWalker(p) {
    G.p = p; if (!G.P || !hasGsap) return;
    const W = G.W, wh = walker.offsetHeight, ww = wh * 338 / 461;
    const x = 0.035 * W + p * 1.06 * W, y = yAt(x);
    const slope = (yAt(x + 6) - yAt(x - 6)) / 12;
    const lift = Math.abs(Math.sin(p * Math.PI * (G.mob ? 12 : 18))) * (G.mob ? 5 : 8);
    gsap.set(walker, { x: x - ww / 2, y: y - wh + wh * 0.035 - lift, rotation: Math.atan(slope) * 180 / Math.PI * 0.55 });
  }

  /* ---------------- blueprint step state ---------------- */
  const bpSteps = $$('.bp__steps li'), bpCaps = $$('.bp__cap'), bpNum = $('.bp__num');
  let bpCur = -1;
  function setStep(i) {
    if (i === bpCur) return; bpCur = i; KH.bp.step = i;
    [bpSteps, bpCaps].forEach(list => list.forEach((el, k) => el.classList.toggle('on', k === i)));
    bpNum.textContent = '0' + (i + 1);
  }
  setStep(0);

  if (!hasGsap) {
    $$('[data-reveal]').forEach(el => { el.style.opacity = 1; el.style.transform = 'none'; });
    words.forEach(w => w.style.opacity = 1);
    return;
  }

  buildScene();
  ScrollTrigger.addEventListener('refreshInit', buildScene);
  const mm = gsap.matchMedia();
  const vh = () => window.innerHeight;
  const vw = () => window.innerWidth;

  /* ================= DOVES ================= */
  // dove flights are tweens inside scrubbed timelines; scaleX < 0 = flying left
  function doveFlight(tl, el, at, dur, from, to, fade = [.18, .25]) {
    gsap.set(el, { xPercent: -50, yPercent: -50 });
    tl.fromTo(el, { x: from.x, y: from.y, scaleX: from.s * (to.x() < from.x() ? -1 : 1), scaleY: from.s, rotation: from.r || 0 },
      { x: to.x, y: to.y, scaleX: () => to.s * (to.x() < from.x() ? -1 : 1), scaleY: to.s, rotation: to.r || 0, duration: dur, ease: to.ease || 'power1.in', immediateRender: false }, at)
      .fromTo(el, { opacity: 0 }, { opacity: 1, duration: dur * fade[0], ease: 'none', immediateRender: false }, at)
      .to(el, { opacity: 0, duration: dur * fade[1], ease: 'none' }, at + dur * (1 - fade[1]));
  }
  const fx = v => () => v * vw(), fy = v => () => v * vh();

  /* ================= 1 · PORTAL ================= */
  // hero layout frame: the approved 1890x950 composition, scaled to the window
  const heroLayout = () => {
    const W = innerWidth, H = innerHeight, r = doc.style;
    const k = Math.min(W / 1890, H / 950, 1.12);
    r.setProperty('--k', k.toFixed(4));
    r.setProperty('--sx', Math.max(0, (W - 1890 * k) / 2).toFixed(1) + 'px');
    r.setProperty('--sy', Math.max(0, (H - 950 * k) / 2).toFixed(1) + 'px');
    // if the trust row would fall off a short laptop screen, drop it rather than crowd the buttons
    const tr = $('.portal .trust'), cta = $('.portal .hero__ctas');
    if (tr && cta && !isMob()) {
      tr.classList.remove('is-hidden');
      const ci = $('.portal__copyin');
      const ctaBottom = $('.portal__copy').getBoundingClientRect().top + ci.offsetTop + cta.offsetTop + cta.offsetHeight;
      if (window.scrollY < 5 && ctaBottom > tr.offsetTop - 10) tr.classList.add('is-hidden');
    }
    if (isMob()) {
      const ci = $('.portal__copyin'), ct = $('.portal .hero__ctas');
      if (ci && ct) {
        let y = 0, el = ct; while (el && el !== ci) { y += el.offsetTop; el = el.offsetParent; }
        const base = ci.offsetTop + (ci.offsetParent ? ci.offsetParent.offsetTop : 0);
        r.setProperty('--mtop', Math.round(base + y + ct.offsetHeight + 44) + 'px');
      }
    }
  };
  heroLayout();
  addEventListener('resize', heroLayout);
  if (document.fonts) document.fonts.ready.then(() => { heroLayout(); if (hasGsap) ScrollTrigger.refresh(); });
  const pin = $('.portal__pin'), zoom = $('.portal__zoom'), navEl = $('#nav');
  const OX = .5615, OY = .4481, IR = 371 / 2000;
  const zoomTarget = (z, host) => {
    const hx = z.offsetLeft + z.offsetWidth * OX, hy = z.offsetTop + z.offsetHeight * OY;
    return { x: host.clientWidth / 2 - hx, y: host.clientHeight / 2 - hy, s: Math.hypot(host.clientWidth, host.clientHeight) / 2 / (z.offsetWidth * IR) * 1.16, hx, hy };
  };
  // intro
  const heroIntro = () => {
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    tl.fromTo('.portal__zoom .zoom-in', { scale: .4, rotation: -14, autoAlpha: 0 }, { scale: 1, rotation: 0, autoAlpha: 1, duration: reduced ? .01 : 1.8, ease: 'elastic.out(1,.62)' }, 0)
      .from('.portal .zoom__sun', { scale: 0, duration: 1.2 }, .3)
      .from('.portal .hero__title .w', { yPercent: 115, duration: 1.3, stagger: .08 }, .15)
      .from('.portal [data-hero-in]', { y: 24, opacity: 0, duration: 1.1, stagger: .1 }, .45)
      // the underline is written like a pen stroke: a long sweep, a breath, then the shorter second pass
      .fromTo('.scrib--hero path', { strokeDashoffset: 1, autoAlpha: 0 }, { autoAlpha: 1, duration: .01 }, .95)
      .fromTo('.scrib--hero .scrib__a', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: reduced ? .01 : .95, ease: 'sine.inOut' }, .95)
      .fromTo('.scrib--hero .scrib__b', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: reduced ? .01 : .7, ease: 'sine.inOut' }, 2.02)
      .from('.note--hero > *', { opacity: 0, scale: .6, rotation: -14, duration: .9, ease: 'back.out(2)', stagger: .12 }, 1.3);
  };
  Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), new Promise(r => setTimeout(r, 1200))]).then(heroIntro);

  // the tear reveal is the only part tied to the scroll; once the scene is open it plays on its own,
  // and the pin is short so a visitor who keeps scrolling simply moves on to the next section
  const portalLen = () => Math.round(vh() * (isMob() ? .8 : .95));
  const pdoves = $$('.flock--portal .dove');
  // two extra doves for the calm glide across the sky (the five above burst out of the hole)
  const glideDoves = [0, 1].map(() => { const d = pdoves[1].cloneNode(true); $('.flock--scene').appendChild(d); return d; });

  const sceneTl = gsap.timeline({ paused: true, defaults: { ease: 'power2.out' } });   // the words, the film and the buttons
  const landTl = gsap.timeline({ paused: true, defaults: { ease: 'power2.out' } });    // the walk across the hills
  const wk = { p: 0 };
  sceneTl
    .fromTo('.scene__text > .eyebrow, .scene__text > .belief', { y: 50, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .9 }, 0)
    .fromTo(words, { opacity: .28 }, { opacity: 1, duration: .25, stagger: reduced ? 0 : 1.3 / Math.max(1, words.length), ease: 'power1.out' }, .3)
    .fromTo('.film', { y: 90, rotation: -2.5, scale: .94, autoAlpha: 0 }, { y: 0, rotation: 0, scale: 1, autoAlpha: 1, duration: 1.1, ease: 'back.out(1.3)' }, .35)
    .fromTo('.scene__ctas', { y: 26, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .8 }, .8)
    .fromTo('.cloud--a', { x: 0 }, { x: 120, duration: 16, ease: 'none' }, 0)
    .fromTo('.cloud--b', { x: 0 }, { x: -80, duration: 16, ease: 'none' }, 0);
  landTl
    .fromTo(['.scene__rocks', '.scene__stones'], { autoAlpha: 0, yPercent: 12 }, { autoAlpha: 1, yPercent: 0, duration: .8, stagger: .12 }, 0)
    .fromTo('.pillars', { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: .9 }, .3)
    .fromTo('.walker--scene', { autoAlpha: 0 }, { autoAlpha: 1, duration: .4 }, 0)
    .fromTo(wk, { p: 0 }, { p: 1, duration: reduced ? .01 : 4.3, ease: 'none', onUpdate: () => placeWalker(wk.p) }, 0)
    .fromTo('.scene__svg--far', { x: 0 }, { x: -30, duration: 4.3, ease: 'none' }, 0);
  if (!reduced) {
    doveFlight(sceneTl, glideDoves[0], 1.2, 9, { x: fx(-.08), y: fy(.2), s: .5 }, { x: fx(1.1), y: fy(.12), s: .62, ease: 'none' }, [.08, .08]);
    doveFlight(sceneTl, glideDoves[1], 2.4, 8.5, { x: fx(-.1), y: fy(.27), s: .38 }, { x: fx(1.08), y: fy(.17), s: .46, ease: 'none' }, [.08, .08]);
  }
  // the red welcome inside the tear: plays on its own once the paper has opened
  const welTl = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } });
  welTl
    .fromTo('.welc__eb', { y: 20, autoAlpha: 0, rotation: -8 }, { y: 0, autoAlpha: 1, rotation: -2.2, duration: .8, ease: 'back.out(2)' }, 0)
    .fromTo('.welc__l', { y: 60, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1, stagger: .14 }, 0)
    .fromTo('.welc__tear', { scale: .18, rotation: -14, autoAlpha: 0 }, { scale: 1, rotation: 0, autoAlpha: 1, duration: 1, ease: 'back.out(1.3)' }, .15)
    .fromTo('.welc .welc__ppl', { yPercent: 55 }, { yPercent: 0, duration: 1.1, ease: 'back.out(1.35)' }, .75)
    .fromTo('.welc .welc__body > *', { y: 26, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .8, stagger: .1 }, .45)
    .fromTo('.welc .welc__sun', { scale: 0 }, { scale: 1, duration: .9, ease: 'back.out(1.6)' }, .7)
    .fromTo('.welc .welc__store', { y: 160, scale: .6, rotation: -7, autoAlpha: 0 }, { y: 0, scale: 1, rotation: 0, autoAlpha: 1, duration: 1.1, ease: 'back.out(1.5)' }, .85);
  if (reduced) welTl.progress(1);
  let sceneOn = false, dvOn = false;
  const dvTl = gsap.timeline({ paused: true });
  const welcEl = $('.welc'); if (welcEl) welcEl.style.visibility = 'hidden';
  const ptl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: {
    trigger: '.portal', start: 'top top', end: () => '+=' + portalLen(), pin: true, scrub: .6, invalidateOnRefresh: true,
    onUpdate: self => {
      const p = self.progress;
      navEl && navEl.classList.toggle('nav--word', p > .08);
      // back at rest: let the browser repaint the paper crisp at normal size (fixes tiles missing on 5K iMacs)
      if (zoom) zoom.style.willChange = p < .004 ? 'auto' : 'transform';
    }
  } });
  // play the welcome only once the paper has visibly cleared, so the team pops out where you can see it.
  // Driven by what's on screen (the scrubbed timeline, which trails a fast phone flick), not by the raw scroll,
  // and ignored while ScrollTrigger re-measures the page (a refresh can briefly report the top and replay it).
  let refreshing = false;
  ScrollTrigger.addEventListener('refreshInit', () => { refreshing = true; });
  ScrollTrigger.addEventListener('refresh', () => { requestAnimationFrame(() => { refreshing = false; }); });
  // keep the red welcome inside the hole: a circle that grows with the zoom, always smaller than the paper sheet
  const clipInside = () => {
    if (!welcEl || !zoom) return;
    if (gsap.getProperty(zoom, 'autoAlpha') === 0 || reduced) { welcEl.style.clipPath = ''; return; }
    const s = gsap.getProperty(zoom, 'scale'), x = gsap.getProperty(zoom, 'x'), y = gsap.getProperty(zoom, 'y');
    const cx = zoom.offsetLeft + zoom.offsetWidth * OX + x, cy = zoom.offsetTop + zoom.offsetHeight * OY + y;
    const r = zoom.offsetWidth * .3 * s;
    if (r > Math.hypot(pin.clientWidth, pin.clientHeight) * 1.05) { welcEl.style.clipPath = ''; return; }
    // the welcome itself is scaled about its centre (1.35 -> 1), so map the circle into its own space
    const si = gsap.getProperty(welcEl, 'scale') || 1, mx = welcEl.offsetWidth / 2, my = welcEl.offsetHeight / 2;
    const lx = mx + (cx - mx) / si, ly = my + (cy - my) / si;
    welcEl.style.clipPath = `circle(${(r / si).toFixed(1)}px at ${lx.toFixed(1)}px ${ly.toFixed(1)}px)`;
  };
  clipInside();
  ScrollTrigger.addEventListener('refresh', clipInside);
  ptl.eventCallback('onUpdate', () => {
    clipInside();
    // the red welcome is shown only from the moment the mouth starts to fade (judged by what's on screen)
    if (welcEl) welcEl.style.visibility = ptl.time() > .19 ? '' : 'hidden';
    if (refreshing || reduced) return;
    const v = ptl.time();
    // the doves burst out once, on their own clock, however slowly or quickly the page is scrolled
    if (v > .17 && !dvOn) { dvOn = true; dvTl.restart(); } else if (v < .08 && dvOn) { dvOn = false; dvTl.pause(0); }
    if (v > .33 && !sceneOn) { sceneOn = true; welTl.timeScale(1); welTl.progress() > 0 ? welTl.play() : welTl.restart(); }
    // scrolling back toward the hero: the team ducks back into its tear before the paper returns, so the mouth
    // never fades in over the team photo (that cross-fade was the flicker); a hard reset backs it up on a fast flick
    else if (v < .315 && sceneOn) { sceneOn = false; welTl.timeScale(2.6).reverse(); }
    if (v < .27 && !sceneOn && welTl.progress() > 0) welTl.pause(0);
  });
  welTl.pause(0);
  // (old 0..0.4 reveal timing kept as is, so the tear feels identical)
  ptl.to(['.portal__copyin', '.note--hero', '.portal .trust'], { y: -90, autoAlpha: 0, duration: .12, ease: 'power2.in' }, .01)
     .to('.portal .hero__tag, .portal .hero__scroll', { autoAlpha: 0, duration: .05 }, 0)
     .to(zoom, reduced ? { autoAlpha: 0, duration: .25 } : { x: () => zoomTarget(zoom, pin).x, y: () => zoomTarget(zoom, pin).y, scale: () => zoomTarget(zoom, pin).s, ease: 'power3.in', duration: .3 }, .05)
     .to('.portal .mouth', { autoAlpha: 0, duration: .07 }, .2)
     .to('.portal__grain', { autoAlpha: 0, duration: .12 }, .2)
     .set(zoom, { autoAlpha: 0 }, .36)
     .fromTo('.inside', { scale: 1.35 }, { scale: 1, duration: .34, ease: 'power2.out' }, .06)
     .to({}, { duration: .01 }, .4);   // the pin lets go as soon as the paper has opened

  // doves burst out of the hole toward the camera as the tear opens
  if (!reduced) {
    const cx = fx(.5), cy = fy(.5);
    const out = [[-.62, -.42, 2.6], [-.3, -.62, 2.1], [.12, -.66, 2.4], [.66, -.36, 2.8], [.58, .1, 2.2]];
    pdoves.forEach((d, i) => doveFlight(dvTl, d, i * .1, 1.5, { x: cx, y: cy, s: .12 }, { x: fx(.5 + out[i][0]), y: fy(.5 + out[i][1]), s: out[i][2], ease: 'power2.in' }, [.2, .3]));
  }

  /* ================= 1c · BELIEF landscape: layers rise as it arrives, then it plays on its own ================= */
  gsap.timeline({ scrollTrigger: { trigger: '.scene__land', start: '35% bottom', end: '75% bottom', scrub: .6 } })
    .fromTo('.believe .lyr--ridge', { y: 60 }, { y: 0, ease: 'power2.out' }, 0)
    .fromTo('.believe .lyr--mesa', { y: 110 }, { y: 0, ease: 'power2.out' }, 0)
    .fromTo('.believe .lyr--hill', { y: 170 }, { y: 0, ease: 'power2.out' }, 0);
  ScrollTrigger.create({ trigger: '.believe', start: 'top 55%', onEnter: () => sceneTl.restart(), onLeaveBack: () => sceneTl.pause(0) });
  ScrollTrigger.create({ trigger: '.scene__land', start: '58% bottom', onEnter: () => landTl.restart(), onLeaveBack: () => landTl.pause(0) });

  // phones: the rest of the welcome copy + storefront, just below the tear
  if ($('.welx')) gsap.timeline({ scrollTrigger: { trigger: '.welx', start: 'top 85%', toggleActions: 'play none none none' }, defaults: { ease: 'power3.out' } })
    .fromTo('.welx__body > *', { y: 26, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .8, stagger: .1 }, 0)
    .fromTo('.welx .welc__sun', { scale: 0 }, { scale: 1, duration: .9, ease: 'back.out(1.6)' }, .3)
    .fromTo('.welx .welc__store', { y: 140, scale: .6, rotation: -7, autoAlpha: 0 }, { y: 0, scale: 1, rotation: 0, autoAlpha: 1, duration: 1.1, ease: 'back.out(1.5)' }, .45);

  // "Scroll to tear in" lands just after the tear has opened onto the welcome
  const hs = $('.hero__scroll');
  if (hs) hs.addEventListener('click', e => { e.preventDefault(); const st = ptl.scrollTrigger; const y = st.start + (st.end - st.start) * 1; if (lenis) lenis.scrollTo(y, { duration: 1.8 }); else window.scrollTo({ top: y, behavior: 'smooth' }); });

  // the dock slides in once the tear has opened, and tucks away at the contact form
  if (dock) ScrollTrigger.create({ start: () => { const st = ptl.scrollTrigger; return st.start + (st.end - st.start) * .9; }, endTrigger: '#contact', end: 'top 60%',
    onToggle: s => { dock.classList.toggle('show', s.isActive); if (!s.isActive) { dock.classList.remove('on'); $('.dock-t', dock).setAttribute('aria-expanded', false); } } });

  /* ================= 2 · WHAT WE DO: a turning wheel of cards. Scroll-in: big + fast, then it shrinks and settles.
     Click any card: it turns to the front, then flips over (180deg) while growing to reveal the answers on its back. ================= */
  (() => {
    const wheel = $('.wheel'); if (!wheel) return;
    const stage = $('.wheel__stage', wheel), rot = $('.wheel__rot', stage), real = $$('.wcard', stage), tabs = $$('.wheel__tab', wheel);
    const ring = $('.wheel__ring circle', stage), cursor = $('.wheel__cursor', stage);
    // a short list is repeated around the wheel so it always looks full; the copies are hidden from screen readers and the keyboard
    const M = real.length, cards = real.slice();
    while (cards.length < 6) real.forEach(c => {
      const k = c.cloneNode(true); k.dataset.i = cards.length; k.setAttribute('aria-hidden', 'true'); k.removeAttribute('aria-labelledby');
      $$('[id]', k).forEach(el => el.removeAttribute('id')); $$('button,a', k).forEach(el => { el.tabIndex = -1; });
      rot.appendChild(k); cards.push(k);
    });
    const N = cards.length, mod = (a, n) => ((a % n) + n) % n;
    const G = { p: 0, R: 1000, step: 21, spread: 500, top: 70, ch: 500, cur: 0, intro: reduced ? 1 : 0 };
    let target = null, hover = false, drag = null, vel = 0, hold = 0, inView = false, open = false, last = performance.now();
    const SPEED = .11;                      // cards per second: a slow, calm turn
    function layout() {
      const W = stage.clientWidth, mob = W < 761, card = cards[0];
      G.ch = card.offsetHeight;
      G.step = mob ? 22 : 21;
      G.spread = mob ? W * .97 : Math.min(W * .42, card.offsetWidth * 1.72);   // distance between neighbouring card centres
      G.R = G.spread / Math.sin(G.step * Math.PI / 180);
      G.top = mob ? 34 : 64;
      stage.style.setProperty('--wtop', G.top + 'px');
      stage.style.setProperty('--rot-oy', (G.top + G.ch / 2) + 'px');
      stage.style.height = Math.round(G.top + G.ch + (mob ? 64 : 96)) + 'px';
      const svg = ring.ownerSVGElement; svg.setAttribute('viewBox', `0 0 ${W} ${stage.clientHeight}`);
      ring.setAttribute('cx', W / 2); ring.setAttribute('cy', G.top + G.ch / 2 + G.R); ring.setAttribute('r', G.R);
      render();
    }
    function render() {
      // scroll-in intro: the wheel starts big and a few cards "behind", and spins forward into place as you scroll
      const e = 1 - Math.pow(1 - G.intro, 3);
      const p = G.p - (1 - e) * 3.4;
      rot.style.transform = e < 1 ? `scale(${(1 + (1 - e) * 1.25).toFixed(4)})` : '';
      rot.style.opacity = Math.min(1, G.intro * 3.5).toFixed(3);
      let best = 0, bd = 99;
      cards.forEach((c, i) => {
        const d = mod(i - p + N / 2, N) - N / 2, a = d * G.step, r = a * Math.PI / 180;
        const vis = Math.abs(d) < 2.7;
        c.style.transform = `translate3d(${(G.R * Math.sin(r)).toFixed(1)}px,${(G.R * (1 - Math.cos(r))).toFixed(1)}px,0) rotate(${a.toFixed(2)}deg)`;
        c.style.visibility = vis ? 'visible' : 'hidden';
        c.style.zIndex = 20 - Math.round(Math.abs(d) * 4);
        if (Math.abs(d) < bd) { bd = Math.abs(d); best = i; }
        if (vis && !reduced) $$('[data-depth]', c).forEach(el => { el.style.translate = `${(-d * +el.dataset.depth * 30).toFixed(1)}px 0`; });
      });
      if (best !== G.cur || !tabs[best % M].classList.contains('on')) tabs.forEach((t, i) => t.classList.toggle('on', i === best % M));
      G.cur = best;
    }
    const goTo = i => { const d = mod(i - G.p + N / 2, N) - N / 2; target = G.p + d; vel = 0; hold = performance.now() + 3500; };
    const goKind = i => { let b = i, bd = 99; for (let k = i; k < N; k += M) { const d = Math.abs(mod(k - G.p + N / 2, N) - N / 2); if (d < bd) { bd = d; b = k; } } goTo(b); };   // nearest copy of a service
    const nudge = dir => { const base = target !== null ? target : Math.round(G.p); target = base + dir; vel = 0; hold = performance.now() + 3500; };
    $('.wheel__arrow--prev', stage).addEventListener('click', () => nudge(-1));
    $('.wheel__arrow--next', stage).addEventListener('click', () => nudge(1));
    tabs.forEach((t, i) => t.addEventListener('click', () => goKind(i)));
    cards.forEach(c => {
      c.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hover = true; });
      c.addEventListener('pointerleave', () => { hover = false; });
    });
    // drag (mouse or touch); a click/tap anywhere on a card opens it
    stage.addEventListener('pointerdown', e => {
      if (e.button !== 0 || e.target.closest('.wheel__arrow')) return;
      drag = { x0: e.clientX, y0: e.clientY, p0: G.p, lx: e.clientX, lt: performance.now(), v: 0, moved: false, id: e.pointerId, card: e.target.closest('.wcard') };
      target = null; vel = 0;
    });
    addEventListener('pointermove', e => {
      if (cursor && e.pointerType === 'mouse') {
        const r = stage.getBoundingClientRect(), inside = e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom;
        cursor.classList.toggle('on', inside && !e.target.closest('.wheel__arrow') && !open);
        if (inside) cursor.style.translate = `${e.clientX - r.left}px ${e.clientY - r.top}px`;
      }
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x0;
      if (!drag.moved) {
        if (Math.abs(dx) < 7) return;
        if (Math.abs(e.clientY - drag.y0) > Math.abs(dx)) { drag = null; return; }   // vertical swipe: let the page scroll
        drag.moved = true; stage.classList.add('is-drag'); try { stage.setPointerCapture(e.pointerId); } catch (_) {}
      }
      const now = performance.now(), dt = Math.max(1, now - drag.lt);
      drag.v = drag.v * .6 + ((e.clientX - drag.lx) / dt) * .4; drag.lx = e.clientX; drag.lt = now;
      G.p = drag.p0 - dx / G.spread;
    });
    const endDrag = () => {
      if (!drag) return;
      if (drag.moved) { vel = Math.max(-4, Math.min(4, -drag.v * 1000 / G.spread)); hold = performance.now() + 3000; }
      else if (drag.card) openCard(+drag.card.dataset.i);
      drag = null; stage.classList.remove('is-drag');
    };
    addEventListener('pointerup', endDrag); addEventListener('pointercancel', () => { drag = null; stage.classList.remove('is-drag'); });
    stage.addEventListener('pointerleave', () => cursor && cursor.classList.remove('on'));
    stage.addEventListener('dragstart', e => e.preventDefault());
    // keyboard: the Questions, answered button (Enter/Space) opens its card; focusing a side card turns it to the front
    stage.addEventListener('click', e => { const b = e.target.closest('.wcard__qa'); if (b && e.detail === 0) openCard(+b.dataset.qa); });
    stage.addEventListener('focusin', e => { const c = e.target.closest('.wcard'); if (c && +c.dataset.i !== G.cur) goTo(+c.dataset.i); hold = performance.now() + 6000; });
    new IntersectionObserver(es => { inView = es[0].isIntersecting; }, { rootMargin: '120px' }).observe(stage);
    if (hasGsap && !reduced) ScrollTrigger.create({ trigger: stage, start: 'top 98%', end: 'top 32%', scrub: .5, onUpdate: s => { G.intro = s.progress; } , onRefresh: s => { G.intro = s.progress; } });
    const tick = now => {
      requestAnimationFrame(tick);
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      if (!inView) return;
      if (drag) { /* position follows the pointer */ }
      else if (target !== null) { G.p += (target - G.p) * Math.min(1, dt * 5.5); if (Math.abs(target - G.p) < .0008) { G.p = target; target = null; } }
      else if (vel) { G.p += vel * dt; vel *= Math.pow(.035, dt); if (Math.abs(vel) < .12) { vel = 0; target = Math.round(G.p); } }
      else if (!reduced && !hover && !open && now > hold) G.p += SPEED * dt * (1 + (1 - G.intro) * 2.5);   // a touch quicker while it arrives
      render();
    };
    layout(); requestAnimationFrame(tick);
    addEventListener('resize', layout);
    if (document.fonts) document.fonts.ready.then(layout);

    // ---- the card flip ----
    const flip = $('.flip'); document.body.appendChild(flip);   // above every section's stacking
    const fcard = $('.flip__card', flip), front = $('.flip__front', flip), back = $('.flip__back', flip), body = $('.qa__body', back), bg = $('.flip__bg', flip);
    let ftl = null, srcCard = null, lastFocus = null;
    function openCard(i) {
      if (open) return;
      open = true; hold = Infinity;
      const needTurn = i !== G.cur || Math.abs(G.p - Math.round(G.p)) > .01;
      if (needTurn) goTo(i);
      setTimeout(() => doFlip(i), needTurn ? 760 : 0);
    }
    function doFlip(i) {
      srcCard = cards[i]; lastFocus = document.activeElement;
      const inn = $('.wcard__in', srcCard), r = inn.getBoundingClientRect();
      const cw = inn.offsetWidth, ch = inn.offsetHeight;
      const VW = innerWidth, VH = innerHeight, mob = VW < 761;
      // finish size: same shape as the card for the spin, then it grows taller for the answers
      const fw = Math.min(mob ? VW - 28 : 600, (VH - 48) * .7), fh = fw / .7, tallH = Math.min(VH - (mob ? 28 : 48), Math.max(fh, mob ? VH - 28 : 880));
      const fl = (VW - fw) / 2, ft = (VH - fh) / 2;
      Object.assign(fcard.style, { left: fl + 'px', top: ft + 'px', width: fw + 'px', height: fh + 'px' });
      // front face: the real card, laid out at its own size and scaled up to the face
      front.innerHTML = ''; const fin = inn.cloneNode(true); fin.style.cssText = `width:${cw}px;height:${ch}px;transform:scale(${fw / cw});transition:none`;
      fin.className = 'wcard__in'; const wrap = document.createElement('div'); wrap.className = srcCard.className.replace('wcard ', 'wcard wcard--flip '); wrap.style.cssText = 'position:absolute;inset:0;transform:none;visibility:visible;margin:0;width:auto;left:0;top:0'; wrap.appendChild(fin); front.appendChild(wrap);
      $$('[data-depth]', fin).forEach(el => el.style.translate = '');
      body.innerHTML = ''; body.appendChild($('#qa-' + (i % M)).content.cloneNode(true)); back.scrollTop = 0;
      flip.hidden = false; if (lenis) lenis.stop(); cursor && cursor.classList.remove('on');
      srcCard.style.opacity = '0';
      const sx = r.left + r.width / 2 - (fl + fw / 2), sy = r.top + r.height / 2 - (ft + fh / 2), s0 = r.width / fw;
      ftl = gsap.timeline({ defaults: { ease: 'power3.inOut' } })
        .set(fcard, { x: sx, y: sy, scale: s0, rotationY: 0 })
        .to(bg, { opacity: 1, duration: .7, ease: 'sine.inOut' }, 0)
        .to(fcard, { x: 0, y: 0, scale: 1, rotationY: 180, duration: 1.1, ease: 'power2.inOut' }, 0)
        .to(fcard, { height: tallH, top: (VH - tallH) / 2, duration: .55, ease: 'power2.inOut' }, .85)
        .add(() => { const f = $('.qa__x', back); f && f.focus({ preventScroll: true }); });
    }
    function closeCard() {
      if (!ftl || !open) return;
      ftl.timeScale(1.25).reverse();
      ftl.eventCallback('onReverseComplete', () => {
        flip.hidden = true; srcCard.style.opacity = ''; front.innerHTML = ''; body.innerHTML = '';
        open = false; hold = performance.now() + 1500; if (lenis) lenis.start(); ftl = null;
        if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
      });
    }
    flip.addEventListener('click', e => { if (e.target === bg || e.target.closest('.qa__x, .qa__back')) closeCard(); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && open) closeCard(); });

    // entrance + gentle bob on the collage pieces
    if (hasGsap && !reduced) {
      $$('.wcard .svc__front, .wcard .svc__pop, .wcard .svc__cloud, .wcard .svc__moon').forEach((el, i) => gsap.to(el, { y: -8 - (i % 3) * 3, rotation: i % 2 ? 2.4 : -2.4, duration: 2.6 + (i % 4) * .45, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: (i % 6) * .35 }));
    }
  })();

  /* ================= 3 · TREATMENTS ================= */
  ScrollTrigger.batch('[data-reveal]', { start: 'top 88%', once: true, onEnter: els => gsap.to(els, { opacity: 1, y: 0, duration: 1.1, stagger: .12, ease: 'expo.out', overwrite: true }) });
  $$('.sec-head, .fees__head, .persp__head, .dr__copy, .contact__copy').forEach(h => {
    gsap.from(h.querySelectorAll('.eyebrow, .h2, .lede, .dr__sub, .dr__quote'), { y: 30, opacity: 0, duration: 1.1, stagger: .09, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 82%' } });
  });
  if (!reduced) {
    $$('.card__pop, [data-float], .visit__hello, .contact__phone').forEach((el, i) => gsap.to(el, { y: -10 - (i % 3) * 3, rotation: i % 2 ? 2.2 : -2.2, duration: 3.2 + (i % 4) * .5, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: i * .3 }));
    $$('.card__pop').forEach(el => gsap.from(el, { scale: .4, opacity: 0, rotation: -14, duration: 1.3, ease: 'back.out(1.6)', scrollTrigger: { trigger: el.parentElement, start: 'top 80%' } }));
  }

  /* ================= 4 · BLUEPRINT ================= */
  /* The section never holds the scroll. When it arrives the light winds round the tooth and the collage pops up by itself;
     choosing a step washes the whole section in that step's colour, spins the tooth and draws a new ribbon of light. */
  const bpEl = $('.bp'), center = $('.bp__center'), pcs = $$('.bp__pc'), bits = $$('.bp__bit:not(.bp__bit2)'), bits2 = $$('.bp__bit2'), wash = $('.bp__wash');
  const BPC = ['#243254', '#0E6F78', '#C9252D'], rushDir = [[-1, .7], [1, -.8], [1, .9]], pcRot = [-7, 6, -4];
  const toC = el => ({ x: center.clientWidth / 2 - (el.offsetLeft + el.offsetWidth / 2), y: center.clientHeight / 2 - (el.offsetTop + el.offsetHeight / 2) });
  let bpOn = false, bpTurn = 0, washing = null;
  const bpShow = (i, wait = 0) => {
    const set = [bits[i], bits2[i]], c = toC(pcs[i]), q = reduced ? .01 : 1; gsap.killTweensOf([pcs[i], ...set]);
    gsap.fromTo(pcs[i], { x: c.x, y: c.y, scale: .15, rotation: pcRot[i] * 4, opacity: 0 }, { x: 0, y: 0, scale: 1, rotation: pcRot[i], opacity: 1, duration: 1.05 * q, delay: (.25 + wait) * q, ease: 'back.out(1.25)' });
    set.forEach((b, k) => { const d = toC(b); gsap.fromTo(b, { x: d.x * .7, y: d.y * .7, scale: .2, rotation: k ? 20 : -20, opacity: 0 }, { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1, duration: .95 * q, delay: (.5 + k * .28 + wait) * q, ease: 'back.out(1.5)' }); });
  };
  const bpHide = (i, fast) => {
    const all = [pcs[i], bits[i], bits2[i]]; gsap.killTweensOf(all); if (fast || reduced) return gsap.set(all, { opacity: 0 });
    gsap.to(pcs[i], { x: rushDir[i][0] * vw() * .16, y: rushDir[i][1] * vh() * .3, scale: 1.7, rotation: pcRot[i] * 4, opacity: 0, duration: .5, ease: 'power2.in' });
    gsap.to([bits[i], bits2[i]], { scale: 1.5, y: -vh() * .16, opacity: 0, duration: .42, stagger: .05, ease: 'power2.in' });
  };
  const ribbon = again => {   // unwind the old light, change its colour, wind the new one on
    gsap.killTweensOf(KH.bp, 'p'); if (reduced) { KH.bp.glow = bpCur; KH.bp.p = 1; return; }
    if (again) gsap.to(KH.bp, { p: 0, duration: .42, ease: 'power2.in', onComplete: () => { KH.bp.glow = bpCur; } }); else { KH.bp.p = 0; KH.bp.glow = bpCur; }
    gsap.to(KH.bp, { p: 1, duration: 2.9, delay: again ? .5 : .25, ease: 'power1.inOut', overwrite: false });
  };
  function goStep(i) {
    const old = bpCur; setStep(i); bpEl.dataset.s = i;
    if (!bpOn) { bpEl.dataset.bg = i; return; }
    if (old !== i) {
      bpHide(old);
      const t = $('.bp__tooth').getBoundingClientRect(), b = $('.bp__sky').getBoundingClientRect(), x = t.left + t.width / 2 - b.left, y = t.top + t.height / 2 - b.top, R = Math.hypot(Math.max(x, b.width - x), Math.max(y, b.height - y)) + 20;
      if (washing) { gsap.killTweensOf(washing); bpEl.dataset.bg = old; } wash.style.background = BPC[i];
      const o = washing = { r: 0 };
      { const r = bpEl.getBoundingClientRect(); if (r.top <= 40 && r.bottom > 40) { navBg = BPC[i]; nav.style.setProperty('--navbg', BPC[i]); } }
      gsap.set(wash, { autoAlpha: 1, clipPath: `circle(0px at ${x}px ${y}px)` });
      gsap.to(o, { r: R, duration: reduced ? .01 : .95, ease: 'power2.inOut', onUpdate: () => { wash.style.clipPath = `circle(${o.r.toFixed(1)}px at ${x.toFixed(1)}px ${y.toFixed(1)}px)`; }, onComplete: () => { washing = null; bpEl.dataset.bg = i; requestAnimationFrame(() => { gsap.set(wash, { autoAlpha: 0 }); navTheme(); }); } });
      gsap.fromTo('.bp__disc', { scale: .82 }, { scale: 1, duration: 1.1, ease: 'elastic.out(1,.6)' });
    } else bpHide(i, true);
    if (!reduced) { bpTurn += Math.PI * 2 * (i < old ? -1 : 1); gsap.to(KH.bp, { turn: bpTurn, duration: 1.9, ease: 'power2.inOut', overwrite: 'auto' }); }
    bpShow(i, .1); ribbon(true);
  }
  $$('.bp__steps button').forEach(b => b.addEventListener('click', () => goStep(+b.dataset.step)));
  ScrollTrigger.create({ trigger: '.bp', start: 'top 38%', end: 'bottom top',
    onEnter: () => { bpOn = true; gsap.fromTo('.bp__disc', { scale: .55 }, { scale: 1, duration: reduced ? .01 : 1.2, ease: 'back.out(1.5)' }); bpShow(bpCur, .2); ribbon(false); },
    onLeaveBack: () => { bpOn = false; gsap.killTweensOf(KH.bp); KH.bp.p = 0; bpHide(bpCur, true); } });
  if (!reduced) {
    const idle = { scrollTrigger: { trigger: '.bp', start: 'top bottom', end: 'bottom top', toggleActions: 'play pause resume pause' }, repeat: -1, ease: 'none' };
    gsap.to('.bp__disc', { rotation: 360, duration: 80, ...idle }); gsap.to('.bp__ring', { rotation: -360, duration: 110, ...idle, scrollTrigger: { ...idle.scrollTrigger } });
    gsap.to('.bp__cloud--a', { x: () => vw() * .12, duration: 14, yoyo: true, repeat: -1, ease: 'sine.inOut' }); gsap.to('.bp__cloud--b', { x: () => -vw() * .1, duration: 17, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  }
  if (!reduced) gsap.to('.bp__spark', { rotation: 90, scale: .7, duration: 2.6, yoyo: true, repeat: -1, ease: 'sine.inOut' });

  /* ---- still-image twin of the travelling 3D tooth, for browsers where the 3D view can't run (or before it loads) ---- */
  (() => {
    const care = $('.care'), bp = $('.bp'), host = $('.bp__tooth');
    if (!care || !bp || !host) return;
    const layer = document.createElement('div');
    layer.className = 'toothfx toothfx--still'; layer.setAttribute('aria-hidden', 'true');
    layer.innerHTML = '<img src="img/tooth-still.webp" alt="" width="800" height="800"><span class="tspin"><span class="tspin__b"></span></span>';
    const img = layer.firstChild, spin = layer.lastChild, hostSpin = $('.bp__spin', host);
    let acc = 0, lastT = 0, waitT = 0;
    const pos = f => `${(f % 12) / 11 * 100}% ${Math.floor(f / 12) / 5 * 100}%`;
    // two stacked frames cross-faded by the fractional angle, so 72 frames read as a smooth turn
    const setFrame = (el, ang) => {
      const n = 72, x = ((ang / (Math.PI * 2) * n) % n + n) % n, f0 = Math.floor(x), f1 = (f0 + 1) % n, k = x - f0;
      el.style.backgroundPosition = pos(f0);
      const b = el.firstChild; if (b) { b.style.backgroundPosition = pos(f1); b.style.opacity = k.toFixed(3); }
    };
    const anchor = bp.parentElement && bp.parentElement.classList.contains('pin-spacer') ? bp.parentElement : bp;
    anchor.after(layer);
    const clamp01 = v => Math.max(0, Math.min(1, v)), lerp = (a, b, k) => a + (b - a) * k;
    const ease = v => v < .5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2;
    const careRect = () => {
      const W = innerWidth, H = innerHeight;
      if (isMob()) { const S = Math.min(W * 1.5, H * 1.05); return { l: W * .5 - S / 2, t: H * .52 - S / 2, s: S }; }
      const S = Math.min(H * 1.08, W * .62); return { l: W * .73 - S / 2, t: H * .4 - S / 2, s: S };
    };
    let shown = false;
    const hide = () => { if (shown) { layer.style.visibility = 'hidden'; host.classList.remove('fx-travel'); shown = false; } };
    gsap.ticker.add(time => {
      const dt = Math.min(.05, time - lastT); lastT = time;
      const live = host.classList.contains('gl-live');
      // no 3D after a few seconds on screen: switch the still tooth for the pre-rendered spinning one
      const near = (() => { const r1 = care.getBoundingClientRect(), r2 = bp.getBoundingClientRect(); return (r1.bottom > 0 && r1.top < innerHeight) || (r2.bottom > 0 && r2.top < innerHeight); })();
      if (live) { waitT = 0; document.documentElement.classList.remove('no3d'); }
      else if (near && (waitT += dt) > 2.5) document.documentElement.classList.add('no3d');
      if (!reduced) acc += dt * (shown ? .4 : .22);
      if (!live && hostSpin) setFrame(hostSpin, acc + ((window.__KH && __KH.bp.turn) || 0));
      if (live) return hide();
      const H = innerHeight, cr = care.getBoundingClientRect(), br = bp.getBoundingClientRect();
      const bpLive = br.top <= 1 && br.bottom > 0;
      const travel = !bpLive && ((cr.bottom > 0 && cr.top < H) || (br.top > 1 && br.top < H));
      if (!travel) return hide();
      const hr = host.getBoundingClientRect(), c = careRect();
      const k = ease(clamp01((H * .95 - br.top) / (H * .95))), f = 1 - k;
      const s = lerp(c.s, hr.width, k), l = lerp(c.l, hr.left, k), t = lerp(c.t, hr.top, k);
      const bob = reduced ? 0 : Math.sin(time * .9) * 14 * f, sway = reduced ? 0 : Math.sin(time * .5) * 7 * f;
      img.style.width = img.style.height = s + 'px';
      img.style.transform = `translate3d(${l}px,${t + bob}px,0) rotate(${sway - 8 * f}deg)`;
      const ss = s * .625; spin.style.width = spin.style.height = ss + 'px';
      spin.style.transform = `translate3d(${l + (s - ss) / 2}px,${t + (s - ss) / 2 + bob}px,0) rotate(${sway * .6}deg)`;
      setFrame(spin, acc);
      layer.style.clipPath = cr.top > 0 ? `inset(${cr.top}px 0 0 0)` : 'none';
      if (!shown) { layer.style.visibility = 'visible'; host.classList.add('fx-travel'); shown = true; }
    });
  })();

  /* ================= 5 · LIGHTS ON ================= */
  const lsec = $('.light'), cv = $('.light__cv'), ctx = cv.getContext('2d');
  const glowEl = $('.light__glow'), washEl = $('.light__wash'), kick = $('.light__kicker'), lcta = $('.light__cta'), tint = $('.light__tint');
  const NF = 145, frames = new Array(NF), FW = 1280, FH = 720;
  const LAMPS = [[.391, .616], [.72, .653]];
  let fStarted = false, fCur = 0, fTarget = 0, fDrawn = -1, cvW = 0, cvH = 0, cvDpr = 1, coverT = { s: 1, dx: 0, dy: 0 }, fitT = null, off = null, offc = null;
  const pad = n => String(n).padStart(3, '0');
  function loadFrames() {
    if (fStarted) return; fStarted = true;
    const order = [0]; for (let i = 1; i < NF; i += 8) order.push(i); for (let i = 1; i < NF; i++) if (!order.includes(i)) order.push(i);
    order.forEach(i => { const im = new Image(); im.decoding = 'async'; im.onload = () => { frames[i] = im; if (fDrawn < 0 || Math.abs(i - fCur) < Math.abs(fDrawn - fCur)) drawFrame(true); }; im.src = `light/f_${pad(i + 1)}.webp`; });
  }
  function sizeCanvas() {
    cvDpr = Math.min(window.devicePixelRatio || 1, isMob() ? 1.5 : 1.75);
    const w = lsec.querySelector('.light__pin').clientWidth, h = vh();
    cvW = Math.round(w * cvDpr); cvH = Math.round(h * cvDpr);
    if (cv.width !== cvW || cv.height !== cvH) { cv.width = cvW; cv.height = cvH; fDrawn = -1; }
    const s = Math.max(cvW / FW, cvH / FH); coverT = { s, dx: (cvW - FW * s) / 2, dy: (cvH - FH * s) / 2 };
    // portrait screens: keep both lamps in view (sharp frame fitted to the lamp housing over a soft full-bleed copy)
    fitT = null;
    if (cvW / cvH < 0.9) { const s2 = cvW / (FW * 0.68); fitT = { s: s2, dx: cvW / 2 - 0.555 * FW * s2, dy: cvH * 0.47 - FH * s2 * 0.6 }; }
    const T = fitT || coverT;
    LAMPS.forEach((L, k) => {
      glowEl.style.setProperty(`--l${k + 1}x`, ((T.dx + L[0] * FW * T.s) / cvW * 100).toFixed(2) + '%');
      glowEl.style.setProperty(`--l${k + 1}y`, ((T.dy + L[1] * FH * T.s) / cvH * 100).toFixed(2) + '%');
    });
    drawFrame(true);
  }
  function drawFrame(force) {
    let i = Math.round(fCur);
    if (!frames[i]) { let best = -1; for (let d = 1; d < NF; d++) { if (frames[i - d]) { best = i - d; break; } if (frames[i + d]) { best = i + d; break; } } if (best < 0) return; i = best; }
    if (!force && i === fDrawn) return;
    fDrawn = i;
    if (!fitT) { ctx.drawImage(frames[i], coverT.dx, coverT.dy, FW * coverT.s, FH * coverT.s); return; }
    ctx.filter = 'blur(18px)'; ctx.drawImage(frames[i], coverT.dx - 40, coverT.dy - 40, FW * coverT.s + 80, FH * coverT.s + 80); ctx.filter = 'none';
    const fw = Math.round(FW * fitT.s), fh = Math.round(FH * fitT.s);
    if (!off) { off = document.createElement('canvas'); offc = off.getContext('2d'); }
    if (off.width !== fw || off.height !== fh) { off.width = fw; off.height = fh; }
    offc.globalCompositeOperation = 'source-over'; offc.clearRect(0, 0, fw, fh);
    offc.drawImage(frames[i], 0, 0, fw, fh);
    const g = offc.createLinearGradient(0, 0, 0, fh);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.16, '#000'); g.addColorStop(.84, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)');
    offc.globalCompositeOperation = 'destination-in'; offc.fillStyle = g; offc.fillRect(0, 0, fw, fh);
    ctx.drawImage(off, fitT.dx, fitT.dy);
  }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { loadFrames(); io.disconnect(); } }), { rootMargin: '200% 0px 200% 0px' });
  io.observe(lsec);
  sizeCanvas();
  window.addEventListener('resize', () => sizeCanvas());
  gsap.ticker.add(() => { if (Math.abs(fTarget - fCur) > .01) { fCur += (fTarget - fCur) * .2; drawFrame(false); } });
  const ldoves = $$('.flock--light .dove');
  const lightLen = () => Math.round(vh() * (isMob() ? 2.5 : 3.1));
  function lightState(p) {
    fTarget = clamp01(p / 0.56) * (NF - 1);
    const lit = sm(.16, .23, p), boost = sm(.28, .72, p);
    cv.style.filter = `brightness(${(.42 + .5 * lit + .55 * boost).toFixed(3)}) contrast(${(1.08 - .1 * boost).toFixed(3)}) saturate(.9)`;
    const md = Math.max(vw(), vh());
    glowEl.style.setProperty('--gr', Math.round(md * (.07 + .2 * lit + 1.1 * boost)) + 'px');
    glowEl.style.opacity = (lit * .9).toFixed(3);
    tint.style.opacity = (.16 * (1 - boost)).toFixed(3);
    washEl.style.opacity = sm(.52, .8, p).toFixed(3);
    kick.style.opacity = (1 - sm(.1, .2, p)).toFixed(3);
    lineWords.forEach((w, i) => {
      const t = sm(.7 + i * .018, .8 + i * .018, p);
      w.style.opacity = t.toFixed(3); w.style.filter = t < .999 ? `blur(${((1 - t) * 14).toFixed(1)}px)` : 'none';
      w.style.transform = `translateY(${((1 - t) * 26).toFixed(1)}px) scale(${(1 + (1 - t) * .08).toFixed(3)})`;
    });
    // "Are you ready?" arrives as the lights switch on, then dissolves into the glare before the washout
    const askOut = sm(.44, .52, p);
    ask.style.opacity = (1 - askOut).toFixed(3);
    askWords.forEach((w, i) => {
      const t = sm(.2 + i * .025, .3 + i * .025, p);
      w.style.opacity = t.toFixed(3); w.style.filter = (t < .999 || askOut > 0) ? `blur(${((1 - t) * 12 + askOut * 16).toFixed(1)}px)` : 'none';
      w.style.transform = `translateY(${((1 - t) * 24).toFixed(1)}px) scale(${(1 + askOut * .12).toFixed(3)})`;
    });
    const ct = sm(.86, .93, p); lcta.style.opacity = ct.toFixed(3); lcta.style.transform = `translateY(${((1 - ct) * 16).toFixed(1)}px)`;
  }
  lightState(0);
  const ltl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: {
    trigger: lsec, start: 'top top', end: () => '+=' + lightLen(), pin: true, scrub: true, invalidateOnRefresh: true,
    onUpdate: self => lightState(self.progress), onRefresh: self => { sizeCanvas(); lightState(self.progress); }
  } });
  ltl.to({}, { duration: 1 }, 0);
  if (!reduced) {
    doveFlight(ltl, ldoves[0], .62, .3, { x: fx(.46), y: fy(.6), s: .2 }, { x: fx(-.1), y: fy(.08), s: 1.6, ease: 'power1.in' }, [.25, .3]);
    doveFlight(ltl, ldoves[1], .66, .28, { x: fx(.62), y: fy(.62), s: .2 }, { x: fx(1.12), y: fy(.1), s: 1.9, ease: 'power1.in' }, [.25, .3]);
    doveFlight(ltl, ldoves[2], .74, .26, { x: fx(.55), y: fy(.66), s: .15 }, { x: fx(1.1), y: fy(.5), s: 1.3, ease: 'power1.in' }, [.25, .3]);
  }

  /* ================= 6 · DR HENRY torn reveal ================= */
  gsap.timeline({ scrollTrigger: { trigger: '.dr__frame', start: 'top 92%', end: 'center 42%', scrub: reduced ? true : 1 } })
    .fromTo('.dr__tear', { scale: .15, rotation: -18 }, { scale: 1, rotation: 0, duration: .45, ease: 'back.out(1.4)' }, 0)
    .fromTo('.dr__sun', { scale: 0 }, { scale: 1, duration: .4, ease: 'back.out(1.8)' }, .2)
    .fromTo('.dr__kyle', { yPercent: 65 }, { yPercent: 0, duration: .5, ease: 'back.out(1.5)' }, .4)
    .fromTo('.dr .sticker', { scale: 0, rotation: -40 }, { scale: 1, rotation: -8, duration: .3, ease: 'back.out(2.4)' }, .62);
  if (!reduced) gsap.to('.sticker', { rotation: 4, duration: 2.4, yoyo: true, repeat: -1, ease: 'sine.inOut' });

  /* ================= 7 · TEAM: the polaroids fly in and settle by themselves ================= */
  const pols = $$('.pols .pol'), grow = $('.pol--grow'), people = $('.people');
  mm.add('(min-width: 761px)', () => {
    if (reduced) return;
    const tl = gsap.timeline({ scrollTrigger: { trigger: people, start: 'top 58%', toggleActions: 'play none none none' } });
    pols.forEach((el, i) => {
      const left = parseFloat(el.style.getPropertyValue('--x')) < 50, r = parseFloat(el.style.getPropertyValue('--r'));
      tl.fromTo(el, { x: (left ? -1 : 1) * 260, y: 120 + (i % 2) * 60, rotation: r * 4, opacity: 0 }, { x: 0, y: 0, rotation: r, opacity: 1, duration: 1.15, ease: 'back.out(1.25)' }, .1 + i * .13);
    });
    tl.fromTo('.people__head > *', { y: 36, opacity: 0 }, { y: 0, opacity: 1, stagger: .09, duration: .9, ease: 'power3.out' }, 0)
      .fromTo(grow, { y: 220, rotation: 14, opacity: 0 }, { y: 0, rotation: 3, opacity: 1, duration: 1.1, ease: 'back.out(1.3)' }, .75);
    return () => gsap.set([pols, grow, '.people__head > *'], { clearProps: 'all' });
  });
  mm.add('(max-width: 760px)', () => {
    gsap.from('.pols .pol', { y: 60, opacity: 0, stagger: .08, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.pols', start: 'top 90%' } });
  });

  /* ================= 8-10 · visit / fees / persp ================= */
  if (!reduced) {
    gsap.from('.visit__hello', { xPercent: 60, rotation: 14, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.visit', start: 'top 60%' } });
    gsap.from('.persp__speech', { scale: .5, opacity: 0, rotation: -10, duration: 1.2, ease: 'back.out(1.8)', scrollTrigger: { trigger: '.persp', start: 'top 60%' } });
  }
  gsap.fromTo('.steps__line', { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', ease: 'none', scrollTrigger: { trigger: '.steps-wrap', start: 'top 80%', end: 'top 40%', scrub: true } });
  gsap.from('.persp__track > .pv:not([aria-hidden])', { y: 60, opacity: 0, stagger: .08, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.persp__track', start: 'top 85%' } });
  if (!reduced) {
    const rt = gsap.timeline({ scrollTrigger: { trigger: '.rev', start: 'top 62%' } });
    rt.from('.rev__arch', { yPercent: 30, opacity: 0, duration: 1.1, ease: 'expo.out' })
      .from('.rev__sun', { scale: 0, duration: 1.1, ease: 'back.out(1.6)' }, '<.1')
      .from('.rev__lady', { yPercent: 45, rotation: -6, duration: 1.3, ease: 'back.out(1.3)' }, '<.15')
      .from('.rev__badge', { scale: 0, rotation: -60, duration: .9, ease: 'back.out(2.2)' }, '<.4')
      .from('.rev__note', { opacity: 0, y: 20, rotation: -14, duration: .8, ease: 'back.out(2)' }, '<.2');
    gsap.to('.rev__badge', { rotation: 4, y: -8, duration: 3, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    gsap.from('.rev__track > :not([aria-hidden])', { x: 140, opacity: 0, stagger: .08, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.rev__track', start: 'top 88%' } });
    gsap.from('.map', { y: 80, rotation: -8, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.rev__visit', start: 'top 80%' } });
    gsap.from('.map__pin', { y: -120, opacity: 0, duration: 1, ease: 'bounce.out', delay: .5, scrollTrigger: { trigger: '.rev__visit', start: 'top 80%' } });
  }
  gsap.from('.fee', { y: 40, opacity: 0, stagger: .08, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: '.fees__list', start: 'top 85%' } });

  /* ================= 9b · FEES: a glowing streak swoops in, ties a heart around the note, then sails off ================= */
  (() => {
    const box = $('.fees__heart'), svg = $('.hstreak'); if (!box || !svg) return;
    const note = $('.fees__note', box), paths = $$('path', svg), head = $('.hs-head', svg), head2 = $('.hs-head2', svg);
    let len = 1, ref = paths[0];
    function build() {
      const W = svg.clientWidth, H = box.clientHeight; if (!W || !H) return;
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      const nw = note.offsetWidth, nh = note.offsetHeight, mob = isMob();
      const cx = W / 2 - nw * .02, cy = H / 2 - nh * .1, k = nw * (mob ? .66 : .64);   // heart centre (on the note card) and half its width
      // a ribbon: in from the left, up the right side, round both lobes, down the left side, over itself at the point and away to the right
      const X = [0, .98], q = (x, y) => `${(cx + x * k).toFixed(1)} ${(cy + y * k).toFixed(1)}`, L = -40, far = (W + 60 - cx) / k, near = (cx + 40) / k;
      const d = `M${L} ${(cy + 1.62 * k).toFixed(1)} C${q(-near * .5, 1.6)} ${q(-.62, 1.52)} ${q(...X)} `
        + `C${q(.46, .58)} ${q(1.02, .2)} ${q(1.02, -.3)} C${q(1.02, -.64)} ${q(.8, -.86)} ${q(.52, -.86)} C${q(.27, -.86)} ${q(.07, -.7)} ${q(0, -.42)} `
        + `C${q(-.07, -.7)} ${q(-.27, -.86)} ${q(-.52, -.86)} C${q(-.8, -.86)} ${q(-1.02, -.64)} ${q(-1.02, -.3)} C${q(-1.02, .2)} ${q(-.46, .58)} ${q(...X)} `
        + `C${q(.62, 1.52)} ${q(Math.min(far * .42, 2.6), 1.56)} ${q(far * .62, 1.1)} S${q(far * .92, .1)} ${q(far, -.5)}`;
      paths.forEach(p => p.setAttribute('d', d));
      len = ref.getTotalLength();
      draw(cur);
    }
    let cur = reduced ? 1 : 0;
    function draw(p) {
      cur = p;
      // drawn on to 92%: the tail end stays a fading flourish; the head rides the tip
      const k = Math.min(1, p / .92);
      paths.forEach(el => el.style.strokeDashoffset = (1 - k).toFixed(4));
      const on = k > .002 && k < .995;
      if (on) { const pt = ref.getPointAtLength(len * k); head.setAttribute('cx', pt.x); head.setAttribute('cy', pt.y); head2.setAttribute('cx', pt.x); head2.setAttribute('cy', pt.y); }
      head.style.opacity = head2.style.opacity = on ? '' : 0;
      svg.classList.toggle('is-done', k >= .995);
    }
    build();
    addEventListener('resize', build);
    if (document.fonts) document.fonts.ready.then(build);
    if (hasGsap && !reduced) {
      ScrollTrigger.create({ trigger: box, start: 'top 88%', end: 'bottom 30%', scrub: .5, onUpdate: s => draw(s.progress), onRefresh: s => { build(); draw(s.progress); } });
      gsap.fromTo(note, { scale: .4, rotation: -24, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, ease: 'back.out(1.6)', duration: 1.1, scrollTrigger: { trigger: box, start: 'top 80%' } });
    } else draw(1);
  })();

  /* ================= 12 · CONTACT: the paper tears open in the card and she pops up through it ================= */
  (() => {
    const rip = $('.crip'); if (!rip || !hasGsap || reduced) return;
    gsap.timeline({ scrollTrigger: { trigger: rip, start: 'top 88%' } })
      .fromTo('.crip__in', { scale: .2, rotation: -16, autoAlpha: 0 }, { scale: 1, rotation: 0, autoAlpha: 1, duration: 1, ease: 'back.out(1.4)' })
      .fromTo('.crip .zoom__sun', { scale: 0 }, { scale: 1, duration: .7, ease: 'back.out(1.8)' }, .45)
      .fromTo('.crip .fin__woman', { yPercent: 45 }, { yPercent: 0, duration: .9, ease: 'back.out(1.5)' }, .5);
    gsap.to('.crip .fin__woman', { y: -6, rotation: 1.2, duration: 2.8, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: 2 });
  })();

  /* ================= the film in "What we believe" ================= */
  $$('[data-film]').forEach(f => {
    const v = $('video', f), b = $('.film__play', f), cta = $('.scene__ctas .btn--accent');
    b.addEventListener('click', () => { f.classList.add('is-on'); v.controls = true; const r = v.play(); if (r && r.catch) r.catch(() => {}); v.focus({ preventScroll: true }); });
    v.addEventListener('ended', () => { if (cta) { cta.classList.remove('nudge'); void cta.offsetWidth; cta.classList.add('nudge'); } });
    new IntersectionObserver(e => { if (!e[0].isIntersecting && !v.paused && document.pictureInPictureElement !== v) v.pause(); }, { threshold: .15 }).observe(f);   // scrolled away: stop talking
  });

  // sections moved around: refresh the pins in page order, not in the order they were created
  if (hasGsap) { ScrollTrigger.sort(); ScrollTrigger.refresh(); }

  let touched = false; ['wheel', 'touchstart', 'keydown'].forEach(ev => addEventListener(ev, () => { touched = true; }, { passive: true, once: true }));
  window.addEventListener('load', () => { if (!touched) { window.scrollTo(0, 0); if (lenis) lenis.scrollTo(0, { immediate: true }); } ScrollTrigger.refresh(); });
  window.addEventListener('pageshow', e => { if (e.persisted) { window.scrollTo(0, 0); if (lenis) lenis.scrollTo(0, { immediate: true }); } });

  /* arriving from an inner page's link: go to that section once the page has its full height */
  if (window.__go) addEventListener('load', () => setTimeout(() => {
    const el = $(window.__go); if (!el) return;
    const go = () => window.__seek(el.getBoundingClientRect().top + window.scrollY - 60);
    if (hasGsap) ScrollTrigger.refresh();
    go(); setTimeout(go, 500); setTimeout(go, 1200);
  }, 250));
})();
