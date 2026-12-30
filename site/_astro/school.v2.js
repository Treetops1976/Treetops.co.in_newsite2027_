// One programme on screen at a time, a choice carried into the form, and a sheet to print.
(() => {
  const box = document.querySelector('[data-tabs]');
  if (box) {
    const plans = [...box.querySelectorAll('.sc-plan')];
    const links = [...document.querySelectorAll('[data-tab]')];
    const rows = [...document.querySelectorAll('.sc-table tbody tr')];
    const show = id => {
      const n = plans.findIndex(p => p.id === id);
      plans.forEach((p, i) => { p.hidden = i !== n; });
      links.forEach(a => a.dataset.tab === id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
      rows.forEach(r => [...r.querySelectorAll('td')].forEach((td, i) => td.classList.toggle('on', i === n)));
    };
    links.forEach(a => a.addEventListener('click', e => {
      e.preventDefault(); show(a.dataset.tab);
      // from the table, bring the bar and the chosen days into view
      if (a.closest('.sc-table')) box.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }));
    show(plans.some(p => '#' + p.id === location.hash) ? location.hash.slice(1) : 'camp-3');
  }
  const select = document.querySelector('.cn-form select[name=plan]');
  document.querySelectorAll('[data-choose]').forEach(a => a.addEventListener('click', () => {
    if (!select) return;
    select.value = a.dataset.choose;
    const nights = ['One', 'Two', 'Three', 'Four', 'Five'].findIndex(w => a.dataset.choose.startsWith(w + ' night'));
    const days = select.form.elements.days;
    if (nights > -1) days.value = nights + 2; else if (a.dataset.choose === 'CAS programme') days.value = 5;
  }));
  document.querySelectorAll('[data-print]').forEach(b => b.addEventListener('click', () => {
    let sheet = document.getElementById('sc-sheet');
    if (!sheet) { sheet = document.createElement('div'); sheet.id = 'sc-sheet'; document.body.append(sheet); }
    const plan = b.closest('.sc-plan').cloneNode(true);
    plan.removeAttribute('id'); plan.hidden = false;
    sheet.innerHTML = '<div class="sc-head"><img src="' + document.querySelector('.foot-home img').src.replace('-white', '') + '" alt="UpNorth"><p>+91 98160 53370 · +91 70182 66645<br>contact@upnorth.co.in · upnorth.co.in<br>Ghurdaur, Naggar, Kullu 175130</p></div>';
    sheet.append(plan);
    sheet.insertAdjacentHTML('beforeend', '<p class="sc-foot">Recognised by the Department of Tourism, Govt. of Himachal Pradesh. Programmes can also be designed to your institution\'s requirement.</p>');
    document.documentElement.classList.add('sc-printing');
    addEventListener('afterprint', () => document.documentElement.classList.remove('sc-printing'), { once: true });
    sheet.querySelector('img').decode().catch(() => {}).then(() => print());
  }));
  const video = document.querySelector('.sc-reel video');
  const films = [...document.querySelectorAll('.sc-reel [data-src]')];
  films.forEach(b => b.addEventListener('click', () => {
    films.forEach(f => f === b ? f.setAttribute('aria-current', 'true') : f.removeAttribute('aria-current'));
    video.poster = b.dataset.poster; video.src = b.dataset.src; video.play().catch(() => {});
  }));
  const shots = [...document.querySelectorAll('[data-shot]')];
  if (shots.length && window.HTMLDialogElement) {
    const view = document.createElement('dialog');
    view.className = 'sc-view'; view.setAttribute('aria-label', 'Photo');
    view.innerHTML = '<img alt=""><div><button type="button" data-go="-1" aria-label="Previous photo">&larr;</button><button type="button" data-go="0">Close</button><button type="button" data-go="1" aria-label="Next photo">&rarr;</button></div>';
    document.body.append(view);
    const big = view.querySelector('img');
    let at = 0, x0 = null;
    const go = i => { at = (i + shots.length) % shots.length; big.src = shots[at].dataset.shot; big.alt = shots[at].querySelector('img').alt; };
    shots.forEach((b, i) => b.addEventListener('click', () => { go(i); view.showModal(); }));
    view.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => +b.dataset.go ? go(at + +b.dataset.go) : view.close()));
    view.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') go(at - 1); if (e.key === 'ArrowRight') go(at + 1); });
    view.addEventListener('pointerdown', e => { x0 = e.clientX; });
    view.addEventListener('pointerup', e => { if (x0 !== null && Math.abs(e.clientX - x0) > 50) go(at + (e.clientX < x0 ? 1 : -1)); x0 = null; });
  }
})();
