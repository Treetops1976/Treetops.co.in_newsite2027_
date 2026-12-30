// "Quick itinerary": tapping a line plays that day on the map below.
document.querySelectorAll('.qi a[data-day]').forEach(a => a.addEventListener('click', e => {
  const n = a.closest('[data-opt]')?.dataset.opt;
  const map = (n && document.querySelector(`#days [data-opt="${n}"]`)) || document.querySelector('#days');
  const day = map?.querySelectorAll('.jr-bar button')[a.dataset.day];
  if (!day) return;
  e.preventDefault();
  day.click();
  map.querySelector('.jr-box').scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}));
