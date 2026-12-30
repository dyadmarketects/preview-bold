/* KHDW · inner pages: menu, accordions, dock, intro and scroll motion */
(() => {
  const doc = document.documentElement; doc.classList.add('js');
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ok = !!(window.gsap && window.ScrollTrigger) && !reduced;
  if (!ok) doc.classList.add('rm');
  let lenis = null;
  if (ok) {
    gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true });
    if (window.Lenis) {
      lenis = new Lenis({ duration: 1.1, smoothWheel: true, wheelMultiplier: .95 });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); window.__lenis = lenis;
    }
  }
  /* nav */
  const nav = $('#nav'), layers = $$('main section, .foot'); let bg0 = '';
  const fam = document.body.hasAttribute('data-fam');   // service pages: the bar wears the family colour all the way down
  if (fam) { const d = document.body.classList.contains('sub--comfort'); nav.classList.toggle('on-dark', d); nav.classList.toggle('on-tint', !d); }
  const theme = () => {
    if (fam) { nav.classList.toggle('is-solid', scrollY > 30 || !!$('.sh--photo')); return; }
    const y = nav.offsetHeight / 2;
    for (const l of layers) {
      const r = l.getBoundingClientRect();
      if (r.top <= y && r.bottom > y) {
        nav.classList.toggle('on-dark', l.dataset.nav === 'dark');
        const b = getComputedStyle(l).backgroundColor;
        if (b !== bg0 && b !== 'rgba(0, 0, 0, 0)') { bg0 = b; nav.style.setProperty('--navbg', b); const c = b.match(/\d+/g).map(Number); nav.classList.toggle('on-tint', l.dataset.nav !== 'dark' && Math.min(...c.slice(0, 3)) < 215); }
      }
    }
    nav.classList.toggle('is-solid', scrollY > 30);
  };
  addEventListener('scroll', theme, { passive: true }); addEventListener('resize', theme); theme();
  const { setMenu, setDD } = window.KHNAV;
  const dock = $('.dock'), dkt = $('.dock-t', dock);
  const setDock = on => { dock.classList.toggle('on', on); dkt.setAttribute('aria-expanded', on); };
  dkt.addEventListener('click', () => setDock(!dock.classList.contains('on')));
  addEventListener('scroll', () => {
    const e = $('.end').getBoundingClientRect().top;
    const s = scrollY > innerHeight * .7 && e > innerHeight * .6; dock.classList.toggle('show', s); if (!s) setDock(false);
  }, { passive: true });
  document.addEventListener('click', e => {
    if (!e.target.closest('.dock')) setDock(false);
    const a = e.target.closest('a[href^="#"]'), t = a && a.hash.length > 1 && $(a.hash);
    if (t) { e.preventDefault(); setMenu(false); lenis ? lenis.scrollTo(t, { offset: -70, duration: 1.3 }) : t.scrollIntoView(); }
  });
  addEventListener('keydown', e => { if (e.key === 'Escape') setDock(false); });

  // the head script adds js-late if this file arrives slowly or fails: the page is already showing everything, so skip the intro
  const late = doc.classList.contains('js-late'); window.__khRun = 1; doc.classList.remove('js-late');
  const S = window.__SUB = { intro: ok && !late ? 0 : 1 };
  if (!ok) return;

  /* split a heading into words without touching its text */
  const split = el => {
    const out = [];
    const walk = n => [...n.childNodes].forEach(c => {
      if (c.nodeType === 3) {
        const f = document.createDocumentFragment();
        c.data.split(/(\s+)/).forEach(w => { if (!w) return; if (/^\s+$/.test(w)) f.append(' '); else { const s = document.createElement('span'); s.className = 'wd'; s.textContent = w; f.append(s); out.push(s); } });
        c.replaceWith(f);
      } else if (c.nodeType === 1) walk(c);
    });
    walk(el); return out;
  };
  const clear = 'transform,filter,opacity,willChange';

  /* hero: the paper tears open, the model spins out, words sharpen into place, the pen underlines */
  const hw = split($('.sh__h'));
  const tl = gsap.timeline({ delay: .1 });
  $$('.sh [data-in]').forEach(e => e.removeAttribute('data-in'));
  // the paper, the lede and the buttons rise in through CSS (sub.css) so they never wait for this file
  tl.to(S, { intro: 1, duration: 1.7, ease: 'expo.out' }, .3)
    .from(hw, { opacity: 0, y: 46, x: i => (i % 2 ? 26 : -26), filter: 'blur(16px)', duration: 1.05, ease: 'expo.out', stagger: .085, clearProps: clear }, .15)
    .from('.crumb', { opacity: 0, y: -14, duration: .6 }, .2)
    .from('.sh .cut', { opacity: 0, scale: .2, rotate: i => (i % 2 ? 50 : -50), y: 60, duration: 1.05, ease: 'back.out(1.7)', stagger: .13 }, .8)
    .from('.sh .cloudy', { opacity: 0, x: 90, duration: 1.4, ease: 'expo.out', stagger: .15 }, .6)
    .from('.sh .note', { opacity: 0, scale: .6, duration: .5, ease: 'back.out(2)' }, 1.6);

  /* the pen: each scribble is drawn the way a hand draws it. A pen stroke starts slowly
     as the pen bites, speeds up through the middle and settles as it lands (a minimum-jerk
     curve, nudged so the start is the slow part). Then the pen lifts, travels back and
     makes a slightly quicker second pass. Pressure builds over the first part of each stroke. */
  const mj = t => t * t * t * (t * (6 * t - 15) + 10);
  const hand = k => t => mj(Math.pow(t, k));
  $$('.sh .scrib, .lineup .scrib').forEach(svg => {
    const p = svg.querySelectorAll('path');
    const sw = parseFloat(getComputedStyle(p[0]).strokeWidth) || 6;
    let t = .9;
    p.forEach((el, i) => {
      const d = i ? .46 : .64;
      gsap.set(el, { strokeDashoffset: i ? -1 : 1, opacity: 0 });   // top line left to right, bottom line right to left
      tl.set(el, { opacity: 1 }, t)
        .fromTo(el, { strokeWidth: sw * .5 }, { strokeWidth: sw, duration: d * .45, ease: 'sine.out', autoRound: false }, t)
        .to(el, { strokeDashoffset: 0, duration: d, ease: hand(i ? 1.15 : 1.25), autoRound: false }, t);
      t += d + .11;
    });
  });
  if (late) tl.progress(1);


  /* photo hero: comes into focus, then drifts slower than the page */
  const ph = $('.sh__photo img');
  if (ph) {
    if (!late) gsap.from(ph, { scale: 1.06, duration: 1.4, ease: 'expo.out' });   // already on screen from the first paint: it only settles
    if (!late) gsap.from('.sh__sun', { scale: 0, duration: 1.2, delay: .5, ease: 'back.out(1.5)' });
    gsap.to('.sh__photo', { yPercent: 9, ease: 'none', scrollTrigger: { trigger: '.sh--photo', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.sh__sun', { yPercent: -45, ease: 'none', scrollTrigger: { trigger: '.sh--photo', start: 'top top', end: 'bottom top', scrub: true } });
    const st = { trigger: '.mshow__art', start: 'top 72%', once: true };
    gsap.from('.mshow__art .tearbox', { scale: .12, rotate: -22, opacity: 0, duration: 1.25, ease: 'back.out(1.35)', scrollTrigger: st });
    gsap.from('.mshow__art .cut', { opacity: 0, scale: .2, rotate: i => (i % 2 ? 50 : -50), y: 60, duration: 1.05, delay: .5, ease: 'back.out(1.7)', stagger: .13, scrollTrigger: st });
    gsap.from('.land__sun', { scale: 0, ease: 'back.out(1.4)', duration: 1.2, scrollTrigger: { trigger: '.land', start: 'top 45%', once: true } });
    gsap.from('.mshow__p > div', { opacity: 0, x: 50, duration: .9, ease: 'expo.out', stagger: .12, clearProps: clear, scrollTrigger: { trigger: '.mshow__p', start: 'top 86%', once: true } });
  }
  /* gentle depth on the hero collage */
  if (matchMedia('(hover:hover)').matches) {
    const cuts = $$('.sh .cut, .sh .cloudy').map((el, i) => ({ x: gsap.quickTo(el, 'xPercent', { duration: .9 }), y: gsap.quickTo(el, 'yPercent', { duration: .9 }), k: 4 + i * 2.5 }));
    tl.eventCallback('onComplete', () => addEventListener('pointermove', e => { if (scrollY > innerHeight) return; const mx = e.clientX / innerWidth - .5, my = e.clientY / innerHeight - .5; cuts.forEach(c => { c.x(-mx * c.k); c.y(-my * c.k); }); }, { passive: true }));
  }
  /* headings sharpen as they arrive */
  $$('main .h2').forEach(h => {
    const w = split(h);
    gsap.from(w, { opacity: 0, y: 34, x: i => (i % 2 ? 18 : -18), filter: 'blur(12px)', duration: .95, ease: 'expo.out', stagger: .045, clearProps: clear, scrollTrigger: { trigger: h, start: 'top 86%', once: true } });
  });
  /* cards deal in like paper */
  const deal = (sel, o = {}) => $$(sel).forEach(g => gsap.from(g.children, { opacity: 0, y: 70, rotate: i => (i % 2 ? 4 : -4), duration: 1, ease: 'expo.out', stagger: .09, clearProps: clear, scrollTrigger: { trigger: g, start: 'top 86%', once: true }, ...o }));
  deal('.fit__row'); deal('.duo'); deal('.more__g'); deal('.trio__g'); deal('.crew');
  $$('.rows').forEach(g => gsap.from(g.children, { opacity: 0, x: 60, duration: .8, ease: 'expo.out', stagger: .08, clearProps: clear, scrollTrigger: { trigger: g, start: 'top 84%', once: true } }));
  $$('main > section .tearbox').forEach(t => gsap.from(t, { scale: .25, rotate: 16, opacity: 0, duration: 1.2, ease: 'back.out(1.3)', scrollTrigger: { trigger: t, start: 'top 84%', once: true } }));
  /* a picture that pops in each time it scrolls into view and pops back out as it leaves */
  $$('.fig--pop .pop').forEach(t => {
    gsap.set(t, { scale: .3, rotate: -14, opacity: 0, transformOrigin: '50% 60%' });
    const inn = () => gsap.to(t, { scale: 1, rotate: 0, opacity: 1, duration: 1, ease: 'back.out(1.8)', overwrite: true });
    const out = () => gsap.to(t, { scale: .45, rotate: 10, opacity: 0, duration: .45, ease: 'back.in(1.6)', overwrite: true });
    ScrollTrigger.create({ trigger: t.closest('.band__art') || t, start: 'top 85%', end: 'bottom 12%', onEnter: inn, onEnterBack: inn, onLeave: out, onLeaveBack: out });
  });
  $$('.band .fig:not(.fig--pop), .faq__side img, .doc__p img').forEach(t => gsap.from(t, { y: 90, opacity: 0, duration: 1.1, delay: .2, ease: 'back.out(1.4)', scrollTrigger: { trigger: t.parentElement, start: 'top 82%', once: true } }));
  $$('.end .form').forEach(t => gsap.from(t, { y: 80, rotate: 2.5, opacity: 0, duration: 1.1, ease: 'expo.out', clearProps: clear, scrollTrigger: { trigger: t, start: 'top 86%', once: true } }));
  $$('.kraft').forEach(t => gsap.from(t, { rotate: -9, y: 60, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: t, start: 'top 84%', once: true } }));
  $$('.pic, .prose > *:not(.h2), .phase__n').forEach(t => gsap.from(t, { y: 44, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: t, start: 'top 88%', once: true } }));
  $$('.pic > img, .band .fig').forEach(t => gsap.to(t, { yPercent: -6, ease: 'none', scrollTrigger: { trigger: t.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }));
  addEventListener('load', () => ScrollTrigger.refresh());
})();
