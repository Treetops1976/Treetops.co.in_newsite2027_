// Trek pages: the side tab opens the list of sections, and the photo gallery opens full screen.
(() => {
  const tab = document.querySelector('.sidetab'), panel = document.querySelector('.sidenav');
  if (tab && panel) {
    const links = [...panel.querySelectorAll('a')];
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
  const touch = matchMedia('(pointer: coarse)');
  const items = [...document.querySelectorAll('.gal-item')];
  if (!box || !items.length) return;
  const img = box.querySelector('img'), caption = box.querySelector('p'), count = box.querySelector('.gal-top>span');
  let i = 0;
  const show = n => {
    i = (n + items.length) % items.length;
    const source = items[i].querySelector('img');
    img.src = items[i].dataset.full; img.alt = source.alt;
    caption.textContent = items[i].querySelector('span').textContent;
    count.textContent = `${i + 1} / ${items.length}${touch.matches ? ' · swipe' : ''}`;
    // have the neighbours ready so a swipe lands on a loaded photo
    [1, -1].forEach(d => { new Image().src = items[(i + d + items.length) % items.length].dataset.full; });
  };
  items.forEach((b, n) => b.addEventListener('click', () => { show(n); box.showModal(); document.documentElement.style.overflow = 'hidden'; }));
  box.addEventListener('close', () => { document.documentElement.style.overflow = ''; });
  box.querySelector('[data-close]').addEventListener('click', () => box.close());
  box.querySelector('[data-prev]').addEventListener('click', () => show(i - 1));
  box.querySelector('[data-next]').addEventListener('click', () => show(i + 1));
  box.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') show(i - 1); if (e.key === 'ArrowRight') show(i + 1); });

  // swipe: the photo follows the finger, then slides to the next one or settles back
  const stage = box.querySelector('figure');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let x0 = null, id = null, dx = 0, busy = false;
  const zoomed = () => (window.visualViewport?.scale ?? 1) > 1.01;
  const move = (x, ms) => {
    img.style.transition = ms && !still.matches ? `transform ${ms}ms ease, opacity ${ms}ms ease` : 'none';
    img.style.transform = x ? `translateX(${x}px)` : '';
    img.style.opacity = x ? String(Math.max(0, 1 - Math.abs(x) / innerWidth)) : '';
  };
  const turn = d => {
    if (still.matches) { move(0); show(i + d); return; }
    busy = true;
    move(-d * innerWidth * .7, 160);
    setTimeout(() => {
      show(i + d); move(d * innerWidth * .5);
      img.getBoundingClientRect();
      move(0, 200);
      setTimeout(() => { busy = false; }, 200);
    }, 160);
  };
  stage.addEventListener('pointerdown', e => {
    if (!e.isPrimary) { x0 = null; move(0, 160); return; } // a second finger means pinch to zoom
    if (busy || zoomed()) return;
    x0 = e.clientX; id = e.pointerId; dx = 0; stage.setPointerCapture(id);
  });
  stage.addEventListener('pointermove', e => { if (x0 !== null && e.pointerId === id) { dx = e.clientX - x0; move(dx); } });
  stage.addEventListener('pointerup', e => {
    if (x0 === null || e.pointerId !== id) return;
    x0 = null;
    if (Math.abs(dx) > 50) turn(dx < 0 ? 1 : -1);
    else { move(0, 160); if (Math.abs(dx) < 8 && touch.matches) full(!box.classList.contains('full')); } // a tap
  });
  stage.addEventListener('pointercancel', () => { x0 = null; move(0, 160); });
  img.draggable = false;
  // full screen: the photo alone. Where the browser can (not iPhone), its own bars go too.
  const toggle = Object.assign(document.createElement('button'), { type: 'button', className: 'gal-full', textContent: 'Full screen' });
  box.querySelector('[data-close]').before(toggle);
  const full = on => {
    box.classList.toggle('full', on);
    toggle.textContent = on ? 'Exit full screen' : 'Full screen';
    const root = document.documentElement;
    if (on) (root.requestFullscreen || root.webkitRequestFullscreen)?.call(root)?.catch?.(() => {});
    else if (document.fullscreenElement || document.webkitFullscreenElement) (document.exitFullscreen || document.webkitExitFullscreen).call(document)?.catch?.(() => {});
  };
  toggle.addEventListener('click', () => full(!box.classList.contains('full')));
  ['fullscreenchange', 'webkitfullscreenchange'].forEach(n => document.addEventListener(n, () => {
    if (!(document.fullscreenElement || document.webkitFullscreenElement) && box.classList.contains('full')) full(false);
  }));
  box.addEventListener('close', () => full(false));
  window.visualViewport?.addEventListener('resize', () => box.classList.toggle('zoomed', zoomed()));
})();
