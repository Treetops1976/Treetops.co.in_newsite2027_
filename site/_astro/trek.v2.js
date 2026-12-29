// Trek pages: the side tab opens the list of sections, and the photo gallery opens full screen.
(() => {
  const tab = document.querySelector('.sidetab'), panel = document.querySelector('.sidenav');
  if (tab && panel) {
    const links = [...panel.querySelectorAll('a')], name = tab.querySelector('span');
    const hero = document.querySelector('.hero'), end = document.getElementById('photos');
    let current;
    // the tab slides in once the opening picture has passed, and leaves after the last section
    const place = () => {
      const on = scrollY > (hero ? hero.offsetHeight * .6 : 300) && (!end || end.getBoundingClientRect().bottom > innerHeight * .5);
      tab.classList.toggle('on', on);
      let now = null;
      links.forEach(a => {
        const t = document.querySelector(a.hash);
        if (t && t.getClientRects().length && t.getBoundingClientRect().top <= innerHeight * .4) now = a;
      });
      if (now === current) return;
      current = now;
      links.forEach(a => a.setAttribute('aria-current', String(a === now)));
      name.textContent = now ? now.textContent : 'Sections';
    };
    addEventListener('scroll', place, { passive: true });
    addEventListener('resize', place);
    place();

    const close = after => {
      if (!panel.open || panel.classList.contains('closing')) return;
      panel.classList.add('closing');
      setTimeout(() => {
        panel.close(); panel.classList.remove('closing');
        document.documentElement.style.overflow = '';
        if (after) after();
      }, 250);
    };
    tab.addEventListener('click', () => { place(); panel.showModal(); document.documentElement.style.overflow = 'hidden'; });
    panel.querySelector('[data-close]').addEventListener('click', () => close());
    panel.addEventListener('cancel', e => { e.preventDefault(); close(); });
    panel.addEventListener('click', e => { if (e.target === panel && e.clientX < panel.getBoundingClientRect().left) close(); });
    let x0 = null;
    panel.addEventListener('pointerdown', e => { x0 = e.clientX; });
    panel.addEventListener('pointerup', e => { if (x0 !== null && e.clientX - x0 > 60) close(); x0 = null; });
    links.forEach(a => a.addEventListener('click', e => {
      e.preventDefault();
      // "Included" and "What to bring" arrive opened
      (a.dataset.open || '').split(' ').filter(Boolean).forEach(id => { document.getElementById(id).open = true; });
      close(() => {
        const u = new URL(location.href); u.hash = a.hash; history.replaceState(null, '', u);
        document.querySelector(a.hash).scrollIntoView();
      });
    }));
  }

  const box = document.querySelector('.gal-box');
  const items = [...document.querySelectorAll('.gal-item')];
  if (!box || !items.length) return;
  const img = box.querySelector('img'), caption = box.querySelector('p'), count = box.querySelector('.gal-top>span');
  let i = 0, x0 = null;
  const show = n => {
    i = (n + items.length) % items.length;
    const source = items[i].querySelector('img');
    img.src = items[i].dataset.full; img.alt = source.alt;
    caption.textContent = items[i].querySelector('span').textContent;
    count.textContent = `${i + 1} / ${items.length}`;
  };
  items.forEach((b, n) => b.addEventListener('click', () => { show(n); box.showModal(); document.documentElement.style.overflow = 'hidden'; }));
  box.addEventListener('close', () => { document.documentElement.style.overflow = ''; });
  box.querySelector('[data-close]').addEventListener('click', () => box.close());
  box.querySelector('[data-prev]').addEventListener('click', () => show(i - 1));
  box.querySelector('[data-next]').addEventListener('click', () => show(i + 1));
  box.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') show(i - 1); if (e.key === 'ArrowRight') show(i + 1); });
  box.addEventListener('pointerdown', e => { x0 = e.clientX; });
  box.addEventListener('pointerup', e => { if (x0 !== null && Math.abs(e.clientX - x0) > 60) show(i + (e.clientX < x0 ? 1 : -1)); x0 = null; });
})();
