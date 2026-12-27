/* What stands at each place on the ring. Every construct shows, with solid things, what the work there is about. */
import { V, TAU, Build, box, cyl, torus, ball, gem, extrude, slab, hoop, curve, arcTo, trail, holo, CYAN, ICE, AMBER, GOLD, CORAL, MINT, VIOLET, WHITE } from './kit.js';
import * as T from './three.js';
const { sin, cos, PI, floor, abs, hypot } = Math, UP = V(0, 1, 0);
const hex = (r) => Array.from({ length: 6 }, (_, i) => [cos(i / 6 * TAU + PI / 6) * r, sin(i / 6 * TAU + PI / 6) * r]);
const flat = [-PI / 2, 0, 0];
const beam = (b, a, c, w, o) => { const A = V(...a), B = V(...c), d = B.clone().sub(A), q = new T.Quaternion().setFromUnitVectors(UP, d.clone().normalize()), e = new T.Euler().setFromQuaternion(q), m = A.add(B).multiplyScalar(0.5); return b.put(box(w, d.length(), w), { p: m.toArray(), r: [e.x, e.y, e.z], ...o }); };
const base = (b, r, c = CYAN, h = 1.4) => b.put(extrude(hex(r), h, 0.25), { r: flat, p: [0, h / 2, 0], mat: 'hull', edge: c, ek: 0.7 }).put(extrude(hex(r * 0.8), 0.5, 0.15), { r: flat, p: [0, h + 0.3, 0], mat: 'plate' });

/* The emblem as a gate: a figure, a spark and a string */
function gate(b) {
  const C = 18.5, S = 15;
  b.put(extrude([[-22, 0], [22, 0], [18, 1.2], [-18, 1.2]], 12, 0.2), { mat: 'hull', edge: CYAN, ek: 0.6 }).put(extrude([[-15, 1.2], [15, 1.2], [12, 2.2], [-12, 2.2]], 8, 0.2), { mat: 'plate', edge: AMBER, ek: 0.5 });
  const open = 0.42; b.put(hoop(S, 1.15, 2.2, 110, PI / 2 + open, PI / 2 + TAU - open), { p: [0, C, 0], mat: 'plate', edge: GOLD, ek: 0.9, turn: 40 });
  b.glow(hoop(S - 1.3, 0.16, 1.2, 110, PI / 2 + open, PI / 2 + TAU - open), AMBER, 2.6, { p: [0, C, 0] });
  const X = (x) => (x - 32) * 0.527, Y = (y) => (33 - y) * 0.527 + C;
  for (const s of [-1, 1]) { const x0 = 0, y0 = Y(18.6), x1 = s * 10.9, y1 = Y(53), l = hypot(x1 - x0, y1 - y0), a = Math.atan2(y1 - y0, x1 - x0) - PI / 2; b.put(extrude([[-0.95, 0], [0.95, 0], [1.15, -l], [-1.15, -l]].map(([x, y]) => [x, -y]), 2.6, 0.22), { p: [x0, y0, 0], r: [0, 0, a], mat: 'gold', edge: GOLD, ek: 1.1 }); }
  const w = new T.CurvePath(); [[20.5, 38, 22.5, 52, 27.5, 52, 29.5, 42], [29.5, 42, 31.17, 35.33, 32.83, 35.33, 34.5, 42], [34.5, 42, 36.5, 52, 41.5, 52, 43.5, 38]].forEach((m) => w.add(new T.CubicBezierCurve3(...[0, 2, 4, 6].map((i) => V(X(m[i]), Y(m[i + 1]), 1.2)))));
  b.pipe(w, '#ffb468', { r: 0.62, speed: 0.6, k: 1.3 });
  b.part((o) => { const star = Array.from({ length: 8 }, (_, i) => { const r = i % 2 ? 0.95 : 4.1, a = i / 8 * TAU; return [cos(a) * r, sin(a) * r]; }); o.put(extrude(star, 0.7, 0.35), { mat: 'plate', edge: WHITE, ek: 2 }).glow(gem(1.1, 1), '#ffe9c4', 5); }, (g, t) => { g.rotation.y = t * 0.5; g.scale.setScalar(1 + 0.04 * sin(t * 2.4)); }, { p: [0, Y(7.4), 0] });
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const h = 5 + i * 2.4, x = s * (19.5 + i * 0.9), z = 9 - i * 7; b.put(extrude([[-0.8, 0], [0.8, 0], [0.5, h], [-0.2, h + 1]], 1.6, 0.1), { p: [x, 0, z], mat: 'hull', edge: CYAN, ek: 0.8 }).glow(box(0.12, h * 0.7, 0.3), i % 2 ? AMBER : CYAN, 3, { p: [x - s * 0.95, h * 0.5, z] }); }
  b.part((o) => o.put(cyl(0.5, 2.6, 60, 40, true), { mat: 'holo', c: '#ffcf94', k: 0.8, p: [0, 0, 0] }), null, { p: [0, 62, -1] });
}

