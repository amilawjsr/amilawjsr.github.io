/* The journey. Every place is a sculpture of particles in open space, and its projects float in front of it as small living worlds.
   Going somewhere is a real flight: through the heart of one place, past a wonder, into the next. Opening a project is a dive into something tiny. */
import { Group, BufferAttribute, Vector3, Quaternion, Matrix4, Euler, CubicBezierCurve3 } from './three.js';
import { makeSpace } from './space.js';
import { Cloud, world as shared, phone } from './cloud.js';
import { WORLDS } from './worlds.js';
import { globe, chart } from './sky.js';
import { SCULPTURES } from './sculptures.js';
import { makeSpark } from './spark.js';
import { strokes } from './glyphs.js';
import { portrait, load as photograph, threads } from './portrait.js';
import { TAU, R, G, hex, mix, out, string, stamp, BODY } from './clay.js';

export const calm = matchMedia('(prefers-reduced-motion: reduce)');
const { min, max, abs, floor, sin, cos, sqrt, PI, exp, log, tan } = Math, NEAR = 2.35;
const clamp = (a, b, v) => min(b, max(a, v)), smooth = (a, b, v) => { const k = clamp(0, 1, (v - a) / (b - a)); return k * k * (3 - 2 * k); }, lerp = (a, b, k) => a + (b - a) * k;

/* What each place looks like. `art` stands in front, `behind` is a wonder in its sky: [name, position, size, tilt]. `past` is what the flight to it sweeps by */
const SCENE = {
  home: { art: 'emblem', behind: ['origin', [0, -3.4, -15], 4.6, 0.36], past: 'origin', pass: true, sky: ['#070318', '#5427d6', '#ff74b4', '#1f8dff'] },
  journey: { art: 'ascent', behind: ['origin', [3.5, 4.5, -24], 3.6, 0.55], past: 'origin', sky: ['#0a0828', '#3f35d8', '#ffa070', '#e8488c'] },
  sky: { art: 'sky', dim: 1.15, behind: ['pulsar', [-5.5, 5, -19], 3, 0.2], past: 'pulsar', sky: ['#060420', '#3a2cc8', '#ffb0e0', '#0f8fd8'] },
  networks: { art: 'tower', behind: ['signal', [2, -7, -26], 7, 0.05], past: 'origin', pass: true, beam: [0.66, 0.56], sky: ['#01081c', '#0a56d8', '#46f2ea', '#7a36ff'] },
  integration: { art: 'bridge', behind: ['season', [7.5, -1.2, -15], 3.4, 0], past: 'season', sky: ['#120410', '#b8402c', '#ffb454', '#6a3cf0'] },
  table: { art: 'city', behind: ['dawn', [0, -5.5, -20], 5, 0.05], past: 'dawn', pass: true, sky: ['#01100e', '#0c8a62', '#c4f26a', '#0c7ed0'] },
  foundry: { art: 'forge', behind: ['mind', [-7, 3.4, -16], 3, 0.1], past: 'mind', beam: [0.7, 0.6], sky: ['#050722', '#4334e4', '#48dcff', '#d838b8'] },
  arena: { art: 'bloom', dim: 0.16, gallery: true, behind: ['together', [0, 2, -10], 3.6, 0], past: 'bloom', pass: true, sky: ['#120224', '#9a20c8', '#ff7cae', '#2a5cff'] },
  research: { art: 'sight', behind: ['hole', [4.5, 6.6, -30], 0.92, 0.2], past: 'origin', sky: ['#070420', '#4a2cc4', '#ff9a5c', '#0ea8a0'] },
  contact: { art: 'human', behind: ['dawn', [0, -7, -20], 5.4, 0.05], past: 'season', sky: ['#0a0518', '#8a3468', '#ffc27a', '#4a4af0'] },
};
const HUMAN = { make: portrait, m: 10, sky: ['#0a0518', '#8a3468', '#ffc27a'], cam: [0, 0, 7.1, 0.12, 0.2] }, thing = (id) => (id === 'human' ? HUMAN : SCULPTURES[id] ?? WORLDS[id]);

/* The machine inside a project: its signs, drawn with light, and the energy that runs from one to the next */
function machine(nodes, links, colours) {
  const [, B, C, D] = colours.map(hex), W = [1, 0.97, 0.9], ink = nodes.map((n) => mix(mix(B, C, 0.6), D ?? W, n.k * 0.8)), S = nodes.map((n) => { const s = strokes(n.g); let t = 0; return { s, cum: s.map((v) => (t += v[4])), t }; });
  const N = nodes.length, list = [...nodes.flatMap(() => ['sign', 'sign', 'sign', 'orbit', 'orbit', 'rise', 'rise']), ...links.flatMap(() => ['link', 'link', 'link'])];
  return () => {
    const what = list[floor(R() * list.length)];
    if (what === 'link') { // loose strings between two pictures, braided around each other
      const [ia, ib] = links[floor(R() * links.length)], a = nodes[ia], b = nodes[ib], f = R(), dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1, q = floor(R() * 5), e = sin(PI * f), x0 = min(0.4, a.r * 1.15 / l), u = x0 + (1 - 2 * x0) * f, w = f * 5 + q * TAU / 5, wide = a.r * 0.3 * e;
      return out(a.x + dx * u - dy / l * cos(w) * wide, a.y + dy * u + dx / l * cos(w) * wide + (ib - ia > 1 ? e * a.r * 1.3 : 0), a.z + sin(w) * wide, string(1 + q, f), mix(ink[ia], ink[ib], f), 0.6, 0.14).concat(ib + f); }
    const i = floor(R() * N), n = nodes[i];
    if (what === 'rise') { // in the end everything flows up into the sculpture: the parts become one thing
      const f = R(), q = floor(R() * 4), e = 1 - f, m = [n.x * 0.75 + (q - 1.5) * n.r * 0.7, n.y * 0.25 + 0.1, n.z * 0.5], g = f * f * 0.9;
      return out(e * e * n.x + 2 * e * f * m[0] + f * f * (q - 1.5) * 0.12, e * e * (n.y + n.r * 0.7) + 2 * e * f * m[1] + f * f * 0.15, e * e * n.z + 2 * e * f * m[2], string(2 + q, f), mix(ink[i], C, f), 0.85 - 0.6 * g, 0.16).concat(N + 0.55 + f * 0.9); }
    if (what === 'orbit') { const q = floor(R() * 3), a = R() * TAU, t = q * PI / 3 + i * 0.7, k = n.r * 1.16, x = cos(a) * k, y = sin(a) * k * 0.36; return out(n.x + x * cos(t) - y * sin(t), n.y + x * sin(t) + y * cos(t), n.z + sin(a) * k * 0.8, 1 + min(0.998, a / TAU), ink[i], 0.42, 0.12).concat(i + 1); }
    const { s, cum, t } = S[i], q = R() * t, [a, b, c, d] = s[cum.findIndex((v) => v >= q)], f = R(), k = n.r * 0.72, h = R() < 0.62 ? 1 : floor(R() * 2) - 1; return out(n.x + (a + (c - a) * f) * k + G() * 0.003, n.y + (b + (d - b) * f) * k + G() * 0.003, n.z + h * n.r * 0.07, 0.1, mix(ink[i], W, h > 0 ? 0.6 : 0.25), h > 0 ? 1 : 0.22, h > 0 ? 0.24 : 0.12).concat(i + 1);
  };
}

