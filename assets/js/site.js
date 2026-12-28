/* Menu, sticky header, enlarged pictures, video, forms, country tabs */
(() => {
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const burger = $('.burger');
  burger.addEventListener('click', () => { const o = document.body.classList.toggle('open'); burger.setAttribute('aria-expanded', o); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('open')) { document.body.classList.remove('open'); burger.setAttribute('aria-expanded', false); burger.focus(); } });

  const page = () => {
  $$('[data-zoom]').forEach(b => b.addEventListener('click', () => {
    let d = $('#zoom');
    if (!d) { d = document.createElement('dialog'); d.id = 'zoom'; d.innerHTML = '<img alt=""><button type="button">Close</button>'; document.body.append(d); d.addEventListener('click', e => { if (e.target !== $('img', d)) d.close(); }); }
    $('img', d).src = b.dataset.zoom; $('img', d).alt = $('img', b).alt; d.showModal();
  }));
  $$('[data-yt]').forEach(b => b.addEventListener('click', () => { const f = document.createElement('iframe'); f.src = 'https://www.youtube-nocookie.com/embed/' + b.dataset.yt + '?autoplay=1'; f.title = 'TOPRONIX video'; f.allow = 'autoplay; fullscreen'; f.style = 'width:100%;aspect-ratio:16/9;border:0'; b.replaceWith(f); }));
  $$('[data-cont]').forEach(b => b.addEventListener('click', () => { $$('[data-cont]').forEach(x => x.setAttribute('aria-pressed', x === b)); $$('[data-list]').forEach(l => { l.hidden = l.dataset.list !== b.dataset.cont; }); }));

  /* forms: "Copy text" always works. Email, WhatsApp and Send appear when they are set in settings/site.js.
     A message is reported as sent only when the form service has confirmed it. */
  $$('form[data-form]').forEach(form => {
    const st = $('.status', form), say = (t, good) => { st.textContent = t; st.className = 'status ' + (good ? 'ok' : 'err'); };
    const want = new URLSearchParams(window.TXV ? TXV.q : location.search).get('product'), sel = form.elements.product;
    if (want && sel && [...sel.options].some(o => o.value === want)) sel.value = want;
    const rows = () => $$('[data-label]', form).map(e => [e.dataset.label.replace(' *', ''), e.tagName === 'SELECT' ? (e.value ? e.options[e.selectedIndex].text : '') : e.value.trim()]).filter(x => x[1]);
    const text = () => [form.dataset.title, '', ...rows().map(([a, b]) => a + ': ' + (/\n/.test(b) ? '\n' + b : b))].join('\n');
    const bad = () => { for (const e of $$('[required]', form)) if (!e.value.trim()) { e.focus(); return 'Please fill in: ' + e.dataset.label.replace(' *', '') + '.'; } const m = form.elements.email; if (m && !m.checkValidity()) { m.focus(); return 'Please check the email address.'; } return ''; };
    form.addEventListener('click', async e => {
      const b = e.target.closest('[data-act]'); if (!b || b.dataset.act === 'send') return;
      const p = bad(); if (p) return say(p);
      if (b.dataset.act === 'copy') { try { await navigator.clipboard.writeText(text()); say('Copied. You can now paste it into an email or a message.', true); } catch { say('Your browser blocks copying. Please select the text by hand.'); } }
      if (b.dataset.act === 'email') location.href = 'mailto:' + form.dataset.email + '?subject=' + encodeURIComponent(form.dataset.title) + '&body=' + encodeURIComponent(text());
      if (b.dataset.act === 'whatsapp') open('https://wa.me/' + form.dataset.wa + '?text=' + encodeURIComponent(text()), '_blank', 'noopener');
    });
    form.addEventListener('submit', async e => {
      e.preventDefault(); if (!form.dataset.endpoint) return; const p = bad(); if (p) return say(p);
      const b = $('[data-act=send]', form); b.disabled = true; say('Sending …', true);
      try { const r = await fetch(form.dataset.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ subject: form.dataset.title, ...Object.fromEntries(rows()) }) }); if (!r.ok) throw 0; form.reset(); say('Thank you. Your message has been sent.', true); }
      catch { say('That did not work. Please copy the text and send it by email.'); } finally { b.disabled = false; }
    });
  });
  };
  window.TXV ? TXV.run.site = page : page();
})();