/* Dialog: a mast that speaks. The electric field swings upright in blue, the magnetic field lies flat in coral */
function networks(b) {
  const mast = (x, z, h, r, n, main) => {
    const at = (t, k) => { const a = k * PI / 2 + PI / 4, q = r * (1 - t) + 0.45 * r * 0.35 * t + 0.25; return [x + cos(a) * q, t * h, z + sin(a) * q]; };
    for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) { const t = i / n, u = (i + 1) / n; beam(b, at(t, k), at(u, k), main ? 0.42 : 0.24, { mat: 'plate' }); beam(b, at(t, k), at(u, k + 1), main ? 0.18 : 0.11, { mat: 'hull', edge: main ? CYAN : null, ek: 0.5, w: 1 }); beam(b, at(u, k), at(u, k + 1), main ? 0.2 : 0.12, { mat: 'plate' }); }
    for (let k = 0; k < 3; k++) { const a = k / 3 * TAU + PI / 2, d = main ? 1.7 : 0.9; b.put(box(main ? 1.1 : 0.6, main ? 4.4 : 2.2, 0.4), { p: [x + cos(a) * d, h + (main ? 0.6 : 0.2), z + sin(a) * d], r: [0, PI / 2 - a, 0], mat: 'plate', edge: ICE, ek: 1.2 }); }
    b.glow(cyl(0.12, 0.12, main ? 4 : 2, 8), CORAL, 2, { p: [x, h + (main ? 4 : 2), z] }).glow(ball(main ? 0.42 : 0.24, 12), CORAL, 6, { p: [x, h + (main ? 6.1 : 3.1), z] });
    b.put(extrude(hex(r * 1.9), 0.9, 0.15), { r: flat, p: [x, 0.45, z], mat: 'hull', edge: CYAN, ek: 0.8 });
  };
  const dish = (x, y, z, s, turn) => b.put(new T.LatheGeometry(Array.from({ length: 9 }, (_, i) => new T.Vector2(i / 8 * s, (i / 8) ** 2 * s * 0.42)), 28), { p: [x, y, z], r: [PI / 2, 0, turn], mat: 'plate', edge: null }).glow(torus(s, 0.05, 40), CYAN, 2.4, { p: [x + sin(turn) * -s * 0.42, y, z + s * 0.42 * cos(turn)], r: [0, -turn, 0] });
  mast(0, -4, 27, 3.6, 9, true); dish(0, 19, -1.3, 1.9, 0); dish(1.9, 15.4, -2.6, 1.4, -0.9);
  const small = [[-22, -9, 14], [21, -12, 15], [-13, -23, 17], [13, -24, 16]]; small.forEach(([x, z, h]) => { mast(x, z, h, 1.6, 6); for (const o of [0, 1]) b.pipe(arcTo([0, 25 - o * 1.6, -4], [x, h - o, z], -1.5 - o), o ? CYAN : AMBER, { r: 0.07, speed: o ? 1.6 : -1.2 }); });
  const phones = [[-19, 9], [19, 8]]; phones.forEach(([x, z], i) => {
    const ry = i ? -0.55 : 0.55; b.part((o) => { o.put(slab(3.5, 6.6, 0.42, 0.5, 0.1), { mat: 'dark', edge: ICE, ek: 1.5, w: 2 }); [1, 2, 3, 4].forEach((k) => o.glow(box(0.42, 0.55 * k, 0.05), k < 5 ? CYAN : ICE, 1.8, { p: [-1.5 + k * 0.62, 0.3 + 0.275 * k, 0.34] })); o.glow(box(2.3, 0.1, 0.05), AMBER, 1.6, { p: [0, -1, 0.34] }).glow(box(1.7, 0.1, 0.05), ICE, 0.8, { p: [-0.3, -1.6, 0.34] }).glow(box(2, 0.1, 0.05), ICE, 0.8, { p: [-0.15, -2.2, 0.34] }); }, (g, t) => { g.position.y = 0.3 * sin(t * 1.3 + i * 2); }, { p: [x, 5.4, z], r: [0, ry, 0] });
    b.put(extrude(hex(2.4), 0.6, 0.15), { r: flat, p: [x, 0.3, z], edge: AMBER, ek: 0.8 });
    b.field([0, 27.6, -4], [x, 6, z], V(0, 1, 0), CYAN, 2.5).field([0, 27.6, -4], [x, 6, z], V(-z - 4, 0, x).normalize().multiplyScalar(i ? 1 : -1), CORAL, 2.1);
  });
  for (let i = 0; i < 4; i++) { const m = holo(0); b.part((o) => { o.put(new T.SphereGeometry(1, 56, 20, 0, TAU, 0, PI * 0.56), { mat: 'holo', c: CYAN, k: 0.9 }); o.done(m); o.put(torus(1, 0.006, 110), { mat: 'glow', c: CYAN, k: 1.1, r: flat }); }, (g, t) => { const f = (t * 0.16 + i / 4) % 1; g.scale.setScalar(1 + f * 29); m.uniforms.uA.value = (1 - f) ** 1.6 * 0.42; g.children[1] && (g.children[1].visible = f < 0.85); }, { p: [0, 28, -4] }); }
}

