/* Flipbook. The page-flip library starts only when somebody opens the catalog, and pages load as they are needed. */
(() => { const run = () => {
  const el = document.querySelector('[data-book]'); if (!el) return;
  const R = document.body.dataset.root, N = +el.dataset.book, host = el.querySelector('.st-host'), out = el.querySelector('output'), prev = el.querySelector('.ar.p'), next = el.querySelector('.ar.n');
  const src = i => `${R}flipbook/${String(i + 1).padStart(3, '0')}.avif`, put = (im, i) => { im.onerror = () => { im.onerror = null; im.src = src(i).replace('.avif', '.webp'); }; im.src = src(i); }; /* WebP for browsers without AVIF */ let f, w = 0;
  const label = i => { const one = f.getOrientation() === 'portrait', a = one || i % 2 || !i ? i + 1 : i; out.textContent = (one || a === 1 || a === N ? a : a + '–' + Math.min(N, a + 1)) + ' / ' + N; prev.hidden = i <= 0; next.hidden = i >= N - 1; el.querySelectorAll('.pg img').forEach((im, k) => { if (!im.src && Math.abs(k - i) < 7) window.TXV && TXV.page ? TXV.page(im, k) : put(im, k); }); };
  function start(at = 0) {
    const full = document.fullscreenElement === el, W = el.clientWidth - parseFloat(getComputedStyle(el).paddingLeft) * 2, H = full ? innerHeight - 90 : Math.max(420, Math.min(innerHeight - 170, 860));
    const one = W < 720, pw = Math.floor(Math.min(one ? W : W / 2, H / 1.414)); w = el.clientWidth;
    host.innerHTML = `<div style="width:${one ? pw : pw * 2}px"><div class="st">${Array.from({ length: N }, (_, i) => `<div class="pg" data-density="${i === 0 || i === N - 1 ? 'hard' : 'soft'}" style="background:#D6D8DB"><img alt="Catalog page ${i + 1}" style="width:100%;height:100%"></div>`).join('')}</div></div>`;
    const box = host.querySelector('.st');
    f = new St.PageFlip(box, { width: pw, height: Math.round(pw * 1.414), size: 'fixed', showCover: true, usePortrait: one, maxShadowOpacity: .35, mobileScrollSupport: true, flippingTime: matchMedia('(prefers-reduced-motion:reduce)').matches ? 1 : 650, startPage: at });
    f.loadFromHTML(box.querySelectorAll('.pg')); f.on('flip', e => label(e.data)); label(at);
  }
  const go = d => { if (!f) return start(d > 0 ? 1 : 0); d > 0 ? f.flipNext() : f.flipPrev(); };
  const again = () => { if (f && el.clientWidth && Math.abs(el.clientWidth - w) > 4) { const i = f.getCurrentPageIndex(); f.destroy(); start(i); } };
  host.querySelector('.cover').addEventListener('click', () => start(1)); next.addEventListener('click', () => go(1)); prev.addEventListener('click', () => go(-1));
  el.tabIndex = -1; el.addEventListener('keydown', e => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); });
  const fs = el.querySelector('[data-a=full]'); if (!el.requestFullscreen) fs.hidden = true;
  fs.addEventListener('click', () => { if (!f) start(1); document.fullscreenElement ? document.exitFullscreen() : el.requestFullscreen().catch(() => { fs.hidden = true; }); });
  document.addEventListener('fullscreenchange', () => { fs.textContent = document.fullscreenElement ? 'Close full screen' : 'Full screen'; setTimeout(() => { w = 0; again(); }, 120); });
  let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(again, 200); });
};
  window.TXV ? TXV.run.book = run : run();
})();
