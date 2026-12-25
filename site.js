/* KHDW · shared by every page: service menus and the request form */
(() => {
  /* ---- CONNECT THE FORM HERE AT LAUNCH ----
     Paste the address of the practice's (HIPAA-ready) form service between the quotes.
     Every form on the site uses it. While it is empty, forms say plainly that nothing was sent. */
  const ENDPOINT = '';

  /* ---- menus ---- */
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const root = document.documentElement, burger = $('.burger'), mnav = $('#mnav');
  const dds = $$('[data-dd]').map(el => ({ el, btn: $('.dd__btn', el), t: 0 })), canHover = () => matchMedia('(hover:hover)').matches;
  const ddSet = (d, on) => { clearTimeout(d.t); d.el.classList.toggle('open', on); d.btn.setAttribute('aria-expanded', on); if (on) dds.forEach(o => o !== d && ddSet(o, false)); };
  const setDD = on => dds.forEach(d => ddSet(d, on));
  dds.forEach(d => {
    // mouse: point to open, click to go to the page. Touch: first tap opens, second tap goes to the page.
    d.btn.addEventListener('click', e => { if (!canHover() && !d.el.classList.contains('open')) { e.preventDefault(); ddSet(d, true); } });
    d.btn.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'ArrowDown') { e.preventDefault(); ddSet(d, true); const a = $('.dd__panel a', d.el); if (e.key === 'ArrowDown' && a) requestAnimationFrame(() => a.focus()); } });
    d.el.addEventListener('mouseenter', () => { if (canHover()) { clearTimeout(d.t); d.t = setTimeout(() => ddSet(d, true), dds.some(o => o.el.classList.contains('open')) ? 0 : 90); } });
    d.el.addEventListener('mouseleave', () => { if (canHover()) { clearTimeout(d.t); d.t = setTimeout(() => ddSet(d, false), 240); } });
    d.el.addEventListener('focusout', e => { if (e.relatedTarget && !d.el.contains(e.relatedTarget)) ddSet(d, false); });
  });
  document.addEventListener('click', e => dds.forEach(d => { if (!d.el.contains(e.target)) ddSet(d, false); }));
  const setMenu = on => {
    document.body.classList.toggle('menu-open', on); burger.setAttribute('aria-expanded', on);
    burger.setAttribute('aria-label', on ? 'Close menu' : 'Open menu'); mnav.setAttribute('aria-hidden', !on);
    const l = window.__lenis; if (l) on ? l.stop() : l.start();
  };
  burger.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
  matchMedia('(min-width:1181px)').addEventListener('change', e => { if (e.matches) setMenu(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape') { const o = dds.find(d => d.el.classList.contains('open')); setDD(false); if (o && o.el.contains(document.activeElement)) o.btn.focus(); if (document.body.classList.contains('menu-open')) { setMenu(false); burger.focus(); } } });
  window.KHNAV = { setMenu, setDD };

  /* ---- anything that folds open: in every set, opening one closes the others ---- */
  let rt; const settle = el => { if (!window.ScrollTrigger || el.closest('.flip, .mnav')) return; clearTimeout(rt); rt = setTimeout(() => ScrollTrigger.refresh(), 650); };
  const fold = (item, btn, group, sel) => {
    const on = !item.classList.contains('open');
    $$(sel, group).forEach(x => { if (x !== item && x.classList.contains('open') && x.parentElement === item.parentElement) { x.classList.remove('open'); const b = $('[aria-expanded]', x); if (b) b.setAttribute('aria-expanded', false); } });
    item.classList.toggle('open', on); btn.setAttribute('aria-expanded', on); settle(item);
  };
  document.addEventListener('click', e => {
    let b;
    if (b = e.target.closest('.mm1[aria-expanded], .mm2[aria-expanded]')) { const i = b.closest('.mmx'); return fold(i, b, i.parentElement, '.mmx'); }
    if (b = e.target.closest('.acc__btn')) { const i = b.closest('.acc__item'); return fold(i, b, i.parentElement, '.acc__item'); }
    if (b = e.target.closest('.fee__row')) { const i = b.closest('.fee'); return fold(i, b, i.parentElement, '.fee'); }
    if (b = e.target.closest('.acc__morebtn')) { b.closest('.acc').classList.add('show-all'); b.setAttribute('aria-expanded', true); settle(b); }
  });

  /* ---- films: play on request, pause when scrolled away, nudge the visit button at the end ---- */
  $$('[data-film]').forEach(f => {
    const v = $('video', f), b = $('.film__play', f), sec = f.closest('section'), cta = sec && $('.scene__ctas .btn--accent, .nx .btn--accent', sec);
    const set = f.closest('.films'), it = f.closest('.films__i');
    b.addEventListener('click', () => {
      $$('[data-film] video').forEach(o => { if (o !== v) o.pause(); });
      if (set) { $$('.films__i.is-on', set).forEach(o => o.classList.remove('is-on')); it.classList.add('is-on'); requestAnimationFrame(() => { const r = f.getBoundingClientRect(); if (r.top < 90 || r.bottom > innerHeight) { const y = r.top + scrollY - Math.max(100, (innerHeight - r.height) / 2); window.__lenis ? window.__lenis.scrollTo(y) : scrollTo({ top: y, behavior: 'smooth' }); } }); }
      f.classList.add('is-on'); v.controls = true; const r = v.play(); if (r && r.catch) r.catch(() => {}); v.focus({ preventScroll: true }); });
    ['play', 'pause', 'ended'].forEach(n => v.addEventListener(n, () => document.documentElement.classList.toggle('film-on', $$('[data-film] video').some(o => !o.paused && !o.ended))));
    v.addEventListener('ended', () => { if (cta) { cta.classList.remove('nudge'); void cta.offsetWidth; cta.classList.add('nudge'); } });
    new IntersectionObserver(e => { if (!e[0].isIntersecting && !v.paused && document.pictureInPictureElement !== v) v.pause(); }, { threshold: .15 }).observe(f);
  });

  /* ---- exam light by the form: switches on when you reach it, stays lit, replay or pause any time ---- */
  $$('[data-lamp]').forEach(f => {
    const v = $('video', f), b = $('.lamp__b', f); let held = matchMedia('(prefers-reduced-motion:reduce)').matches;
    const ui = () => { const off = v.paused || v.ended; f.classList.toggle('is-off', off); b.setAttribute('aria-label', off ? 'Play the video' : 'Pause the video'); };
    ['play', 'pause', 'ended'].forEach(n => v.addEventListener(n, ui)); ui();
    b.addEventListener('click', () => { if (v.paused || v.ended) { held = false; v.play().catch(() => {}); } else { held = true; v.pause(); } });
    new IntersectionObserver(e => { if (e[0].isIntersecting) { if (!held && !v.ended) v.play().catch(() => {}); } else if (!v.paused) v.pause(); }, { threshold: .4 }).observe(f);
  });

  /* balloons: only the ones on screen move, and they rise gently with the scroll */
  { const B = $$('[data-bal]'), up = new Set(), calm = matchMedia('(prefers-reduced-motion:reduce)').matches; let on = 0;
    const lift = () => { on = 0; up.forEach(b => { const r = b.parentElement.getBoundingClientRect(), y = r.top + b.offsetTop + b.offsetHeight / 2; b.style.setProperty('--by', (Math.max(-1, Math.min(1, y / innerHeight - .5)) * 54).toFixed(1) + 'px'); }); };
    if (B.length && !calm) { const io = new IntersectionObserver(es => { es.forEach(e => { e.isIntersecting ? up.add(e.target) : up.delete(e.target); e.target.classList.toggle('is-up', e.isIntersecting); }); lift(); }, { rootMargin: '80px' }); B.forEach(b => io.observe(b)); addEventListener('scroll', () => { if (!on && up.size) on = requestAnimationFrame(lift); }, { passive: true }); }
  }

  document.querySelectorAll('[data-form]').forEach(f => f.addEventListener('submit', async e => {
    e.preventDefault();
    const msg = f.querySelector('.form__msg'), btn = f.querySelector('[type=submit]');
    const say = t => { msg.innerHTML = t; msg.hidden = false; msg.focus({ preventScroll: true }); };
    const call = 'Please call us at <a href="tel:+15052682741">(505) 268-2741</a>.';
    f.querySelectorAll('[aria-invalid]').forEach(i => i.removeAttribute('aria-invalid'));
    const bad = [...f.elements].filter(i => i.willValidate && !i.checkValidity());
    if (bad.length) {
      bad.forEach(i => i.setAttribute('aria-invalid', 'true'));
      say(bad.some(i => i.name === 'email' && i.value) ? 'That email address doesn’t look complete. Could you check it?' : 'Please add your name and email so we can reply.');
      bad[0].focus(); return;
    }
    if (!ENDPOINT) return say('This is a preview of the new website, so your request was not sent. ' + call);
    btn.disabled = true;
    try {
      const r = await fetch(ENDPOINT, { method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(f) });
      if (!r.ok) throw 0;
      f.reset(); say('Thank you. We have your request and will be in touch soon.');
    } catch (_) { say('Sorry, that didn’t go through. ' + call); }
    btn.disabled = false;
  }));
})();