/* Just In Time: six systems that never spoke, plugged into one core */
function integration(b) {
  const C = 13, S = [['tower', CYAN, -21, 1], ['drum', AMBER, -17, -13], ['cloud', ICE, -6.5, -21], ['chip', VIOLET, 6.5, -21], ['finger', MINT, 17, -13], ['phone', GOLD, 21, 1]];
  base(b, 7.5, AMBER); b.put(cyl(2.2, 4.2, 4.6, 6), { p: [0, 3.6, 0], mat: 'hull', edge: AMBER, ek: 0.9 }).put(cyl(4.2, 1.4, 3, 6), { p: [0, 24, 0], mat: 'hull', edge: AMBER, ek: 0.9 });
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + PI / 6; beam(b, [cos(a) * 6.3, 1, sin(a) * 6.3], [cos(a) * 7.6, 14, sin(a) * 7.6], 0.8, { mat: 'plate', edge: GOLD, ek: 0.6 }); beam(b, [cos(a) * 7.6, 14, sin(a) * 7.6], [cos(a) * 2.5, 24.4, sin(a) * 2.5], 0.7, { mat: 'plate', edge: GOLD, ek: 0.6 }); }
  b.part((o) => o.put(new T.IcosahedronGeometry(2.7, 1), { mat: 'dark', edge: GOLD, ek: 2.4, turn: 5, w: 2 }).glow(ball(1.7, 20), '#ff9d4a', 2.6), (g, t) => { g.rotation.set(t * 0.3, t * 0.45, 0); g.children[1]?.scale.setScalar(1); }, { p: [0, C, 0] });
  [[5.6, AMBER, 0.5, 0], [4.7, CYAN, -0.7, 1.1], [3.9, ICE, 0.9, 2.2]].forEach(([r, c, v, o]) => b.part((q) => { q.put(hoop(r, 0.42, 0.62, 80), { mat: 'plate', edge: c, ek: 1.2, turn: 40 }); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU; q.glow(box(0.9, 0.5, 0.75), c, 3, { p: [cos(a) * (r - 0.2), sin(a) * (r - 0.2), 0], r: [0, 0, a + PI / 2] }); } }, (g, t) => { g.rotation.set(o + t * v, o * 2 + t * v * 0.6, 0); }, { p: [0, C, 0] }));
  S.forEach(([g, c, x, z], i) => {
    const h = 9.5 + (i === 2 || i === 3 ? 3 : 0), at = { p: [x, 0, z], r: [0, -Math.atan2(x, 34) * 1.1, 0] };
    b.part((o) => { o.put(extrude([[-3.5, 0], [3.5, 0], [2.9, 1.3], [-2.9, 1.3]], 4.4, 0.15), { mat: 'plate' }).put(slab(5.6, h, 1.5, 1.1, 0.15), { p: [0, 1.4 + h / 2, 0], mat: 'dark', edge: c, ek: 1.3, w: 2 }).sign(g, { s: 1.85, p: [0, h * 0.58 + 1.2, 0.98], c, k: 2, w: 2.8 }); for (let k = 0; k < 5; k++) o.glow(box(3.6 - (k * 37 % 4) * 0.6, 0.12, 0.06), c, k % 2 ? 0.7 : 1.8, { p: [-(k * 37 % 4) * 0.3, 2.5 + k * 0.42, 0.98] }); o.put(cyl(0.95, 1.2, 1.4, 8), { p: [0, h * 0.58 + 1.2, -1.4], r: [PI / 2, 0, 0], mat: 'plate', edge: c, ek: 0.8 }); }, null, at);
    for (const k of [-1, 0, 1]) { const y = h * 0.58 + 1.2 + k * 0.7, d = hypot(x, z), u = [x / d, z / d]; b.pipe(curve([[x - u[0] * 1.4 + k * 0.3, y, z - u[1] * 1.4], [x * 0.72 + k * 0.5, y + 1.4 + k, z * 0.72], [u[0] * 9, C + k * 1.2, u[1] * 9], [u[0] * 5.8, C + k * 0.45, u[1] * 5.8]]), k ? c : WHITE, { r: k ? 0.12 : 0.17, speed: 1.1 + k * 0.3 }); }
  });
}

