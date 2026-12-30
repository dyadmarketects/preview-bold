/* KHDW · shared by every page: service menus and the request form */
(() => {
  /* Website requests go to the office inbox (FormSubmit). The office follows up by phone or email. */
  const ENDPOINT = 'https://formsubmit.co/office@kylehenrydental.com';
  const REPLY = 'Thank you for reaching out to Kyle Henry Dental & Wellness. We received your request, and a member of Dr. Henry\u2019s team will get back to you during office hours to learn what you\u2019re hoping for and find a time for your visit.\n\nOur hours are Monday to Wednesday, 7:30 am to 4:30 pm, and Thursday, 7:30 am to 3 pm. If you\u2019re in pain or would like to talk sooner, please call us at (505) 268-0046.\n\nPlease don\u2019t reply with private medical details. We\u2019ll talk those through with you directly.\n\nKyle Henry Dental & Wellness\n1109 Cardenas Dr NE, Albuquerque, NM 87110\nkylehenrydental.com';
  /* TEST-CC-START: until launch (Jan 1, 2027) requests go only to the DYAD test inbox, copied to Karen. go-live removes this block. */
  const TESTING = Date.now() < Date.parse('2027-01-01T00:00:00-07:00');
  const TEST_TO = TESTING ? 'https://formsubmit.co/' + atob('ZHlhZG1hcmtldGVjdHNAZ21haWwuY29t') : '';
  const TEST_CC = TESTING ? atob('a2FyZW5nQHNhbmNoZXpoZW5yeWRlbnRhbC5jb20=') : '';
  /* TEST-CC-END */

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
      // slow connection or Data Saver: play the smaller 720p file on every screen size (switched only now, so nothing downloads early)
      if (window.__slow && !v.currentTime) { const s7 = v.querySelector('source[media]'); if (s7 && s7.media) { s7.removeAttribute('media'); v.load(); } }
      f.classList.add('is-on'); v.controls = true; const r = v.play(); if (r && r.catch) r.catch(() => {}); v.focus({ preventScroll: true }); });
    ['play', 'pause', 'ended'].forEach(n => v.addEventListener(n, () => document.documentElement.classList.toggle('film-on', $$('[data-film] video').some(o => !o.paused && !o.ended))));
    v.addEventListener('ended', () => { if (cta) { cta.classList.remove('nudge'); void cta.offsetWidth; cta.classList.add('nudge'); } });
    new IntersectionObserver(e => { if (!e[0].isIntersecting && !v.paused && document.pictureInPictureElement !== v) v.pause(); }, { threshold: .15 }).observe(f);
  });

  /* ---- exam light by the form: switches on when you reach it, stays lit, replay or pause any time ---- */
  $$('[data-lamp]').forEach(f => {
    const v = $('video', f), b = $('.lamp__b', f); let held = matchMedia('(prefers-reduced-motion:reduce)').matches || !!window.__slow;   // slow connection: the poster stays until someone presses play
    const ui = () => { const off = v.paused || v.ended; f.classList.toggle('is-off', off); b.setAttribute('aria-label', off ? 'Play the video' : 'Pause the video'); };
    ['play', 'pause', 'ended'].forEach(n => v.addEventListener(n, ui)); ui();
    b.addEventListener('click', () => { if (v.paused || v.ended) { held = false; v.play().catch(() => {}); } else { held = true; v.pause(); } });
    new IntersectionObserver(e => { if (e[0].isIntersecting) { if (!held && !v.ended) v.play().catch(() => {}); } else if (!v.paused) v.pause(); }, { threshold: .4 }).observe(f);
  });

  /* fees: the Sandia wash fades in while the section is on screen and fades out as it leaves */
  $$('.fees__sandia').forEach(m => new IntersectionObserver(e => m.classList.toggle('is-on', e[0].isIntersecting), { threshold: .12 }).observe(m.parentNode));

  /* balloons: only the ones on screen move, and they rise gently with the scroll */
  { const B = $$('[data-bal]'), up = new Set(), calm = matchMedia('(prefers-reduced-motion:reduce)').matches; let on = 0;
    const lift = () => { on = 0; up.forEach(b => { const r = b.parentElement.getBoundingClientRect(), y = r.top + b.offsetTop + b.offsetHeight / 2; b.style.setProperty('--by', (Math.max(-1, Math.min(1, y / innerHeight - .5)) * 54).toFixed(1) + 'px'); }); };
    if (B.length && !calm) { const io = new IntersectionObserver(es => { es.forEach(e => { e.isIntersecting ? up.add(e.target) : up.delete(e.target); e.target.classList.toggle('is-up', e.isIntersecting); }); lift(); }, { rootMargin: '80px' }); B.forEach(b => io.observe(b)); addEventListener('scroll', () => { if (!on && up.size) on = requestAnimationFrame(lift); }, { passive: true }); }
  }

  /* ---- request form: plain-language checks before anything is sent ---- */
  const fmtPhone = v => { const d = v.replace(/\D/g, '').replace(/^1(?=\d{10})/, '').slice(0, 10); if (d.length < 4) return d; if (d.length < 7) return '(' + d.slice(0, 3) + ') ' + d.slice(3); return '(' + d.slice(0, 3) + ') ' + d.slice(3, 6) + '-' + d.slice(6); };
  const why = i => {
    const v = (i.value || '').trim();
    if (i.name === 'name') return v.length < 2 ? 'Please add your name.' : '';
    if (i.name === 'email') return !v ? 'Please add your email so we can reply.' : (/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v) ? '' : 'That email doesn’t look complete. It should look like name@example.com.');
    if (i.name === 'phone') { const d = v.replace(/\D/g, '').replace(/^1(?=\d{10})/, ''); return !d ? 'Please add a phone number so we can call you back.' : (d.length === 10 ? '' : 'Please enter a 10-digit phone number, like (505) 268-0046.'); }
    if (i.name === 'human') return i.checked ? '' : 'Please tick the box to show you’re not a robot.';
    return '';
  };
  const mark = (i, t) => {
    const holder = i.closest('label') || i.parentElement; let e = holder.querySelector('.form__err');
    if (!t) { i.removeAttribute('aria-invalid'); if (e) e.remove(); return; }
    i.setAttribute('aria-invalid', 'true');
    if (!e) { e = document.createElement('span'); e.className = 'form__err'; e.id = 'err-' + Math.random().toString(36).slice(2, 8); holder.append(e); i.setAttribute('aria-describedby', e.id); }
    e.textContent = t;
  };
  document.querySelectorAll('[data-form]').forEach(f => {
    const born = Date.now();
    // our own friendly checks take over from the browser's (without scripts the browser's required-field checks still work)
    f.setAttribute('novalidate', '');
    // warm up the connection to the form service as soon as someone starts filling in the form (saves a second or so on a slow phone)
    f.addEventListener('focusin', () => { if (document.querySelector('link[data-fs]')) return; const l = document.createElement('link'); l.rel = 'preconnect'; l.href = 'https://formsubmit.co'; l.dataset.fs = ''; document.head.append(l); }, { once: true });
    const sendBtn = f.querySelector('[type=submit]'), sendHTML = sendBtn ? sendBtn.innerHTML : '';
    // coming back with the browser's Back button: the button reads "Request a visit" again and can be used
    addEventListener('pageshow', () => { delete f.dataset.busy; if (sendBtn) { sendBtn.innerHTML = sendHTML; sendBtn.removeAttribute('aria-disabled'); } f.removeAttribute('aria-busy'); });
    const fields = ['name', 'phone', 'email'].map(n => f.elements[n]).filter(Boolean);
    fields.forEach(i => {
      const lab = i.closest('label');
      if (lab && i.type !== 'checkbox' && !lab.querySelector('.req') && lab.firstChild.nodeType === 3) { const t = document.createElement('span'); t.textContent = lab.firstChild.textContent; t.insertAdjacentHTML('beforeend', '<span class="req" aria-hidden="true"> *</span>'); lab.firstChild.replaceWith(t); }
      i.addEventListener(i.type === 'checkbox' ? 'change' : 'blur', () => { if (i.type === 'checkbox' || i.value) mark(i, why(i)); });
      i.addEventListener('input', () => { if (i.hasAttribute('aria-invalid')) mark(i, why(i)); });
    });
    if (f.elements.phone) f.elements.phone.addEventListener('blur', e => { const p = e.target; if (p.value) p.value = fmtPhone(p.value); });
    const note = document.createElement('p'); note.className = 'form__req'; note.innerHTML = '<span class="req">*</span> Required'; f.querySelector('h3, h2') ? f.querySelector('h3, h2').after(note) : f.prepend(note);

    f.addEventListener('submit', e => {
      const msg = f.querySelector('.form__msg');
      const say = t => { msg.innerHTML = t; msg.hidden = false; msg.focus({ preventScroll: true }); };
      const bad = fields.filter(i => { const t = why(i); mark(i, t); return !!t; });
      if (bad.length) {
        e.preventDefault();
        say(bad.length === 1 ? 'Almost there: please fix the highlighted field.' : 'Almost there: please fix the ' + bad.length + ' highlighted fields.');
        bad[0].focus(); return;
      }
      // a second tap while a slow connection is still sending would send the request twice
      if (f.dataset.busy) { e.preventDefault(); return; }
      f.dataset.busy = '1'; f.setAttribute('aria-busy', 'true');
      // all good: hand the request to the form service, which shows Google's "I'm not a robot" check and then brings the visitor back here
      if (f.elements.phone) f.elements.phone.value = fmtPhone(f.elements.phone.value);
      const flag = Date.now() - born < 2500;
      const set = (n, v) => { let i = f.querySelector('input[type=hidden][name="' + n + '"]'); if (!i) { i = document.createElement('input'); i.type = 'hidden'; i.name = n; f.append(i); } i.value = v; };
      const back = new URL(location.href); back.hash = ''; back.searchParams.set('sent', '1');
      if (f.id) back.hash = f.id; else { const s = f.closest('section[id]'); if (s) back.hash = s.id; }
      set('_subject', (flag ? '[Check: possible spam] ' : '') + 'Website request: ' + (f.elements.interest ? f.elements.interest.value : 'A visit') + ' (' + f.elements.name.value.trim() + ')');
      set('_template', 'table'); set('_autoresponse', REPLY); set('_next', back.href); set('_url', location.href.split('?')[0]);
      if (typeof TEST_CC !== 'undefined' && TEST_CC) set('_cc', TEST_CC);
      f.action = (typeof TEST_TO !== 'undefined' && TEST_TO) || ENDPOINT; f.method = 'post';
      if (sendBtn) { sendBtn.innerHTML = 'Sending…'; sendBtn.setAttribute('aria-disabled', 'true'); }
    });
    // back from the form service: say thank you where they left off
    if (new URLSearchParams(location.search).get('sent') === '1') {
      const target = (location.hash && (document.querySelector(location.hash + '[data-form]') || document.querySelector(location.hash + ' [data-form]'))) || f;
      if (target === f) {
        const call = '<a href="tel:+15052680046">(505) 268-0046</a>';
        const done = document.createElement('div'); done.className = 'form__done'; done.setAttribute('role', 'status'); done.tabIndex = -1;
        done.innerHTML = '<h3>Thank you.</h3><p>We have your request, and a member of Dr. Henry’s team will get back to you during office hours. A confirmation is on its way to your email. If you don’t see it, check your spam folder.</p><p class="form__done-call">In pain, or prefer to talk now? Call ' + call + '.</p><button class="btn btn--line form__again" type="button">Send another request</button>';
        f.classList.add('is-sent'); f.insertBefore(done, f.firstChild);
        const u = new URL(location.href); u.searchParams.delete('sent'); history.replaceState(null, '', u.pathname + u.search + u.hash);
        setTimeout(() => { done.scrollIntoView({ block: 'center' }); done.focus({ preventScroll: true }); }, 400);
        done.querySelector('.form__again').addEventListener('click', () => { done.remove(); f.classList.remove('is-sent'); const n = f.elements.name; if (n) n.focus(); });
      }
    }
  });
})();
