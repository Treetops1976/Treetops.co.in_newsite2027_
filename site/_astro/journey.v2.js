// Day by day: tap a day and a marker walks that day's stretch up (or down) the mountain.
// data-stops: [name, height]; data-go on a day: stops walked, in order; data-drive: stretch done by road.
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = (tag, attrs, parent) => {
    const n = document.createElementNS('http://www.w3.org/2000/svg', tag);
    Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v));
    parent.append(n); return n;
  };
  document.querySelectorAll('.jr').forEach(sec => {
    const stops = JSON.parse(sec.dataset.stops), days = [...sec.querySelectorAll('.jr-day')];
    const drive = Number(sec.dataset.drive ?? -1);
    const scene = sec.querySelector('.jr-scene'), svg = scene.querySelector('svg');
    const metres = stops.map(s => s[1] && Number(s[1].replace(/\D/g, '')));
    // a stop with no stated height sits halfway between its neighbours
    const rise = metres.map((m, i) => m || (metres[i - 1] + metres[i + 1]) / 2);
    const low = Math.min(...rise), high = Math.max(...rise);
    let points = [], lit, walker, halo, marks = [], frame = 0, i = 0;

    const walk = (go, move) => {
      cancelAnimationFrame(frame);
      if (!lit) return;
      lit.setAttribute('d', 'M' + go.map(k => points[k].join(' ')).join(' L'));
      const len = go.length > 1 ? lit.getTotalLength() : 0;
      lit.style.visibility = len ? '' : 'hidden';
      lit.style.strokeDasharray = `${len} ${len}`;
      const at = f => {
        const p = len ? lit.getPointAtLength(len * f) : { x: points[go[0]][0], y: points[go[0]][1] };
        [walker, halo].forEach(c => { c.setAttribute('cx', p.x); c.setAttribute('cy', p.y); });
        lit.style.strokeDashoffset = len * (1 - f);
      };
      if (!move || still || !len) return at(1);
      const t0 = performance.now(), ms = 900 + go.length * 300;
      const tick = now => {
        const f = Math.min(1, (now - t0) / ms);
        at(f < .5 ? 2 * f * f : 1 - (2 - 2 * f) ** 2 / 2);
        if (f < 1) frame = requestAnimationFrame(tick);
      };
      at(0); frame = requestAnimationFrame(tick);
    };
    const way = () => days[i].dataset.go.split(',').map(Number);

    const draw = () => {
      const w = scene.clientWidth, h = scene.clientHeight;
      if (!w || !h) return;
      svg.replaceChildren();
      points = stops.map((s, k) => [
        Math.round(44 + k / (stops.length - 1) * (w - 116)),
        Math.round(h - 40 - (rise[k] - low) / (high - low) * (h - 100))
      ]);
      const ridge = (list, cls) => el('path', { class: cls, d: `M0 ${h} ` + list.map(([x, y]) => `L${x * w} ${y * h}`).join(' ') + ` L${w} ${h}Z` }, svg);
      ridge([[0, .7], [.14, .46], [.27, .6], [.43, .28], [.55, .46], [.72, .16], [.84, .34], [1, .08]], 'jr-far');
      const [first] = points, last = points[points.length - 1];
      el('path', { class: 'jr-near', d: `M0 ${h} L0 ${first[1] + 20} L${points.map(p => p.join(' ')).join(' L')} L${w} ${last[1] + 60} L${w} ${h}Z` }, svg);
      points.slice(1).forEach((b, k) => el('path', { class: k === drive ? 'jr-trail drive' : 'jr-trail', d: `M${points[k].join(' ')} L${b.join(' ')}` }, svg));
      lit = el('path', { class: 'jr-lit' }, svg);
      marks = points.map(([x, y], k) => {
        const c = el('circle', { cx: x, cy: y, r: 6, class: 'jr-stop' }, svg);
        const [name, alt] = stops[k];
        const t = el('text', { x, y: y - (alt ? 30 : 16) }, svg);
        if (k === stops.length - 1) t.style.textAnchor = 'end';
        const tx = k === stops.length - 1 ? x + 40 : x;
        el('tspan', { x: tx }, t).textContent = name;
        if (alt) el('tspan', { x: tx, dy: '1.3em' }, t).textContent = alt;
        return c;
      });
      halo = el('circle', { r: 16, class: 'jr-halo' }, svg);
      walker = el('circle', { r: 8, class: 'jr-walker' }, svg);
      walk(way(), false);
    };

    const bar = sec.querySelector('.jr-bar');
    const show = n => {
      if (n < 0 || n >= days.length) return;
      i = n;
      days.forEach((d, k) => d.classList.toggle('cur', k === i));
      [...bar.children].forEach((c, k) => k === i ? c.setAttribute('aria-current', 'step') : c.removeAttribute('aria-current'));
      walk(way(), true);
    };
    days.forEach((d, k) => {
      const alt = d.querySelector('[data-alt]').textContent;
      d.prepend(Object.assign(document.createElement('p'), { className: 'jr-big', textContent: alt }));
      d.querySelector('[data-alt]').remove();
      const b = document.createElement('button');
      b.type = 'button';
      const title = d.querySelector('h3').textContent;
      b.setAttribute('aria-label', `Day ${k + 1}: ${title}`);
      b.append(Object.assign(document.createElement('span'), { textContent: `Day ${k + 1}` }),
        Object.assign(document.createElement('small'), { textContent: title }));
      b.addEventListener('click', () => show(k)); bar.append(b);
    });
    sec.addEventListener('keydown', e => {
      const k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (k) { e.preventDefault(); show(i + k); if (bar.contains(e.target)) bar.children[i].focus(); }
    });
    let x0 = null;
    const stage = sec.querySelector('.jr-stage');
    stage.addEventListener('pointerdown', e => { x0 = e.clientX; });
    stage.addEventListener('pointerup', e => { if (x0 !== null && Math.abs(e.clientX - x0) > 50) show(i + (e.clientX < x0 ? 1 : -1)); x0 = null; });
    sec.classList.add('on');
    show(0);
    new ResizeObserver(draw).observe(scene);
    // walk the day again when the scene is first seen
    new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { show(i); o.disconnect(); } }, { threshold: .4 }).observe(sec.querySelector('.jr-box'));
  });
})();