/* Sysco: food from field to table, carried by software that thinks */
function table(b) {
  const LEAF = '#58e08a', RED = '#ff5a4a';
  // left: a glass farm
  b.put(extrude([[-6.5, 0], [6.5, 0], [6, 1], [-6, 1]], 12, 0.15), { p: [-20, 0, -5], mat: 'hull', edge: LEAF, ek: 0.8 });
  for (let i = 0; i < 5; i++) { const z = -10.6 + i * 2.8; b.put(hoop(6, 0.28, 0.28, 30, 0, PI), { p: [-20, 1.1, z], mat: 'plate', edge: LEAF, ek: 0.8, turn: 50 }); }
  b.part((o) => o.put(new T.CylinderGeometry(5.9, 5.9, 11.2, 30, 1, true, -PI / 2, PI), { r: [PI / 2, 0, 0], mat: 'holo', c: LEAF, k: 0.7 }), null, { p: [-20, 1.1, -5] });
  const crop = extrude([[0, 0], [0.42, 0.75], [0, 2.1], [-0.42, 0.75]], 0.05, 0.03); b.many(crop, 66, 'glow', (i, o, t) => { const r = floor(i / 3), k = i % 3; o.position.set(-24 + (r % 11) * 0.8, 1.2, -9 + floor(r / 11) * 5 + k * 0.1); o.rotation.set(0.1 * sin(t + i), k * TAU / 3, 0.38 * (k - 1) + 0.06 * sin(t * 1.4 + r)); }, { c: LEAF, k: 0.95, live: true });
  // the belt
  const path = curve([[-13, 2.2, -2], [-8, 2.2, 1.5], [0, 2.2, 2.5], [8, 2.2, 1.5], [13.5, 2.2, -1]]), rail = (d) => curve(path.getPoints(24).map((p) => [p.x, p.y - 0.55, p.z + d]));
  b.pipe(rail(-1.3), CYAN, { r: 0.12, speed: 1.4 }).pipe(rail(1.3), CYAN, { r: 0.12, speed: 1.4 }); for (let i = 0; i < 13; i++) { const p = path.getPoint(i / 12); b.put(box(0.5, 1.6, 3), { p: [p.x, 0.8, p.z], mat: 'hull' }).put(box(2, 0.25, 2.6), { p: [p.x, 1.6, p.z], mat: 'plate' }); }
  const N = 9; [[box(1.7, 1.5, 1.7), 'dark', 0], [box(1.75, 0.12, 1.75), 'glow', 0.5]].forEach(([g, m, up], q) => b.many(g, N, m, (i, o, t) => { const f = (i / N + t * 0.035) % 1, p = path.getPoint(f); o.position.set(p.x, 2.55 + up, p.z); o.scale.setScalar(Math.min(1, f * 14, (1 - f) * 14) + 0.001); }, { c: q ? GOLD : null, k: 1.7, live: true }));
  b.many(ball(0.46, 12), N * 3, 'glow', (i, o, t) => { const f = (floor(i / 3) / N + t * 0.035) % 1, p = path.getPoint(f), k = i % 3; o.position.set(p.x + (k - 1) * 0.45, 3.5 + (k === 1 ? 0.2 : 0), p.z + (k === 1 ? 0.3 : -0.2)); o.scale.setScalar(Math.min(1, f * 14, (1 - f) * 14) + 0.001); }, { c: RED, k: 1, live: true });
  // the mind above it: code inside a net of nodes, reading every crate
  b.put(extrude([[-7.4, 0], [-5.8, 0], [-4.6, 9], [4.6, 9], [5.8, 0], [7.4, 0], [5.8, 10.6], [-5.8, 10.6]], 3, 0.2), { p: [0, 0, 2.2], mat: 'hull', edge: CYAN, ek: 1.1 });
  b.part((o) => o.put(new T.PlaneGeometry(9, 7), { mat: 'holo', c: CYAN, k: 5 }), (g, t) => { g.rotation.y = 0; g.position.x = 2.2 * sin(t * 1.1); }, { p: [0, 5.2, 2.4], r: [0, PI / 2, 0] });
  const nodes = Array.from({ length: 26 }, (_, i) => { const y = 1 - (i + 0.5) / 13, r = Math.sqrt(1 - y * y), a = i * 2.39996; return [cos(a) * r * 5.4, y * 5.1, sin(a) * r * 5.4]; });
  b.part((o) => { nodes.forEach((p, i) => { o.glow(ball(0.27, 10), i % 5 ? CYAN : AMBER, 2.6, { p }); nodes.forEach((q, j) => { if (j > i && hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < 3.7) o.pipe(new T.LineCurve3(V(...p), V(...q)), (i + j) % 4 ? CYAN : MINT, { r: 0.055, speed: 1.4 }); }); }); }, (g, t) => { g.rotation.y = t * 0.16; }, { p: [0, 18.4, 0] });
  b.part((o) => o.put(slab(5.4, 3.9, 0.4, 0.8), { mat: 'dark', edge: CYAN, ek: 1.6, w: 2 }).sign('code', { s: 1.45, p: [0, 0, 0.4], c: WHITE, k: 2.4, w: 3.4 }), (g, t) => { g.rotation.y = 0.28 * sin(t * 0.6); }, { p: [0, 18.4, 0] });
  for (const [x, z] of [[-3, 2], [3, 2]]) b.pipe(curve([[x, 10.6, z], [x * 0.8, 12, z * 0.7], [x * 0.5, 13.6, 0]]), CYAN, { r: 0.13, speed: 2 });
  b.pipe(arcTo([-19, 7.4, -5], [-4.6, 17.5, 0], 3), LEAF, { r: 0.1, speed: 1.4 }).pipe(arcTo([4.6, 17.5, 0], [19, 6, 2], 3), GOLD, { r: 0.1, speed: 1.4 });
  // right: a truck, and a table that is served
  b.part((o) => {
    o.put(box(9.4, 5.2, 4), { p: [-1.6, 4.4, 0], mat: 'plate', edge: ICE, ek: 1.1, w: 1.8 }).put(extrude([[0, 0], [3.4, 0], [3.4, 2.1], [2.3, 4.3], [0, 4.3]], 3.7, 0.15), { p: [3.6, 1.6, 0], mat: 'hull', edge: ICE, ek: 1.1, w: 1.8 }).put(box(12.6, 0.5, 3.4), { p: [0.2, 1.5, 0], mat: 'dark' });
    o.glow(box(8.2, 0.16, 0.05), CYAN, 2.4, { p: [-1.6, 2.5, 2.05] }).glow(extrude([[1.1, 2.4], [3, 2.4], [2.2, 3.9], [1.1, 3.9]], 3.9, 0), '#79c8ff', 0.5, { p: [3.6, 1.6, 0] }).glow(box(0.1, 0.4, 3), GOLD, 5, { p: [7.15, 2.3, 0] }); o.sign('leaf', { s: 1.5, p: [-1.6, 4.9, 2.06], c: LEAF, k: 1.8, w: 2.6 });
    for (const x of [-4.6, -2.4, 4.9]) for (const z of [-1.75, 1.75]) o.put(cyl(1.05, 1.05, 0.7, 24), { p: [x, 1.05, z], r: [PI / 2, 0, 0], mat: 'dark' }).glow(torus(0.74, 0.07, 28), CYAN, 2.6, { p: [x, 1.05, z + Math.sign(z) * 0.36] });
  }, (g, t) => { g.position.y = 0.06 * sin(t * 9); }, { p: [15.5, 0.1, -9], r: [0, -0.3, 0] });
  b.put(cyl(3.2, 3.2, 0.35, 40), { p: [26, 4, 1.0], mat: 'plate', edge: GOLD, ek: 0.8, turn: 40 }).put(cyl(0.4, 1.6, 3.8, 12), { p: [26, 1.9, 1.0], mat: 'hull' }).put(cyl(2.1, 1.7, 0.2, 40), { p: [26, 4.35, 1.0], mat: 'plate' });
  b.part((o) => o.put(new T.SphereGeometry(1.75, 36, 14, 0, TAU, 0, PI / 2), { mat: 'plate' }).glow(torus(1.77, 0.06, 50), GOLD, 2.6, { r: flat }).put(ball(0.26, 12), { p: [0, 1.95, 0], mat: 'gold' }), (g, t) => { const u = Math.max(0, sin(t * 0.7)); g.position.y = u * 1.7; g.rotation.z = -u * 0.35; }, { p: [26, 4.5, 1.0] });
  b.glow(ball(0.62, 16), RED, 1.2, { p: [25.7, 4.9, 1.1] }).glow(ball(0.5, 14), LEAF, 1.1, { p: [26.7, 4.8, 1.3] }).glow(ball(0.42, 14), AMBER, 1.3, { p: [26.1, 4.75, 1.9] });
}

