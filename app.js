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
  // the belief section becomes a pinned parallax (landscape, clouds, cards) wherever there is room and motion is welcome
  const bvQ = window.matchMedia('(min-height: 520px)');
  const setBvx = () => doc.classList.toggle('bvx', !reduced && hasGsap && bvQ.matches && !!document.querySelector('.bv'));
  setBvx();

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
    if (KH.washing) return;
    const y = (nav.offsetHeight || 70) / 2;
    let dark = false;
    for (let i = layers.length - 1; i >= 0; i--) {
      const r = layers[i].getBoundingClientRect();
      if (r.top <= y && r.bottom >= y) {
        dark = layers[i].getAttribute('data-nav') === 'dark' && !(KH.white && layers[i].id === 'team');
        const bg = KH.white && layers[i].id === 'team' ? 'rgb(255, 255, 255)' : getComputedStyle(layers[i]).backgroundColor;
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

  const { setMenu, setDD } = window.KHNAV;
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    let t = $(id);
    if (!t) return;
    // the welcome headline sits at the end of the hero's tear, so that is where its links stop
    if (id === '#welcome' || !t.offsetHeight) { setMenu(false); setDD(false); const p = $('.portal'), s = p.parentElement.classList.contains('pin-spacer') ? p.parentElement : p; t = null; e.preventDefault(); const y = s.getBoundingClientRect().bottom + scrollY - innerHeight; return lenis ? lenis.scrollTo(y, { duration: 2 }) : scrollTo(0, y); }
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
    const twin = el => { const c = el.cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.querySelectorAll('a,button').forEach(a => a.tabIndex = -1); if (c.tabIndex !== undefined && c.matches('a')) c.tabIndex = -1; track.appendChild(c); };
    do items.forEach(twin); while (track.children.length * items[0].offsetWidth < innerWidth * 2 + items.length * items[0].offsetWidth && track.children.length < 60);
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
    pos = step() * .55; track.scrollLeft = pos;   // cards run edge to edge from the first moment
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
    const wasPre = doc.classList.contains('pre') && getComputedStyle($('.portal .hero__title')).visibility === 'hidden'; doc.classList.remove('pre');
    // never hide something the visitor can already see: if the logo has lifted (slow connection), leave the hero as it is
    const ov = $('.lintro'), an = ov && ov.getAnimations ? ov.getAnimations()[0] : null;
    if (doc.classList.contains('intro') ? !an || an.currentTime > 700 : !wasPre) return;
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    tl.fromTo('.portal__zoom .zoom-in', { scale: .4, rotation: -14, autoAlpha: 0 }, { scale: 1, rotation: 0, autoAlpha: 1, duration: reduced ? .01 : 1.8, ease: 'elastic.out(1,.62)' }, 0)
      .from('.portal .zoom__sun', { scale: 0, duration: 1.2 }, .3)
      .from('.portal .hero__title .w', { yPercent: 115, duration: 1.3, stagger: .08 }, .15)
      .from('.portal [data-hero-in]', { y: 24, opacity: 0, duration: 1.1, stagger: .1 }, .45)
      // the underline is written like a pen stroke: a long sweep, a breath, then the shorter second pass
      .fromTo('.scrib--hero .scrib__a', { strokeDashoffset: 1, autoAlpha: 0 }, { autoAlpha: 1, duration: .01 }, .95)
      .fromTo('.scrib--hero .scrib__b', { strokeDashoffset: -1, autoAlpha: 0 }, { autoAlpha: 1, duration: .01 }, 1.7)
      .fromTo('.scrib--hero path', { strokeWidth: 3 }, { strokeWidth: 6, duration: reduced ? .01 : .5, ease: 'sine.out', stagger: reduced ? 0 : .75, autoRound: false }, .95)
      .fromTo('.scrib--hero .scrib__a', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: reduced ? .01 : .64, ease: t => { t = Math.pow(t, 1.25); return t * t * t * (t * (6 * t - 15) + 10); }, autoRound: false }, .95)
      .fromTo('.scrib--hero .scrib__b', { strokeDashoffset: -1 }, { strokeDashoffset: 0, duration: reduced ? .01 : .46, ease: t => { t = Math.pow(t, 1.15); return t * t * t * (t * (6 * t - 15) + 10); }, autoRound: false }, 1.7)
      .from('.note--hero > *', { opacity: 0, scale: .6, rotation: -14, duration: .9, ease: 'back.out(2)', stagger: .12 }, 1.3);
  };
  const wait = doc.classList.contains('intro') ? 380 : 0;
  Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), new Promise(r => setTimeout(r, 450))]).then(() => { const an = $('.lintro') && $('.lintro').getAnimations ? $('.lintro').getAnimations()[0] : null, t = an ? an.currentTime || 0 : 0; setTimeout(heroIntro, Math.max(0, wait - t)); });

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
    .fromTo('.cloud--a', { x: 0 }, { x: 120, duration: 16, ease: 'none' }, 0)
    .fromTo('.cloud--b', { x: 0 }, { x: -80, duration: 16, ease: 'none' }, 0);
  landTl
    .fromTo(['.scene__rocks', '.scene__stones'], { autoAlpha: 0, yPercent: 12 }, { autoAlpha: 1, yPercent: 0, duration: .8, stagger: .12 }, 0)
    .fromTo('.walker--scene', { autoAlpha: 0 }, { autoAlpha: 1, duration: .4 }, 0)
    .fromTo(wk, { p: 0 }, { p: 1, duration: reduced ? .01 : 4.3, ease: 'none', onUpdate: () => { if (!doc.classList.contains('bvx')) placeWalker(wk.p); } }, 0)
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
    .fromTo('.welc .welc__sun', { scale: 0 }, { scale: 1, duration: .9, ease: 'back.out(1.6)' }, .7);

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

  /* ================= 1d · BELIEF v3: the stage holds, the land drifts, paper clouds roll up, then the cards turn ================= */
  const bv = $('.bv');
  if (bv) {
    const sceneEl = $('.scene', bv), textEl = $('.scene__text', bv), landEl = $('.scene__land', bv);
    const far = $('.scene__svg--far', bv), near = $('.scene__svg--near', bv);
    const onHill = [rocks, stones, walker], bals = $$('.bal', sceneEl), clouds = $$('.cloud', sceneEl);
    const bankA = $('.bv__bank--a', bv), bankB = $('.bv__bank--b', bv);
    const deck = $('.bv__deck', bv), dh = $('.bv__h', deck), cardsEl = $('.bv__cards', deck), capsEl = $('.bv__caps', deck), dotsEl = $('.bv__dots', deck);
    const cards = $$('.bcard', deck), caps = $$('.bv__cap', deck), dots = $$('.bv__dot', deck), arts = cards.map(c => $('.bcard__art', c));
    const N = cards.length, FB = { A: null, B: null };
    // the card turns: hold, turn, hold ... (t is the scroll through the pinned stage, 0..1)
    const C0 = .68, C1 = .985, seg = (C1 - C0) / Math.max(1, N - 1), turn = .62;
    const cAt = t => { let c = 0; for (let k = 0; k < N - 1; k++) { const a = C0 + k * seg + seg * (1 - turn) / 2; c += sm(a, a + seg * turn, t); } return c; };
    const tFor = i => i === 0 ? C0 - .02 : Math.min(1, C0 + i * seg - seg * (1 - turn) / 2 + .015);
    let sd = 3;
    const r2 = () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; };
    function bank(svg, W, H, core, rMin, rMax, fill, edgeC, seedN) {
      sd = seedN; const pad = rMax * 1.1, BH = core + pad * 2, id = 'bvP' + seedN;
      svg.setAttribute('viewBox', `0 0 ${W} ${BH}`); svg.setAttribute('width', W); svg.setAttribute('height', BH);
      let back = '', front = '', under = '';
      // the top edge is two rows of puffs (big behind, smaller in front), lit from above; the body covers their lower halves
      const row = (yc, dir, rLo, rHi, lift, gap) => { let c = ''; for (let x = -rHi * (.2 + r2() * .5); x < W + rHi; ) { const r = rLo + (rHi - rLo) * Math.pow(r2(), 1.4); c += `<circle cx="${x.toFixed(1)}" cy="${(yc + dir * r * (lift + r2() * .3)).toFixed(1)}" r="${r.toFixed(1)}"/>`; x += r * (gap + r2() * .55); } return c; };
      back = row(pad, 1, rMin, rMax, .15, .95);
      front = row(pad + rMax * .3, 1, rMin * .5, rMax * .62, .45, 1.1);
      under = row(pad + core, -1, rMin, rMax, .3, 1);
      const top = pad + rMax * .62, body = `<rect x="-20" y="${top.toFixed(1)}" width="${W + 40}" height="${(pad + core - top).toFixed(1)}"/>`;
      svg.innerHTML = `<defs><linearGradient id="${id}" x1="0" y1="0" x2=".2" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".42" stop-color="${fill}"/><stop offset=".78" stop-color="${fill}"/><stop offset="1" stop-color="${edgeC}"/></linearGradient>`
        + `<linearGradient id="${id}u" x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stop-color="${fill}"/><stop offset="1" stop-color="${edgeC}"/></linearGradient></defs>`
        + `<g fill="url(#${id})">${back}${front}</g><g fill="${fill}">${body}</g><g fill="url(#${id}u)">${under}</g>`
        + `<g fill="url(#paperTex)" style="mix-blend-mode:multiply" opacity=".28">${back}${front}${body}${under}</g>`;
      return { pad, core, BH };
    }
    function buildFog() {
      if (!doc.classList.contains('bvx')) return;
      const W = bv.clientWidth, H = $('.bv__stage', bv).clientHeight, mob = W < 761;
      const hill = getComputedStyle(doc).getPropertyValue('--hill').trim() || '#F4FCF8';
      FB.H = H; FB.W = W;
      FB.B = bank(bankB, W, H, H * 1.05, W * (mob ? .12 : .045), W * (mob ? .22 : .095), '#CDEFE6', '#B7E4DA', 11);
      FB.A = bank(bankA, W, H, H * 1.3, W * (mob ? .14 : .055), W * (mob ? .25 : .11), hill, '#E2EFEB', 29);
    }
    const tr = (el, y, x = 0) => { if (el) el.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`; };
    let lastDot = -1;
    function render(t) {
      if (!doc.classList.contains('bvx') || !FB.A) return;
      const H = FB.H, W = FB.W;
      // 1 · the landscape: far things drift slowly, near things faster, the words lift away
      const a = clamp01(t / .56);
      sceneEl.style.transform = `scale(${(1 + .08 * a).toFixed(4)})`;
      tr(textEl, -H * .34 * a); textEl.style.opacity = (1 - sm(.12, .55, a)).toFixed(3);
      tr(far, -H * .03 * a); tr(mountain, -H * .07 * a); tr(near, -H * .12 * a);
      onHill.forEach(el => tr(el, -H * .12 * a));
      bals.forEach((b, i) => tr(b, -H * (.3 + i * .12) * a));
      clouds.forEach((c, i) => tr(c, -H * .18 * a, (i ? -1 : 1) * W * .04 * a));
      placeWalker(.04 + .62 * sm(0, 1, clamp01(t / .5)));
      // 2 · two banks of paper cloud roll up from below and carry on past the top
      const fA = clamp01((t - .2) / (.64 - .2)), fB = clamp01((t - .15) / (.57 - .15));
      const yA = H - fA * (H + FB.A.BH), yB = H - fB * (H + FB.B.BH);
      bankA.style.transform = `translate3d(0,${yA.toFixed(1)}px,0)`;
      bankB.style.transform = `translate3d(0,${yB.toFixed(1)}px,0)`;
      const covered = yA + FB.A.pad <= 0;
      sceneEl.style.visibility = covered ? 'hidden' : '';
      deck.style.visibility = covered ? 'visible' : '';
      // 3 · the cards rise out of the cloud, then turn one by one
      const r = sm(.46, .7, t);
      tr(dh, H * .16 * (1 - r)); tr(cardsEl, H * .1 * (1 - r)); tr(capsEl, H * .07 * (1 - r)); tr(dotsEl, H * .07 * (1 - r));
      const c = cAt(t), cw = cardsEl.offsetWidth;
      cards.forEach((el, i) => {
        let d = i - c; d = ((d % N) + N + N / 2) % N - N / 2;
        const ad = Math.abs(d), k = Math.min(ad, 1.5);
        el.style.transform = `translate3d(${(d * cw * .64).toFixed(1)}px,0,${(-k * 120).toFixed(1)}px) rotateY(${(-Math.max(-1.3, Math.min(1.3, d)) * 30).toFixed(2)}deg) scale(${(1 - .12 * k).toFixed(3)})`;
        el.style.opacity = clamp01((1.48 - ad) / .3).toFixed(3);
        el.style.zIndex = String(10 - Math.round(ad * 4));
        el.style.filter = ad > .02 ? `brightness(${(1 - .16 * Math.min(ad, 1)).toFixed(3)})` : '';
        if (arts[i]) arts[i].style.translate = `${(-d * 9).toFixed(2)}% 0`;
        if (caps[i]) { caps[i].style.opacity = clamp01(1 - ad * 2.6).toFixed(3); caps[i].style.translate = `0 ${(ad * 14).toFixed(1)}px`; }
      });
      const on = Math.round(c) % N;
      if (on !== lastDot) { lastDot = on; dots.forEach((d, i) => { d.classList.toggle('on', i === on); d.setAttribute('aria-pressed', i === on); }); }
    }
    function clearBv() {
      [sceneEl, textEl, far, mountain, near, deck, dh, cardsEl, capsEl, dotsEl, ...onHill, ...bals, ...clouds, ...cards, ...arts, ...caps].forEach(el => { if (!el) return; el.style.translate = ''; });
      [sceneEl, deck, ...cards, ...caps].forEach(el => { el.style.transform = ''; el.style.opacity = ''; el.style.visibility = ''; el.style.filter = ''; el.style.zIndex = ''; });
      textEl.style.opacity = ''; lastDot = -1;
    }
    const bvST = ScrollTrigger.create({ trigger: bv, start: 'top top', end: 'bottom bottom', scrub: true,
      onUpdate: self => render(self.progress), onRefresh: self => { buildFog(); render(self.progress); } });
    ScrollTrigger.addEventListener('refreshInit', () => { if (!doc.classList.contains('bvx')) clearBv(); });
    bvQ.addEventListener('change', () => { setBvx(); if (!doc.classList.contains('bvx')) clearBv(); ScrollTrigger.refresh(); });
    dots.forEach((d, i) => d.addEventListener('click', () => {
      const y = bvST.start + (bvST.end - bvST.start) * tFor(i);
      lenis ? lenis.scrollTo(y, { duration: 1.1 }) : window.scrollTo({ top: y, behavior: 'smooth' });
    }));
    // the film and the two buttons follow the cards
    gsap.timeline({ scrollTrigger: { trigger: '.bv__after', start: 'top 82%', toggleActions: 'play none none none' }, defaults: { ease: 'power2.out' } })
      .fromTo('.bv__after .film', { y: 70, rotation: -2, scale: .95, autoAlpha: 0 }, { y: 0, rotation: 0, scale: 1, autoAlpha: 1, duration: 1.1, ease: 'back.out(1.3)' }, 0)
      .fromTo('.bv__after .scene__ctas', { y: 26, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .8 }, .45);
  }

  // phones: the rest of the welcome copy + storefront, just below the tear
  if ($('.welx')) gsap.timeline({ scrollTrigger: { trigger: '.welx', start: 'top 85%', toggleActions: 'play none none none' }, defaults: { ease: 'power3.out' } })
    .fromTo('.welx__body > *', { y: 26, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .8, stagger: .1 }, 0)
    .fromTo('.welx .welc__sun', { scale: 0 }, { scale: 1, duration: .9, ease: 'back.out(1.6)' }, .3);


  // "Scroll to tear in" lands just after the tear has opened onto the welcome
  const hs = $('.hero__scroll');
  if (hs) hs.addEventListener('click', e => { e.preventDefault(); const st = ptl.scrollTrigger; const y = st.start + (st.end - st.start) * 1; if (lenis) lenis.scrollTo(y, { duration: 1.8 }); else window.scrollTo({ top: y, behavior: 'smooth' }); });

  // the dock slides in once the tear has opened, and tucks away at the contact form
  // the team wall needs the whole screen (the "you next" polaroid sits at the bottom): the dock ducks out there and slides back after
  if (dock && $('.people')) ScrollTrigger.create({ trigger: '.people', start: 'top 70%', end: 'bottom 30%', refreshPriority: -1, toggleClass: { targets: dock, className: 'away' } });
  if (dock) ScrollTrigger.create({ start: () => { const st = ptl.scrollTrigger; return st.start + (st.end - st.start) * .9; }, endTrigger: '#contact', end: 'top 60%',
    onToggle: s => { dock.classList.toggle('show', s.isActive); if (!s.isActive) { dock.classList.remove('on'); $('.dock-t', dock).setAttribute('aria-expanded', false); } } });

  /* ================= 2 · WHAT WE DO: four cards side by side. Hover changes colour and lifts the card;
     click or tap anywhere (or press and hold on a phone) and it flips over to the answers. ================= */
  (() => {
    const row = $('.svcs'); if (!row) return;
    const cards = $$('.wcard', row); let open = false, busy = 0;
    if (hasGsap && !reduced) {
      gsap.from(cards, { y: 130, rotation: i => (i % 2 ? 6 : -6), opacity: 0, duration: 1.05, stagger: .1, ease: 'back.out(1.25)', clearProps: 'transform,opacity', scrollTrigger: { trigger: row, start: 'top 82%', once: true } });
      $$('.svc__front, .svc__pop, .svc__cloud, .svc__moon', row).forEach((el, i) => gsap.to(el, { y: -8 - (i % 3) * 3, rotation: i % 2 ? 2.4 : -2.4, duration: 2.6 + (i % 4) * .45, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: (i % 6) * .35 }));
    }
    cards.forEach((c, i) => {
      let t = 0, x = 0, y = 0, held = false; const drop = () => { clearTimeout(t); c.classList.remove('is-press'); };
      c.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') return; held = false; x = e.clientX; y = e.clientY; c.classList.add('is-press'); t = setTimeout(() => { held = true; busy = performance.now(); openCard(i); }, 420); });
      c.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' && Math.hypot(e.clientX - x, e.clientY - y) > 10) drop(); });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(n => c.addEventListener(n, drop));
      c.addEventListener('contextmenu', e => { if (held || c.classList.contains('is-press')) e.preventDefault(); });
      c.addEventListener('click', e => { drop(); if (e.target.closest('a')) return; if (!held) openCard(i); held = false; });   // the title is a real link to that service's page
    });
    const flip = $('.flip'); document.body.appendChild(flip);   // above every section's stacking
    const fcard = $('.flip__card', flip), front = $('.flip__front', flip), back = $('.flip__back', flip), body = $('.qa__body', back), bg = $('.flip__bg', flip);
    back.setAttribute('data-lenis-prevent', '');
    back.addEventListener('click', e => { const l = e.target.closest('a[href]'); if (l && src) try { sessionStorage.setItem('khCard', JSON.stringify({ i: cards.indexOf(src), t: Date.now() })); } catch (_) {} });
    let ftl = null, src = null, lastFocus = null;
    function openCard(i) {
      if (open) return; open = true;
      src = cards[i]; lastFocus = document.activeElement;
      const inn = $('.wcard__in', src), r = inn.getBoundingClientRect(), cw = inn.offsetWidth, ch = inn.offsetHeight, VW = innerWidth, VH = innerHeight, mob = VW < 761;
      const tallH = Math.min(VH - (mob ? 28 : 48), 900), fw = Math.min(mob ? VW - 28 : 640, VW - 28), fl = (VW - fw) / 2, ft = (VH - tallH) / 2;
      Object.assign(fcard.style, { left: fl + 'px', top: ft + 'px', width: fw + 'px', height: tallH + 'px' });   // laid out once at its final size, so nothing shifts under the pointer
      const w = document.createElement('div'); w.className = src.className.replace('is-press', '') + ' wcard--flip'; w.removeAttribute('style');
      const f = inn.cloneNode(true); f.style.cssText = `width:${cw}px;height:${ch}px;transform:scale(${fw / cw},${tallH / ch});transition:none`; w.appendChild(f); front.replaceChildren(w);
      const qi = src.dataset.i || i; body.replaceChildren($('#qa-' + qi).content.cloneNode(true)); back.setAttribute('aria-labelledby', 'qa-title-' + qi); back.scrollTop = 0;
      flip.classList.remove('is-flat', 'is-back'); flip.hidden = false; doc.classList.add('flip-open'); if (lenis) lenis.stop(); src.style.visibility = 'hidden';
      const q = reduced ? .01 : 1;
      ftl = gsap.timeline({ onComplete: () => flip.classList.add('is-flat') })
        .fromTo(bg, { opacity: 0 }, { opacity: 1, duration: .35 * q, ease: 'none' }, 0)
        .fromTo(fcard, { x: r.left + r.width / 2 - VW / 2, y: r.top + r.height / 2 - VH / 2, scaleX: r.width / fw, scaleY: r.height / tallH }, { x: 0, y: 0, scaleX: 1, scaleY: 1, duration: .62 * q, ease: 'power2.inOut' }, 0)
        .fromTo(fcard, { rotationY: 0 }, { rotationY: 180, duration: .62 * q, ease: 'power2.inOut', onUpdate() { flip.classList.toggle('is-back', gsap.getProperty(fcard, 'rotationY') > 90); } }, 0);
      const x = $('.qa__x', back); setTimeout(() => x && open && x.focus({ preventScroll: true }), 330 * q);
    }
    function closeCard() {
      if (!ftl || !open) return; flip.classList.remove('is-flat');
      const t = ftl; ftl = null; t.timeScale(1.2).reverse();
      t.eventCallback('onReverseComplete', () => {
        flip.hidden = true; src.style.visibility = ''; front.replaceChildren(); body.replaceChildren(); open = false; doc.classList.remove('flip-open'); if (lenis) lenis.start();
        if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
      });
    }
    flip.addEventListener('click', e => { if (e.target === bg && performance.now() - busy < 700) return; if (e.target === bg || e.target.closest('.qa__x, .qa__back')) closeCard(); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && open) closeCard(); });
    (() => {   // came back with the Back button and the page wasn't kept in memory: services section, card open again
      let k = null; try { k = JSON.parse(sessionStorage.getItem('khCard') || 'null'); sessionStorage.removeItem('khCard'); } catch (_) {}
      const nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
      if (!k || !nav || nav.type !== 'back_forward' || Date.now() - k.t > 36e5 || !cards[k.i]) return;
      window.__backToCare = () => { toCare(); setTimeout(() => { toCare(); openCard(k.i); }, 700); };
    })();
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
      const o = washing = { r: 0 }; KH.washing = true;
      { const r = bpEl.getBoundingClientRect(); if (r.top <= 40 && r.bottom > 40) { navBg = BPC[i]; nav.style.setProperty('--navbg', BPC[i]); } }
      gsap.set(wash, { autoAlpha: 1, clipPath: `circle(0px at ${x}px ${y}px)` });
      gsap.to(o, { r: R, duration: reduced ? .01 : .95, ease: 'power2.inOut', onUpdate: () => { wash.style.clipPath = `circle(${o.r.toFixed(1)}px at ${x.toFixed(1)}px ${y.toFixed(1)}px)`; }, onComplete: () => { washing = null; KH.washing = false; bpEl.dataset.bg = i; requestAnimationFrame(() => requestAnimationFrame(() => { if (!washing) { gsap.set(wash, { autoAlpha: 0 }); navTheme(); } })); } });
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
    // scroll-led: the photos fly in, then past you, and "You, next" grows until it washes into the first-visit section
    const ppl = $('.people__pin'); doc.classList.add('team-wash');
    const g = () => { const s = Math.max(ppl.clientWidth / grow.offsetWidth, ppl.clientHeight / grow.offsetHeight) * 1.2; return { x: ppl.clientWidth / 2 - (grow.offsetLeft + grow.offsetWidth / 2), y: ppl.clientHeight / 2 - (grow.offsetTop + grow.offsetHeight / 2), s }; };
    const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: people, start: 'top top', end: () => '+=' + Math.round(vh() * 2.7), pin: ppl, scrub: .6, invalidateOnRefresh: true,
      onUpdate: s => { const w = s.progress > .8; if (w !== !!KH.white) { KH.white = w; navTheme(); } } } });
    pols.forEach((el, i) => {
      const left = parseFloat(el.style.getPropertyValue('--x')) < 50, topRow = parseFloat(el.style.getPropertyValue('--y')) < 30, r = parseFloat(el.style.getPropertyValue('--r'));
      tl.fromTo(el, { x: (left ? -1 : 1) * (180 + (i % 4) * 40), y: 140 + (i % 3) * 40, rotation: r * 3, opacity: 0 }, { x: 0, y: 0, rotation: r, opacity: 1, duration: .2, ease: 'power2.out' }, i * .018)
        .to(el, { x: () => (left ? -1 : 1) * vw() * .5, y: () => (topRow ? -1 : 1) * vh() * .45, scale: 2.4, rotation: r * 4, opacity: 0, duration: .24, ease: 'power2.in' }, .42 + (i % 4) * .015);
    });
    tl.fromTo(grow, { y: 220, rotation: 14, opacity: 0 }, { y: 0, rotation: 3, opacity: 1, duration: .18, ease: 'power2.out' }, .12)
      .to('.people__head', { scale: .8, opacity: 0, duration: .15, ease: 'power2.in' }, .42)
      .to(grow, { x: () => g().x, y: () => g().y, scale: () => g().s, rotation: 0, duration: .38, ease: 'power1.inOut' }, .44)
      .to('.pol--grow figcaption', { opacity: 0, duration: .06 }, .5).to('.pol--grow img', { opacity: 0, duration: .15 }, .62).to({}, { duration: .18 }, .82);
    return () => { doc.classList.remove('team-wash'); KH.white = false; gsap.set([pols, grow, '.people__head'], { clearProps: 'transform,opacity' }); };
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
  gsap.from('.pvs > .pv', { y: 70, opacity: 0, rotation: i => (i - 1) * 3, stagger: .1, duration: 1.1, ease: 'expo.out', clearProps: 'transform,opacity', scrollTrigger: { trigger: '.pvs', start: 'top 85%' } });
  if (!reduced && $('.prep')) gsap.fromTo('.prep__a img', { yPercent: 104, rotation: 5 }, { yPercent: 0, rotation: 0, ease: 'power2.out', scrollTrigger: { trigger: '.prep', start: 'top 72%', end: 'top 12%', scrub: .5 } });
  if (!reduced) {
    const rt = gsap.timeline({ scrollTrigger: { trigger: '.rev', start: 'top 62%' } });
    rt.from('.rev__arch', { yPercent: 30, opacity: 0, duration: 1.1, ease: 'expo.out' })
      .from('.rev__sun', { scale: 0, duration: 1.1, ease: 'back.out(1.6)' }, '<.1')
      .from('.rev__lady', { yPercent: 45, rotation: -6, duration: 1.3, ease: 'back.out(1.3)' }, '<.15')
      .from('.rev__badge', { scale: 0, rotation: -60, duration: .9, ease: 'back.out(2.2)' }, '<.4')
      .from('.rev__note', { opacity: 0, y: 20, rotation: -14, duration: .8, ease: 'back.out(2)' }, '<.2');
    gsap.to('.rev__badge', { rotation: 4, y: -8, duration: 3, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    gsap.from('.rev__track', { y: 70, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.rev__track', start: 'top 88%' } });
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


  // sections moved around: refresh the pins in page order, not in the order they were created
  if (hasGsap) { ScrollTrigger.sort(); ScrollTrigger.refresh(); }

  let touched = false; ['wheel', 'touchstart', 'keydown'].forEach(ev => addEventListener(ev, () => { touched = true; }, { passive: true, once: true }));
  window.addEventListener('load', () => { if (window.__backToCare) { ScrollTrigger.refresh(); window.__backToCare(); return; } if (!touched) { window.scrollTo(0, 0); if (lenis) lenis.scrollTo(0, { immediate: true }); } ScrollTrigger.refresh(); });
  /* back from a page opened inside a service card: land on the services section (the card stays open), not the hero */
  const toCare = () => { const c = $('#care'); if (c) window.__seek(c.getBoundingClientRect().top + window.scrollY - 60); };
  window.addEventListener('pageshow', e => {
    if (!e.persisted) return;
    if (doc.classList.contains('flip-open')) { if (lenis) lenis.start(); toCare(); if (lenis) lenis.stop(); return; }
    window.scrollTo(0, 0); if (lenis) lenis.scrollTo(0, { immediate: true });
  });

  /* arriving from an inner page's link: go to that section once the page has its full height */
  if (window.__go) addEventListener('load', () => setTimeout(() => {
    const el = $(window.__go); if (!el) return;
    const go = () => window.__seek(el.getBoundingClientRect().top + window.scrollY - 60);
    if (hasGsap) ScrollTrigger.refresh();
    go(); setTimeout(go, 500); setTimeout(go, 1200);
  }, 250));
})();
