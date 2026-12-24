/* KHDW · shared by every page: service menus and the request form */
(() => {
  /* ---- CONNECT THE FORM HERE AT LAUNCH ----
     Paste the address of the practice's (HIPAA-ready) form service between the quotes.
     Every form on the site uses it. While it is empty, forms say plainly that nothing was sent. */
  const ENDPOINT = '';

  /* services open to show their treatments, one at a time */
  document.addEventListener('click', e => {
    const b = e.target.closest('.smenu__t'); if (!b) return;
    const li = b.closest('.smenu__i'), on = !li.classList.contains('open');
    li.parentElement.querySelectorAll('.smenu__i').forEach(x => { const o = x === li && on, t = x.querySelector('.smenu__t'); x.classList.toggle('open', o); if (t) t.setAttribute('aria-expanded', o); });
  });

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
