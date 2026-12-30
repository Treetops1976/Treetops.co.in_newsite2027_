// Route version (two routes of one trek): data-pick names a route, season and snow note sit on its button.
// "Choose your date": lays the chosen days on the visitor's calendar and writes a price request.
// section.yd: data-trek, data-season="3-11" (months), data-snow="05-15" + data-snow-note, data-days (one-option pages).
(() => {
  const sec = document.querySelector('.yd');
  if (!sec) return;
  const form = sec.querySelector('form'), list = sec.querySelector('.yd-days'), note = sec.querySelector('.yd-note');
  const { date, people, who } = form.elements;
  const day = 864e5, months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const show = (t, o) => new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', ...o }).format(t);
  const long = t => show(t, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  const picked = () => document.querySelector('.pk-opt[aria-pressed="true"]');
  const count = () => titles().length;
  const titles = () => {
    const root = document.querySelector(`#days [data-opt="${picked().dataset.pick}"]`);
    return [...root.querySelectorAll('.jr-day h3')].map(h => h.textContent);
  };
  const start = () => date.value ? Date.parse(`${date.value}T00:00:00Z`) : null;
  date.min = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);

  const draw = () => {
    const t = start(), all = titles();
    list.replaceChildren(...all.map((title, k) => {
      const li = document.createElement('li'), when = t === null ? null : t + k * day;
      li.append(Object.assign(document.createElement('b'), { textContent: when === null ? `Day ${k + 1}` : show(when, { day: 'numeric', month: 'short' }) }),
        Object.assign(document.createElement('small'), { textContent: when === null ? 'Your date' : `${show(when, { weekday: 'short' })}, day ${k + 1}` }),
        Object.assign(document.createElement('span'), { textContent: title }));
      return li;
    }));
    const lines = [];
    if (t !== null) {
      const d = new Date(t), [from, to] = picked().dataset.season.split('-').map(Number), m = d.getUTCMonth() + 1;
      if (m < from || m > to) lines.push(`This date is outside the usual season for this trek, ${months[from - 1]} to ${months[to - 1]}.`);
      else if (date.value.slice(5) < picked().dataset.snow) lines.push(picked().dataset.snowNote);
    }
    note.textContent = lines.join(' ');
    note.hidden = !lines.length;
  };

  form.addEventListener('submit', e => {
    e.preventDefault();
    const n = count(), t = start(), name = who.value.trim();
    const text = ['Namaste UpNorth,', '', `Please send me the price for ${sec.dataset.trek}, ${picked().querySelector('b').textContent}, ${n} days.`,
      `Arrive at Naggar: ${long(t)}`, `Leave: ${long(t + (n - 1) * day)}`, `People: ${people.value}`, `Name: ${name}`].join('\n');
    if (e.submitter?.value === 'email') location.href = `mailto:contact@upnorth.co.in?subject=${encodeURIComponent(`Price request: ${sec.dataset.trek}`)}&body=${encodeURIComponent(text)}`;
    else open(`https://wa.me/919816053370?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  });
  date.addEventListener('input', draw);
  document.addEventListener('click', e => { if (e.target.closest('[data-pick]')) draw(); });
  draw();
  sec.classList.add('on');
})();
