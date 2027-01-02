// Day by day: points at day 2 until the visitor picks a day.
addEventListener('load', () => {
  const word = matchMedia('(pointer: coarse)').matches ? 'Tap a day' : 'Click a day';
  document.querySelectorAll('.jr-bar, .ex-rail').forEach(bar => {
    const buttons = bar.querySelectorAll('button');
    if (buttons.length < 2) return;
    const hint = document.createElement('span');
    hint.className = 'dayhint'; hint.setAttribute('aria-hidden', 'true');
    hint.innerHTML = `<b>${word}</b><i></i>`;
    bar.append(hint);
    const section = bar.closest('section') ?? bar.parentElement;
    const place = () => {
      const r = bar.getBoundingClientRect(), t = buttons[1].getBoundingClientRect();
      const half = hint.offsetWidth / 2;
      hint.style.left = `${Math.max(half + 4, Math.min(r.width - half - 4, t.left + t.width / 2 - r.left))}px`;
      // only where there is room above the bar inside its own section
      hint.classList.toggle('on', r.width > 0 && r.top - section.getBoundingClientRect().top > 120);
    };
    const done = () => {
      hint.remove(); removeEventListener('scroll', place); removeEventListener('resize', place);
    };
    bar.addEventListener('click', e => { if (e.target.closest('button')) done(); });
    bar.addEventListener('keydown', done);
    addEventListener('scroll', place, { passive: true });
    addEventListener('resize', place);
    place(); setTimeout(place, 800);
  });
});
