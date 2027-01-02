// Day by day: always points at the next day to pick (day 1 again after the last).
addEventListener('load', () => {
  const word = matchMedia('(pointer: coarse)').matches ? 'Tap a day' : 'Click a day';
  document.querySelectorAll('.jr-bar, .ex-rail').forEach(bar => {
    const buttons = bar.querySelectorAll('button');
    if (buttons.length < 2) return;
    const hint = document.createElement('span');
    hint.className = 'dayhint'; hint.setAttribute('aria-hidden', 'true');
    hint.innerHTML = `<b>${word}</b><i></i>`;
    bar.append(hint);
    hint.style.transition = 'opacity .6s, left .4s';
    const section = bar.closest('section') ?? bar.parentElement;
    const place = () => {
      const now = [...buttons].findIndex(x => x.getAttribute('aria-current') === 'step');
      const r = bar.getBoundingClientRect(), t = buttons[(Math.max(now, 0) + 1) % buttons.length].getBoundingClientRect();
      const half = hint.offsetWidth / 2;
      hint.style.left = `${Math.max(half + 4, Math.min(r.width - half - 4, t.left + t.width / 2 - r.left))}px`;
      // only where there is room above the bar inside its own section
      hint.classList.toggle('on', r.width > 0 && r.top - section.getBoundingClientRect().top > 120);
    };
    new MutationObserver(place).observe(bar, { subtree: true, attributeFilter: ['aria-current'] });
    bar.addEventListener('scroll', place, { capture: true, passive: true });
    addEventListener('scroll', place, { passive: true });
    addEventListener('resize', place);
    place(); setTimeout(place, 800);
  });
});
