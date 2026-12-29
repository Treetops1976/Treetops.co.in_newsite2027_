// Day by day: scroll or tap a day and a marker walks that day's stretch over a 3D contour mountain (schematic).
// data-stops: [name, height]; data-go on a day: stops walked, in order; data-drive: stretch done by road.
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const fmt = m => `${Math.round(m).toLocaleString('en-US')} m`;
  const W = 1.7, D = 1.15, NX = 96, NY = 68; // ground size and grid
  const lift = m => (m - 2500) / 2400;

  // A schematic mountain: invented ground, shaped so the route passes each stop at its stated height.
  function ground(pos, rise) {
    const legs = pos.slice(1).map((b, k) => [pos[k], b, rise[k], rise[k + 1]]);
    const top = pos[pos.length - 1];
    const bump = (x, y, cx, cy, r, h) => h * Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / (r * r));
    const height = (x, y) => {
      let z = 2150 + 620 * x + 190 * y
        + bump(x, y, top[0] + .15, top[1] + .55, .5, 900) + bump(x, y, -.2, .95, .55, 750)
        + bump(x, y, .45, -.85, .5, 480) + bump(x, y, -1.3, .3, .45, 420)
        + 130 * Math.sin(3.1 * x + 1.7 * y) * Math.sin(2.3 * y - x) + 70 * Math.sin(7 * x - 4 * y) + 40 * Math.sin(11 * y + 5 * x);
      let best = 1e9, on = 0;
      legs.forEach(([a, b, za, zb]) => {
        const dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy));
        const d = (x - a[0] - dx * t) ** 2 + (y - a[1] - dy * t) ** 2;
        if (d < best) { best = d; on = za + (zb - za) * t; }
      });
      const w = Math.exp(-best / .06);
      return z * (1 - w) + on * w;
    };
    // contour lines every 100 m (marching squares)
    const xs = i => -W + 2 * W * i / NX, ys = j => -D + 2 * D * j / NY;
    const g = [];
    for (let j = 0; j <= NY; j++) { g[j] = []; for (let i = 0; i <= NX; i++) g[j][i] = height(xs(i), ys(j)); }
    const levels = [];
    for (let z = 1200; z <= 4800; z += 100) {
      const seg = [];
      for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
        const c = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], cut = [];
        for (let e = 0; e < 4; e++) {
          const [ai, aj] = c[e], [bi, bj] = c[(e + 1) % 4], va = g[aj][ai], vb = g[bj][bi];
          if ((va < z) !== (vb < z)) { const t = (z - va) / (vb - va); cut.push([xs(ai + (bi - ai) * t), ys(aj + (bj - aj) * t)]); }
        }
        for (let k = 0; k + 1 < cut.length; k += 2) seg.push([cut[k], cut[k + 1]]);
      }
      if (seg.length) levels.push([z, seg]);
    }
    return { height, levels };
  }

  document.querySelectorAll('.jr').forEach(sec => {
    const stops = JSON.parse(sec.dataset.stops), days = [...sec.querySelectorAll('.jr-day')];
    const drive = Number(sec.dataset.drive ?? -1);
    const scene = sec.querySelector('.jr-scene'), canvas = scene.querySelector('canvas'), ctx = canvas.getContext('2d');
    const box = sec.querySelector('.jr-box'), bar = sec.querySelector('.jr-bar'), stage = sec.querySelector('.jr-stage');
    const track = document.createElement('div'); track.className = 'jr-track'; box.before(track); track.append(box);
    const metres = stops.map(s => s[1] && Number(s[1].replace(/\D/g, '')));
    // a stop with no stated height sits halfway between its neighbours
    const rise = metres.map((m, k) => m || (metres[k - 1] + metres[k + 1]) / 2);
    const n = stops.length, pos = stops.map((s, k) => [-1.15 + 2.2 * k / (n - 1), [-.5, -.05, -.28, .22][k] ?? 0]);
    const { height, levels } = ground(pos, rise);
    // each stretch as a winding line over the ground
    const legs = pos.slice(1).map((b, k) => {
      const a = pos[k], dx = b[0] - a[0], dy = b[1] - a[1];
      return Array.from({ length: 33 }, (_, q) => {
        const t = q / 32, w = Math.sin(t * Math.PI) * (.09 * Math.sin(t * 7 + k * 2));
        const x = a[0] + dx * t - dy * w, y = a[1] + dy * t + dx * w;
        return [x, y, rise[k] + (rise[k + 1] - rise[k]) * t];
      });
    });

    let i = 0, go = [0], t0 = 0, walked = 1, scrolled = 0, yaw = 0, drag = 0, hover = 0, running = false, lock = null;
    const way = () => days[i].dataset.go.split(',').map(Number);
    const path = () => go.slice(1).reduce((all, b, k) => {
      const a = go[k], leg = legs[Math.min(a, b)];
      return all.concat(b > a ? leg : leg.slice().reverse());
    }, []);

    const paint = () => {
      const w = scene.clientWidth, h = scene.clientHeight, r = Math.min(2, devicePixelRatio || 1);
      if (!w || !h) return;
      if (canvas.width !== Math.round(w * r) || canvas.height !== Math.round(h * r)) { canvas.width = Math.round(w * r); canvas.height = Math.round(h * r); }
      ctx.setTransform(r, 0, 0, r, 0, 0); ctx.clearRect(0, 0, w, h);
      const tilt = .62 - .1 * scrolled, co = Math.cos(yaw), si = Math.sin(yaw);
      const raw = (x, y, m) => {
        const xr = x * co - y * si, yr = x * si + y * co, z = lift(m);
        const f = 3.6 / (3.6 + yr * Math.cos(tilt) - z * Math.sin(tilt));
        return [xr * f, -(yr * Math.sin(tilt) + z * Math.cos(tilt)) * f, yr];
      };
      // keep every stop, and its label, inside the frame
      const at = pos.map((p, k) => raw(p[0], p[1], rise[k]));
      const xsA = at.map(p => p[0]), ysA = at.map(p => p[1]);
      const sc = Math.min((w - (w < 500 ? 110 : 130)) / (Math.max(...xsA) - Math.min(...xsA)), (h - 96) / (Math.max(...ysA) - Math.min(...ysA)));
      const ox = w / 2 - sc * (Math.max(...xsA) + Math.min(...xsA)) / 2, oy = h / 2 + 14 - sc * (Math.max(...ysA) + Math.min(...ysA)) / 2;
      const pt = (x, y, m) => { const p = raw(x, y, m); return [ox + p[0] * sc, oy + p[1] * sc, p[2]]; };

      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      levels.forEach(([z, seg]) => {
        const major = z % 500 === 0;
        // nearer ground is drawn brighter, and the edges fade out
        const buckets = [[], [], [], []];
        seg.forEach(([a, b]) => {
          const e = Math.max(Math.abs(a[0]) / W, Math.abs(a[1]) / D);
          const near = clamp(.62 - a[1] * .42) * clamp((1 - e) * 3.2);
          if (near > .04) buckets[Math.min(3, Math.floor(near * 4))].push([a, b]);
        });
        buckets.forEach((list, k) => {
          if (!list.length) return;
          ctx.strokeStyle = `rgba(${major ? '236,214,176' : '176,194,214'},${(major ? .2 : .08) + k * (major ? .14 : .08)})`;
          ctx.lineWidth = major ? 1.3 : .8;
          ctx.beginPath();
          list.forEach(([a, b]) => { const p = pt(a[0], a[1], z), q = pt(b[0], b[1], z); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); });
          ctx.stroke();
        });
        if (major) {
          let pick = null;
          seg.forEach(([a]) => { if (Math.abs(a[0]) < W * .86 && Math.abs(a[1]) < D * .86 && (!pick || a[0] - a[1] > pick[0] - pick[1])) pick = a; });
          if (pick) { const p = pt(pick[0], pick[1], z); ctx.font = '10px "DM Mono",monospace'; ctx.fillStyle = 'rgba(236,214,176,.6)'; ctx.textAlign = 'center'; ctx.fillText(fmt(z), p[0], p[1] - 3); }
        }
      });
      const line = list => { ctx.beginPath(); list.forEach((p, k) => { const q = pt(...p); k ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }); ctx.stroke(); };
      ctx.strokeStyle = 'rgba(255,255,255,.65)'; ctx.lineWidth = 2;
      legs.forEach((leg, k) => { ctx.setLineDash(k === drive ? [12, 8] : [2, 7]); line(leg); });
      ctx.setLineDash([]);

      const route = path(), f = walked < .5 ? 2 * walked * walked : 1 - (2 - 2 * walked) ** 2 / 2;
      let here = [pos[go[0]][0], pos[go[0]][1], rise[go[0]]];
      if (route.length) {
        const q = f * (route.length - 1), k = Math.floor(q), a = route[k], b = route[Math.min(k + 1, route.length - 1)];
        here = a.map((v, d) => v + (b[d] - v) * (q - k));
        ctx.save(); ctx.shadowColor = '#E8932F'; ctx.shadowBlur = 14; ctx.strokeStyle = '#E8932F'; ctx.lineWidth = 4;
        line(route.slice(0, k + 1).concat([here])); ctx.restore();
      }
      // stops: a drop line to the ground datum gives the height its depth
      ctx.textAlign = 'center';
      stops.forEach(([name, alt], k) => {
        const p = pt(pos[k][0], pos[k][1], rise[k]), base = pt(pos[k][0], pos[k][1], 1400);
        ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 1; ctx.setLineDash([2, 4]);
        ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(base[0], base[1]); ctx.stroke(); ctx.setLineDash([]);
        ctx.beginPath(); ctx.arc(p[0], p[1], 6, 0, 7); ctx.fillStyle = '#1d2630'; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.font = '13px "Host Grotesk",sans-serif';
        const half = ctx.measureText(name).width / 2 + 6, x = clamp(p[0], half, w - half - (w < 500 ? 22 : 0)), y = p[1] - (alt ? 28 : 14);
        ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(16,21,29,.85)'; ctx.fillStyle = '#fff';
        ctx.font = '13px "Host Grotesk",sans-serif'; ctx.strokeText(name, x, y); ctx.fillText(name, x, y);
        if (alt) { ctx.font = '11px "DM Mono",monospace'; ctx.fillStyle = '#c7ccd3'; ctx.strokeText(alt, x, y + 14); ctx.fillText(alt, x, y + 14); }
      });
      const p = pt(...here);
      ctx.beginPath(); ctx.arc(p[0], p[1], 16, 0, 7); ctx.fillStyle = 'rgba(232,147,47,.35)'; ctx.fill();
      ctx.beginPath(); ctx.arc(p[0], p[1], 7, 0, 7); ctx.fillStyle = '#fff'; ctx.fill();
      if (walked < 1 && route.length) {
        // live height while walking
        const label = fmt(Math.round(here[2] / 10) * 10), ly = Math.min(h - 24, p[1] + 20);
        ctx.font = '12px "DM Mono",monospace'; const tw = ctx.measureText(label).width + 14;
        ctx.fillStyle = '#E8932F'; ctx.fillRect(p[0] - tw / 2, ly, tw, 20); ctx.fillStyle = '#131313'; ctx.fillText(label, p[0], ly + 14);
      }
    };

    // draws only while something is moving
    const frame = now => {
      const ms = 900 + go.length * 300;
      walked = still ? 1 : clamp((now - t0) / ms);
      const goal = still ? -.12 : -.34 + .5 * scrolled + drag + hover;
      yaw += (goal - yaw) * (still ? 1 : .09);
      paint();
      running = walked < 1 || Math.abs(goal - yaw) > .002;
      if (running) requestAnimationFrame(frame);
    };
    const wake = () => { if (!running) { running = true; requestAnimationFrame(frame); } };

    const show = k => {
      if (k < 0 || k >= days.length) return;
      i = k; go = way(); t0 = performance.now();
      days.forEach((d, q) => d.classList.toggle('cur', q === i));
      [...bar.children].forEach((c, q) => q === i ? c.setAttribute('aria-current', 'step') : c.removeAttribute('aria-current'));
      wake();
    };

    const headBottom = () => Math.max(0, document.querySelector('.head')?.getBoundingClientRect().bottom || 0);
    const pinned = () => track.classList.contains('pin');
    const measure = () => {
      if (!sec.offsetParent && !sec.getClientRects().length) return;
      const top = headBottom(), room = innerHeight - top - 8;
      track.style.setProperty('--top', `${top}px`);
      track.style.setProperty('--box', `${Math.round(Math.min(room, 640))}px`);
      track.style.setProperty('--run', `${Math.round(days.length * innerHeight * .38)}px`);
      track.classList.add('pin');
      // too short a screen to hold a whole day: leave it unpinned
      if (stage.scrollHeight > stage.clientHeight + 2 || scene.clientHeight < 170) track.classList.remove('pin');
      wake();
    };
    const progress = () => clamp((headBottom() - track.getBoundingClientRect().top) / Math.max(1, track.offsetHeight - box.offsetHeight));
    const onScroll = () => {
      if (!sec.getClientRects().length) return;
      if (pinned()) {
        track.style.setProperty('--top', `${headBottom()}px`);
        scrolled = progress();
        const k = Math.min(days.length - 1, Math.floor(scrolled * days.length));
        if (lock !== null) { if (k === lock) lock = null; }
        else if (k !== i) show(k);
      } else {
        const r = box.getBoundingClientRect();
        scrolled = clamp((innerHeight - r.top) / (innerHeight + r.height));
      }
      wake();
    };
    const choose = k => {
      if (k < 0 || k >= days.length) return;
      if (pinned()) {
        lock = k;
        const run = track.offsetHeight - box.offsetHeight;
        scrollTo({ top: scrollY + track.getBoundingClientRect().top - headBottom() + run * (k + .5) / days.length, behavior: still ? 'instant' : 'smooth' });
        setTimeout(() => { lock = null; }, 1200);
      }
      show(k);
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
      b.addEventListener('click', () => choose(k)); bar.append(b);
    });
    sec.addEventListener('keydown', e => {
      const k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (k) { e.preventDefault(); choose(i + k); if (bar.contains(e.target)) bar.children[clamp(i, 0, days.length - 1)].focus({ preventScroll: true }); }
    });
    // swipe the text to change day; drag the mountain to turn it
    let x0 = null, dx = null;
    const side = sec.querySelector('.jr-side');
    side.addEventListener('pointerdown', e => { x0 = e.clientX; });
    side.addEventListener('pointerup', e => { if (x0 !== null && Math.abs(e.clientX - x0) > 50) choose(i + (e.clientX < x0 ? 1 : -1)); x0 = null; });
    scene.addEventListener('pointerdown', e => { dx = e.clientX - drag * 260; scene.setPointerCapture(e.pointerId); });
    scene.addEventListener('pointermove', e => {
      if (dx !== null) drag = clamp((e.clientX - dx) / 260, -.8, .8);
      else if (e.pointerType === 'mouse') { const r = scene.getBoundingClientRect(); hover = ((e.clientX - r.left) / r.width - .5) * .22; }
      wake();
    });
    ['pointerup', 'pointercancel'].forEach(t => scene.addEventListener(t, () => { dx = null; }));
    scene.addEventListener('pointerleave', () => { hover = 0; wake(); });
    sec.classList.add('on');
    show(0);
    new ResizeObserver(() => { measure(); onScroll(); }).observe(sec);
    addEventListener('resize', measure);
    addEventListener('scroll', onScroll, { passive: true });
    document.fonts.ready.then(wake);
    new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { show(i); o.disconnect(); } }, { threshold: .3 }).observe(box);
  });
})();