export function startWorld(canvas, { stations, items, first, intro, follow }) {
  const test = document.createElement('canvas').getContext('webgl2'); if (!test) return null; test.getExtension('WEBGL_lose_context')?.loseContext();
  const S = makeSpace(canvas), { cam, scene } = S, root = document.documentElement, near = [];
  let W = innerWidth, H = innerHeight, cap = min(devicePixelRatio || 1, phone ? 2 : 1.5), few = 1, now = { s: first.s, item: first.item }, here = null, trip = null, waiting = intro, hot = -1, frames = 0, slow = 0.016, lost = false;
  let mx = 0, my = 0, ax = 0, ay = 0, blast = { x: 0, y: 0, s: 0, t: 9 }, flash = 0, glory = 0, bang = -1, zoom = 0, zoomWant = 0, aimX = 0, aimY = 0, mood = null, moodWant = null, bornWant = intro ? 0 : 1; S.shared.born.value = bornWant;
  const grown = new Set(), grow = (c, n = c.n) => { if (c) { c.most = max(c.most ?? 0, n); grown.add(c); } };

  /* The energy of the track, measured beforehand, so light can follow the music on every phone */
  let score = null, track = null; fetch('/assets/audio/aethelgard-loop.json').then((r) => r.json()).then((j) => { score = { fps: j.fps, d: Uint8Array.from(atob(j.data), (c) => c.charCodeAt(0)) }; }).catch(() => {});
  const beat = shared.beat.value; let mean = 0.4, swell = false;
  function listen(t, dt) { for (let k = 0; k < 3; k++) { let v = 0.36 + 0.16 * sin(t * (0.7 + k * 0.33) + k * 2); if (score && track && !track.paused) { const x = track.currentTime * score.fps, i = floor(x), n = score.d.length / 3, a = score.d[(i % n) * 3 + k], b = score.d[((i + 1) % n) * 3 + k]; v = (a + (b - a) * (x - i)) / 255; } beat[k] += (v - beat[k]) * (1 - exp(-dt * (v > beat[k] ? 6 : 2.2))); } mean += (beat[0] - mean) * (1 - exp(-dt * 0.5)); swell = beat[0] > mean * 1.1; }

  /* ---------- Places ---------- */
  function build(s, pos, quat) {
    const st = stations[s], def = SCENE[st.id], a = def.art === 'sky' ? globe(st.stars, st.ties) : thing(def.art), g = new Group(), p = { s, def, g, minis: [], cam: a.cam, art: a }; g.position.copy(pos); g.quaternion.copy(quat); scene.add(g);
    const recipe = a.make(), still = !a.fig || a.fig.still, fig = still || a.sky === true ? null : stamp(a.fig, hex(a.sky[2]));
    p.main = new Cloud(fig ? (i) => (i < BODY ? fig(i) : recipe(i)) : recipe, phone ? 46000 : 116000, { m: st.stars ? 11 : a.m ?? 9, turn: a.cam.slice(0, 2), sway: a.cam[4], form: 0 }); g.add(p.main.points); if (st.stars) { p.stars = chart(st.stars); p.fields = st.stars; p.spin = 0.5; p.free = 0; p.push = 0; p.main.told(); } if (def.art === 'human') { p.person = true; person(p); } p.main.share = p.person ? 0.8 : def.dim ?? 1.2; grow(p.main);
    if (def.behind[0] === 'hole') { const [, at, k] = def.behind; p.back = null; hang(g, W < H ? [at[0] * 0.3, at[1], at[2]] : at, k); } else { const [id, at, k, tilt] = def.behind, w = WORLDS[id]; p.back = new Cloud(w.make(), phone ? 12000 : 34000, { m: w.m, turn: [w.cam[0], tilt], form: 1 }); p.back.points.position.set(...at); p.back.points.scale.setScalar(k); p.back.share = 0.62; p.back.level = 0; g.add(p.back.points); grow(p.back); }
    p.minis = (st.items ?? []).map((id) => { const q = SCULPTURES[id], h = new Group(), c = new Cloud(q.make(), phone ? 30000 : 78000, { turn: q.cam.slice(0, 2), sway: q.cam[4], mini: 1 }); c.few = def.gallery ? (phone ? 3200 : 11000) : phone ? 2600 : 4600; c.level = 0; c.share = 1.2; h.add(c.points); g.add(h); grow(c, c.few); return { id, g: h, c, art: q, spin: 0 }; });
    arrange(p); near.push(p); return p;
  }
  /* The black hole hangs in a sky, or beside a flight. There is only one */
  let holeWant = 0; const hang = (parent, at, k) => { parent.add(S.hole); S.hole.position.set(...at); S.hole.quaternion.identity(); S.hole.rotation.set(0.24, 0, -0.3); S.hole.scale.setScalar(k); S.hole.material.uniforms.lit.value = 0; holeWant = parent === scene ? 0.8 : 1; S.hole.renderOrder = parent === scene ? 5 : -5; };
  /* Threads for the portrait, as soon as the photograph is here */
  const person = (p) => photograph().then(() => { if (!near.includes(p)) return; const g = S.weave.geometry; if (!g.getAttribute('p')) { const { p: a, k } = threads(phone ? 84 : 128, phone ? 150 : 240); g.setAttribute('p', new BufferAttribute(a, 4)); g.setAttribute('position', g.getAttribute('p')); g.setAttribute('k3', new BufferAttribute(k, 3)); } S.weave.material.uniforms.form.value = 0; p.g.add(S.weave); S.weave.visible = true; p.woven = true; }).catch(() => {});
  const bright = (p) => phone && p.def.gallery ? 0.42 : 1.25; // many small worlds close together
  const drop = (p) => { if (S.hole.parent === p.g) { scene.add(S.hole); S.hole.visible = false; holeWant = 0; } if (S.weave.parent === p.g) { scene.add(S.weave); S.weave.visible = false; } if (S.loom.parent === p.g) scene.add(S.loom); near.splice(near.indexOf(p), 1); for (const c of [p.main, p.back, ...p.minis.flatMap((m) => [m.c, m.flow])].filter(Boolean)) { grown.delete(c); c.dispose(); } p.g.removeFromParent(); };

  /* Everything is arranged on the screen first, in pixels, and then given a place in space. So it fits every screen */
  const view = () => ({ tall: W / H < 0.85, low: H < 520, nav: H < 520 ? 58 : 66 });
  const seat = (x, y, z, cy, d, sx = 0) => { const k = (d - z) / NEAR; return [(x / W * 2 - 1) * W / H * k - sx * d / NEAR, cy + (1 - y / H * 2) * k, z]; }; // screen to space, for a camera at height cy and distance d
  function frameFor(c, top, bottom, left, right, wide = 2.95, high = 1.72) { // how far away, and how high and far to the side, so a sculpture fills a part of the screen
    const h = (bottom - top) / H, w = (right - left) / H, size = c[2] / 6.6, d = max(NEAR * high * size / h, NEAR * wide * size / w); return { d, y: -(1 - (top + bottom) / H) * d / NEAR, sx: (left + right) / H - W / H };
  }
  function arrange(p) {
    const { tall, low, nav } = view(), n = p.minis.length;
    if (p.stars) p.shot = tall ? frameFor(p.cam, H * 0.21, H - nav - H * 0.03, -W * 0.2, W * 1.2, 2.5, 2.5) : frameFor(p.cam, H * (low ? 0.1 : 0.07), H - nav, W * (low ? 0.12 : 0.2), W, 2.5, 2.55);
    else if (!n) p.shot = tall ? frameFor(p.cam, H * 0.3, H - nav - H * 0.08, -W * 0.12, W * 1.12) : frameFor(p.cam, H * 0.1, H - nav - H * 0.06, W * (low ? 0.36 : 0.24), W * (low ? 1 : 0.98));
    else {
      const big = p.def.gallery && !low, per = tall ? min(n, big && n > 9 ? 4 : 3) : big || (low && n > 9) ? Math.ceil(n / 2) : n, rows = Math.ceil(n / per), label = low ? 37 : tall ? (n > 9 ? 50 : 34) : 46, cell = (tall ? W - (n > 9 ? 16 : 0) : min(W - 40, 1240)) / per, r = tall ? min(cell * 0.32, (H * (big ? (n > 9 ? 0.74 : 0.66) : 0.44) - nav) / rows / 2 - label / 2) : min(low ? 23 : big ? 104 : 62, cell * 0.38, low && rows > 1 ? (H * 0.76 - nav) / rows / 2 - label / 2 : big ? (H * 0.7 - nav) / 4 - label / 2 : H * 0.085), high = r * 2 + label + (tall ? 6 : 0);
      const start = H - nav - rows * high + r; p.r = r;
      p.shot = big ? frameFor(p.cam, H * 0.12, H * 0.72, -W * 0.1, W * 1.1) : tall ? frameFor(p.cam, H * 0.2, start - r, -W * 0.16, W * 1.16) : frameFor(p.cam, low ? 8 : H * 0.05, start - r * 0.5, W * (low ? 0.32 : 0.23), W * (low ? 1 : 0.98));
      p.minis.forEach((m, i) => {
        const row = floor(i / per), many = min(per, n - row * per), x = W / 2 + (i % per - (many - 1) / 2) * cell, f = (x / W * 2 - 1), y = start + row * high - (tall || big ? 0 : f * f * H * (low ? 0.05 : 0.1)), z = p.shot.d * (tall ? 0.3 : 0.32);
        const [X, Y, Z] = seat(x, y, z, p.shot.y, p.shot.d, p.shot.sx), k = r / H * 2 * (p.shot.d - z) / NEAR / (2.05 * m.art.cam[2] / 6.6); m.g.position.set(X, Y, Z); m.k = k; m.g.rotation.set(0, -f * 0.5, 0); m.r = r; inside(m);
      });
    }
  }
  /* The picture inside a project: the sculpture above, its machine below */
  function inside(m) {
    const { tall, low, nav } = view(), flow = items[m.id].flow, flat = flow?.flat() ?? [], n = flat.length; m.nodes = []; m.halo = [];
    if (!n) { m.shot = tall ? frameFor(m.art.cam, H * 0.3, H - nav - H * 0.12, -W * 0.04, W * 1.04) : frameFor(m.art.cam, H * 0.1, H - nav - 10, W * (low ? 0.4 : 0.24), W * 0.98); halo(m, H - nav - 20); return; }
    const per = tall ? (n > 8 ? 4 : n > 4 ? Math.ceil(n / 2) > 4 ? 4 : Math.ceil(n / 2) : n) : n, rows = Math.ceil(n / per), label = low ? 23 : 27, cell = (tall ? W - 12 : min(W - 60, max(560, n * 190))) / per, r = min(low ? 19 : tall ? 29 : H * 0.066, cell * 0.27), high = r * 2.72 + label + (tall ? 8 : 0), start = H - nav - rows * high + r * 1.36;
    m.shot = tall ? frameFor(m.art.cam, H * 0.2, start - r * 1.7, -W * 0.06, W * 1.06) : frameFor(m.art.cam, low ? 8 : H * 0.04, start - r * 1.6, W * (low ? 0.4 : 0.2), W * 0.97);
    halo(m, start - r * (tall || low ? 2 : 2.4)); const step = flow.flatMap((s, i) => s.map(() => i)), z = m.shot.d * 0.12;
    m.nodes = flat.map((v, i) => { const row = floor(i / per), many = min(per, n - row * per), [x, y] = seat(W / 2 + (i % per - (many - 1) / 2) * cell, start + row * high + sin(i * 2.1 + 0.6) * r * (tall || low ? 0.22 : 0.5) - (tall || low ? 0 : r * 0.35), z, m.shot.y, m.shot.d, m.shot.sx); return { x, y, z, r: r / H * 2 * (m.shot.d - z) / NEAR, g: v.g, k: flow.length > 1 ? step[i] / (flow.length - 1) : 1 }; });
    m.links = flat.flatMap((_, i) => flat.map((_, j) => [i, j]).filter(([a, b]) => step[b] === step[a] + 1 && floor(a / per) === floor(b / per))); if (m.flow) { grown.delete(m.flow); m.flow.dispose(); m.flow = null; }
  }

  /* Names of technologies light up around a sculpture when its story is told: two columns, never at the same height */
  function halo(m, bottom) {
    const { tall, low } = view(), t = items[m.id].tech ?? [], n = t.length, z = m.shot.d * 0.1, high = tall ? max(H * 0.235, items[m.id].source ? 178 : 0) : H * 0.17, top = low ? 64 : tall ? high : H * 0.36, k = Math.ceil(n / 2);
    m.halo = t.map((_, i) => { const left = !low && i >= k, j = left ? i - k : i, many = low ? n : k, gap = (bottom - top) / many, y = left ? bottom - (j + (tall ? 0.95 : 0.5)) * gap : (low ? top : high) + (j + (tall ? 0.35 : 0.5)) * (low ? gap : (bottom - high) / many), x = low ? W - 26 : tall ? (left ? 22 : W - 22) : left ? max(210, W * 0.27 + 26 * sin(j * 2.4)) : min(W * 0.9, W - 190) + 30 * sin(j * 2.1 + 1), p = seat(x, y, z, m.shot.y, m.shot.d, m.shot.sx); return { x: p[0], y: p[1], z, left: low || tall ? !left : left }; });
  }

  /* ---------- Where the visitor looks from ---------- */
  const V = Array.from({ length: 8 }, () => new Vector3()), Q = Array.from({ length: 5 }, () => new Quaternion()), M = new Matrix4(), E = new Euler(), UP = new Vector3(0, 1, 0);
  function pose(p, item, pos, quat) {
    const m = item ? p.minis.find((o) => o.id === item) : null, s = (m ?? p).shot, k = m ? m.k : 1; p.g.updateMatrixWorld();
    { const b = calm.matches ? 0 : shared.t.value; E.set(-ay * 0.9 + my * 0.035 + (b && sin(b * 0.23) * 0.014), -ax * 1.1 - mx * 0.07 + (b && sin(b * 0.17) * (W < H ? 0.016 : 0.034)), 0, 'YXZ'); } ; Q[4].setFromEuler(E); { const z = exp(-zoom), x = -s.sx * s.d / NEAR, near = max(0, zoom) ? 1 - z : 0; pos.set(x + (aimX * W / H * s.d / NEAR) * near, s.y + aimY * s.d / NEAR * near, s.d * z); } pos.applyQuaternion(Q[4]).multiplyScalar(k); quat.copy(Q[4]);
    if (m) { pos.applyQuaternion(m.g.quaternion).add(m.g.position); quat.premultiply(m.g.quaternion); } pos.applyQuaternion(p.g.quaternion).add(p.g.position); quat.premultiply(p.g.quaternion); return m;
  }
  const paint = (sky) => { const s = sky.map(hex); return { a: mix([0.002, 0.004, 0.014], s[0], 0.4), b: mix(s[0], s[1], 0.66), c: s[2], d: mix(s[0], s[3], 0.6), ink: sky[2] }; };
  const skyFor = (to) => { const own = SCENE[stations[to.s].id].sky; return paint(to.item ? [...thing(to.item).sky.slice(0, 3), own[3]] : own); };

  /* ---------- Travel ---------- */
  function light(p, item) { // what shines, seen from where we are going
    for (const o of near) { const mine = o === p; o.main.want = mine ? (item ? 0.05 : 1) : 0; if (o.back) o.back.want = mine ? (item ? 0.3 : 1) : 0; for (const m of o.minis) { const it = mine && m.id === item; m.c.want = mine ? (it ? 1 : item ? 0.06 : bright(o)) : 0; if (m.flow) m.flow.want = it ? 1 : 0; m.on = it; } }
    if (item) { const m = p.minis.find((o) => o.id === item); grow(m.c); if (m.nodes.length && !m.flow) { m.flow = new Cloud(machine(m.nodes, m.links, m.art.colours), (phone ? 1700 : 3600) * m.nodes.length + 1500, { form: 1 }).told(); m.flow.level = 0; m.flow.share = 1.5; m.flow.want = 1; m.g.add(m.flow.points); grow(m.flow); } }
  }
  const SPEED = (u) => smooth(0, 0.2, u) * Math.pow(1 - u, 1.75), RUN = (() => { const t = [0]; for (let i = 1; i <= 200; i++) t.push(t[i - 1] + SPEED((i - 0.5) / 200)); return t.map((v) => v / t[200]); })(), run = (u) => { const x = clamp(0, 199.999, u * 200), i = floor(x); return lerp(RUN[i], RUN[i + 1], x - i); };
  let wonder = null;
  function go(to, { long = 0, span = 0 } = {}) {
    const from = now; now = { ...to }; ax *= 0.3; ay *= 0.3; trip?.done(); hot = -1; over = false; zoom = zoomWant = 0; moodWant = skyFor(to); let done; const there = new Promise((r) => (done = r));
    if (calm.matches) { if (!here || here.s !== to.s) { const old = here; here = build(to.s, here ? here.g.position.clone() : new Vector3(), here ? here.g.quaternion.clone() : new Quaternion()); if (old) drop(old); } light(here, to.item); if (here.woven) S.weave.material.uniforms.form.value = 1; for (const c of [here.main, here.back, ...here.minis.flatMap((m) => [m.c, m.flow])]) if (c) { c.level = c.want; c.u.form.value = 1; } mood = moodWant; trip = null; done(); return there; }
    if (here && here.s === to.s && here.main.u.form.value > 0.5) { // a dive: into something small, back out, or across
      light(here, to.item); const m = here.minis.find((o) => o.id === (to.item ?? from.item)); trip = { kind: 'dive', t: 0, span: from.item && to.item ? 1.25 : 1.15, p0: cam.position.clone(), q0: cam.quaternion.clone(), m, across: !!(from.item && to.item), out: !to.item, done, there };
      blast = { x: mx * W / H * 0.6, y: -my * 0.6, s: 0.5, t: 0 }; return there;
    }
    const old = here, fwd = new Vector3(0, 0, -1).applyQuaternion(cam.quaternion), far = long || 290, side = (i) => (Math.random() * 0.5 + 0.5) * (Math.random() < 0.5 ? -1 : 1) * i;
    const pos = cam.position.clone().addScaledVector(fwd, far).add(V[0].set(side(46), side(17), 0).applyQuaternion(cam.quaternion)), quat = cam.quaternion.clone().multiply(new Quaternion().setFromEuler(new Euler(side(0.09), side(0.34), 0)));
    { const f = new Vector3(0, 0, -1).applyQuaternion(quat), m = new Matrix4().lookAt(new Vector3(), f, UP); quat.setFromRotationMatrix(m); } // arrive upright
    for (const o of [...near]) if (o !== old) drop(o);
    here = build(to.s, pos, quat); light(here, to.item);
    const P3 = V[1], q3 = Q[0]; pose(here, to.item, P3, q3); const reach = P3.distanceTo(cam.position), p0 = cam.position.clone(), b = new Vector3(0, 0, 1).applyQuaternion(q3);
    const curve = new CubicBezierCurve3(p0, p0.clone().addScaledVector(fwd, reach * 0.4), P3.clone().addScaledVector(b, reach * 0.42), P3.clone());
    for (const [i, v] of [curve.v0, curve.v1, curve.v2, curve.v3].entries()) S.leg['w' + i].value.copy(v).sub(p0); S.leg.w3.value.copy(pos).sub(p0); S.river.position.copy(p0); S.gas.position.copy(p0); S.pillars.position.copy(p0);
    const A = mood ?? moodWant; S.leg.ca.value.set(...mix(A.b, A.c, 0.6)); S.leg.cb.value.set(...mix(moodWant.b, moodWant.c, 0.65));
    const { past, pass } = SCENE[stations[to.s].id]; if (pass) { const k = 0.86, d = curve.getTangent(k), x = d.clone().cross(UP).normalize(), a = curve.getPoint(k).addScaledVector(x, (W < H ? 13 : 27) * (Math.random() < 0.5 ? -1 : 1)).addScaledVector(UP, W < H ? 21 : 7); hang(scene, [a.x, a.y, a.z], 2.1); }
    { const w = WORLDS[past]; if (wonder) { grown.delete(wonder); wonder.dispose(); } wonder = new Cloud(w.make(), phone ? 9000 : 26000, { m: w.m, turn: [w.cam[0], 0.5] }); const k = 0.56, d = curve.getTangent(k), x = d.clone().cross(UP).normalize(); wonder.points.position.copy(curve.getPoint(k)).addScaledVector(x, (Math.random() < 0.5 ? -1 : 1) * 24).addScaledVector(UP, -3 + Math.random() * 9); wonder.points.quaternion.copy(cam.quaternion); wonder.points.scale.setScalar(5.4); wonder.level = 0; wonder.want = 0.95; scene.add(wonder.points); grow(wonder); }
    trip = { kind: 'fly', t: 0, span: span || 3.5, q0: cam.quaternion.clone(), p0, curve, reach, old, done, there, roll: side(0.42), item: to.item }; blast = { x: 0, y: 0, s: long ? 0 : 0.55, t: 0 }; return there;
  }

  const T = V[2], P = V[3], prev = new Vector3(), vel = new Vector3(), D = V[5];
  function move(dt) {
    let warp = 0, fov = 46, form = 1;
    if (!here) { cam.quaternion.identity(); cam.position.set(mx * 0.2, 0.25 - my * 0.12, 6.4); D.set(0, 0, 0); M.lookAt(cam.position, D, UP); cam.quaternion.setFromRotationMatrix(M); }
    else if (!trip) pose(here, now.item, cam.position, cam.quaternion);
    else if (trip.kind === 'fly') {
      const r = trip; r.t = min(1, r.t + dt * (r.rate ?? 1) / r.span); const u = r.t, s = run(u); pose(here, r.item, P, Q[1]); r.curve.v3.lerp(P, 0.2 + 0.8 * smooth(0.5, 0.9, u));
      r.curve.getPoint(s, cam.position); r.curve.getTangent(min(0.999, max(0.001, s)), T); D.copy(UP).applyAxisAngle(T, r.roll * sin(PI * smooth(0.05, 0.8, u))); M.lookAt(V[6].set(0, 0, 0), T, D); Q[2].setFromRotationMatrix(M);
      cam.quaternion.copy(r.q0).slerp(Q[2], smooth(0, 0.16, u)).slerp(Q[1], smooth(0.5, 0.94, u));
      const v = SPEED(u) / 0.42; warp = clamp(0, 1, v * 1.08 - 0.06); fov += 44 * smooth(0.05, 1, v); form = smooth(0.36, 0.98, u); here.main.u.form.value = form; S.leg.on.value = smooth(0, 0.1, u) * (1 - 0.86 * smooth(0.72, 1, u));
      if (here.back) here.back.want = u > 0.45 ? (r.item ? 0.3 : 1) : 0; if (S.hole.parent === scene && u > 0.86) holeWant = 0; if (!r.home && u > 0.74) { r.home = true; blast = { x: S.lens.eye.value.x * W / H, y: S.lens.eye.value.y, s: 0.4, t: 0 }; flash = max(flash, 0.26); glory = 1; } for (const m of here.minis) if (!m.on) m.c.want = u > 0.72 ? (r.item ? 0.06 : bright(here)) : 0;
      if (r.old && u > 0.1) { r.old.main.u.form.value = max(0, r.old.main.u.form.value - dt * 1.3); } if (r.old && u > 0.55) { drop(r.old); r.old = null; } if (wonder && u > 0.84) wonder.want = 0;
      if (u > 0.6) r.done(); if (u >= 1) trip = null;
    } else {
      const r = trip; r.t = min(1, r.t + dt * (r.rate ?? 1) / r.span); const u = r.t; pose(here, now.item, P, Q[1]); const k = smooth(0, 1, smooth(0, 1, u) * 0.55 + u * 0.45);
      if (r.across) { cam.position.lerpVectors(r.p0, P, k); D.set(0, 0, 1).applyQuaternion(here.g.quaternion); cam.position.addScaledVector(D, sin(PI * k) * here.shot.d * 0.24); }
      else { r.m.g.getWorldPosition(D); V[6].copy(r.p0).sub(D); V[7].copy(P).sub(D); const a = V[6].length(), b = V[7].length(), l = exp(lerp(log(a), log(b), k)); V[6].divideScalar(a).lerp(V[7].divideScalar(b), r.out ? smooth(0.2, 1, k) : smooth(0, 0.75, k)).normalize().multiplyScalar(l); cam.position.copy(D).add(V[6]); }
      cam.quaternion.copy(r.q0).slerp(Q[1], smooth(0, 0.85, k)); const v = sin(PI * u); warp = v * (r.out ? 0.16 : 0.34); fov += v * 13; if (u > 0.55) r.done(); if (u >= 1) trip = null;
    }
    vel.copy(cam.position).sub(prev).divideScalar(max(dt, 0.004)); if (vel.length() > 700) vel.setLength(700); prev.copy(cam.position); S.shared.vel.value.lerp(vel, trip?.kind === 'fly' ? 0.6 : 0.4); if (trip?.kind === 'dive') S.shared.vel.value.multiplyScalar(0.98); S.shared.warp.value += (warp - S.shared.warp.value) * min(1, dt * 14); cam.fov = W < H ? lerp(46, min(96, fov * 1.05), smooth(46, 60, fov)) : fov;
  }

  function resize() { W = innerWidth; H = innerHeight; S.size(W, H, cap); for (const p of near) { arrange(p); if (p === here && now.item) light(p, now.item); } }
  const spots = [];
  /* Far away, now and then, a star dies. Its waves reach us and bend the picture a little. Some places have a pulsar in their sky */
  let wait = root.dataset.nova ? 0 : 5, beam = -1; const toward = (v, x, y) => { const k = tan(cam.fov * PI / 360); return v.set(x * k * W / H, y * k, -1).normalize().applyQuaternion(cam.quaternion); };
  function beyond(dt) {
    const n = S.nova.material.uniforms, p = S.pulsar.material.uniforms, still = here && !trip && !waiting && !calm.matches, age = (n.age.value += dt * (trip?.kind === 'fly' ? 2.5 : 1)); S.nova.visible = age < 20 && !calm.matches;
    if (still && age >= 20 && !now.item && (wait -= dt) < 0 && (beat[0] > 0.5 || wait < -3)) { n.age.value = -2.4; n.seed.value = Math.random() * 40; const side = W < H ? [(Math.random() < 0.5 ? -1 : 1) * (0.25 + Math.random() * 0.4), 0.56 + Math.random() * 0.08] : [0.12 + Math.random() * 0.62, 0.42 + Math.random() * 0.3]; toward(n.at.value, beam === now.s && W >= H ? -0.12 : side[0], side[1]); wait = 5 + Math.random() * 7; }
    if (age < 0.1 && age + dt >= 0.1) glory = max(glory, W < H ? 0.08 : 0.5);
    const w = S.lens.wave.value, a = n.age.value - 0.35; w.z = 0; if (S.nova.visible && a > 0 && a < 8) { V[5].copy(n.at.value).multiplyScalar(100).add(cam.position).project(cam); if (V[5].z < 1) w.set(V[5].x * W / H, V[5].y, (a < 2.5 ? a : a - 2.5) * 0.38); }
    const far = here && !trip && SCENE[stations[now.s].id].beam; if (far && beam !== now.s) { beam = now.s; p.on.value = 0; toward(p.at.value, W < H ? far[0] * 0.8 : far[0], W < H ? far[1] * 0.75 : far[1]); } if (!here || stations[now.s].id !== stations[beam]?.id) { if (p.on.value < 0.01) beam = -1; }
    p.on.value += ((beam === now.s && !trip ? (now.item ? 0.35 : 1) : 0) - p.on.value) * min(1, dt * 1.3); S.pulsar.visible = p.on.value > 0.01;
  }
  function report() {
    const p = here; spots.length = 0; if (!p) return; const m = now.item ? p.minis.find((o) => o.id === now.item) : null, list = m ? m.nodes : p.minis; cam.updateMatrixWorld();
    list.forEach((o, i) => { if (m) V[4].set(o.x, o.y, o.z).applyMatrix4(m.g.matrixWorld); else o.g.getWorldPosition(V[4]); V[4].project(cam); spots.push({ i, x: (V[4].x + 1) / 2 * W, y: (1 - V[4].y) / 2 * H, r: (m ? m.nodes[i].r / (m.shot.d - o.z) * NEAR * H / 2 * 1.36 : o.r) * exp(zoom) }); });
    if (m) m.halo.forEach((o, i) => { V[4].set(o.x, o.y, o.z).applyMatrix4(m.g.matrixWorld).project(cam); spots.push({ i: i + list.length, x: (V[4].x + 1) / 2 * W, y: (1 - V[4].y) / 2 * H, r: 11, on: i < shine, side: o.left ? 'l' : 'r' }); });
    else if (p.stars) { const [ty, tx] = p.main.u.turn.value, a = cos(ty), b = sin(ty), c = cos(tx), d = sin(tx); for (const s of p.stars) { const x = a * s.p[0] + b * s.p[2], z = a * s.p[2] - b * s.p[0], y = c * s.p[1] - d * z; V[4].set(x, y, d * s.p[1] + c * z).applyMatrix4(p.g.matrixWorld).project(cam); spots.push({ i: s.i, x: (V[4].x + 1) / 2 * W, y: (1 - V[4].y) / 2 * H, r: 14, on: s.g === field && s.i <= seen, side: s.side < 0 ? 'l' : 'r' }); } }
    follow(spots, !trip || trip.t > 0.9, lit, p.stars && !m && field >= 0 ? `${p.fields[field].name}, ${p.fields[field].when}` : p.stars && !m && whole ? 'Everything connects' : null);
  }
  /* The story of a place, told by the spark. In front of a place it visits each small world. Inside one it wakes the pictures in order, then rises into the sculpture, which answers */
  const spark = makeSpark(scene, S.shared), tale = { key: '', t: 0, hit: -1 }, STEP = 1.05; let visit = -1, lit = -1, force = 0, shine = 0, field = -1, seen = -1;
  const ease = (f) => f * f * (3 - 2 * f), flat = (x, y) => [(x / W * 2 - 1) * W / H, 1 - y / H * 2];
  /* `over` is true when a place has told its story. The tour waits for that. `quick` makes a story quicker while the tour plays */
  let over = false, quick = false, whole = false;
  function story(dt, t) {
    over = false;
    const lamp = shared.lamp.value, m = here && now.item ? here.minis.find((o) => o.id === now.item) : null, n = m ? m.nodes.length : here?.minis.length ?? 0, key = now.s + (now.item ?? ''); visit = -1; force *= exp(-dt * 1.1); shared.force.value = force; lamp[2] *= exp(-dt * 3);
    if (here?.stars && !m) return heavens(dt, t); if (calm.matches) { if (tale.key !== key) { tale.key = key; tale.t = 0; } tale.t += dt; over = tale.t > 6; lit = shine = 99; if (m?.flow) m.flow.u.focus.value = 99; return; }
    if (tale.key !== key) { tale.key = key; tale.t = -0.25; tale.hit = -1; lit = -1; shine = 0; spark.rest(); }
    if (m?.flow) m.flow.u.focus.value = max(0, tale.focus ?? 0) + 0.001; if (tale.t < 0) tale.focus = 0;
    if (!here || waiting || (trip && !(trip.t > 0.8))) { spark.rest(); return; }
    tale.t += dt * (quick ? m ? 1.6 : n > 8 ? 2.6 : 1.9 : 1); if (tale.t < 0) return; over = m ? !n && tale.t > 9 : tale.t > (n ? n * 2.1 : now.s ? 13 : 9); (m ? m.g : here.g).getWorldPosition(V[4]); V[4].project(cam); const mid = [V[4].x * W / H, V[4].y + 0.06], put = (x, y, wide, power) => { spark.fly(x, y, t, dt); lamp[0] = x; lamp[1] = y; lamp[2] = max(lamp[2], power); lamp[3] = 1 / (wide * wide); };
    if (!n) { const a = t * 0.62; put(mid[0] + cos(a) * 0.62 + sin(a * 2.3) * 0.12, mid[1] + sin(a * 1.6) * 0.46, 0.2, 0.55); return; } // nothing to visit: it circles
    const P = (i) => (i < 0 || i >= n ? mid : flat(spots[i].x, spots[i].y)), R0 = spots[0].r / H * 2, span = m ? STEP : 2.1, k = tale.t / span, leg = (i, f, high) => { const a = P(i - 1), b = P(i), e = ease(f); return [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e + sin(PI * e) * high]; };
    if (!m) { const i = floor(k) % n, f = min(1, (k % 1) * 1.7), a = t * 3.2, [x, y] = leg(k < 1 ? 0 : i || n, f, 0.13), o = i || k < 1 ? [x, y] : [P(n - 1)[0] + (P(0)[0] - P(n - 1)[0]) * ease(f), P(n - 1)[1] + (P(0)[1] - P(n - 1)[1]) * ease(f) + sin(PI * ease(f)) * 0.3], w = smooth(0.8, 1, f) * R0 * 0.95; put(o[0] + cos(a) * w, o[1] + sin(a) * w, R0 * 1.2, 0.5); if (f > 0.8) visit = i; return; }
    if (k < n) { const i = floor(k), f = min(1, (k - i) * 1.25), [x, y] = leg(i, f, i ? R0 * 1.15 : 0.1); tale.focus = i + ease(f); put(x, y, R0 * 1.1, 0.8); if (f > 0.86) { lit = max(lit, i); if (tale.hit < i) { tale.hit = i; const [u, v] = P(i); spark.burst(u, v, t, phone ? 50 : 130, 0.5); } } return; }
    const u = tale.t - n * span; tale.focus = n + 0.4 + u; lit = n;
    if (u < 1) { const a = P(n - 1), e = ease(u); put(a[0] + (mid[0] - a[0]) * e + sin(PI * e) * 0.24, a[1] + (mid[1] - a[1]) * e, 0.2, 0.9); return; }
    if (tale.hit < n) { tale.hit = n; spark.burst(...mid, t, phone ? 260 : 700, 1.7); force = 1.1; blast = { x: mid[0], y: mid[1], s: 0.45, t: 0 }; flash = max(flash, 0.16); glory = max(glory, 0.7); m.c.level = 2; }
    const h = m.halo, up = 1.25 + h.length * 0.62, end = max(9, up + 6); // the names light up, one after the other
    over = u > up + 2.2;
    if (h.length && u < up) { const k = (u - 1.25) / 0.62, i = floor(max(0, k)), f = max(0, k - i), A = (j) => { if (j < 0) return mid; const o = h[j]; V[6].set(o.x, o.y, o.z).applyMatrix4(m.g.matrixWorld).project(cam); return [V[6].x * W / H, V[6].y]; }, a = A(i - 1), b = A(i), e = ease(min(1, f * 1.5)); if (k > 0) put(a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e + sin(PI * e) * 0.1, 0.12, 0.7); if (f > 0.62 && shine <= i) { shine = i + 1; spark.burst(b[0], b[1], t, phone ? 26 : 60, 0.32); } return; }
    shine = u < end ? h.length : 0;
    if (u < end) { const a = u * 1.5, w = min(1, u - up + 0.2); put(mid[0] + cos(a) * 0.6 * w, mid[1] + sin(a * 1.31) * 0.34 * w, 0.24, 0.6); return; }
    tale.focus = (n + 0.4) * max(0, 1 - (u - end) / 1.4); lit = floor(tale.focus) - 1; if (u > end + 1.4) { tale.t = 0; tale.hit = -1; } // it falls back to dust, and begins again
  }
  /* The globe of stars tells a career: field after field turns to the front and lights up, star by star. A hand can turn it at any time */
  const turnTo = (a, b) => { const d = (b - a) % TAU; return d > PI ? d - TAU : d < -PI ? d + TAU : d; };
  function heavens(dt, t) {
    const p = here, S = p.stars, N = S.length, u = p.main.u.focus, lamp = shared.lamp.value;
    if (tale.key !== now.s + '') { tale.key = now.s + ''; tale.t = -0.6; tale.at = 0; tale.hit = -1; tale.rest = 0; field = -1; seen = -1; u.value = 0.2; p.spin = -S[0].w + 0.9; spark.rest(); }
    if (calm.matches) { tale.t += dt; over = tale.t > 8; }
    if (p.free > 0 || calm.matches) { // turned by hand: whatever faces the visitor shines
      p.free -= dt; p.spin += p.push * dt; p.push *= exp(-dt * 2.4); let best = 9; if (calm.matches && field < 0) p.spin = -S.find((s) => s.g === 1).w; for (const s of S) { const d = abs(turnTo(p.spin, -s.w)); if (d < best) { best = d; field = s.g; } } seen = N; whole = false; u.value += (N + 0.2 - u.value) * min(1, dt * 3); if (calm.matches) u.value = N + 0.2; tale.at = S.find((s) => s.g === field).i; tale.end = 0; tale.hit = -1; if (!calm.matches) tale.t = 0; spark.rest(); return; }
    if (waiting || (trip && !(trip.t > 0.8))) { spark.rest(); return; } tale.t += dt; if (tale.t < 0) return;
    const at2 = (s) => { const o = spots[s.i]; return o ? flat(o.x, o.y) : [0, 0]; }, put = (x, y) => { spark.fly(x, y, t, dt); lamp[0] = x; lamp[1] = y; lamp[2] = max(lamp[2], 0.7); lamp[3] = 90; };
    if (tale.at >= N) { // everything at once
      const f = (tale.end = (tale.end ?? 0) + dt); field = -1; seen = -1; whole = f < 8; over = f > 7; p.spin += dt * (0.25 + 1.5 * exp(-f)); if (tale.hit < 0) { tale.hit = 1; const [x, y] = [W < H ? 0 : 0.2, 0]; spark.burst(x, y, t, phone ? 260 : 700, 1.8); force = 1.1; blast = { x, y, s: 0.45, t: 0 }; flash = max(flash, 0.12); p.main.level = 1.9; } const a = f * 1.4; put((W < H ? 0 : 0.2) + cos(a) * 0.8, sin(a * 1.3) * 0.55);
      u.value = f < 9 ? N + 0.2 + min(3.8, f * 0.75) : max(0.2, (N + 4) * (1 - (f - 9) / 2)); if (f > 11) { tale.at = 0; tale.end = 0; tale.hit = -1; } return; }
    whole = false; const i = floor(tale.at), s = S[i], away = turnTo(p.spin, -s.w); p.spin += away * (1 - exp(-dt * 3.4)); if (field !== s.g) { if (tale.rest < (quick ? 0.8 : 1.5) && field >= 0 && u.value > 1) { tale.rest += dt; p.spin -= away * (1 - exp(-dt * 3.4)); return; } tale.rest = 0; field = s.g; seen = i - 1; }
    if (abs(away) > 0.3) { spark.rest(); return; } tale.at = min(N, tale.at + dt * (quick ? 4.4 : 2.5)); const f = tale.at - i, a = i && S[i - 1].g === s.g ? at2(S[i - 1]) : [at2(s)[0], at2(s)[1] + 0.5], b = at2(s), e = ease(min(1, f * 1.4)); put(a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e); u.value = max(u.value, i + min(1, f) + 0.06); if (f > 0.6 && seen < i) { seen = i; spark.burst(...b, t, phone ? 30 : 70, 0.35); }
  }
  let last = 0;
  function frame(ms) {
    requestAnimationFrame(frame); if (document.hidden || lost) { last = ms; return; } const raw = (ms - last) / 1000 || 0.016, dt = min(0.05, raw), step = min(0.12, raw); last = ms;
    const t = (shared.t.value += dt * (calm.matches ? 0.25 : 1)); shared.calm.value = +calm.matches; listen(t, dt);
    const until = performance.now() + (trip || !here ? 6 : 9), order = [...grown].sort((a, b) => (b === here?.main) - (a === here?.main) || a.most - b.most); for (const c of order) { if (c.grow(c.most, until)) grown.delete(c); if (performance.now() > until) break; }
    if (!trip) { ax *= exp(-dt * 0.12); ay *= exp(-dt * 0.35); zoom += (zoomWant - zoom) * (1 - exp(-dt * 9)); } move(step);
    if (moodWant) { mood ??= moodWant; const k = 1 - exp(-dt * (trip?.kind === 'fly' ? 1.5 : 2.4)); mood = { a: mix(mood.a, moodWant.a, k), b: mix(mood.b, moodWant.b, k), c: mix(mood.c, moodWant.c, k), d: mix(mood.d, moodWant.d, k), ink: moodWant.ink }; for (const n of ['a', 'b', 'c', 'd']) S.shared[n].value.set(...mood[n]); }
    S.shared.born.value += (bornWant - S.shared.born.value) * (1 - exp(-dt * 0.9));
    for (const p of near) { p.main.tick(dt, p.spin ?? 0, p.person ? max(few, 0.85) : few); p.back?.tick(dt, t * 0.004, few); p.minis.forEach((m, i) => { const over = (hot === i || visit === i) && p === here && !now.item, on = m.on ? 1 : hot === i ? 1.28 : over ? 1.2 : 1; m.size = lerp(m.size ?? 1, on, min(1, dt * 7)); m.g.scale.setScalar(m.k * m.size); m.spin = m.on ? m.spin * exp(-dt * 2.2) : m.spin + dt * (over ? 1.4 : 0.22); m.c.limit = m.on ? undefined : max(m.c.few, floor((m.c.limit ?? m.c.made) * exp(-dt * 1.6))); if (over) m.c.level = min(2, m.c.level + dt * 5); m.c.tick(dt, sin(m.spin) * (m.on ? 1 : 0.6), few); m.c.u.mini.value += ((m.on ? 0 : 1) - m.c.u.mini.value) * min(1, dt * 2.5); if (m.flow) { m.flow.u.form.value = clamp(0, 1, m.flow.u.form.value + dt * (m.on && (!trip || trip.t > 0.5) ? 0.8 : -1.5)); if (calm.matches && m.on) m.flow.u.form.value = 1; m.flow.tick(dt, 0, 1); } }); }
    if (wonder) { wonder.tick(dt, 0, few); if (!wonder.want && wonder.level < 0.005) { grown.delete(wonder); wonder.dispose(); wonder = null; } }
    if (!trip && S.leg.on.value > 0.001) S.leg.on.value += ((now.item ? 0.03 : 0.14) - S.leg.on.value) * min(1, dt * 2);
    if (here) { const L = S.loom, u = L.material.uniforms.on, near = !trip || trip.kind === 'dive' || trip.t > 0.6; if (L.parent !== here.g && near) { here.g.add(L); u.value = 0; } u.value += ((near ? (now.item ? 0.2 : 0.8) : 0) - u.value) * min(1, dt * 1.6); L.visible = u.value > 0.01; }
    { const u = S.hole.material.uniforms.lit; u.value += ((holeWant * (now.item ? 0.3 : 1)) - u.value) * min(1, dt * 2.6); S.hole.visible = u.value > 0.01 && !!S.hole.parent; }
    if (S.weave.visible && here?.woven) { const u = S.weave.material.uniforms; if (!trip || trip.t > 0.5) u.form.value = min(1, u.form.value + dt * 0.34); u.on.value += ((S.bloom.enabled ? 1 : 0.6) - u.on.value) * min(1, dt * 2); here.main.share = S.bloom.enabled ? 0.85 : 2.2; /* no glow on slow devices, so the face itself shines more */ }
    { const h = shared.hand.value, x = mx * W / H, y = -my, far = Math.hypot(x - h[0], y - h[1]); h[0] += (x - h[0]) * min(1, dt * 12); h[1] += (y - h[1]) * min(1, dt * 12); h[2] = calm.matches ? 0 : min(1, h[2] * exp(-dt * 2.2) + far * dt * 9); }
    // before the beginning, and the beginning
    if (S.first.visible) { if (bang >= 0) bang += dt; S.bang.age.value = bang; if (bang > 7) S.first.visible = false; } if (S.heart.visible) { const u = S.heart.material.uniforms; u.power.value = bang < 0 ? min(1, u.power.value + dt * 0.7) : u.power.value * exp(-dt * 7); u.size.value = bang < 0 ? 2.4 + 0.4 * beat[0] + 0.1 * sin(t * 2.1) : u.size.value + dt * 30; if (bang > 1) S.heart.visible = false; }
    glory *= exp(-dt * 0.85); S.shared.glory.value = S.lens.glory.value = calm.matches ? 0 : glory; blast.t += dt; flash *= exp(-dt * 2.6); S.lens.blast.value.set(blast.x, blast.y, blast.s); S.lens.age.value = blast.t; S.lens.flash.value = flash;
    story(dt, t); beyond(dt); S.render(dt); report(); pace(raw);
  }
  // Fewer particles, then fewer pixels, then less glow, until the device is comfortable
  const full = root.dataset.full;
  function pace(raw) { if (full || root.dataset.full || raw > 0.5 || ++frames < 20) return; slow = slow * 0.9 + raw * 0.1; if (frames % 20) return; if (slow > 0.0215) { if (few > 0.36) few *= 0.8; else if (cap > 1) { cap = max(1, cap - 0.3); S.size(W, H, cap); } else S.bloom.enabled = slow < 0.036; } }

  S.size(W, H, cap); addEventListener('resize', resize);
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; }); canvas.addEventListener('webglcontextrestored', () => { lost = false; S.size(W, H, cap); });
  prev.set(0, 0, 6);
  if (intro) { S.first.visible = S.heart.visible = true; moodWant = mood = paint(SCENE.home.sky); } else { cam.position.set(0, 0, 0); mood = skyFor(first); if (calm.matches) go(first); else go(first, { long: 150, span: 1.9 }); }
  requestAnimationFrame(frame);
  return {
    go, get at() { return now; }, get moving() { return !!trip; }, get ink() { return moodWant?.ink; },
    hear(a) { track = a; }, hover(i) { hot = i; },
    point(e) { mx = e.clientX / W * 2 - 1; my = e.clientY / H * 2 - 1; },
    /* Come closer or step back. x and y say where to look, from -1 to 1. Returns how close the visitor now wants to be */
    zoom(by, x, y) { if (trip) return 0; if (by > 0 && x !== undefined) { const k = zoomWant < 0.05 ? 1 : 0.25; aimX += (clamp(-0.6, 0.6, x) - aimX) * k; aimY += (clamp(-0.35, 0.6, y) - aimY) * k; } return (zoomWant = clamp(-0.7, now.item || !here?.minis.length ? 1.15 : 0.85, zoomWant + by)); },
    settle() { zoomWant = 0; }, get over() { return over && !trip; }, get swell() { return swell; }, tour(on) { quick = on; }, get closeness() { return zoomWant; },
    tilt(x, y) { mx = x; my = y; },
    /* An impatient visitor arrives sooner */
    hurry() { if (trip) trip.rate = 3.2; },
    drag(x, y, dt = 0.016) { if (here?.stars && !now.item && !trip) { const d = x / H * 2.6; here.spin += d; here.push = clamp(-4, 4, d / max(dt, 0.008)); here.free = 5; x *= 0.12; } ax = clamp(-1.1, 1.1, ax + x / W * 1.6); ay = clamp(-0.45, 0.45, ay + y / H * 0.9); },
    /* Let there be light */
    async enter() { if (!waiting) return; waiting = false; bang = 0; flash = 1.7; glory = 1; blast = { x: 0, y: 0, s: 1, t: 0 }; bornWant = 1; S.shared.born.value = 0.25; await go({ s: 0, item: null }, { long: 330, span: 4.8 }); },
    info() { return { few: +few.toFixed(2), cap, places: near.length, form: here?.main.u.form.value, made: here?.main.made, calls: S.gl.info.render.calls, slow: +slow.toFixed(3) }; },
  };
}
