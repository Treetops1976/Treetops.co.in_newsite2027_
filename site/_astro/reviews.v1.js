// Guest reviews: previous and next buttons for the sliding row.
(() => {
  const rail = document.querySelector('.quotes.rail');
  if (!rail) return;
  const cards = [...rail.children], nav = document.querySelector('.rail-nav');
  const [prev, next] = nav.querySelectorAll('button'), count = nav.querySelector('span');
  const step = () => cards[1].offsetLeft - cards[0].offsetLeft;
  const update = () => {
    const first = Math.round(rail.scrollLeft / step()), shown = Math.max(1, Math.round(rail.clientWidth / step()));
    const last = Math.min(cards.length, first + shown);
    count.textContent = shown > 1 ? `${first + 1}–${last} of ${cards.length}` : `${first + 1} of ${cards.length}`;
    prev.disabled = rail.scrollLeft < 2;
    next.disabled = rail.scrollLeft > rail.scrollWidth - rail.clientWidth - 2;
  };
  const move = way => rail.scrollBy({ left: way * step() * Math.max(1, Math.round(rail.clientWidth / step())), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  prev.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  rail.addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  nav.hidden = false;
  update();
})();
