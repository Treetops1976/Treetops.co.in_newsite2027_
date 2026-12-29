// Day by day: tap a day and the drawn route walks that day's stretch.
// data-stops: [name, height, x, y, label side]; data-go on a day: stops walked, in order.
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const svgEl = (tag, attrs, parent) => {
    const n = document.createElementNS('http://www.w3.org/2000/svg', tag);
    Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v));
    parent.append(n); return n;
  };
  document.querySelectorAll('.jr').forEach(sec => {
    const stops = JSON.parse(sec.dataset.stops), days = [...sec.querySelectorAll('.jr-day')];
    const drive = Number(sec.dataset.drive ?? -1);
    const svg = sec.querySelector('svg');
    // ground: rings around the pass, to read as a contour drawing
    const [px, py] = stops[stops.length - 1].slice(2);
    for (let r = 16; r > 0; r--) {
      let d = '';
      for (let a = 0; a <= 72; a++) {
        const t = a / 72 * Math.PI * 2, k = r * 40 * (1 + .13 * Math.sin(3 * t + r * .35) + .07 * Math.sin(5 * t - r * .6));
        d += `${a ? 'L' : 'M'}${(px + Math.cos(t) * k * 1.15).toFixed(1)} ${(py + Math.sin(t) * k * .85).toFixed(1)}`;
      }
      svgEl('path', { d: d + 'Z', class: r % 4 ? 'jr-hill' : 'jr-hill major' }, svg);
    }
    // one curve per stretch, with a little wander
    const segs = stops.slice(1).map((b, i) => {
      const [ax, ay] = stops[i].slice(2), [bx, by] = b.slice(2), dx = bx - ax, dy = by - ay, s = i % 2 ? -.22 : .22;
      return [[ax, ay], [ax + dx * .3 - dy * s, ay + dy * .3 + dx * s], [ax + dx * .7 + dy * s, ay + dy * .7 - dx * s], [bx, by]];
    });
    const curve = c => `C${c[1]} ${c[2]} ${c[3]}`;
    segs.forEach((c, i) => svgEl('path', { d: `M${c[0]}` + curve(c), class: i === drive ? 'jr-trail drive' : 'jr-trail' }, svg));
    const lit = svgEl('path', { class: 'jr-lit' }, svg);
    const marks = stops.map(([name, alt, x, y, side]) => {
      const c = svgEl('circle', { cx: x, cy: y, r: 9, class: 'jr-stop' }, svg);
      const left = side === 'left';
      const t = svgEl('text', { y: y - 4, 'text-anchor': left ? 'end' : 'start' }, svg);
      const x2 = x + (left ? -18 : 18);
      svgEl('tspan', { x: x2 }, t).textContent = name;
      if (alt) svgEl('tspan', { x: x2, dy: '1.25em' }, t).textContent = alt;
      return c;
    });
    const walker = svgEl('circle', { r: 11, class: 'jr-walker' }, svg);

    let frame = 0;
    const walk = go => {
      cancelAnimationFrame(frame);
      marks.forEach((m, k) => m.classList.toggle('here', go.includes(k)));
      let d = `M${stops[go[0]].slice(2, 4)}`;
      for (let k = 1; k < go.length; k++) {
        const a = go[k - 1], b = go[k], c = segs[Math.min(a, b)];
        d += curve(b > a ? c : [c[3], c[2], c[1], c[0]]);
      }
      lit.setAttribute('d', d);
      const len = go.length > 1 ? lit.getTotalLength() : 0;
      lit.style.visibility = len ? '' : 'hidden';
      lit.style.strokeDasharray = `${len} ${len}`;
      const at = f => {
        const p = len ? lit.getPointAtLength(len * f) : { x: stops[go[0]][2], y: stops[go[0]][3] };
        walker.setAttribute('cx', p.x); walker.setAttribute('cy', p.y);
        lit.style.strokeDashoffset = len * (1 - f);
      };
      if (still || !len) return at(1);
      const t0 = performance.now(), ms = 900 + go.length * 250;
      const tick = now => {
        const f = Math.min(1, (now - t0) / ms);
        at(f < .5 ? 2 * f * f : 1 - (2 - 2 * f) ** 2 / 2);
        if (f < 1) frame = requestAnimationFrame(tick);
      };
      at(0); frame = requestAnimationFrame(tick);
    };

    const chips = sec.querySelector('.jr-chips'), prev = sec.querySelector('[data-prev]'), next = sec.querySelector('[data-next]');
    let i = 0;
    const show = n => {
      if (n < 0 || n >= days.length) return;
      sec.style.setProperty('--dir', n < i ? -1 : 1);
      i = n;
      days.forEach((d, k) => d.classList.toggle('cur', k === i));
      [...chips.children].forEach((c, k) => k === i ? c.setAttribute('aria-current', 'step') : c.removeAttribute('aria-current'));
      prev.disabled = i === 0;
      next.disabled = i === days.length - 1;
      next.textContent = next.disabled ? 'End of the trek' : `Next: Day ${i + 2} →`;
      walk(days[i].dataset.go.split(',').map(Number));
    };
    days.forEach((d, k) => {
      const b = document.createElement('button');
      b.type = 'button'; b.innerHTML = `<span>${k + 1}</span>`; b.setAttribute('aria-label', `Day ${k + 1}`);
      b.addEventListener('click', () => show(k)); chips.append(b);
    });
    prev.addEventListener('click', () => show(i - 1));
    next.addEventListener('click', () => show(i + 1));
    sec.addEventListener('keydown', e => {
      const k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (k) { e.preventDefault(); show(i + k); }
    });
    let x0 = null;
    const list = sec.querySelector('.jr-days');
    list.addEventListener('pointerdown', e => { x0 = e.clientX; });
    list.addEventListener('pointerup', e => { if (x0 !== null && Math.abs(e.clientX - x0) > 50) show(i + (e.clientX < x0 ? 1 : -1)); x0 = null; });
    sec.classList.add('on');
    show(0);
    // walk the first day when the map is first seen
    new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { show(i); o.disconnect(); } }, { threshold: .4 }).observe(sec.querySelector('.jr-box'));
  });
})();
