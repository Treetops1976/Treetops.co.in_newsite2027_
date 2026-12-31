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
    if (at === now) return;
    now = at;
    steps.forEach((s, i) => s.classList.toggle('on', i === at));
    steps.forEach((s, i) => box.classList.toggle('at' + (i + 1), i === at));
  };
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
