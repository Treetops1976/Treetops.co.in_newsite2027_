// The Base camp story: pictures dissolve into one another as you scroll, and the routes go out from camp and come back.
(() => {
  const box = document.querySelector('[data-cine]');
  if (!box) return;
  const stage = box.firstElementChild, steps = [...box.querySelectorAll('.cine-step')], head = document.querySelector('.head'),
    wide = matchMedia('(min-width: 900px)'), calm = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = v => Math.min(1, Math.max(0, v)), ease = v => v * v * (3 - 2 * v);
  const topEdge = () => Math.max(0, head ? head.getBoundingClientRect().bottom : 0);
  const room = () => box.offsetHeight - stage.offsetHeight;
  let now = -1, waiting = false;
  const draw = () => {
    waiting = false;
    box.classList.toggle('live', wide.matches);
    if (!wide.matches) return;
    const top = topEdge();
    box.style.setProperty('--cine-top', top + 'px');
    const p = clamp((top - box.getBoundingClientRect().top) / room()) * steps.length;
    const at = Math.min(steps.length - 1, Math.floor(p));
    // each picture comes through a soft focus over the one before, then drifts closer
    steps.forEach((s, i) => {
      const figure = s.firstElementChild, mix = i ? ease(clamp((p - i + 0.22) / 0.44)) : 1;
      figure.style.opacity = mix;
      figure.style.filter = !calm.matches && mix > 0 && mix < 1 ? `blur(${(1 - mix) * 16}px)` : '';
      figure.firstElementChild.style.setProperty('--zoom', calm.matches ? 1 : (1.16 - 0.13 * clamp((p - i + 0.22) / 1.44)).toFixed(4));
    });
    // the orange line moves with the scroll, lighting each activity as it reaches it
    const walk = clamp((p - 0.6) / 2.2);
    if (!showing) paint(walk);
    if (at === now) return;
    now = at;
    steps.forEach((s, i) => s.classList.toggle('on', i === at));
    steps.forEach((s, i) => box.classList.toggle('at' + (i + 1), i === at));
  };
  // the five activities: tap one to see it; left alone, they take turns
  const buttons = [...box.querySelectorAll('[data-pick]')], shows = [...box.querySelectorAll('.cine-shows figure')],
    link = box.querySelector('.way-go'), rail = box.querySelector('.cine-map .rail');
  let showing = false, way = -1, timer = 0, seen = false, held = false;
  const WAIT = 3000, TURN = 3600;
  function paint(walk) {
    if (!rail) return;
    rail.style.setProperty('--walk', walk);
    buttons.forEach((b, i) => b.parentElement.classList.toggle('lit', walk > 0 && walk >= i / 4 - 0.001));
  }
  const load = i => { const img = shows[i].firstElementChild; if (!img.src) img.src = img.dataset.src; };
  function show(i) {
    way = i; showing = true; load(i); load((i + 1) % shows.length);
    box.classList.add('showing');
    shows.forEach((f, k) => f.classList.toggle('on', k === i));
    buttons.forEach((b, k) => b.setAttribute('aria-pressed', k === i));
    link.href = buttons[i].dataset.href; link.textContent = buttons[i].dataset.word + ' \u2197'; link.hidden = false;
    paint(i / 4);
  }
  function rest() {
    if (!showing) return;
    showing = false; way = -1;
    box.classList.remove('showing');
    shows.forEach(f => f.classList.remove('on'));
    buttons.forEach(b => b.setAttribute('aria-pressed', false));
    link.hidden = true;
  }
  const turn = wait => {
    clearTimeout(timer);
    if (calm.matches || held) return;
    timer = setTimeout(() => {
      if (seen && wide.matches && !document.hidden) show((way + 1) % buttons.length);
      turn(TURN);
    }, wait);
  };
  buttons.forEach((b, i) => {
    b.addEventListener('click', () => { show(i); turn(TURN * 2); });
    b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { show(i); clearTimeout(timer); } });
    b.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') turn(TURN); });
    b.addEventListener('focus', () => { show(i); clearTimeout(timer); });
  });
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) turn(WAIT); else { clearTimeout(timer); rest(); } }, { threshold: 0.6 }).observe(stage);
  addEventListener('scroll', () => { if (seen) { rest(); turn(WAIT); ask(); } }, { passive: true });

  // 01 to 04: jump to any part of the story
  steps.forEach((s, i) => {
    const n = s.querySelector('.cine-n');
    if (!n) return;
    n.replaceChildren(...steps.map((t, k) => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = '0' + (k + 1);
      b.setAttribute('aria-label', 'Go to ' + (t.querySelector('h3')?.textContent || k + 1));
      if (k === i) b.setAttribute('aria-current', 'step');
      b.addEventListener('click', () => go(k));
      return b;
    }));
  });
  const go = i => {
    if (!wide.matches || i === now) return;
    scrollTo({ top: scrollY + box.getBoundingClientRect().top - topEdge() + room() * (i + 0.5) / steps.length, behavior: calm.matches ? 'instant' : 'smooth' });
  };
  steps.forEach((s, i) => s.addEventListener('focusin', () => go(i)));
  const ask = () => { if (!waiting) { waiting = true; requestAnimationFrame(draw); } };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', () => { now = -1; ask(); });
  draw();

  // the silent preview in the film card plays only while it can be seen
  const loop = box.querySelector('[data-loop]');
  if (loop && !calm.matches && !navigator.connection?.saveData) {
    loop.muted = true;
    loop.addEventListener('playing', () => loop.classList.add('on'));
    new IntersectionObserver(([seen]) => {
      if (!seen.isIntersecting) { loop.pause(); return; }
      if (!loop.src) loop.src = loop.dataset.loop;
      loop.play().catch(() => {});
    }, { threshold: 0.25 }).observe(loop);
  }
})();
