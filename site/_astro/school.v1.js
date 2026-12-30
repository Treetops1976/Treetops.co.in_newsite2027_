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
      links.forEach((a, i) => i === n ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
      rows.forEach(r => [...r.querySelectorAll('td')].forEach((td, i) => td.classList.toggle('on', i === n)));
    };
    links.forEach(a => a.addEventListener('click', e => { e.preventDefault(); show(a.dataset.tab); }));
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
})();
