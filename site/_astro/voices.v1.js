// Guests' words take turns. Picking a name stops the turning.
(() => {
  const box = document.querySelector('[data-voices]');
  if (!box) return;
  const quotes = [...box.querySelectorAll('blockquote')], who = box.querySelector('.voices-who'), buttons = [...who.children], say = box.querySelector('.voices-say');
  let at = 0;
  const show = i => {
    at = (i + quotes.length) % quotes.length;
    quotes.forEach((q, k) => q.classList.toggle('on', k === at));
    buttons.forEach((b, k) => b.setAttribute('aria-pressed', k === at));
  };
  const pick = i => { box.classList.remove('turning'); show(i); };
  who.hidden = false;
  box.classList.add('live');
  show(0);
  buttons.forEach((b, k) => b.addEventListener('click', () => pick(k)));
  let from = null;
  say.addEventListener('pointerdown', e => { from = e.clientX; });
  say.addEventListener('pointerup', e => { if (from !== null && Math.abs(e.clientX - from) > 40) pick(at + (e.clientX < from ? 1 : -1)); from = null; });
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  box.classList.add('turning', 'away');
  who.addEventListener('animationend', () => show(at + 1));
  new IntersectionObserver(([seen]) => box.classList.toggle('away', !seen.isIntersecting), { threshold: 0.4 }).observe(box);
})();
