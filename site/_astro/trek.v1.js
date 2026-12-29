// Trek pages: the section menu marks where you are, and the photo gallery opens full screen.
(() => {
  const nav = document.querySelector('.tnav');
  if (nav) {
    const head = document.querySelector('.head');
    const links = [...nav.querySelectorAll('a')];
    let current;
    const place = () => {
      const top = head ? Math.max(0, head.getBoundingClientRect().bottom) : 0;
      document.documentElement.style.setProperty('--tnav-top', top + 'px');
      const line = top + nav.offsetHeight + 90;
      let now = links[0];
      links.forEach(a => {
        const t = document.querySelector(a.hash);
        if (t && t.getClientRects().length && t.getBoundingClientRect().top <= line) now = a;
      });
      if (now === current) return;
      current = now;
      links.forEach(a => a.setAttribute('aria-current', String(a === now)));
      const list = now.closest('ul');
      list.scrollTo({ left: now.offsetLeft - list.clientWidth / 2 + now.offsetWidth / 2, behavior: 'smooth' });
    };
    addEventListener('scroll', place, { passive: true });
    addEventListener('resize', place);
    place();
    // "Included" and "What to bring" arrive opened
    links.forEach(a => a.addEventListener('click', () => {
      (a.dataset.open || '').split(' ').filter(Boolean).forEach(id => { document.getElementById(id).open = true; });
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
