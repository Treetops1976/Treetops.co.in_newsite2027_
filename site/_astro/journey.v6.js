// Day by day: tap a day and a marker covers that day's stretch over a 3D contour mountain (schematic). Nothing moves on scroll.
// data-stops: [name, height]; data-go on a day: stops walked, in order; data-drive: stretch done by road.
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const fmt = m => `${Math.round(m).toLocaleString('en-US')} m`;
  const W = 2.7, D = 1.25, NX = 120, NY = 60; // ground size and grid
  const lift = m => (m - 2500) / 1900;
  const NIGHT = [21, 25, 30];

  // plain map pins: a hiker, or a coach for the stretches by road
  const ICON = {
    hiker: new Path2D('M120,48a32,32,0,1,1,32,32A32,32,0,0,1,120,48Zm72,88c-23.37,0-28.92-8.56-36.6-20.4-3.65-5.64-7.79-12-14.16-17.55a40.92,40.92,0,0,0-8-5.47,8,8,0,0,0-11,3.92L64.66,228.81a8,8,0,0,0,4.15,10.52A7.84,7.84,0,0,0,72,240a8,8,0,0,0,7.34-4.81l33.59-77.27L144,180.12V232a8,8,0,0,0,16,0V176a8,8,0,0,0-3.35-6.51l-37.2-26.57,13.4-30.81c3.57,3.62,6.28,7.8,9.13,12.19,7.67,11.84,16.27,25.11,42,27.36V232a8,8,0,0,0,16,0V144A8,8,0,0,0,192,136ZM72,152a8,8,0,0,0,7.36-4.85l24-56a8,8,0,0,0-4.2-10.5l-28-12a8,8,0,0,0-10.5,4.2l-24,56a8,8,0,0,0,4.2,10.5l28,12A8,8,0,0,0,72,152Z'),
    coach: new Path2D('M248,80v24a8,8,0,0,1-16,0V80a8,8,0,0,1,16,0ZM16,72a8,8,0,0,0-8,8v24a8,8,0,0,0,16,0V80A8,8,0,0,0,16,72Zm200-8V208a16,16,0,0,1-16,16H184a16,16,0,0,1-16-16v-8H88v8a16,16,0,0,1-16,16H56a16,16,0,0,1-16-16V64A32,32,0,0,1,72,32H184A32,32,0,0,1,216,64ZM104,148a12,12,0,1,0-12,12A12,12,0,0,0,104,148Zm72,0a12,12,0,1,0-12,12A12,12,0,0,0,176,148Zm24-76H56v40H200Z'),
  };
  function pin(c, x, y, kind, alpha = 1) {
    if (alpha <= 0) return;
    c.save(); c.globalAlpha = alpha;
    c.fillStyle = 'rgba(232,147,47,.3)'; c.beginPath(); c.arc(x, y, 19, 0, 7); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, 14, 0, 7); c.fill();
    c.translate(x - 9, y - 9); c.scale(18 / 256, 18 / 256); c.fillStyle = '#131313'; c.fill(ICON[kind]);
    c.restore();
  }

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
    const xs = i => -W + 2 * W * i / NX, ys = j => -D + 2 * D * j / NY;
    const g = [];
    for (let j = 0; j <= NY; j++) { g[j] = []; for (let i = 0; i <= NX; i++) g[j][i] = height(xs(i), ys(j)); }
    const cells = [];
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
      const c = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b]) => [xs(a), ys(b), g[b][a]]);
      const lo = Math.min(...c.map(p => p[2])), hi = Math.max(...c.map(p => p[2])), lines = [];
      for (let z = Math.ceil(lo / 100) * 100; z <= hi; z += 100) {
        const cut = [];
        for (let e = 0; e < 4; e++) {
          const a = c[e], b = c[(e + 1) % 4];
          if ((a[2] < z) !== (b[2] < z)) { const t = (z - a[2]) / (b[2] - a[2]); cut.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
        }
        for (let k = 0; k + 1 < cut.length; k += 2) lines.push([cut[k], cut[k + 1], z]);
      }
      // light from the upper left
      const sx = (c[1][2] + c[2][2] - c[0][2] - c[3][2]) / 2 / 700 / (2 * W / NX) * .42;
      const sy = (c[3][2] + c[2][2] - c[0][2] - c[1][2]) / 2 / 700 / (2 * D / NY) * .42;
      const light = clamp((.55 * sx - .35 * sy + .7) / Math.hypot(sx, sy, 1) / .96);
      const mx = xs(i + .5), my = ys(j + .5), edge = Math.max(Math.abs(mx) / W, Math.abs(my) / D);
      const fade = clamp((1 - edge) * 2.6), high = clamp((lo - 3300) / 1300);
      const col = [66 + 30 * high, 80 + 28 * high, 94 + 26 * high].map((v, k) => Math.round(NIGHT[k] + (v - NIGHT[k]) * (.25 + .9 * light) * fade));
      cells.push({ c, lines, mx, my, fade, fill: `rgb(${col})` });
    }
    return { height, cells };
  }

  document.querySelectorAll('.jr').forEach(sec => {
    const stops = JSON.parse(sec.dataset.stops), days = [...sec.querySelectorAll('.jr-day')];
    const drive = Number(sec.dataset.drive ?? -1);
    const scene = sec.querySelector('.jr-scene'), canvas = scene.querySelector('canvas'), ctx = canvas.getContext('2d');
    const box = sec.querySelector('.jr-box'), bar = sec.querySelector('.jr-bar'), stage = sec.querySelector('.jr-stage');
    const metres = stops.map(s => s[1] && Number(s[1].replace(/\D/g, '')));
    // a stop with no stated height sits halfway between its neighbours
    // a stop with no published height is drawn (never labelled) from the open height data for Rumsu
    const rise = metres.map((m, k) => m || (stops[k][0] === 'Rumsu' ? 2060 : (metres[k - 1] + metres[k + 1]) / 2));
    const n = stops.length, pos = stops.map((s, k) => [-1.25 + 2.5 * k / (n - 1), 0]);
    const { cells } = ground(pos, rise);
    const land = document.createElement('canvas');
    let drawn = '';
    // each stretch as a winding line over the ground
    const legs = pos.slice(1).map((b, k) => {
      const a = pos[k], dx = b[0] - a[0], dy = b[1] - a[1];
      return Array.from({ length: 33 }, (_, q) => {
        const t = q / 32, w = Math.sin(t * Math.PI) * (.07 * Math.sin(t * 7 + k * 2));
        const x = a[0] + dx * t - dy * w, y = a[1] + dy * t + dx * w;
        return [x, y, rise[k] + (rise[k + 1] - rise[k]) * t];
      });
    });

    let i = 0, go = [0], t0 = 0, walked = 1, yaw = -.26, running = false;
    const way = () => days[i].dataset.go.split(',').map(Number);
    const path = () => go.slice(1).reduce((all, b, k) => {
      const a = go[k], leg = legs[Math.min(a, b)];
      return all.concat(b > a ? leg : leg.slice().reverse());
    }, []);

    const paint = (now = 0) => {
      const w = scene.clientWidth, h = scene.clientHeight, r = Math.min(2, devicePixelRatio || 1);
      if (!w || !h) return;
      if (canvas.width !== Math.round(w * r) || canvas.height !== Math.round(h * r)) { canvas.width = Math.round(w * r); canvas.height = Math.round(h * r); }
      ctx.setTransform(r, 0, 0, r, 0, 0); ctx.clearRect(0, 0, w, h);
      const tilt = .5, co = Math.cos(yaw), si = Math.sin(yaw);
      const raw = (x, y, m) => {
        const xr = x * co - y * si, yr = x * si + y * co, z = lift(m);
        const f = 3.6 / (3.6 + yr * Math.cos(tilt) - z * Math.sin(tilt));
        return [xr * f, -(yr * Math.sin(tilt) + z * Math.cos(tilt)) * f, yr];
      };
      // keep every stop, and its label, inside the frame
      const wide = innerWidth >= 900, story = sec.querySelector('.jr-side');
      const L = wide ? story.offsetWidth - 20 : 0, T = wide ? 0 : story.offsetHeight - 10, H = h - T, cw = w - L;
      const at = pos.map((p, k) => raw(p[0], p[1], rise[k]));
      const xsA = at.map(p => p[0]), ysA = at.map(p => p[1]);
      const sc = Math.min((cw - (w < 500 ? 110 : 190)) / (Math.max(...xsA) - Math.min(...xsA)), (H - (wide ? 140 : 110)) / (Math.max(...ysA) - Math.min(...ysA)));
      const ox = L + cw / 2 + (wide ? 20 : 8) - sc * (Math.max(...xsA) + Math.min(...xsA)) / 2, oy = T + H / 2 + 20 - sc * (Math.max(...ysA) + Math.min(...ysA)) / 2;
      const pt = (x, y, m) => { const p = raw(x, y, m); return [ox + p[0] * sc, oy + p[1] * sc, p[2]]; };

      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      const key = [w, h, L, T, yaw.toFixed(3)].join();
      if (key !== drawn) {
        drawn = key;
        land.width = canvas.width; land.height = canvas.height;
        const c = land.getContext('2d'); c.setTransform(r, 0, 0, r, 0, 0); c.lineJoin = 'round'; c.lineCap = 'round';
        // far cells first, so the nearer slopes cover them
        cells.map(cell => [cell.mx * si + cell.my * co, cell]).sort((a, b) => b[0] - a[0]).forEach(([, cell]) => {
          const q = cell.c.map(p => pt(p[0], p[1], p[2]));
          c.beginPath(); q.forEach((p, k) => k ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath();
          c.fillStyle = c.strokeStyle = cell.fill; c.lineWidth = .7; c.fill(); c.stroke();
          cell.lines.forEach(([a, b, z]) => {
            const major = z % 500 === 0;
            c.strokeStyle = major ? `rgba(236,214,176,${.62 * cell.fade})` : `rgba(206,218,232,${.2 * cell.fade})`;
            c.lineWidth = major ? 1.2 : .7;
            const p = pt(a[0], a[1], z), n2 = pt(b[0], b[1], z);
            c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(n2[0], n2[1]); c.stroke();
          });
        });
      }
      ctx.drawImage(land, 0, 0, w, h);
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
        const p = pt(pos[k][0], pos[k][1], rise[k]);
        ctx.beginPath(); ctx.arc(p[0], p[1], 6, 0, 7); ctx.fillStyle = '#1d2630'; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.font = '13px "Host Grotesk",sans-serif';
        const half = ctx.measureText(name).width / 2 + 6, x = clamp(p[0], half, w - half - (w < 500 ? 22 : 0)), y = p[1] - (alt ? 40 : 26);
        ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(16,21,29,.85)'; ctx.fillStyle = '#fff';
        ctx.font = '13px "Host Grotesk",sans-serif'; ctx.strokeText(name, x, y); ctx.fillText(name, x, y);
        if (alt) { ctx.font = '11px "DM Mono",monospace'; ctx.fillStyle = '#c7ccd3'; ctx.strokeText(alt, x, y + 14); ctx.fillText(alt, x, y + 14); }
      });
      const p = pt(...here), moving = walked < 1;
      const home = pt(pos[0][0], pos[0][1], rise[0]), gate = [home[0] - 34, home[1] + 14], far = L + (wide ? 10 : -40);
      const road = [far, Math.min(h - 8, gate[1] + 34)];
      const ease = v => v * v * (3 - 2 * v);
      const along = v => [road[0] + (gate[0] - road[0]) * v, road[1] + (gate[1] - road[1]) * v];
      const arrival = i === 0, leaving = i === days.length - 1;
      if (arrival || leaving) {
        ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1.5; ctx.setLineDash([12, 8]);
        ctx.beginPath(); ctx.moveTo(...road); ctx.lineTo(...gate); ctx.lineTo(home[0], home[1]); ctx.stroke(); ctx.setLineDash([]);
      }
      if (arrival) {
        // the coach pulls in, then the walker takes over
        const q = along(ease(clamp(walked / .75)));
        if (walked < .75) pin(ctx, q[0], q[1], 'coach', clamp(walked * 5));
        else { const out = clamp((walked - .75) / .25); pin(ctx, gate[0] + (home[0] - gate[0]) * out, gate[1] + (home[1] - gate[1]) * out, 'hiker'); }
      } else if (leaving) {
        const q = along(1 - ease(clamp((walked - .25) / .75)));
        if (walked < .25) pin(ctx, home[0] + (gate[0] - home[0]) * walked * 4, home[1] + (gate[1] - home[1]) * walked * 4, 'hiker');
        else pin(ctx, q[0], q[1], 'coach', still ? .9 : 1 - clamp((walked - .85) / .15));
      } else {
        const riding = moving && route.length && go.length > 1 && Math.min(go[0], go[1]) === drive && go[0] < go[1] && f * (go.length - 1) < 1;
        pin(ctx, p[0], p[1], riding ? 'coach' : 'hiker');
      }

      const leg = Math.min(go.length - 2, Math.floor(f * (go.length - 1)));
      // live height, only between stops whose heights are known
      if (walked < 1 && route.length && metres[go[leg]] && metres[go[leg + 1]]) {
        const label = fmt(Math.round(here[2] / 10) * 10), ly = Math.min(h - 24, p[1] + 20);
        ctx.font = '12px "DM Mono",monospace'; const tw = ctx.measureText(label).width + 14;
        ctx.fillStyle = '#E8932F'; ctx.fillRect(p[0] - tw / 2, ly, tw, 20); ctx.fillStyle = '#131313'; ctx.fillText(label, p[0], ly + 14);
      }
    };

    // draws only while something is moving
    const frame = () => {
      const now = performance.now();
      const ms = i === 0 || i === days.length - 1 ? 3200 : 1200 + go.length * 550;
      walked = still ? 1 : clamp((now - t0) / ms);
      // the view swings a little with the day chosen
      const goal = -.3 + .5 * i / Math.max(1, days.length - 1);
      yaw += (goal - yaw) * (still ? 1 : .07);
      paint(now);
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
      if (k) { e.preventDefault(); show(i + k); if (bar.contains(e.target)) bar.children[i].focus({ preventScroll: true }); }
    });
    sec.classList.add('on');
    show(0);
    new ResizeObserver(wake).observe(sec);
    document.fonts.ready.then(wake);
    new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { show(i); o.disconnect(); } }, { threshold: .3 }).observe(box);
  });
})();
