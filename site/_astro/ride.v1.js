// Ride page: the day picker over the 3D map, and "Quick itinerary" lines that jump to a day.
(() => {
  const map = document.querySelector('.route3d'), rail = document.querySelector('.ex-rail');
  if (!map || !rail) return;
  const steps = [...map.querySelectorAll('.route3d-step')], buttons = [...rail.querySelectorAll('button')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const go = n => {
    const step = steps[n];
    if (!step) return;
    // out-and-back days stop near their high point; one-way days run on to where they end
    const ids = (step.dataset.path ?? '').split(' ');
    const further = ids.length > 2 && ids[0] !== ids[ids.length - 1] && !ids.includes('top') || ids.length === 2 ? .3 : ids.includes('top') ? .04 : 0;
    // never so far that the day's card slides under the header
    // on a phone the ride figures sit at the top, so the card lands below them
    const card = step.querySelector('.route3d-card').getBoundingClientRect().top + scrollY - (innerWidth < 900 ? innerHeight * .52 : 130);
    const y = map.classList.contains('flat') ? step.getBoundingClientRect().top + scrollY - 80
      : Math.min(card, map.getBoundingClientRect().top + scrollY + (n + further) * innerHeight);
    scrollTo({ top: y, behavior: calm.matches ? 'auto' : 'smooth' });
  };
  buttons.forEach(b => b.addEventListener('click', () => go(Number(b.dataset.go))));
  document.querySelectorAll('.qi a[data-day]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); go(Number(a.dataset.day) + 1); }));
  const mark = () => {
    let n = 0;
    steps.forEach((s, k) => { if (s.getBoundingClientRect().top < innerHeight * .5) n = k; });
    buttons.forEach((b, k) => b.setAttribute('aria-current', k === n - 1 ? 'step' : 'false'));
    // keep the current day in view when there are more days than fit
    const now = buttons[n - 1], strip = rail.firstElementChild;
    if (now && (now.offsetLeft < strip.scrollLeft || now.offsetLeft + now.offsetWidth > strip.scrollLeft + strip.clientWidth))
      strip.scrollLeft = now.offsetLeft - strip.clientWidth / 3;
  };
  addEventListener('scroll', mark, { passive: true });
  mark();
})();