/* The AI foundry: containers below, a river of releases, agents at work, and one mind above them */
function foundry(b) {
  const deck = (y, r, c) => b.put(extrude(hex(r), 0.7, 0.2), { r: flat, p: [0, y, 0], mat: 'hull', edge: c, ek: 1.3, w: 1.9 }).put(hoop(r * 0.93, 0.16, 0.06, 6), { r: [-PI / 2, 0, PI / 6], p: [0, y + 0.62, 0], mat: 'glow', c, k: 0.9 });
  base(b, 17.5, CYAN, 1.2); deck(9, 13.6, MINT); deck(17, 10.4, VIOLET);
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + PI / 6, p = (r, y) => [cos(a) * r, y, sin(a) * r]; beam(b, p(15.4, 1), p(12.6, 9), 0.55, { mat: 'plate', edge: CYAN, ek: 0.6 }); beam(b, p(12.2, 9), p(9.6, 17), 0.5, { mat: 'plate', edge: MINT, ek: 0.6 }); b.pipe(curve([p(14.2, 1.6), p(12.6, 5), p(11.2, 9), p(9.4, 13), p(8.6, 17)]), i % 2 ? CYAN : MINT, { r: 0.1, speed: 1.5 }); }
  const cells = []; for (let q = -3; q <= 3; q++) for (let r = -3; r <= 3; r++) { const x = q * 3.3, z = r * 3; if (hypot(x, z) < 11.8) cells.push([x, z, 1 + ((q * 7 + r * 13 + 40) % 3)]); }
  cells.forEach(([x, z, n]) => { for (let k = 0; k < n; k++) b.put(box(2, 1.25, 1.8), { p: [x, 2.7 + k * 1.4, z], mat: 'dark', edge: k === n - 1 ? CYAN : '#1f7fb8', ek: k === n - 1 ? 1.2 : 0.6, w: 1.3 }).glow(box(0.9, 0.12, 0.05), (x + z + k) % 2 ? CYAN : MINT, 2.4, { p: [x - 0.3, 2.95 + k * 1.4, z + 0.93] }); });
  const eight = new T.CatmullRomCurve3(Array.from({ length: 40 }, (_, i) => { const a = i / 40 * TAU, d = 1 + sin(a) ** 2; return V(cos(a) * 9.2 / d, 11, sin(a) * cos(a) * 11 / d); }), true); b.pipe(eight, MINT, { r: 0.34, speed: 1.2, k: 1.2 });
  b.many(gem(0.62), 8, 'glow', (i, o, t) => { eight.getPointAt((i / 8 + t * 0.05) % 1, o.position); o.position.y += 0.9; o.rotation.set(t, t * 1.3 + i, 0); }, { c: ICE, k: 2.4, live: true });
  for (let i = 0; i < 6; i++) b.part((o) => { o.put(new T.OctahedronGeometry(1.15), { mat: 'plate', edge: VIOLET, ek: 1.8 }).glow(box(1, 0.22, 0.2), WHITE, 4, { p: [0, 0.1, 0.72] }).put(hoop(1.75, 0.14, 0.14, 30), { r: flat, mat: 'glow', c: VIOLET, k: 1.8 }); }, (g, t) => { const a = i / 6 * TAU + t * 0.22; g.position.set(cos(a) * 7.4, 19.8 + 0.5 * sin(t * 1.4 + i), sin(a) * 7.4); g.rotation.y = -a + PI / 2 + 0.5 * sin(t + i); });
  b.part((o) => { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; o.pipe(curve([[cos(a) * 7, 0, sin(a) * 7], [cos(a) * 4.6, 3.6, sin(a) * 4.6], [cos(a) * 1.6, 6.5, sin(a) * 1.6]]), i % 2 ? VIOLET : GOLD, { r: 0.09, speed: 1.7 }); } }, (g, t) => { g.rotation.y = -t * 0.22; }, { p: [0, 20, 0] });
  b.part((o) => o.put(new T.IcosahedronGeometry(3.5, 1), { mat: null, edge: GOLD, ek: 1.9, turn: 1, w: 1.8 }).put(new T.IcosahedronGeometry(3.1, 2), { mat: 'holo', c: '#ffb468', k: 1.6 }).glow(gem(1.35, 1), '#ffe2b8', 3.2), (g, t) => { g.rotation.set(t * 0.2, t * 0.33, 0); g.scale.setScalar(1 + 0.035 * sin(t * 2.2)); }, { p: [0, 29, 0] });
  b.part((o) => o.put(hoop(5.6, 0.3, 0.5, 90, 0.4, TAU - 0.4), { mat: 'plate', edge: GOLD, ek: 1.2, turn: 40 }), (g, t) => { g.rotation.set(1.2 + 0.2 * sin(t * 0.5), t * 0.4, t * 0.3); }, { p: [0, 29, 0] });
}

