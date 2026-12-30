// The Base camp story: one stop on the route for each chapter. The line is drawn up to the stop you are reading.
(() => {
  const box = document.querySelector('[data-bc]');
  if (!box) return;
  const steps = [...box.querySelectorAll('.bc-step')], stops = [...box.querySelectorAll('[data-stop]')],
    walked = box.querySelector('.bc-walked'), head = document.querySelector('.head'), wide = matchMedia('(min-width: 900px)');
  const length = walked.getTotalLength();
  // how far along the line each stop sits; the last chapter carries on home to the gate
  const reach = stops.map(stop => {
    // read from the markup, because the drawing is still hidden at this point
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
  walked.style.strokeDashoffset = length;
  let now = -1, waiting = false;
  const topEdge = () => Math.max(0, head ? head.getBoundingClientRect().bottom : 0);
  const room = () => box.offsetHeight - box.firstElementChild.offsetHeight;
  const draw = () => {
    waiting = false;
    box.classList.toggle('live', wide.matches);
    if (!wide.matches) return;
    const top = topEdge();
    box.style.setProperty('--bc-top', top + 'px');
    const t = Math.min(1, Math.max(0, (top - box.getBoundingClientRect().top) / room()));
    const at = Math.min(steps.length - 1, Math.floor(t * steps.length));
    if (at === now) return;
    now = at;
    steps.forEach((s, i) => s.classList.toggle('on', i === at));
    stops.forEach((s, i) => {
      s.classList.toggle('now', i === at); s.classList.toggle('done', i < at);
      i === at ? s.setAttribute('aria-current', 'step') : s.removeAttribute('aria-current');
    });
    walked.style.strokeDashoffset = length - reach[at];
  };
  const go = (i, smooth) => {
    if (!wide.matches || i === now) return;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    scrollTo({ top: scrollY + box.getBoundingClientRect().top - topEdge() + room() * (i + 0.5) / steps.length, behavior: smooth && !calm ? 'smooth' : 'instant' });
  };
  stops.forEach((s, i) => {
    s.addEventListener('click', () => go(i, true));
    s.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(i, true); } });
  });
  // a link reached with the keyboard brings its own chapter into view
  steps.forEach((s, i) => s.addEventListener('focusin', () => go(i)));
  const ask = () => { if (!waiting) { waiting = true; requestAnimationFrame(draw); } };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', () => { now = -1; ask(); });
  draw();
})();
