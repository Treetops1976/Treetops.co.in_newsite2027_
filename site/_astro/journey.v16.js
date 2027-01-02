// Day by day: tap a day and a marker walks that day's stretch over a 3D contour mountain (schematic).
// Where a day walks and then goes by road, the coach waits at the road head until the walker is aboard.
// data-stops: [name, height]; data-go on a day: stops walked, in order (any pair: loops work);
// data-stretch: how much wider than true scale a long route may be drawn, e.g. "1.5".
// data-straight: stretches drawn as a straight line instead of a winding one.
// data-drive: stretches done by road, as pairs "0-1,0-4".
// data-below: stop numbers whose name sits under the point, to keep clear of another line.
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const fmt = m => `${Math.round(m).toLocaleString('en-US')} m`;
  const W = 2.6, D = 1.15, NX = 144, NY = 68; // ground size and grid
  const lift = m => (m - 2500) / 2400;

  // A walker with pack and pole, feet at (x, y). `step` swings the legs; `face` is 1 right, -1 left.
  function hiker(c, x, y, face, step, alpha) {
    c.save(); c.globalAlpha = alpha; c.translate(x, y); c.scale(face * 1.15, 1.15);
    c.fillStyle = 'rgba(232,147,47,.4)'; c.beginPath(); c.ellipse(0, 1, 13, 4, 0, 0, 7); c.fill();
    const a = Math.sin(step) * 5, lean = 2;
    const limb = (pts, width, colour) => { c.strokeStyle = colour; c.lineWidth = width; c.beginPath(); pts.forEach(([px, py], k) => k ? c.lineTo(px, py) : c.moveTo(px, py)); c.stroke(); };
    c.lineCap = 'round'; c.lineJoin = 'round';
    c.shadowColor = '#10151d'; c.shadowBlur = 5;
    limb([[0, -13], [-a * .5 - 1, -7], [-a - 1, 0]], 3.2, '#c9d0d8');
    limb([[0, -13], [a * .5 + 2, -7], [a + 1, 0]], 3.2, '#fff');
    limb([[0, -13], [lean, -22]], 5.5, '#fff');
    c.fillStyle = '#E8932F'; c.beginPath(); c.roundRect(-7.5, -23.5, 7, 11, 3); c.fill();
    limb([[lean, -21], [6, -16], [9, -17]], 2.2, '#fff');
    limb([[9, -18], [11 + a * .3, 0]], 1.2, '#E8932F');
    c.fillStyle = '#fff'; c.beginPath(); c.arc(lean + 1, -27.5, 3.6, 0, 7); c.fill();
    c.restore();
  }
  // A touring coach in side view, wheels on (x, y).
  function bus(c, x, y, face, alpha) {
    if (alpha <= 0) return;
    c.save(); c.globalAlpha = alpha; c.translate(x, y); c.scale(face, 1);
    c.shadowColor = '#10151d'; c.shadowBlur = 8;
    c.fillStyle = '#f2f1ed'; c.beginPath(); c.roundRect(-27, -23, 54, 19, [4, 9, 3, 3]); c.fill();
    c.shadowBlur = 0;
    c.fillStyle = '#1d2630';
    for (let k = 0; k < 4; k++) { c.beginPath(); c.roundRect(-23 + k * 10.5, -20, 8.5, 7, 1.5); c.fill(); }
    c.beginPath(); c.roundRect(19.5, -20, 6, 10, [1, 5, 1, 1]); c.fill();
    c.fillStyle = '#E8932F'; c.fillRect(-27, -10.5, 54, 2.2);
    [-16, 16].forEach(wx => {
      c.fillStyle = '#131313'; c.beginPath(); c.arc(wx, -3.5, 4.8, 0, 7); c.fill();
      c.fillStyle = '#c9d0d8'; c.beginPath(); c.arc(wx, -3.5, 1.8, 0, 7); c.fill();
    });
    c.restore();
  }
  // Ranges behind the ground: [across, height] with the tall peaks towards the pass.
  const RANGES = [
    [.085, .0, [[0, .34], [.09, .52], [.17, .4], [.27, .66], [.36, .47], [.46, .74], [.55, .55], [.66, .98], [.74, .7], [.84, .9], [.92, .72], [1, .82]]],
    [.13, .12, [[0, .2], [.12, .36], [.22, .26], [.34, .48], [.43, .34], [.56, .6], [.64, .44], [.75, .72], [.87, .5], [1, .62]]],
  ];
  function ranges(c, w, h, top, shift) {
    const span = h - top;
    RANGES.forEach(([fill, drop, peaks], layer) => {
      const move = shift * (18 + layer * 22);
      const pts = peaks.map(([x, z]) => [x * (w + 80) - 40 + move, h - span * (z * .9 - drop * .3)]);
      // rough edges between the peaks
      const edge = pts.flatMap((p, k) => {
        const q = pts[k + 1];
        if (!q) return [p];
        return [0, 1, 2, 3].map(n => [p[0] + (q[0] - p[0]) * n / 4, p[1] + (q[1] - p[1]) * n / 4 + (n ? Math.sin(k * 5 + n * 2.6 + layer) * span * .022 : 0)]);
      });
      const shade = c.createLinearGradient(0, top, 0, h);
      shade.addColorStop(0, `rgba(170,190,214,${fill + .06})`); shade.addColorStop(1, `rgba(170,190,214,${fill * .15})`);
      c.fillStyle = shade; c.beginPath(); c.moveTo(-40, h);
      edge.forEach(([x, y]) => c.lineTo(x, y));
      c.lineTo(w + 40, h); c.fill();
      c.strokeStyle = 'rgba(205,218,235,.28)'; c.lineWidth = 1; c.beginPath();
      edge.forEach(([x, y], k) => k ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke();
      // snow on the higher summits
      pts.forEach(([x, y], k) => {
        const a = pts[k - 1], b = pts[k + 1];
        if (!a || !b || y > a[1] || y > b[1] || peaks[k][1] < .55) return;
        const at = (to, f) => [x + (to[0] - x) * f, y + (to[1] - y) * f];
        const l = at(a, .32), r = at(b, .3);
        c.fillStyle = 'rgba(255,255,255,.2)'; c.beginPath(); c.moveTo(x, y);
        [l, [(l[0] + x) / 2, l[1] - 3], [x, l[1] + 5], [(r[0] + x) / 2, r[1] - 4], r].forEach(p => c.lineTo(...p));
        c.fill();
      });
    });
  }

  // A schematic mountain: invented ground, shaped so the route passes each stop at its stated height.
  function ground(pos, rise, pairs, top) {
    const legs = pairs.map(([a, b]) => [pos[a], pos[b], rise[a], rise[b]]);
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
    const key = (a, b) => `${Math.min(a, b)}-${Math.max(a, b)}`;
    const drive = new Set((sec.dataset.drive ?? '').split(',').filter(Boolean));
    const scene = sec.querySelector('.jr-scene'), canvas = scene.querySelector('canvas'), ctx = canvas.getContext('2d');
    const box = sec.querySelector('.jr-box'), bar = sec.querySelector('.jr-bar'), stage = sec.querySelector('.jr-stage');
    const track = document.createElement('div'); track.className = 'jr-track'; box.before(track); track.append(box);
    const metres = stops.map(s => s[1] && Number(s[1].replace(/\D/g, '')));
    // a stop with no stated height sits halfway between its neighbours
    const rise = metres.map((m, k) => m || (k === metres.length - 1 ? metres[0] + 350 : ((metres[k - 1] ?? metres[0]) + (metres[k + 1] ?? metres[0])) / 2));
    const n = stops.length, pos = JSON.parse(sec.dataset.pos ?? 'null') ?? stops.map((s, k) => [-1.15 + 2.2 * k / (n - 1), [-.5, -.05, -.28, .22][k] ?? 0]);
    // every stretch any day uses, so routes may loop back to an earlier stop
    const pairs = [...new Set(days.flatMap(d => { const g = d.dataset.go.split(',').map(Number); return g.slice(1).map((v, k) => key(g[k], v)); }))].map(p => p.split('-').map(Number));
    const top = pos[rise.indexOf(Math.max(...rise))];
    const { levels } = ground(pos, rise, pairs, top);
    const straight = (sec.dataset.straight ?? '').split(',');
    // each stretch as a winding line over the ground, from the lower stop number to the higher
    const legs = new Map(pairs.map(([from, to]) => {
      const a = pos[from], b = pos[to], dx = b[0] - a[0], dy = b[1] - a[1];
      return [key(from, to), Array.from({ length: 33 }, (_, q) => {
        const t = q / 32, w = straight.includes(key(from, to)) ? 0 : Math.sin(t * Math.PI) * (.09 * Math.sin(t * 7 + from * 2));
        const x = a[0] + dx * t - dy * w, y = a[1] + dy * t + dx * w;
        return [x, y, rise[from] + (rise[to] - rise[from]) * t];
      })];
    }));

    let i = 0, go = [0], t0 = 0, walked = 1, scrolled = 0, yaw = 0, drag = 0, hover = 0, running = false;
    const way = () => days[i].dataset.go.split(',').map(Number);
    // the first road stretch that follows a walked one, or -1
    const roadHead = () => go.findIndex((s, k) => k > 0 && k < go.length - 1 && drive.has(key(s, go[k + 1])) && !drive.has(key(go[k - 1], s)));
    const WALK = .55, BOARD = .17; // shares of such a day spent walking and getting aboard
    const ease = v => v * v * (3 - 2 * v);
    const along = (walked, head) => {
      if (head < 0) return walked < .5 ? 2 * walked * walked : 1 - (2 - 2 * walked) ** 2 / 2;
      const at = head / (go.length - 1);
      if (walked < WALK) return at * ease(walked / WALK);
      return at + (1 - at) * ease(clamp((walked - WALK - BOARD) / (1 - WALK - BOARD)));
    };
    const path = () => go.slice(1).reduce((all, b, k) => {
      const a = go[k], leg = legs.get(key(a, b));
      return all.concat(b > a ? leg : leg.slice().reverse());
    }, []);

    const paint = (now = 0) => {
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
      const wide = innerWidth >= 900, story = sec.querySelector('.jr-side');
      const L = wide ? story.offsetWidth - 20 : 0, T = wide ? 0 : story.offsetHeight - 10, H = h - T, cw = w - L;
      const at = pos.map((p, k) => raw(p[0], p[1], rise[k]));
      const xsA = at.map(p => p[0]), ysA = at.map(p => p[1]);
      const fitW = (cw - (w < 500 ? 110 : 190)) / (Math.max(...xsA) - Math.min(...xsA)), fitH = (H - (wide ? 140 : 110)) / (Math.max(...ysA) - Math.min(...ysA));
      const sc = Math.min(fitW, fitH), sx = Math.min(fitW, sc * (Number(sec.dataset.stretch) || 1));
      const ox = L + cw / 2 + (wide ? 20 : 8) - sx * (Math.max(...xsA) + Math.min(...xsA)) / 2, oy = T + H / 2 + 20 - sc * (Math.max(...ysA) + Math.min(...ysA)) / 2;
      const pt = (x, y, m) => { const p = raw(x, y, m); return [ox + p[0] * sx, oy + p[1] * sc, p[2]]; };

      ranges(ctx, w, h, T + 8, yaw);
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
          if (pick) { const p = pt(pick[0], pick[1], z); ctx.font = '10px "DM Mono",monospace'; ctx.fillStyle = 'rgba(236,214,176,.6)'; ctx.textAlign = 'center'; if (p[1] < h - 40) ctx.fillText(fmt(z), p[0], p[1] - 3); }
        }
      });
      const line = list => { ctx.beginPath(); list.forEach((p, k) => { const q = pt(...p); k ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }); ctx.stroke(); };
      ctx.strokeStyle = 'rgba(255,255,255,.65)'; ctx.lineWidth = 2;
      legs.forEach((leg, k) => { ctx.setLineDash(drive.has(k) ? [12, 8] : [2, 7]); line(leg); });
      ctx.setLineDash([]);

      const route = path(), head = roadHead(), f = along(walked, head);
      let here = [pos[go[0]][0], pos[go[0]][1], rise[go[0]]];
      if (route.length) {
        const q = f * (route.length - 1), k = Math.floor(q), a = route[k], b = route[Math.min(k + 1, route.length - 1)];
        here = a.map((v, d) => v + (b[d] - v) * (q - k));
        ctx.save(); ctx.shadowColor = '#E8932F'; ctx.shadowBlur = 14; ctx.strokeStyle = '#E8932F'; ctx.lineWidth = 4;
        line(route.slice(0, k + 1).concat([here])); ctx.restore();
      }
      // stops: a drop line to the ground datum gives the height its depth
      ctx.textAlign = 'center';
      // on crowded maps a name is left out rather than printed over another: the highest point and today's stops come first
      const taken = [], top = rise.indexOf(Math.max(...rise));
      const rank = k => k === top ? 0 : go.includes(k) ? 1 : k === 0 ? 2 : 3;
      stops.map((s, k) => [s, k]).sort((a, b) => rank(a[1]) - rank(b[1])).forEach(([[name, alt], k]) => {
        const p = pt(pos[k][0], pos[k][1], rise[k]), base = pt(pos[k][0], pos[k][1], 1400);
        ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 1; ctx.setLineDash([2, 4]);
        ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(base[0], base[1]); ctx.stroke(); ctx.setLineDash([]);
        ctx.beginPath(); ctx.arc(p[0], p[1], 6, 0, 7); ctx.fillStyle = '#1d2630'; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.font = '13px "Host Grotesk",sans-serif';
        const half = ctx.measureText(name).width / 2 + 6, x = clamp(p[0], half, w - half - (w < 500 ? 22 : 0)), y = p[1] + ((sec.dataset.below ?? '').split(',').includes(String(k)) ? 27 : -(alt ? 58 : 44));
        const box = [x - half, y - 13, x + half, y + (alt ? 17 : 4)];
        if (taken.some(t => box[0] < t[2] && box[2] > t[0] && box[1] < t[3] && box[3] > t[1])) return;
        taken.push(box);
        ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(16,21,29,.85)'; ctx.fillStyle = '#fff';
        ctx.font = '13px "Host Grotesk",sans-serif'; ctx.strokeText(name, x, y); ctx.fillText(name, x, y);
        if (alt) { ctx.font = '11px "DM Mono",monospace'; ctx.fillStyle = '#c7ccd3'; ctx.strokeText(alt, x, y + 14); ctx.fillText(alt, x, y + 14); }
      });
      const p = pt(...here), moving = walked < 1;
      const next = route.length ? pt(...route[Math.min(route.length - 1, Math.floor(f * (route.length - 1)) + 2)]) : p;
      const back = go[go.length - 1] < go[go.length - 2];
      const face = !route.length ? 1 : moving && Math.abs(next[0] - p[0]) > .5 ? Math.sign(next[0] - p[0]) : back ? -1 : 1;
      const home = pt(pos[0][0], pos[0][1], rise[0]), gate = [home[0] - 34, home[1] + 14], far = L + (wide ? 10 : -40);
      const road = [far, Math.min(h - 8, gate[1] + 34)];
      const onRoad = v => [road[0] + (gate[0] - road[0]) * v, road[1] + (gate[1] - road[1]) * v];
      const arrival = i === 0, leaving = i === days.length - 1 && go.length < 2;
      if (arrival || i === days.length - 1 && go[go.length - 1] === 0) {
        ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1.5; ctx.setLineDash([12, 8]);
        ctx.beginPath(); ctx.moveTo(...road); ctx.lineTo(...gate); ctx.lineTo(home[0], home[1]); ctx.stroke(); ctx.setLineDash([]);
      }
      if (arrival) {
        // the coach pulls in, then our walker steps out
        const v = ease(clamp(walked / .7)), q = onRoad(v);
        bus(ctx, q[0], q[1], 1, clamp(walked * 5));
        const out = clamp((walked - .72) / .28);
        if (out) hiker(ctx, gate[0] + (home[0] - gate[0]) * out, gate[1] + (home[1] - gate[1]) * out, 1, out < 1 ? now * .016 : 0, clamp(out * 3));
      } else if (leaving) {
        // back on board, and the coach leaves base camp
        const board = clamp(walked / .25), v = ease(clamp((walked - .3) / .7)), q = onRoad(1 - v);
        if (board < 1) hiker(ctx, home[0] + (gate[0] - home[0]) * board, home[1] + (gate[1] - home[1]) * board, -1, now * .016, 1 - board * board);
        bus(ctx, q[0], q[1], walked > .3 ? -1 : 1, still ? .9 : 1 - clamp((walked - .8) / .2));
      } else if (head > 0) {
        // walk down, get aboard the waiting coach, then ride
        const stop = pt(pos[go[head]][0], pos[go[head]][1], rise[go[head]]), onward = pt(pos[go[head + 1]][0], pos[go[head + 1]][1], rise[go[head + 1]]);
        const way = onward[0] < stop[0] ? -1 : 1, seat = [stop[0] + way * 34, stop[1] + 6];
        if (walked < WALK) {
          bus(ctx, seat[0], seat[1], way, 1);
          hiker(ctx, p[0], p[1], face, now * .016, 1);
        } else if (walked < WALK + BOARD) {
          const on = (walked - WALK) / BOARD;
          bus(ctx, seat[0], seat[1], way, 1);
          hiker(ctx, stop[0] + (seat[0] - stop[0]) * on, stop[1] + (seat[1] - stop[1]) * on, way, now * .016, 1 - on ** 3);
        } else if (walked < 1) {
          // the coach eases from where it waited onto the road
          const join = 1 - clamp((walked - WALK - BOARD) / .1);
          bus(ctx, p[0] + (seat[0] - stop[0]) * join, p[1] + (seat[1] - stop[1]) * join, face, 1);
        } else {
          bus(ctx, p[0] + way * 34, p[1] + 6, way, 1);
          hiker(ctx, p[0], p[1], face, 0, 1);
        }
      } else {
        // stretches done by road are ridden, the rest walked
        const at = Math.min(go.length - 2, Math.floor(f * (go.length - 1)));
        const riding = moving && route.length && go.length > 1 && drive.has(key(go[at], go[at + 1]));
        if (riding) bus(ctx, p[0], p[1], face, 1);
        else hiker(ctx, p[0], p[1], face, moving ? now * .016 : 0, 1);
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
    const frame = now => {
      const ms = i === 0 || i === days.length - 1 && go.length < 2 ? 3200 : (roadHead() > 0 ? 3000 : 1200) + go.length * 550;
      walked = still ? 1 : clamp((now - t0) / ms);
      const goal = still ? -.12 : -.34 + .5 * scrolled + drag + hover;
      yaw += (goal - yaw) * (still ? 1 : .09);
      paint(now);
      running = walked < 1 || Math.abs(goal - yaw) > .002;
      if (running) requestAnimationFrame(frame);
    };
    const wake = () => { if (!running) { running = true; requestAnimationFrame(frame); } };

    const show = k => {
      if (k < 0 || k >= days.length) return;
      i = k; go = way(); t0 = performance.now(); scrolled = (k + .5) / days.length;
      days.forEach((d, q) => d.classList.toggle('cur', q === i));
      [...bar.children].forEach((c, q) => q === i ? c.setAttribute('aria-current', 'step') : c.removeAttribute('aria-current'));
      wake();
    };

    const headBottom = () => Math.max(0, document.querySelector('.head')?.getBoundingClientRect().bottom || 0);
    const pinned = () => track.classList.contains('pin');
    let measured = 0;
    const measure = () => {
      if (!sec.offsetParent && !sec.getClientRects().length) return;
      const top = headBottom(), room = innerHeight - top - 8;
      measured = top;
      track.style.setProperty('--top', `${top}px`);
      track.style.setProperty('--box', `${Math.round(Math.min(room, 640))}px`);
      track.classList.add('pin');
      // too short a screen to hold a whole day: leave it unpinned
      const story = sec.querySelector('.jr-side');
      const room2 = innerWidth >= 900 ? stage.clientHeight : stage.clientHeight - story.offsetHeight;
      if (stage.scrollHeight > stage.clientHeight + 2 || room2 < 170) track.classList.remove('pin');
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
      if (k) { e.preventDefault(); show(i + k); if (bar.contains(e.target)) bar.children[clamp(i, 0, days.length - 1)].focus({ preventScroll: true }); }
    });
    // swipe the text to change day; drag the mountain to turn it
    let x0 = null, dx = null;
    const side = sec.querySelector('.jr-side');
    side.addEventListener('pointerdown', e => { x0 = e.clientX; });
    side.addEventListener('pointerup', e => { if (x0 !== null && Math.abs(e.clientX - x0) > 50) show(i + (e.clientX < x0 ? 1 : -1)); x0 = null; });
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
    new ResizeObserver(measure).observe(sec);
    addEventListener('resize', measure);
    document.fonts.ready.then(wake);
    new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { show(i); o.disconnect(); } }, { threshold: .3 }).observe(box);
  });
})();