/* The playground: three riders on a grid, each leaving a wall of light */
function arena(out) { out.part(riders, null, { p: [0, 4.5, 2] }); for (const x of [-18, 0, 18]) for (const z of [-9, 5]) out.put(extrude(hex(1.7), 5, 0.2), { r: flat, p: [x, 2.5, z], mat: 'plate', edge: CYAN, ek: 0.5 }); out.ticks.unshift(() => {}); }
function riders(b) {
  const TR = [[18, 9.5, CYAN, 0.085, 1], [13.2, 6.7, AMBER, -0.1, 0.5], [8.4, 3.9, VIOLET, 0.13, 0]], Z = -5, lap = (A, B, f, o = V()) => { const a = f * TAU, k = 0.32, c = cos(a), s = sin(a); return o.set(Math.sign(c) * abs(c) ** (2 * k) * A, 0, Math.sign(s) * abs(s) ** (2 * k) * B + Z); };
  b.put(extrude([[-23, -14], [23, -14], [25, -11], [25, 11], [23, 14], [-23, 14], [-25, 11], [-25, -11]], 0.9, 0.2), { r: flat, p: [0, 0.6, Z], mat: 'dark', edge: CYAN, ek: 1.2, w: 2 });
  const grid = []; for (let x = -24; x <= 24; x += 2) grid.push(x, 1.27, Z - 13, x, 1.27, Z + 13); for (let z = -12; z <= 12; z += 2) grid.push(-24, 1.27, Z + z, 24, 1.27, Z + z); b.stroke(grid, CYAN, 0.24, 1);
  TR.forEach(([A, B, c, v, o]) => {
    const n = 260, pos = [], uv = [], P = V(), Q = V(), m = trail(c, 0.62); m.uniforms.uDir.value = Math.sign(v); for (let i = 0; i < n; i++) { lap(A, B, i / n, P); lap(A, B, (i + 1) / n, Q); for (const [q, y, f] of [[P, 0, i], [Q, 0, i + 1], [Q, 1, i + 1], [P, 0, i], [Q, 1, i + 1], [P, 1, i]]) { pos.push(q.x, 1.3 + y * 3, q.z); uv.push(f / n, y); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); const wall = new T.Mesh(g, m); wall.renderOrder = 3; b.g.add(wall);
    b.part((big) => big.part((q) => { q.g.scale.setScalar(1.45); for (const z of [-1.45, 1.45]) q.put(torus(0.92, 0.3, 36, TAU, 10), { r: [0, PI / 2, 0], p: [0, 0.95, z], mat: 'dark' }).glow(torus(0.92, 0.09, 40), c, 4, { r: [0, PI / 2, 0], p: [0.3, 0.95, z] }).glow(torus(0.92, 0.09, 40), c, 4, { r: [0, PI / 2, 0], p: [-0.3, 0.95, z] }); q.put(extrude([[-2.1, 0.9], [-1.4, 1.9], [0.4, 2.15], [1.9, 1.5], [2.2, 0.9], [0.9, 0.55], [-0.9, 0.55]], 0.62, 0.14), { r: [0, -PI / 2, 0], mat: 'plate', edge: c, ek: 1.3 }).put(ball(0.42, 14), { p: [0, 2.6, 0.1], mat: 'dark' }).glow(box(0.5, 0.12, 0.3), c, 4, { p: [0, 2.62, 0.4] }); }), (h, t) => { const f = ((t * v + o) % 1 + 1) % 1; lap(A, B, f, P); lap(A, B, f + 0.002 * Math.sign(v), Q); h.position.set(P.x, 1.25, P.z); h.rotation.y = Math.atan2(Q.x - P.x, Q.z - P.z); m.uniforms.uHead.value = f; });
  });
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const h = 9 + i * 4, z = Z + 9 - i * 9.5; b.put(extrude([[0, 0], [2.4, 0], [1.5, h], [0.3, h + 1.6]].map(([x, y]) => [x * s, y]), 2, 0.15), { p: [s * 25.5, 0, z], edge: s > 0 ? AMBER : CYAN, ek: 0.9 }); }
  b.part((o) => { o.put(hoop(7.2, 0.7, 1.1, 90), { mat: 'plate', edge: CYAN, ek: 1.2, turn: 40 }).put(extrude([[-1.9, -2.9], [3.2, 0], [-1.9, 2.9]], 1, 0.25), { p: [0.3, 0, 0], mat: 'gold', edge: GOLD, ek: 1.8, w: 2.2 }).glow(hoop(6.3, 0.14, 0.7, 90), AMBER, 2.4); }, (g, t) => { g.rotation.y = 0.45 * sin(t * 0.5); }, { p: [0, 15.5, -15] });
}

