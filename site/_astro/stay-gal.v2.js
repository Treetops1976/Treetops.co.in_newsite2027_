// Base camp: clicking a hut or tent picture opens the photos, each set on its own.
(() => {
  const box = document.querySelector('.stg');
  if (!box) return;
  const items = [...box.querySelectorAll('[data-stg-list] span')];
  const img = box.querySelector('img'), kind = box.querySelector('p b'), text = box.querySelector('p span');
  const tabs = [...box.querySelectorAll('[data-tab]')];
  const first = g => items.findIndex(x => x.dataset.group === g);
  let i = 0;
  const show = n => {
    i = n;
    const { group, src, cap } = items[i].dataset;
    const set = items.filter(x => x.dataset.group === group);
    const tab = tabs.find(t => t.dataset.tab === group);
    img.src = src; img.alt = cap;
    kind.textContent = `${tab.textContent} · ${set.indexOf(items[i]) + 1} / ${set.length}`;
    text.textContent = cap;
    tabs.forEach(t => t.setAttribute('aria-pressed', String(t === tab)));
  };
  // Next, Prev, arrows and swipe stay in the open gallery and loop; only the tabs change gallery.
  const step = d => {
    const g = items[i].dataset.group, start = first(g);
    const count = items.filter(x => x.dataset.group === g).length;
    show(start + (i - start + d + count) % count);
  };
  document.querySelectorAll('.stg-hit').forEach(b => b.addEventListener('click', () => {
    show(first(b.dataset.stg) + Number(b.dataset.at));
    box.showModal(); document.documentElement.style.overflow = 'hidden';
  }));
  tabs.forEach(t => t.addEventListener('click', () => show(first(t.dataset.tab))));
  box.addEventListener('close', () => { document.documentElement.style.overflow = ''; });
  box.querySelector('[data-close]').addEventListener('click', () => box.close());
  box.querySelector('[data-prev]').addEventListener('click', () => step(-1));
  box.querySelector('[data-next]').addEventListener('click', () => step(1));
  box.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); });
  let x0 = null;
  const stage = box.querySelector('figure');
  stage.addEventListener('pointerdown', e => { x0 = e.isPrimary ? e.clientX : null; });
  stage.addEventListener('pointerup', e => {
    if (x0 !== null && Math.abs(e.clientX - x0) > 50) step(e.clientX < x0 ? 1 : -1);
    x0 = null;
  });
})();
