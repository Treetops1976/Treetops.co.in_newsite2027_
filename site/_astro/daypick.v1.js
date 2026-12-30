// Day rides: choose one, two or three days before picking the date.
document.querySelectorAll('.yd-pick button').forEach(b => b.addEventListener('click', () => {
  b.parentElement.querySelectorAll('button').forEach(o => o.setAttribute('aria-pressed', String(o === b)));
}));