/* Research: a car that learns to see the road */
function research(b) {
  b.put(extrude([[-9, 26], [9, 26], [12, -22], [-12, -22]], 0.8, 0.15), { r: flat, p: [0, 0.4, 0], mat: 'dark', edge: CYAN, ek: 1 });
  b.many(box(0.35, 0.06, 2.6), 14, 'glow', (i, o, t) => { const k = i % 2 ? 1 : -1, z = ((floor(i / 2) * 7 + t * 9) % 49) - 26; o.position.set(k * 3.3, 0.9, z); }, { c: ICE, k: 1.4, live: true });
  const auto = (o, c, s = 1) => { const side = [[-5.4, 0.9], [-5.3, 2.2], [-3.4, 2.7], [-1.7, 4.1], [1.6, 4.1], [3.3, 2.75], [5.3, 2.3], [5.5, 0.9]].map(([x, y]) => [x * s, y * s]); o.put(extrude(side, 3.9 * s, 0.3 * s), { r: [0, PI / 2, 0], mat: 'hull', edge: c, ek: 1.2, w: 1.8 }).glow(extrude([[-3, 2.8], [-1.6, 3.85], [1.5, 3.85], [2.8, 2.8]].map(([x, y]) => [x * s, y * s]), 4.7 * s, 0), '#7ccfff', 0.32, { r: [0, PI / 2, 0] }); for (const z of [-3.3, 3.3]) for (const x of [-2, 2]) o.put(cyl(1.05 * s, 1.05 * s, 0.7 * s, 26), { r: [0, 0, PI / 2], p: [x * s, 1.05 * s, z * s], mat: 'dark' }).glow(torus(0.75 * s, 0.07, 30), c, 2.4, { r: [0, PI / 2, 0], p: [x * 1.19 * s, 1.05 * s, z * s] }); o.glow(box(3.4 * s, 0.22, 0.12), CORAL, 4, { p: [0, 2.05 * s, 5.55 * s] }).glow(box(3 * s, 0.2, 0.12), WHITE, 4, { p: [0, 1.9 * s, -5.6 * s] }); };
  b.part((o) => { auto(o, CYAN); o.put(cyl(0.7, 0.9, 0.8, 16), { p: [0, 4.9, 0], mat: 'plate' }).glow(cyl(0.72, 0.72, 0.16, 16), GOLD, 4, { p: [0, 5, 0] }); }, (g, t) => { g.position.y = 0.05 * sin(t * 8); }, { p: [0, 0.8, 6] });
  for (let i = 0; i < 3; i++) b.part((o) => o.put(torus(1, 0.004, 90), { r: flat, mat: 'glow', c: GOLD, k: 0.8 }), (g, t) => { const f = (t * 0.3 + i / 3) % 1; g.scale.setScalar(1 + f * 20); g.visible = f < 0.94; }, { p: [0, 5.8, 6] });
  const seen = [[-7.4, -10, MINT, 'car'], [6.6, -15, MINT, 'car'], [-13.5, 0, AMBER, 'person'], [13.5, -3, AMBER, 'person']];
  seen.forEach(([x, z, c, kind], i) => { const car = kind === 'car', w = car ? 5.4 : 2.6, h = car ? 5 : 5.6, d = car ? 11.4 : 2.6;
    b.part((o) => { if (car) auto(o, '#4a78a8', 0.92); else o.put(ball(0.62, 16), { p: [0, 4.4, 0], mat: 'plate' }).put(cyl(0.72, 0.4, 2.1, 12), { p: [0, 2.7, 0], mat: 'plate', edge: null }).put(cyl(0.22, 0.16, 1.7, 8), { p: [-0.3, 0.85, 0.2], r: [0.2, 0, 0], mat: 'hull' }).put(cyl(0.22, 0.16, 1.7, 8), { p: [0.3, 0.85, -0.2], r: [-0.2, 0, 0], mat: 'hull' });
      o.part((q) => { q.put(box(w, h, d), { p: [0, h / 2, 0], mat: 'holo', c, k: 0.55, edge: c, ek: 1.9, w: 2.4 }).put(slab(2.6, 1.05, 0.2, 0.25, 0.03), { p: [-w / 2 + 1.3, h + 0.8, d / 2], mat: 'glow', c, k: 0.6 }).sign(car ? 'check' : 'person', { s: 0.36, p: [-w / 2 + 1.3, h + 0.8, d / 2 + 0.2], w: 2 }); }, (g, t) => { const f = (t * 0.32 - (hypot(x, z - 6) / 22) + 3) % 1; g.scale.setScalar(1 + 0.1 * Math.max(0, 1 - f * 6)); }); }, (g, t) => { g.position.z = car ? 1.6 * sin(t * 0.5 + i) : 0; }, { p: [x, 0.8, z] });
    b.pipe(new T.LineCurve3(V(0, 5.8, 6), V(x, 0.8 + h * 0.6, z + (car ? d / 2 : 0))), c, { r: 0.045, speed: -1.6 }); });
  const layers = [[5.4, 6], [4.2, 4.6], [3, 3.4], [4.2, 4.6]]; layers.forEach(([w, h], i) => { const x = -7.2 + i * 4.8; b.put(slab(w * 0.32, h * 1.35, 4, 0.35, 0.1), { p: [x, 17.5, -13], mat: 'dark', edge: i === 3 ? GOLD : VIOLET, ek: 1.4, w: 1.9 }); for (let k = 0; k < 4; k++) b.glow(box(w * 0.2, 0.12, 0.05), i === 3 ? GOLD : VIOLET, 2, { p: [x, 15.8 + k * 1.05, -10.8] }); if (i) for (const y of [-1.4, 0, 1.4]) b.pipe(new T.LineCurve3(V(x - 4, 17.5 + y, -13), V(x - 0.8, 17.5 + y * 0.8, -13)), VIOLET, { r: 0.08, speed: 1.6 }); }); b.pipe(curve([[0, 5.9, 6], [-4, 12, -2], [-8.4, 17.5, -13]]), GOLD, { r: 0.09, speed: 1.4 });
}

