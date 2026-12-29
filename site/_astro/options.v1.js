// Switches a trek page between its lengths. Parts marked data-opt="N" show only for N days.
(() => {
  const buttons = [...document.querySelectorAll('[data-pick]')];
  if (!buttons.length) return;
  const all = [...new Set(buttons.map(b => b.dataset.pick))];
  const show = (n, remember) => {
    document.querySelectorAll('[data-opt]').forEach(e => { e.hidden = e.dataset.opt !== n; });
    buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.pick === n)));
    // the enquiry carries the chosen length
    document.querySelectorAll('a[href*="journey="]').forEach(a => {
      const u = new URL(a.href); u.searchParams.set('days', n); a.href = u.pathname + u.search;
    });
    if (remember) {
      const u = new URL(location.href); u.searchParams.set('days', n); history.replaceState(null, '', u);
      dispatchEvent(new Event('scroll')); dispatchEvent(new Event('resize'));
    }
  };
  const asked = new URLSearchParams(location.search).get('days');
  show(all.includes(asked) ? asked : buttons[0].dataset.pick);
  buttons.forEach(b => b.addEventListener('click', () => show(b.dataset.pick, true)));
})();
