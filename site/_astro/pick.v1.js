// Trek option chooser: tapping a day bar shows that day.
(() => {
  document.querySelectorAll('.pk-panel').forEach(panel => {
    const days = [...panel.querySelectorAll('.pk-day')], box = panel.querySelector('.pk-detail'), link = panel.querySelector('.pk-nav a');
    let i = days.findIndex(d => d.getAttribute('aria-pressed') === 'true');
    const show = n => {
      i = (n + days.length) % days.length;
      days.forEach((d, k) => d.setAttribute('aria-pressed', String(k === i)));
      const d = days[i].dataset;
      const el = (tag, text, cls) => Object.assign(document.createElement(tag), { textContent: text, className: cls || '' });
      const meta = el('div', '', 'pk-meta');
      meta.append(el('span', d.walk), el('span', d.alt));
      const inner = el('div', '');
      inner.append(el('p', `Day ${i + 1}`, 'label'), el('h3', d.title), meta);
      box.replaceChildren(inner);
      link.hash = d.target;
    };
    days.forEach((d, k) => d.addEventListener('click', () => show(k)));
    panel.querySelector('[data-step-prev]').addEventListener('click', () => show(i - 1));
    panel.querySelector('[data-step-next]').addEventListener('click', () => show(i + 1));
    panel.querySelector('.pk-days').addEventListener('keydown', e => {
      const k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (k) { e.preventDefault(); show(i + k); days[i].focus(); }
    });
  });
})();
