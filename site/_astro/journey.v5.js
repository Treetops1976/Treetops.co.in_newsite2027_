// Day by day on real ground: scroll or tap a day, and the walker covers that day's stretch of the mapped trail.
// Ground, trail and stops: data-ground (JSON). data-go on a day: stops walked, in order. data-drive: stretch done by road on the way up.
import { _ as Scene, a as Curve, b as V3, f as Mesh, h as Plane, m as Camera, o as Color, p as Paint, r as Attr, t as Renderer, y as Tube } from './three.module.cMh9FNaj.js';

const TALL = 1.5; // heights drawn this many times taller
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const mix = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t);
const metresText = m => `${Math.round(m).toLocaleString('en-IN')} m`;
const HIKER = 'M120,48a32,32,0,1,1,32,32A32,32,0,0,1,120,48Zm72,88c-23.37,0-28.92-8.56-36.6-20.4-3.65-5.64-7.79-12-14.16-17.55a40.92,40.92,0,0,0-8-5.47,8,8,0,0,0-11,3.92L64.66,228.81a8,8,0,0,0,4.15,10.52A7.84,7.84,0,0,0,72,240a8,8,0,0,0,7.34-4.81l33.59-77.27L144,180.12V232a8,8,0,0,0,16,0V176a8,8,0,0,0-3.35-6.51l-37.2-26.57,13.4-30.81c3.57,3.62,6.28,7.8,9.13,12.19,7.67,11.84,16.27,25.11,42,27.36V232a8,8,0,0,0,16,0V144A8,8,0,0,0,192,136ZM72,152a8,8,0,0,0,7.36-4.85l24-56a8,8,0,0,0-4.2-10.5l-28-12a8,8,0,0,0-10.5,4.2l-24,56a8,8,0,0,0,4.2,10.5l28,12A8,8,0,0,0,72,152Z';
const COACH = 'M248,80v24a8,8,0,0,1-16,0V80a8,8,0,0,1,16,0ZM16,72a8,8,0,0,0-8,8v24a8,8,0,0,0,16,0V80A8,8,0,0,0,16,72Zm200-8V208a16,16,0,0,1-16,16H184a16,16,0,0,1-16-16v-8H88v8a16,16,0,0,1-16,16H56a16,16,0,0,1-16-16V64A32,32,0,0,1,72,32H184A32,32,0,0,1,216,64ZM104,148a12,12,0,1,0-12,12A12,12,0,0,0,104,148Zm72,0a12,12,0,1,0-12,12A12,12,0,0,0,176,148Zm24-76H56v40H200Z';
const make = (tag, cls, parent) => { const n = document.createElement(tag); if (cls) n.className = cls; parent?.append(n); return n; };

const files = {};
const load = url => files[url] ??= fetch(url).then(r => r.json());

