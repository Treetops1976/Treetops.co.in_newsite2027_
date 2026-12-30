// The Base camp story: the photo and words change as you scroll, and the dot walks out and comes home.
(() => {
  const box = document.querySelector('[data-bc]');
  if (!box) return;
  const steps = [...box.querySelectorAll('.bc-step')], walked = box.querySelector('.bc-walked'),
    dot = box.querySelector('.bc-dot'), head = document.querySelector('.head'), wide = matchMedia('(min-width: 900px)');
  const length = walked.getTotalLength();
  walked.style.strokeDasharray = length;
  let now = -1, waiting = false;
  const draw = () => {
    waiting = false;
    box.classList.toggle('live', wide.matches);
    if (!wide.matches) return;
    const top = Math.max(0, head ? head.getBoundingClientRect().bottom : 0);
    box.style.setProperty('--bc-top', top + 'px');
    const room = box.offsetHeight - box.firstElementChild.offsetHeight;
    const t = Math.min(1, Math.max(0, (top - box.getBoundingClientRect().top) / room));
    const at = Math.min(steps.length - 1, Math.floor(t * steps.length));
    if (at !== now) { now = at; steps.forEach((s, i) => s.classList.toggle('on', i === at)); }
    walked.style.strokeDashoffset = length * (1 - t);
    const p = walked.getPointAtLength(length * t);
    dot.setAttribute('cx', p.x); dot.setAttribute('cy', p.y);
  };
  const ask = () => { if (!waiting) { waiting = true; requestAnimationFrame(draw); } };
  // a link reached with the keyboard brings its own chapter into view
  steps.forEach((s, i) => s.addEventListener('focusin', () => {
    if (!wide.matches || i === now) return;
    const room = box.offsetHeight - box.firstElementChild.offsetHeight;
    scrollTo(0, scrollY + box.getBoundingClientRect().top - (parseFloat(box.style.getPropertyValue("--bc-top")) || 0) + room * (i + 0.5) / steps.length);
  }));
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  draw();
})();