/* A beacon, for whoever wants to build something next */
function beacon(b) {
  base(b, 13, AMBER, 1.6); b.put(extrude(hex(9), 1.2, 0.25), { r: flat, p: [0, 2.8, 0], edge: GOLD, ek: 0.7 });
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + PI / 2; b.put(extrude([[5.4, 0], [9.6, 0], [8, 9], [3.6, 25], [2.2, 28], [2.6, 22], [5, 9]], 1.5, 0.25), { r: [0, -a, 0], p: [0, 2.4, 0], mat: 'plate', edge: GOLD, ek: 1.1, w: 1.8 }); b.glow(box(0.16, 13, 0.5), AMBER, 3.4, { p: [cos(a) * 4.7, 14, sin(a) * 4.7], r: [0, -a, 0] }); }
  b.part((o) => o.put(cyl(0.55, 0.75, 220, 20, true), { mat: 'glow', c: '#ffc98c', k: 2.1 }), (g, t) => { g.scale.x = g.scale.z = 0.55 + 0.1 * sin(t * 3.1); }, { p: [0, 114, 0] });
  b.part((o) => o.put(cyl(2.4, 3, 220, 40, true), { mat: 'holo', c: AMBER, k: 1 }), null, { p: [0, 114, 0] });
  [[12, 0.5, CYAN, 16, 0.14], [9, 0.4, AMBER, 21, -0.22], [15.5, 0.4, ICE, 11, -0.08]].forEach(([r, w, c, y, v]) => b.part((o) => { for (let k = 0; k < 3; k++) o.put(hoop(r, w, 0.7, 60, k * TAU / 3 + 0.2, (k + 1) * TAU / 3 - 0.2), { r: flat, mat: 'plate', edge: c, ek: 1.2, turn: 40 }).glow(box(1.6, 0.8, 0.9), c, 2.4, { p: [cos(k * TAU / 3) * r, 0, sin(k * TAU / 3) * r], r: [0, -k * TAU / 3 + PI / 2, 0] }); }, (g, t) => { g.rotation.y = t * v; g.position.y = 0.4 * sin(t * 0.8 + r); }, { p: [0, y, 0] }));
  b.many(torus(1, 0.03, 50).rotateX(PI / 2), 6, 'glow', (i, o, t) => { const f = (t * 0.12 + i / 6) % 1; o.position.set(0, 4 + f * 70, 0); o.scale.setScalar(2.6 + sin(f * PI) * 2); }, { c: GOLD, k: 1.6, live: true });
}

export const BUILDERS = { home: gate, networks, integration, table, foundry, arena, research, contact: beacon };
export const construct = (id) => { const b = new Build(); BUILDERS[id](b); return b.done(); };