document.querySelectorAll('.jr').forEach(async sec => {
  const F = await load(sec.dataset.ground), plan = F[sec.dataset.plan];
  const { line, stops } = plan, last = line.length - 1;
  const days = [...sec.querySelectorAll('.jr-day')], drive = Number(sec.dataset.drive ?? -1);
  const box = sec.querySelector('.jr-box'), stage = sec.querySelector('.jr-stage'), scene = sec.querySelector('.jr-scene');
  const side = sec.querySelector('.jr-side'), bar = sec.querySelector('.jr-bar'), profile = sec.querySelector('.jr-profile');
  const hud = sec.querySelector('.jr-hud'), hudNow = hud.querySelector('strong'), hudMore = hud.querySelector('span');
  const canvas = scene.querySelector('canvas');
  const track = make('div', 'jr-track'); box.before(track); track.append(box);
  const ways = days.map(d => d.dataset.go.split(',').map(Number));

  /* ---------- the ground ---------- */
  const [SX, SZ] = F.size, up = m => (m - 1500) / 1000 * TALL;
  const ground = new Plane(1, 1, F.cols - 1, F.rows - 1), P = ground.attributes.position;
  for (let r = 0; r < F.rows; r++) for (let c = 0; c < F.cols; c++)
    P.setXYZ(r * F.cols + c, (c / (F.cols - 1) - .5) * SX, up(F.heights[r][c]), (r / (F.rows - 1) - .5) * SZ);
  const level = { value: 1650 }, night = '#151716';
  const skin = new Paint({ color: night, side: 2 });
  skin.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uLevel: level });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvAt = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vAt; uniform float uLevel;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        float metre = vAt.y / ${TALL.toFixed(3)} * 1000.0 + 1500.0;
        vec3 n = normalize(cross(dFdx(vAt), dFdy(vAt))); if (n.y < 0.0) n = -n;
        float sun = clamp(dot(n, normalize(vec3(-0.55, 0.62, -0.56))), 0.0, 1.0);
        float px = max(fwidth(metre), 0.0001);
        float d100 = abs(fract(metre / 100.0 - 0.5) - 0.5) * 100.0 / px, d500 = abs(fract(metre / 500.0 - 0.5) - 0.5) * 500.0 / px;
        float thin = (1.0 - smoothstep(0.35, 1.25, d100)) * clamp(1.0 - px / 34.0, 0.0, 1.0);
        float bold = (1.0 - smoothstep(0.55, 1.45, d500)) * clamp(1.3 - px / 120.0, 0.0, 1.0);
        float now = abs(metre - uLevel), lit = 1.0 - smoothstep(0.8, 2.2, now / px);
        vec2 rim = vec2(${(SX / 2).toFixed(3)}, ${(SZ / 2).toFixed(3)}) - abs(vAt.xz);
        float edge = smoothstep(0.0, 5.0, min(rim.x, rim.y));
        float relief = pow(sun, 1.6) * 0.15 + smoothstep(3400.0, 4600.0, metre) * sun * 0.14;
        vec3 lineCol = vec3(0.90, 0.88, 0.83);
        vec3 col = mix(diffuseColor.rgb, vec3(0.60, 0.63, 0.62), relief * edge);
        col = mix(col, lineCol, (thin * 0.12 + bold * 0.30) * edge);
        diffuseColor.rgb = mix(col, vec3(0.91, 0.58, 0.18), (lit * 0.55 + exp(-now / 26.0) * 0.07) * edge);`);
  };
  const world = new Scene(); world.background = new Color(night); world.add(new Mesh(ground, skin));

  const at3 = ([x, z, m], raise = .035) => new V3(x, up(m) + raise, z);
  const pts = line.map(p => at3(p)), curve = new Curve(pts);
  const thread = (list, r, colour, opacity, through) => {
    const m = new Mesh(new Tube(new Curve(list), list.length * 3, r, 6), new Paint({ color: colour, transparent: true, opacity, depthTest: !through }));
    world.add(m); return m;
  };
  thread(pts, .018, '#e6e2d8', .55, true);
  const done = thread(pts, .042, '#e8932f', 1, true), SEG = pts.length * 3;
  const road = F.arrive.map(p => at3(p)), roadLine = thread(road, .016, '#e6e2d8', .45, true);
  const roadCurve = new Curve(road);

  /* ---------- names, pin and profile ---------- */
  const marks = stops.map((s, k) => {
    const dot = make('i', 'jr-dot', scene), tag = make('div', 'jr-tag', scene);
    tag.textContent = s.name;
    if (s.alt) make('small', '', tag).textContent = metresText(s.alt);
    return { ...s, dot, tag, w: pts[s.at], k };
  });
  const pin = make('div', 'jr-pin', scene);
  pin.innerHTML = [HIKER, COACH].map(d => `<svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="${d}"/></svg>`).join('');

  const shown = line.map(p => p[3]), LOW = 1450, HIGH = 3650;
  const px = i => i / last * 1000, py = m => 100 - (m - LOW) / (HIGH - LOW) * 100;
  const shape = `M0 100L${shown.map((m, i) => `${px(i).toFixed(1)} ${py(m).toFixed(1)}`).join('L')}L1000 100Z`;
  const cut = `cut-${sec.dataset.plan}`;
  profile.innerHTML = `<svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true"><clipPath id="${cut}"><rect y="-10" height="120" x="0" width="0"/></clipPath>`
    + `<path class="area" d="${shape}"/><path class="lit" clip-path="url(#${cut})" d="${shape}"/><path class="edge" d="M${shown.map((m, i) => `${px(i).toFixed(1)} ${py(m).toFixed(1)}`).join('L')}"/>`
    + stops.map(s => `<path class="stop" d="M${px(s.at)} ${py(shown[s.at])}V100"/>`).join('') + '<path class="now" d="M0 0V100"/></svg>';
  stops.forEach(s => { const b = make('b', '', profile); b.textContent = s.name; b.style.left = `${px(s.at) / 10}%`; b.style.top = `${py(shown[s.at])}%`; });
  const rect = profile.querySelector('rect'), nowLine = profile.querySelector('.now');

  /* ---------- camera ---------- */
  let gl = null;
  try { gl = new Renderer({ canvas, antialias: true, powerPreference: 'high-performance' }); } catch { /* the plan still reads without the drawing */ }
  const cam = new Camera(30, 1, .1, 120), look = new V3(), p3 = new V3();
  // looking east from above the valley: Naggar near on the left, the pass high on the right
  const HEAD = innerWidth >= 900 ? 1.22 : 1.72, PITCH = innerWidth >= 900 ? .43 : .47;
  let W = 0, H = 0, far = 16, head = HEAD, pitch = PITCH, drag = 0, frameAt = [0, 0];
  const mid = new V3(); pts.forEach(p => mid.add(p)); mid.multiplyScalar(1 / pts.length);
  const aim = (a, e, dist) => {
    cam.position.set(mid.x - Math.sin(a) * Math.cos(e) * dist, mid.y + Math.sin(e) * dist, mid.z + Math.cos(a) * Math.cos(e) * dist);
    cam.lookAt(mid); cam.updateMatrixWorld();
  };
  const fit = () => {
    W = scene.clientWidth; H = scene.clientHeight;
    if (!W || !H || !gl) return;
    gl.setPixelRatio(Math.min(devicePixelRatio || 1, W < 900 ? 1.75 : 2)); gl.setSize(W, H, false);
    cam.aspect = W / H; cam.clearViewOffset(); cam.updateProjectionMatrix();
    const wide = innerWidth >= 900, foot = H - profile.offsetTop + (wide ? 34 : 24);
    // taller panels get more air, so the skyline stays in view
    const air = wide ? clamp((H - 330) / 260) : 0;
    const L = wide ? side.offsetWidth + 70 + W * .05 * air : 34, R = wide ? 150 + W * .07 * air : 44, T = wide ? 74 + 62 * air : side.offsetHeight + 62;
    let lo = 4, hi = 60, best = null;
    for (let k = 0; k < 16; k++) {
      const dist = (lo + hi) / 2, X = [], Y = [];
      [-.16, 0, .16].forEach(sw => { aim(HEAD + sw, PITCH, dist); pts.forEach((p, i) => { if (i % 8 && i !== last) return; p3.copy(p).project(cam); X.push((p3.x + 1) / 2 * W); Y.push((1 - p3.y) / 2 * H); }); });
      const [a, b, c, d] = [Math.min(...X), Math.max(...X), Math.min(...Y), Math.max(...Y)];
      if (b - a <= W - L - R && d - c <= H - T - foot) { hi = dist; best = [(a + b) / 2 - (L + W - R) / 2, (c + d) / 2 - (T + H - foot) / 2]; } else lo = dist;
    }
    far = hi; if (best) frameAt = best;
    cam.setViewOffset(W, H, frameAt[0], frameAt[1], W, H);
  };

  /* ---------- where the walker is ---------- */
  let day = 0, f = 0, goal = 1, scrolled = 0, lock = null, running = false, before = 0;
  // a day's walk as places along the line; f runs 0 to 1 over it
  const spot = (k, t) => {
    const go = ways[k], n = go.length - 1;
    if (!n) return { i: stops[go[0]].at, lo: stops[go[0]].at, hi: stops[go[0]].at, leg: 0 };
    const len = go.slice(1).map((b, q) => Math.abs(stops[b].at - stops[go[q]].at)), sum = len.reduce((a, b) => a + b, 0);
    let d = t * sum, q = 0; while (q < n - 1 && d > len[q]) d -= len[q++];
    const i = mix(stops[go[q]].at, stops[go[q + 1]].at, clamp(d / len[q]));
    const seen = go.slice(0, q + 1).map(s => stops[s].at).concat(i);
    return { i, lo: Math.min(...seen), hi: Math.max(...seen), leg: go[q] < go[q + 1] ? go[q] : -9 };
  };
  const place = (el, x, y) => { el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; };
  const flat = v => { p3.copy(v).project(cam); return [(p3.x + 1) / 2 * W, (1 - p3.y) / 2 * H]; };

  const paint = () => {
    const t = ease(f), s = spot(day, t), arriving = day === 0, leaving = day === days.length - 1;
    const i0 = Math.min(last - 1, Math.floor(s.i)), q = s.i - i0, m = mix(shown[i0], shown[i0 + 1], q);
    // coach in on the first day, out on the last; road stretches are ridden
    const coming = arriving ? clamp(t / .75) : leaving ? 1 - clamp((t - .2) / .8) : 1;
    const riding = arriving ? t < .8 : leaving ? t > .12 : s.leg === drive && f < 1 && f > 0;
    const where = coming < 1 ? roadCurve.getPoint(coming) : pts[i0].clone().lerp(pts[i0 + 1], q);
    pin.classList.toggle('ride', riding);
    pin.style.opacity = leaving ? clamp((1.02 - t) / .12) : 1;
    roadLine.visible = arriving || leaving;

    done.visible = s.hi > s.lo;
    const a = Math.floor(s.lo / last * SEG), b = Math.ceil(s.hi / last * SEG);
    done.geometry.setDrawRange(a * 36, Math.max(0, b - a) * 36);
    level.value = mix(line[i0][2], line[i0 + 1][2], q);

    const go = ways[day], start = shown[stops[go[0]].at];
    hudNow.textContent = metresText(f >= 1 || f <= 0 ? m : Math.round(m / 10) * 10);
    const top = go.length > 2 && s.hi === stops[Math.max(...go)].at && s.i < s.hi, from = top ? shown[Math.round(s.hi)] : start, change = Math.round((m - from) / 10) * 10;
    hudMore.textContent = arriving ? 'Base camp' : leaving ? 'Homeward' : Math.abs(change) < 10 ? 'Start of the day' : `${Math.abs(change).toLocaleString('en-IN')} m ${change > 0 ? 'climbed' : 'down'}`;
    rect.setAttribute('x', px(s.lo)); rect.setAttribute('width', px(s.hi) - px(s.lo));
    nowLine.setAttribute('d', `M${px(s.i)} ${py(m) - 14}V100`);

    if (!gl || !W) return;
    aim(head + drag, pitch, far);
    gl.render(world, cam);
    const [x, y] = flat(where); place(pin, x, y);
    const taken = [[x - 18, y - 18, x + 18, y + 18]];
    marks.slice().sort((u, v) => go.includes(v.k) - go.includes(u.k)).forEach(k => {
      const [mx, my] = flat(k.w); place(k.dot, mx, my);
      k.dot.classList.toggle('done', go.length > 1 && k.at >= s.lo - .5 && k.at <= s.hi + .5);
      k.tw ||= k.tag.offsetWidth; const th = k.alt ? 32 : 18, half = k.tw / 2;
      const cx = clamp(mx, half + 6, W - half - (W < 700 ? 26 : 6));
      // above the stop if there is room, otherwise beside or below it
      const tries = [[cx - half, my - th - 20], [cx - half, my + 18], [mx + 20, my - th / 2], [mx - k.tw - 20, my - th / 2]];
      const free = r => r[0] > 2 && r[0] + k.tw < W && !taken.some(o => r[0] < o[2] && o[0] < r[0] + k.tw && r[1] < o[3] && o[1] < r[1] + th);
      const put = tries.find(free); k.tag.style.opacity = put ? 1 : 0;
      if (put) { place(k.tag, ...put); taken.push([put[0] - 4, put[1] - 2, put[0] + k.tw + 4, put[1] + th + 2]); }
    });
  };

  const tick = now => {
    const dt = Math.min(60, now - before); before = now;
    const go = ways[day], long = go.length === 1 ? 2600 : 2200 + (go.length - 2) * 900;
    if (still) f = 1; else f += clamp(goal - f, -dt / long * 1.6, dt / long);
    const want = still ? HEAD : HEAD + .16 - .32 * scrolled, tilt = still ? PITCH : PITCH + .05 - .12 * Math.sin(scrolled * Math.PI);
    head += (want - head) * (still ? 1 : .08); pitch += (tilt - pitch) * (still ? 1 : .08);
    paint();
    running = Math.abs(goal - f) > 1e-4 && !still || Math.abs(want - head) > 5e-4 || Math.abs(tilt - pitch) > 5e-4;
    if (running) requestAnimationFrame(tick);
  };
  const wake = () => { if (!running) { running = true; before = performance.now(); requestAnimationFrame(tick); } };

  const show = (k, begin = 0, end = 1) => {
    if (k < 0 || k >= days.length) return;
    day = k; f = begin; goal = end;
    days.forEach((d, q) => d.classList.toggle('cur', q === k));
    [...bar.children].forEach((c, q) => q === k ? c.setAttribute('aria-current', 'step') : c.removeAttribute('aria-current'));
    wake();
  };

  /* ---------- scrolling, tapping, dragging ---------- */
  const headBottom = () => Math.max(0, document.querySelector('.head')?.getBoundingClientRect().bottom || 0);
  const pinned = () => track.classList.contains('pin');
  let measured = 0;
  const measure = () => {
    if (!sec.getClientRects().length) return;
    const top = measured = headBottom(), room = innerHeight - top - 8;
    track.style.setProperty('--top', `${top - 1}px`);
    track.style.setProperty('--box', `${Math.round(Math.min(room, 760))}px`);
    track.style.setProperty('--run', `${Math.round(days.length * innerHeight * .45)}px`);
    track.classList.add('pin');
    // too short a screen to hold a whole day: leave it unpinned
    const open = innerWidth >= 900 ? stage.clientHeight : profile.offsetTop - side.offsetHeight;
    if (stage.scrollHeight > stage.clientHeight + 2 || side.offsetHeight > profile.offsetTop || open < 150) track.classList.remove('pin');
    marks.forEach(k => { k.tw = 0; });
    // profile names: both ends first, then whatever still has room
    const names = [...profile.querySelectorAll('b')], kept = [];
    [names[0], names[names.length - 1], ...names.slice(1, -1).reverse()].forEach(b => {
      const r = b.getBoundingClientRect(), hit = kept.some(o => r.left < o.right + 8 && o.left < r.right + 8);
      b.style.visibility = hit ? 'hidden' : ''; if (!hit) kept.push(r);
    });
    fit(); wake();
  };
  const onScroll = () => {
    if (!sec.getClientRects().length) return;
    // the header is taller at the top of the page: size again before the panel is reached
    if (Math.abs(headBottom() - measured) > 2 && track.getBoundingClientRect().top > headBottom()) measure();
    if (pinned()) {
      const n = days.length;
      scrolled = clamp((headBottom() - track.getBoundingClientRect().top) / Math.max(1, track.offsetHeight - box.offsetHeight));
      const k = Math.min(n - 1, Math.floor(scrolled * n)), ends = k === 0 || k === n - 1;
      const part = ends ? 1 : clamp((scrolled * n - k) / .75);
      if (lock !== null) { if (k === lock && part >= 1) lock = null; }
      else if (k !== day) show(k, k < day && !ends ? 1 : 0, part);
      else goal = part;
    } else {
      const r = box.getBoundingClientRect();
      scrolled = clamp((innerHeight - r.top) / (innerHeight + r.height));
    }
    wake();
  };
  let hold = 0;
  const choose = k => {
    if (k < 0 || k >= days.length) return;
    if (pinned()) {
      lock = k; clearTimeout(hold); hold = setTimeout(() => { lock = null; }, 1500);
      const run = track.offsetHeight - box.offsetHeight;
      scrollTo({ top: scrollY + track.getBoundingClientRect().top - headBottom() + run * (k + .86) / days.length, behavior: still ? 'instant' : 'smooth' });
    }
    show(k);
  };

  days.forEach((d, k) => {
    const title = d.querySelector('h3').textContent, b = make('button', '', bar);
    b.type = 'button'; b.setAttribute('aria-label', `Day ${k + 1}: ${title}`);
    make('span', '', b).textContent = `Day ${k + 1}`; make('small', '', b).textContent = title;
    b.addEventListener('click', () => choose(k));
  });
  sec.addEventListener('keydown', e => {
    const k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (k) { e.preventDefault(); choose(day + k); if (bar.contains(e.target)) bar.children[day].focus({ preventScroll: true }); }
  });
  let x0 = null, grab = null;
  side.addEventListener('pointerdown', e => { x0 = e.clientX; });
  side.addEventListener('pointerup', e => { if (x0 !== null && Math.abs(e.clientX - x0) > 50) choose(day + (e.clientX < x0 ? 1 : -1)); x0 = null; });
  scene.addEventListener('pointerdown', e => { grab = e.clientX + drag * 320; scene.setPointerCapture(e.pointerId); });
  scene.addEventListener('pointermove', e => { if (grab !== null) { drag = clamp((grab - e.clientX) / 320, -.9, .9); wake(); } });
  ['pointerup', 'pointercancel'].forEach(t => scene.addEventListener(t, () => { grab = null; }));

  sec.classList.add('on');
  if (!gl) scene.style.display = 'none';
  show(0);
  new ResizeObserver(() => { measure(); onScroll(); }).observe(sec);
  addEventListener('resize', measure);
  addEventListener('scroll', onScroll, { passive: true });
  document.fonts.ready.then(measure);
  // the coach arrives when the panel is first seen
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { if (day === 0) show(0); o.disconnect(); } }, { threshold: .4 }).observe(box);
});
