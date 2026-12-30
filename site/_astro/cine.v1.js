// The Base camp story: pictures dissolve into one another as you scroll, and the route is walked stop by stop.
(() => {
  const box = document.querySelector('[data-cine]');
  if (!box) return;
  const stage = box.firstElementChild, steps = [...box.querySelectorAll('.cine-step')], stops = [...box.querySelectorAll('[data-stop]')],
    walked = box.querySelector('.cine-walked'), head = document.querySelector('.head'),
    wide = matchMedia('(min-width: 900px)'), calm = matchMedia('(prefers-reduced-motion: reduce)');
  const length = walked.getTotalLength();
  // how far along the line each stop sits, read from the markup; the last chapter carries on home
  const reach = stops.map(stop => {
    const c = stop.firstElementChild, n = a => +c.getAttribute(a),
      x = c.tagName === 'circle' ? n('cx') : n('x') + n('width') / 2, y = c.tagName === 'circle' ? n('cy') : n('y') + n('height') / 2;
    let best = 0, near = Infinity;
    for (let d = 0; d < length - 6; d++) {
      const p = walked.getPointAtLength(d), gap = Math.hypot(p.x - x, p.y - y);
      if (gap < near - 0.1) { near = gap; best = d; }
    }
    return best;
  });
  reach[reach.length - 1] = length;
  walked.style.strokeDasharray = length;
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
    let line = reach[0];
    steps.forEach((s, i) => {
      const figure = s.firstElementChild, mix = i ? ease(clamp((p - i + 0.22) / 0.44)) : 1;
      figure.style.opacity = mix;
      figure.style.filter = !calm.matches && mix > 0 && mix < 1 ? `blur(${(1 - mix) * 16}px)` : '';
      figure.firstElementChild.style.setProperty('--zoom', calm.matches ? 1 : (1.16 - 0.13 * clamp((p - i + 0.22) / 1.44)).toFixed(4));
      if (i) line += (reach[i] - reach[i - 1]) * mix;
    });
    walked.style.strokeDashoffset = length - line;
    if (at === now) return;
    now = at;
    steps.forEach((s, i) => s.classList.toggle('on', i === at));
    stops.forEach((s, i) => {
      s.classList.toggle('now', i === at); s.classList.toggle('done', i < at);
      i === at ? s.setAttribute('aria-current', 'step') : s.removeAttribute('aria-current');
    });
  };
  const go = i => {
    if (!wide.matches || i === now) return;
    scrollTo({ top: scrollY + box.getBoundingClientRect().top - topEdge() + room() * (i + 0.5) / steps.length, behavior: calm.matches ? 'instant' : 'smooth' });
  };
  stops.forEach((s, i) => {
    s.addEventListener('click', () => go(i));
    s.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(i); } });
  });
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
