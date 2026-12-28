// What each stage looks like. `parts` place the particles, `hot` says where each tappable part sits.
import { C, T, LAND, LANDN, RA, RB, RC, ll, rgb, stars, landPart, globe, satellite, phone, dish, racks, tower, box, cone, aim, line, basic } from './engine.js';
import * as P from './phys.js';
import { LAUNCHES, dopEl } from './content.js';
const { sin, cos, PI, abs, min, max, floor, sqrt, exp, log, hypot } = Math, TAU = PI * 2, rad = PI / 180;
const mix = (a, b, u) => a + (b - a) * u, frac = x => x - floor(x), clamp = (x, a, b) => x < a ? a : x > b ? b : x, step = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
const bez = (a, m, b, u, k) => (1 - u) * (1 - u) * a[k] + 2 * u * (1 - u) * m[k] + u * u * b[k];

/** Packets travelling from a to b. a and b may move. */
const flow = (a, b, c, { packs = 7, speed = .3, w = .05, s = .018, bend = [0, 0, 0], tail = .055, a: al = .85 } = {}) => (o, j, n, t, i) => {
  const A = typeof a === 'function' ? a(t) : a, B = typeof b === 'function' ? b(t) : b, k = j % packs, u = frac(k / packs + t * speed - RA[i] * RA[i] * tail), m = [(A[0] + B[0]) / 2 + bend[0], (A[1] + B[1]) / 2 + bend[1], (A[2] + B[2]) / 2 + bend[2]], q = RB[i] * TAU, r = w * sqrt(RC[i]);
  o.x = bez(A, m, B, u, 0) + cos(q) * r; o.y = bez(A, m, B, u, 1) + sin(q) * r; o.z = bez(A, m, B, u, 2) + sin(q * 2) * r; rgb(o, c, al * min(1, u * 9, (1 - u) * 9) * (1 - RA[i] * .5)); o.s = s;
};
const disc = (at, R, c, a = .3, s = .012) => (o, j, n, t, i) => { const q = j * 2.39996, r = sqrt((j + .5) / n) * R; o.x = at[0] + cos(q) * r; o.y = at[1] + sin(r * 3 - t) * .012; o.z = at[2] + sin(q) * r; rgb(o, c, a * (1 - r / R * .8)); o.s = s; };
const ball = (at, R, c, a = .7, s = .014) => (o, j, n, t, i) => { const A = typeof at === 'function' ? at(t) : at, q = RA[i] * TAU + t * .4, b = Math.acos(2 * RB[i] - 1), r = R * Math.cbrt(RC[i]); o.x = A[0] + sin(b) * cos(q) * r; o.y = A[1] + cos(b) * r; o.z = A[2] + sin(b) * sin(q) * r; rgb(o, c, a); o.s = s; };
const ring = (at, R, c, a = .7, s = .014, w = .02) => (o, j, n, t, i) => { const A = typeof at === 'function' ? at(t) : at, q = j / n * TAU + t * .3, r = R + (RA[i] - .5) * w; o.x = A[0] + cos(q) * r; o.y = A[1] + sin(q) * r; o.z = A[2] + (RB[i] - .5) * w; rgb(o, c, a); o.s = s; };
const curve = (f, c, a = .7, s = .013) => (o, j, n, t, i) => { const p = f(j / n, t, i); o.x = p[0]; o.y = p[1]; o.z = p[2] || 0; rgb(o, c, a * (p[3] ?? 1)); o.s = s; };
const turn = (v, w) => [v[0] * cos(w) + v[2] * sin(w), v[1], v[2] * cos(w) - v[0] * sin(w)];
const put = (m, x, y, z = 0) => { m.position.set(x, y, z); return m; };
const sway = (lon, a = .3, k = .16) => t => -lon * rad + sin(t * k) * a;
const onGlobe = (R, lat, lon, spin, at = [0, 0, 0], up = 1) => t => { const p = turn(ll(lat, lon, R * up), spin(t)); return [p[0] + at[0], p[1] + at[1], p[2] + at[2]]; };

const CITIES = [[6.9, 79.9], [13, 80.2], [19, 72.8], [28.6, 77.2], [22.6, 88.4], [23.8, 90.4], [25, 55.3], [30, 31.2], [41, 29], [48.8, 2.3], [51.5, 0], [52.5, 13.4], [40.4, -3.7], [55.7, 37.6], [6.5, 3.4], [-1.3, 36.8], [-26.2, 28], [31.2, 121.5], [39.9, 116.4], [22.3, 114.2], [35.7, 139.7], [37.5, 127], [13.7, 100.5], [1.35, 103.8], [-6.2, 106.8], [14.6, 121], [-33.9, 151.2], [-37.8, 145], [40.7, -74], [34, -118], [41.9, -87.6], [19.4, -99], [-23.5, -46.6], [-34.6, -58.4], [4.7, -74], [24.8, 67], [33.7, 73], [41.3, 69.2], [35.7, 51.4]];

export const SCENES = {
  start({ g }) {
    const E = [0, -2.75, -.9], R = 2.55, spin = sway(80, .5, .1), Sx = t => [.62 + sin(t * .4) * .1, 1.5 + sin(t * .7) * .05, .5], ph = [-.62, -.28, 1];
    globe(g, R, E); const s = satellite(g, .74, 0), p = put(phone(g, .82), ph[0], ph[1], ph[2]); p.rotation.set(-.12, .35, .06); const b = cone(g, Sx(0), [ph[0], ph[1] + .3, ph[2]], .5, C.down, .2);
    return { size: [1.75, 2.15], wide: [2.3, 2], look: [0, -.05, 0], view: [0, .08], sway: .1, push: 1.35,
      tick(t) { const q = Sx(t); s.position.set(...q); s.rotation.set(.35, -.5 + sin(t * .3) * .12, .12); aim(b, q, [ph[0], ph[1] + .3, ph[2]]); },
      parts: [[4.6, landPart(R, spin, E, C.land, .0085, .9)], [.7, flow(Sx, [ph[0], ph[1] + .4, ph[2]], C.down, { packs: 6, w: .06, bend: [.1, .1, 0], s: .02 })], [.5, flow([ph[0], ph[1] + .4, ph[2]], Sx, C.up, { packs: 4, w: .03, bend: [-.35, .1, 0], s: .017 })],
        [1.2, (o, j, n, t, i) => { const k = j % 9, q = P.satAt(k * 40, RA[i] * 360 + t * 7, 53), r = R * 1.09; o.x = E[0] + q[0] * r; o.y = E[1] + q[1] * r; o.z = E[2] + q[2] * r; rgb(o, C.sat, .3 + RB[i] * .55); o.s = .012; }], [1.5, stars()]],
      hot: { phone: [ph[0], ph[1] - .62, ph[2]], d2c: t => { const q = Sx(t); return [mix(q[0], ph[0], .5), mix(q[1], ph[1], .5), .75]; }, leosat: Sx } };
  },
  gap({ g }) {
    const R = 1.6, spin = sway(84, .5, .13); globe(g, R);
    return { free: true, size: [1.8, 1.8], view: [0, .22], tags: [], parts: [[4, landPart(R, spin, undefined, [.2, .36, .36], .011, .75)],
      [2.2, (o, j, n, t, i) => { const c = CITIES[j % CITIES.length], q = RA[i] * TAU, r = RB[i] * RB[i] * 5.5, p = turn(ll(c[0] + sin(q) * r, c[1] + cos(q) * r, R * (1.004 + .05 * RC[i] * RC[i])), spin(t)); o.x = p[0]; o.y = p[1]; o.z = p[2]; rgb(o, C.gold, p[2] < 0 ? 0 : .55 + .3 * sin(t * 2 + i)); o.s = .012; }],
      [1.2, (o, j, n, t, i) => { const y = 1 - 2 * (j + .5) / n, r = sqrt(1 - y * y), q = j * 2.39996 + spin(t); o.x = cos(q) * r * R; o.y = y * R; o.z = sin(q) * r * R; rgb(o, C.sea, .5); o.s = .012; }], [1.2, stars()]],
      hot: { land: onGlobe(R, 20, 78, spin), sea: onGlobe(R, -20, 82, spin), disaster: onGlobe(R, 12, 108, spin) } };
  },
  link({ g, port }) {
    const k = port ? 1 : 1.25, S = t => [sin(t * .3) * .25 * k, 1.45, 0], A = [-1.25 * k, -1.05, .2], D = [.55 * k, -1.1, 0], K = [1.5 * k, -1.2, 0];
    const s = satellite(g, .7); put(phone(g, .62), A[0], A[1] - .1, A[2]).rotation.y = .4; put(dish(g, .85), D[0], -1.6, 0); put(racks(g, .62), K[0], -1.6, 0); const b = cone(g, S(0), A, .5, C.down, .16);
    return { size: [2 * k, 2.05], wide: [2.5, 1.95], view: [.12, .12], tick(t) { const q = S(t); s.position.set(...q); s.rotation.set(.4, .3, .1); aim(b, q, A); },
      parts: [[1.3, flow(S, A, C.down, { packs: 6 })], [.9, flow(A, S, C.up, { packs: 5, bend: [-.35, .2, 0], w: .03 })], [1.4, flow(S, [D[0], -1.1, 0], C.blue, { packs: 10, speed: .45, w: .035, bend: [.12, 0, 0] })], [.8, flow([D[0] + .1, -1.1, 0], S, C.sat, { packs: 7, speed: .45, w: .025, bend: [.4, 0, 0] })], [.7, flow([D[0], -1.45, .1], K, C.pink, { packs: 6, speed: .5, w: .03 })], [1.4, disc([0, -1.62, 0], 2.6, C.land, .35)], [1, stars()]],
      hot: { satnode: S, service: t => { const q = S(t); return [mix(q[0], A[0], .5), .35, .1]; }, feeder: t => { const q = S(t); return [mix(q[0], D[0], .5), .0, 0]; }, ue: [A[0], A[1] - .5, A[2]], gateway: [D[0], -1.6, 0], core: [K[0], -1.6, 0] } };
  },
  ways({ g }) {
    const X = [-1.25, 0, 1.25], c = [C.blue, C.down, C.gold], ss = X.map((x, i) => put(satellite(g, .42, i === 1), x, 1.35, 0)); X.forEach(x => put(phone(g, .55), x, -1.3, 0)); X.forEach((x, i) => cone(g, [x, 1.3, 0], [x, -1.0, 0], .34, c[i], .13));
    return { size: [1.95, 2], wide: [2.4, 1.9], view: [0, .1], tick(t) { ss.forEach((s, i) => { s.rotation.set(.5, sin(t * .4 + i) * .3, .1); s.position.y = 1.35 + sin(t + i * 2) * .04; }); },
      parts: [
        [1, curve((u, t, i) => { const y = mix(1.2, -.9, u); return [X[0] + sin(y * 9 - t * 5) * .07 * (floor(u * 9 + t) % 2), y, 0]; }, C.blue)],
        [1.6, curve((u, t, i) => { const y = mix(1.2, -.9, u), k = i % 5; return [X[1] + (k - 2) * .07 + sin(y * 14 - t * 7 + k) * .03, y, cos(y * 14 - t * 7 + k) * .05]; }, C.down)],
        [.9, curve((u, t, i) => { const y = mix(1.2, -.9, u); return [X[2] + sin(y * 7 - t * 5) * .15, y, cos(y * 7 - t * 5) * .15]; }, C.gold)], [.9, curve((u, t, i) => { const y = mix(1.2, -.9, u); return [X[2] - sin(y * 7 + t * 5) * .15, y, -cos(y * 7 + t * 5) * .15]; }, C.up)], [.8, disc([0, -1.75, 0], 2.4, C.land, .3)], [1, stars()]],
      hot: { w_mss: [X[0], .75, 0], w_lte: [X[1], .15, 0], w_ntn: [X[2], -.45, 0] } };
  },
  orbits({ g }) {
    const e = .36, R = h => e * (P.RE + h) / P.RE, M = R(20200), Q = R(P.GEO), W = t => t * TAU / 90, w = h => t => W(t) * P.period(P.GEO) / P.period(h); globe(g, e);
    const circ = (r, tilt, c) => line(g, Array.from({ length: 129 }, (_, i) => { const a = i / 128 * TAU; return [cos(a) * r, sin(a) * r * sin(tilt), sin(a) * r * cos(tilt)]; }), c, .4); circ(Q, 0, C.gold); for (let i = 0; i < 3; i++) { const o = circ(M, .96, C.blue); o.rotation.y = i * TAU / 3; }
    const at = (r, a) => [cos(a) * r, 0, -sin(a) * r]; const gs = [0, 1, 2].map(() => satellite(g, .16));
    const mPos = (k, u) => { const q = P.satAt(k * 120, u, 55); return [q[0] * M, q[1] * M, q[2] * M]; };
    return { free: true, size: [2.45, 2.1], wide: [2.6, 1.8], view: [.2, .86], push: 1.7, off: { leo: [-95, -105], haps: [75, -135], meo: [0, 28] }, tick(t) { gs.forEach((s, i) => s.position.set(...at(Q, W(t) - .9 + i * 2.094))); },
      parts: [[2.2, landPart(e, t => W(t), undefined, C.land, .016, .9)],
        [1.4, (o, j, n, t, i) => { const h = 360 + RB[i] * 900, q = P.satAt((j % 24) * 15, RA[i] * 360 + w(h)(t) / rad, 53), r = R(h) + .01; o.x = q[0] * r; o.y = q[1] * r; o.z = q[2] * r; rgb(o, C.down, .75); o.s = .008; }],
        [.7, (o, j, n, t, i) => { const k = j % 24, p = mPos(k % 3, floor(k / 3) * 45 + w(20200)(t) / rad - RA[i] ** 3 * 9); o.x = p[0]; o.y = p[1]; o.z = p[2]; rgb(o, C.blue, .8 - RA[i] * .6); o.s = .022; }],
        [.9, (o, j, n, t, i) => { const k = j % 3, p = at(Q, W(t) - .9 + k * 2.094 - RA[i] ** 3 * .3); o.x = p[0]; o.y = (RB[i] - .5) * .02; o.z = p[2]; rgb(o, C.gold, .9 - RA[i] * .8); o.s = .022; }],
        [.3, (o, j, n, t, i) => { const q = RA[i] * TAU, r = .012 * RB[i]; o.x = .05 + cos(q) * r; o.y = .22 + sin(q) * r; o.z = e * .86; rgb(o, C.up, .6); o.s = .01; }], [1.6, stars(30)]],
      hot: { leo: [-.33, .16, .1], haps: [.05, .22, e * .86], meo: t => mPos(0, 80 + sin(t * .1) * 20), geo: t => at(Q, W(t) - .9) }, tags: [['Earth’s day turns with the outer ring', [0, -1.95, 0], 'small']] };
  },
  speed({ g, v }) {
    let a = .6, r = 1.1; const e = 1, s = satellite(g, .2); globe(g, e);
    const at = q => [cos(q) * r, sin(q) * r, 0], arrows = [C.pink, C.down].map(c => { const q = new T.Group(), b = new T.Mesh(new T.CylinderGeometry(.012, .012, 1, 8), basic(c)), h = new T.Mesh(new T.ConeGeometry(.045, .12, 12), basic(c)); b.position.y = .5; h.position.y = 1.02; q.add(b, h); g.add(q); q.userData = { b, h }; return q; });
    const point = (q, p, dir, len, k) => { q.position.set(...p); q.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(...dir)); q.scale.set(k, len, k); };
    return { size: [1.5, 1.5], view: [0, .15], near: .4, push: 1.2, tick(t, dt, v) {
      const want = (P.RE + v.alt) / P.RE; r += (want - r) * min(1, dt * 6); const V = P.speed(v.alt) / 7.7; a += dt * .55 * V / r; const p = at(a), k = r / 1.1, m = max(1.42, r * 1.24); this.size = this.wide = [m, m];
      s.position.set(...p); s.scale.setScalar(.2 * k); s.rotation.z = a - PI / 2; const u = k ** .5; point(arrows[0], p, [-cos(a), -sin(a), 0], .1 * u + .45 / (r * r) * u, k); point(arrows[1], p, [-sin(a), cos(a), 0], .62 * V * k ** .9, k); },
      parts: [[4, landPart(e, t => t * .05, undefined, C.land, .011, .85)], [1.4, (o, j, n, t, i) => { const q = a - RA[i] * RA[i] * 5.6; o.x = cos(q) * r; o.y = sin(q) * r; o.z = (RB[i] - .5) * .015 * r; rgb(o, C.down, .9 * (1 - RA[i]) ** 1.3 + .05); o.s = .014 * r; }],
        [.5, (o, j, n, t, i) => { const q = RA[i] * TAU, b = 1.0 + RB[i] * RB[i] * .1; o.x = cos(q) * b; o.y = sin(q) * b; o.z = (RC[i] - .5) * .3; rgb(o, C.blue, .35 * (1 - RB[i])); o.s = .012; }], [1.2, stars(40)]],
      off: { drag: [0, 40] }, hot: { gravity: () => [cos(a) * mix(1, r, .45), sin(a) * mix(1, r, .45), 0], motion: () => [cos(a) * r - sin(a) * .5 * r ** .6, sin(a) * r + cos(a) * .5 * r ** .6, 0], drag: [-.74, -.74, .1] } };
  },
  pass({ g, v }) {
    const pos = e => { const d = 1.55 + (P.slant(360, min(e, 180 - e)) / 360 - 1) * .13; return [cos(e * rad) * -d * .98, -1.15 + sin(e * rad) * d * 1.45, 0]; };
    const s = satellite(g, .5), b = cone(g, pos(30), [0, -1.15, 0], .34, C.down, .2); put(phone(g, .5), 0, -1.35, .15); let e = 30;
    line(g, Array.from({ length: 60 }, (_, i) => pos(5 + i / 59 * 170)), C.sat, .3); line(g, [[-2, -1.15, 0], [2, -1.15, 0]], C.land, .35);
    return { size: [1.95, 1.75], wide: [2.4, 1.65], view: [.12, .1], tick(t, dt, v) { e += (v.el - e) * min(1, dt * 7); const p = pos(e); s.position.set(...p); s.rotation.set(.35, 0, .2); aim(b, p, [0, -1.15, 0]); },
      parts: [[1.1, flow(() => pos(e), [0, -1.1, 0], C.down, { packs: 7, w: .06 })], [1, (o, j, n, t, i) => { const q = RA[i] * e * rad, r = .35 + RB[i] * .25; o.x = -cos(q) * r; o.y = -1.15 + sin(q) * r * 1.2; rgb(o, C.gold, .7); o.s = .013; }],
        [1.6, (o, j, n, t, i) => { const q = j * 2.39996, r = sqrt(j / n) * 1.75; o.x = cos(q) * r; o.y = -1.17 - r * r * .035; o.z = sin(q) * r; rgb(o, C.blue, .55 * (.6 + .4 * sin(r * 9 - t * 3))); o.s = .013; }],
        [.9, (o, j, n, t, i) => { const p = pos(e - RA[i] * RA[i] * (e - 5)); o.x = p[0]; o.y = p[1] + (RB[i] - .5) * .02; rgb(o, C.sat, .8 * (1 - RA[i])); o.s = .014; }], [1.2, stars()]],
      off: { elev: [-70, -20], footprint: [30, 30] }, hot: { elev: () => [-.55 * cos(e * rad / 2), -1.15 + .6 * sin(e * rad / 2), 0], footprint: [1.05, -1.22, .7], window: pos(118) }, tags: [['rises', [-1.62, -1.35, 0], 'small'], ['sets', [1.62, -1.35, 0], 'small'], [v => `${v.el}°`, [-.2, -.82, .1], 'num']] };
  },
  fleet({ g, v }) {
    const R = 1.45, S = []; globe(g, R);
    return { free: true, size: [1.85, 1.85], view: [0, .35], push: 1.25, tick(t) {
      const n = v.sats, pl = max(1, Math.round(sqrt(n / 1.6))), per = Math.ceil(n / pl), w = t * 360 / P.period(v.h) * 240; S.length = n;
      for (let k = 0; k < n; k++) { const p = floor(k / per); S[k] = P.satAt(p / pl * 360, (k % per) / per * 360 + p * 137.5 / per + w, 53); } },
      parts: [[3, landPart(R, t => -80 * rad + t * .03, undefined, [.25, .5, .46], .01, .75)],
        [1.2, (o, j, n) => { const m = S[j % S.length], r = R * (1 + v.h / P.RE); o.x = m[0] * r; o.y = m[1] * r; o.z = m[2] * r; rgb(o, C.sat, min(.95, .12 + S.length / n * 2.4)); o.s = .02; }],
        [3.2, (o, j, n, t, i) => { // A circle on the ground around the point below each satellite
          const m = S[j % S.length], a = P.central(v.h, 25) * rad, q = RA[i] * TAU, d = hypot(m[0], m[2]) || 1e-6, ux = -m[2] / d, uz = m[0] / d, vx = m[1] * uz, vy = m[2] * ux - m[0] * uz, vz = -m[1] * ux, sa = sin(a) * (j % 4 ? 1 : sqrt(RB[i])), k = sqrt(1 - sa * sa), cq = cos(q) * sa, sq = sin(q) * sa, r = R * 1.004;
          o.x = (m[0] * k + ux * cq + vx * sq) * r; o.y = (m[1] * k + vy * sq) * r; o.z = (m[2] * k + uz * cq + vz * sq) * r; rgb(o, C.down, .5 / (1 + S.length / 260)); o.s = .01; }], [1, stars()]],
      hot: { cover: [0, .25, R], walker: [-1.05, 1.05, .5], isl: [1.1, -.9, .6] } };
  },
  fields({ g }) {
    const L = v => 1.35 * 2 / v.f, A = .72, th = (x, t, v) => (x + 1.9) / L(v) * TAU - t * 3.2; let v;
    line(g, [[-2.1, 0, 0], [2.1, 0, 0]], C.mute, .6); const rod = new T.Mesh(new T.CylinderGeometry(.025, .025, 1.1, 12), basic(C.sat, .9)); rod.position.x = -1.95; g.add(rod);
    return { free: true, off: { efield: [30, -40], hfield: [-60, 60], wavelen: [0, 28] }, size: [2, 1.35], wide: [2.3, 1.3], view: [.55, .32], tick(t, dt, w) { v = w; },
      parts: [[1.6, curve((u, t, i) => { const x = mix(-1.9, 2, u); return [x, sin(th(x, t, v)) * A, 0]; }, C.down, .95, .021)], [1.5, curve((u, t, i) => { const x = mix(-1.9, 2, floor(u * 52) / 52); return [x, sin(th(x, t, v)) * A * RA[i], 0]; }, C.down, .35, .01)],
        [1.6, curve((u, t, i) => { const x = mix(-1.9, 2, u); return [x, 0, sin(th(x, t, v)) * A]; }, C.up, .95, .021)], [1.5, curve((u, t, i) => { const x = mix(-1.9, 2, floor(u * 52) / 52); return [x, 0, sin(th(x, t, v)) * A * RA[i]]; }, C.up, .35, .01)],
        [.3, curve((u, t) => [-1.2 + u * L(v), -1.02, 0], C.gold, .9, .013)], [1, stars()]],
      hot: { efield: [.35, .72, 0], hfield: [.1, 0, .8], wavelen: () => [-1.2 + L(v) / 2, -1.02, 0] } };
  },
  spread({ g, v }) {
    const O = [-1.55, .1, 0], X = d => O[0] + d * 1.02, pos = km => 1 + 2.05 * log(km) / log(36000), D = [1, 2, 3];
    for (const d of D) { const p = [], a = d * .21; for (let i = 0; i <= d; i++) { const q = -a + i * .42; p.push([X(d), q, -a], [X(d), q, a], [X(d), -a, q], [X(d), a, q]); } const l = line(g, p, d === 1 ? C.gold : d === 2 ? C.down : C.pink, .8, true); l.position.y = O[1]; }
    const ph = phone(g, .42), house = line(g, [[1.25, -1.3, 0], [1.25, -.95, 0], [1.5, -.75, 0], [1.75, -.95, 0], [1.75, -1.3, 0], [1.25, -1.3, 0]], C.pink, .8); let k = 2;
    return { pt: 1.3, off: { open: [-10, -95], fspl: [-20, -78], block: [0, 45] }, size: [2, 1.55], wide: [2.4, 1.5], view: [-.5, .22], tick(t, dt, v) { k += (pos(v.km) - 1 - k) * min(1, dt * 7); ph.position.set(X(.15 + k * 1.35), -.95, .2); ph.rotation.y = -.5; },
      parts: [[4, (o, j, n, t, i) => { const u = frac(RC[i] + t * .16), d = u * 3.1, k = .21 * d, a = (RA[i] - .5) * 2, b = (RB[i] - .5) * 2, w = .5 + .5 * sin(d * 13 - t * 7); o.x = X(d); o.y = O[1] + a * k; o.z = b * k; const c = u < .4 ? C.gold : u < .7 ? C.down : C.pink; rgb(o, c, (.25 + .7 * w) * (1 - u * .72)); o.s = .016; }],
        [1.4, (o, j, n, t, i) => { const u = frac(RC[i] + t * .16), a = RA[i] * TAU, b = Math.acos(2 * RB[i] - 1), r = u * 3.1; o.x = O[0] + sin(b) * cos(a) * r; o.y = O[1] + cos(b) * r; o.z = sin(b) * sin(a) * r; rgb(o, C.blue, .3 * (1 - u)); o.s = .012; }], [.6, ball(O, .09, C.sat, .9, .02)], [.9, stars()]],
      hot: { fspl: [X(3), .55, 0], open: [X(1.5), .5, 0], block: [1.5, -1.05, 0] }, tags: [['1', [X(1), -.38, 0], 'num'], ['¼', [X(2), -.6, 0], 'num'], ['⅑', [X(3), -.82, 0], 'num'], [v => v.km < 1000 ? v.km + ' km' : Math.round(v.km / 1000) + ',000 km', () => [X(.15 + k * 1.35), -1.42, .2], 'num']] };
  },
  array({ g }) {
    const top = [0, 1.35, 0], els = Array.from({ length: 24 }, () => { const m = new T.Mesh(new T.BoxGeometry(.055, .05, .16), basic(C.sat, .95)); g.add(m); return m; }); let key = '', AF, v, N0 = 0, th = [], rr = [];
    const af = (q, v) => { const x = PI / 2 * (sin(q) - sin(v.ang * rad)), s = sin(x); return abs(s) < 1e-4 ? 1 : abs(sin(v.el * x) / (v.el * s)); }, dir = (a, r) => [sin(a) * r, 1.35 - cos(a) * r, 0],
      // Two thirds of the dots crowd into the main beam, where the power is
      aimed = () => { if (AF) for (let k = 0; k < AF.length; k++) { const u = RA[k] - .5; th[k] = k % 3 ? clamp(v.ang * rad + u * abs(u) * 11 / v.el, -1.5, 1.5) : u * PI * .96; AF[k] = af(th[k], v); } };
    return { pt: 1.35, off: { phase: [0, -32], beam: [70, 20], side: [-75, 10] }, size: [1.95, 1.85], wide: [2.4, 1.75], view: [.1, .28], tick(t, dt, w) { v = w; const k = v.el + '|' + v.ang; if (k !== key) { key = k; els.forEach((m, i) => { m.visible = i < v.el; m.position.set((i - (v.el - 1) / 2) * min(.085, 1.7 / v.el), 1.38, 0); }); aimed(); } },
      parts: [[8, (o, j, n, t, i) => { if (!AF) { AF = new Float32Array(n); for (let k = 0; k < n; k++) rr[k] = .1 + 3.1 * sqrt(RB[k + i - j]); aimed(); } const a = th[j], r = rr[j], A = AF[j], w = sin(r * 15 - t * 7); o.x = sin(a) * r; o.y = 1.35 - cos(a) * r; o.z = w * A * .2; const h = A * A; o.r = mix(.12, 1, h); o.g = mix(.3, .56, h) + (w > 0 ? .12 * A : 0); o.b = mix(.62, .22, h); o.a = (.12 + .95 * A * (.55 + .45 * w)) * (1 - r / 3.9); o.s = .012 + .017 * A; }],
        [1.2, curve((u, t) => { const a = (u - .5) * PI, r = af(a, v) * 1.2; return dir(a, r); }, C.gold, .9, .012)], [.6, stars()]],
      hot: { phase: [0, 1.4, .05], beam: t => dir(v.ang * rad, 1.75), side: () => { const q = Math.asin(clamp(sin(v.ang * rad) + (v.ang > 0 ? -1 : 1) * 2.9 / v.el, -.92, .92)); return dir(q, .95); } } };
  },
  budget({ g, v }) {
    const Y = d => (d + 12) / 105 * 1.78, X = i => -1.42 + i * .7; let b = P.budget(v), L = [];
    const steps = b => { const r = [[-110, b.tx], [b.tx, b.eirp], [b.eirp, b.eirp - b.loss], [b.eirp - b.loss, b.eirp - b.loss - b.extra + b.phone], [-110, b.rx]]; return r; }; L = steps(b).map(x => [...x]); const cs = [C.sat, C.down, C.pink, C.blue, C.up];
    return { pt: 1.75, off: { eirp: [40, -48], lossbar: [85, 0], phonegain: [20, -52], noisef: [0, 34], shannon: [0, 34] }, size: [1.95, 2], wide: [2.4, 1.9], view: [.22, .14], tick(t, dt, v) { b = P.budget(v); steps(b).forEach((s, i) => { L[i][0] += (s[0] - L[i][0]) * min(1, dt * 6); L[i][1] += (s[1] - L[i][1]) * min(1, dt * 6); }); },
      parts: [[8, (o, j, n, t, i) => { const tot = L.reduce((a, l) => a + abs(l[1] - l[0]) + 6, 0); let q = (j + .5) / n * tot, k = 0; while (k < 4 && q > abs(L[k][1] - L[k][0]) + 6) { q -= abs(L[k][1] - L[k][0]) + 6; k++; } const u = k === 2 ? frac(RB[i] + t * .12) : RB[i]; o.x = X(k) + (RA[i] - .5) * .48; o.y = Y(mix(L[k][0], L[k][1], u)); const f = floor(RC[i] * 2) ? .2 : -.2; o.z = abs(RA[i] - .5) > .46 ? (RC[i] - .5) * .4 : f; rgb(o, cs[k], .62 + (k === 2 ? .3 * (1 - u) : 0)); o.s = .014; }],
        [1.2, (o, j, n, t, i) => { o.x = mix(-1.8, 1.85, RA[i]); o.y = Y(b.n) + (RB[i] - .5) * .06 + sin(o.x * 9 + t * 3 + RC[i] * 6) * .025; o.z = (RC[i] - .5) * .5; rgb(o, C.blue, .75); o.s = .012; }], [.6, stars()]],
      hot: { eirp: () => [X(1), Y(L[1][1]) - .02, .2], lossbar: () => [X(2), Y(mix(L[2][0], L[2][1], .42)), .2], phonegain: () => [X(3), Y(L[3][0]), .2], noisef: [X(.4), Y(-100), .25], shannon: () => [X(4), Y(L[4][1]), .2] },
      tags: [['5 W', () => [X(0), Y(b.tx) + .12, .2], 'num'], [() => '+' + Math.round(b.g) + ' dB', () => [X(1), Y(b.eirp) + .13, .2], 'num'], [() => '−' + Math.round(b.loss) + ' dB', () => [X(2), Y(b.eirp - b.loss) - .02, .3], 'num']] };
  },
  doppler({ g, v }) {
    const pos = p => [p / 100 * 1.55, 1.25 - (p / 100) ** 2 * .35, 0]; let p = v.p; const s = satellite(g, .42); put(phone(g, .5), 0, -1.35, 0); line(g, Array.from({ length: 41 }, (_, i) => pos(-110 + i * 5.5)), C.sat, .3); const c = cone(g, pos(v.p), [0, -1.05, 0], .5, C.gold, .12);
    return { size: [1.95, 1.85], wide: [2.4, 1.7], view: [0, .1], tick(t, dt, v) { p += (v.p - p) * min(1, dt * 8); s.position.set(...pos(p)); s.rotation.set(.35, 0, -.1); aim(c, pos(p), [0, -1.05, 0]); },
      parts: [[8, (o, j, n, t, i) => { const K = 11, k = j % K, age = (k + frac(t * 1.1)) / K, q = RA[i] * TAU, r = age * 3.1, S = pos(p); o.x = S[0] - age * 1.55 + cos(q) * r; o.y = S[1] + sin(q) * r; o.z = (RB[i] - .5) * .03; const f = (cos(q) + 1) / 2; o.r = mix(1, .35, f); o.g = mix(.38, .7, f); o.b = mix(.4, 1, f); o.a = (.85 * (1 - age) + .06) * (o.y < -1.7 || o.y > 1.75 ? 0 : 1); o.s = .015; }],
        [.7, disc([0, -1.72, 0], 2.2, C.land, .35)], [.6, stars()]],
      hot: { precomp: () => pos(p), squeeze: () => { const S = pos(p); return [S[0] + (p < 30 ? .75 : -1), S[1] - .55, 0]; }, residual: [.62, -1.2, .1] }, tags: [['moves this way →', [0, 1.62, 0], 'small']] };
  },
  delay({ g }) {
    const X = [-1.25, 0, 1.25], H = [.55, 1.7, 3.35], Td = [.5, 1.7, 7], c = [C.up, C.down, C.gold], B = -1.6; put(tower(g, .5), X[0], B, 0); const s1 = put(satellite(g, .4), X[1], B + H[1], 0), s2 = put(satellite(g, .4), X[2], B + H[2], 0); X.forEach((x, i) => { line(g, [[x, B, 0], [x, B + H[i], 0]], c[i], .3); put(phone(g, .3), x + .22, B + .12, .1); });
    const lane = k => (o, j, n, t, i) => { const u = frac(t / Td[k]), y = u < .5 ? u * 2 : 2 - u * 2, r = RA[i] * RA[i] * .5 / Td[k] ** .3, z = clamp(y - (u < .5 ? r : -r), 0, 1), w = .05 * RB[i]; o.x = X[k] + cos(i) * w; o.y = B + z * H[k]; o.z = sin(i) * w; rgb(o, c[k], .95 * (1 - RA[i])); o.s = .022; };
    return { off: { d_tower: [0, -28] }, size: [1.9, 1.95], wide: [2.3, 1.85], view: [.1, .08], tick(t) { s1.rotation.set(.4, .2, 0); s2.rotation.set(.4, -.2, 0); }, parts: [[1, lane(0)], [1.2, lane(1)], [1.4, lane(2)], [1.6, disc([0, B - .02, 0], 2.4, C.land, .4)], [1.2, stars()]],
      hot: { d_tower: [X[0], B + H[0], 0], d_leo: [X[1], B + H[1], 0], d_geo: [X[2], B + H[2], 0], rtt: [X[2], B + 1.35, 0] }, tags: [['heights not to scale', [-.95, 1.75, 0], 'small']] };
  },
  bits({ g }) {
    const G = 1.35; line(g, [[-1.75, 0, 0], [1.75, 0, 0]], C.mute, .7); line(g, [[0, -1.75, 0], [0, 1.75, 0]], C.mute, .7); let v = { m: 4, snr: 16 };
    const L = () => 2 ** (v.m / 2), pt = (k, l) => { const M = l * l, e = sqrt(2 * (M - 1) / 3), d = G * .98 / e * (l === 2 ? .8 : 1); return [((k % l) * 2 - l + 1) * d, (floor(k / l) * 2 - l + 1) * d]; };
    return { pt: 1.25, size: [1.85, 1.85], view: [.25, .15], tick(t, dt, w) { v = w; }, parts: [[8, (o, j, n, t, i) => { const l = L(), k = j % (l * l), p = pt(k, l), s = 10 ** (-v.snr / 20) * G / 1.4, r = sqrt(-2 * log(RA[i] + 1e-6)) * s, q = RB[i] * TAU + t * (.2 + RC[i] * .5); o.x = p[0] + cos(q) * r; o.y = p[1] + sin(q) * r; o.z = sin(q * 2 + i) * r * .6; const c = [C.down, C.up, C.gold, C.pink, C.blue][(k % l + floor(k / l) * 2) % 5]; rgb(o, c, .7); o.s = .015; }],
      [1.2, curve((u, t) => { const q = t * .9, l = L(), k = floor(q) % (l * l), k2 = (floor(q * 1.7) * 7 + 3) % (l * l), p = pt(k2, l); return [p[0] * u, p[1] * u, .02]; }, C.sat, .9, .014)], [.5, stars()]],
      hot: { iq: t => { const l = L(), p = pt(l * l - 1, l); return [p[0], p[1], 0]; }, qam: t => { const p = pt(0, L()); return [p[0], p[1], 0]; }, fec: t => { const l = L(), p = pt(l - 1, l); return [p[0], p[1], 0]; } }, tags: [['I', [1.85, 0, 0], 'small'], ['Q', [0, 1.85, 0], 'small']] };
  },
  ofdm({ g }) {
    const K = 7, d = .5, cs = [C.down, C.gold, C.up, C.blue, C.pink, C.sat, C.down]; let off = 0; const sinc = x => abs(x) < 1e-4 ? 1 : sin(PI * x) / (PI * x);
    for (let k = 0; k < K; k++) line(g, [[(k - 3) * d, -.75, 0], [(k - 3) * d, 1.35, 0]], C.mute, .5); line(g, [[-2, -.3, 0], [2, -.3, 0]], C.mute, .7);
    return { off: { subc: [0, -34], ortho: [30, 48], cp: [0, 34] }, size: [2, 1.45], wide: [2.4, 1.35], view: [.35, .25], look: [0, .2, 0], tick(t, dt, v) { off += (v.off / 100 - off) * min(1, dt * 7); }, parts: [[8, (o, j, n, t, i) => { const k = j % K, x = mix(-2.05, 2.05, (j + .5) / n), u = (x - (k - 3 + off) * d) / d; o.x = x; o.y = -.3 + sinc(u) * 1.5 ; o.z = (k - 3) * .03; rgb(o, cs[k], .5 + .45 * abs(sinc(u))); o.s = .017; }],
      [1, (o, j, n, t, i) => { const k = j % K, q = RA[i] * TAU; let lk = 0; for (let m = 0; m < K; m++) if (m !== k) lk += sinc(k - m - off) ** 2; o.x = (k - 3) * d + cos(q) * .03; o.y = -.3 + 1.5 * sinc(-off) + sin(q) * .03; o.z = (k - 3) * .03; rgb(o, lk > .03 ? C.pink : C.sat, .9); o.s = .02; }], [1.2, (o, j, n, t, i) => { let y = 0; const x = mix(-2.05, 2.05, j / n); for (let k = 0; k < K; k++) y += cos((k + 2) * x * 2.6 + t * 2 + k * k); o.x = x; o.y = -1.05 + y * .045; rgb(o, C.sat, .6); o.s = .012; }], [.5, stars()]],
      hot: { subc: () => [off * d, 1.2, 0], ortho: [1, -.3, 0], cp: [-1.4, -1.05, 0] }, tags: [['all lanes added together', [.7, -1.32, 0], 'small']] };
  },
  frame({ g }) {
    const Y = [1.45, .5, -.45, -1.4], H = .24, W = 1.75, B = (k, n) => [-W + 2 * W * k / n, -W + 2 * W * (k + 1) / n]; let mu = 0;
    const tr = (r, a, c) => line(g, [[a[0], Y[r] - H, 0], [-W, Y[r + 1] + H, 0], [a[1], Y[r] - H, 0], [W, Y[r + 1] + H, 0]], c, .5, true); tr(0, B(3, 10), C.gold); tr(2, B(5, 14), C.blue); const dyn = [0, 1, 2, 3].map(m => { const l = tr(1, B(min(2 ** m - 1, 1 * (m > 0)), 2 ** m), C.up); return l; });
    const row = (r, n, c, pick, c2) => (o, j, N, t, i) => { const m = typeof n === 'function' ? n() : n, k = j % m, b = B(k, m), p = .04 / sqrt(m), u = RA[i], e = RC[i] < .42; o.x = mix(b[0] + p, b[1] - p, e && RB[i] < .5 ? (u < .5 ? 0 : 1) : u); o.y = Y[r] + (e && RB[i] >= .5 ? (RC[i] < .21 ? -1 : 1) : RB[i] * 2 - 1) * H * .9; if (e && RB[i] < .5) o.y = Y[r] + (RB[i] * 4 - 1) * H * .9; o.z = (RC[i] - .5) * .12; const h = frac(t * .22 - (k + u) / m), on = k === pick(); rgb(o, on ? c2 : c, (e ? .85 : .3) * (on ? 1.1 : .75) + .5 * exp(-h * 14)); o.s = .013; };
    return { pt: 1.5, off: { fr: [0, 30], subf: [0, 30], slot: [0, 30], symbol: [0, 34] }, size: [1.95, 1.9], wide: [2.4, 1.8], view: [.1, .1], tick(t, dt, v) { mu = v.mu; dyn.forEach((l, i) => l.visible = i === mu); }, parts: [[2.4, row(0, 10, C.down, () => 3, C.gold)], [2.2, row(1, () => 2 ** mu, C.gold, () => mu ? 1 : 0, C.up)], [2.4, row(2, 14, C.up, () => 5, C.blue)],
      [1.6, (o, j, n, t, i) => { const x = mix(-W, W, j / n), cp = x < -W + .24; o.x = x; o.y = Y[3] + sin((x + W) * 9 - t * 0) * H * .8; o.z = cos((x + W) * 9 + t * 2) * .08; rgb(o, cp ? C.pink : C.blue, .9); o.s = .018; }], [.5, stars()]],
      hot: { fr: [-1.1, Y[0], .1], subf: [.75, Y[1], .1], slot: [-.75, Y[2], .1], symbol: [.7, Y[3], .1] } };
  },
  grid({ g }) {
    const NT = 14, NF = 24, dx = .235, dy = .135, X = k => (k - 6.5) * dx, Yy = f => (f - 11.5) * dy, type = (k, f) => k < 2 ? 1 : k >= 3 && k < 7 && f >= 2 && f < 22 ? 0 : (k === 2 || k === 8 || k === 11) && f % 2 === 0 ? 3 : 2, cs = [C.gold, C.pink, C.down, C.up], hz = [.5, .3, .12, .36];
    box(g, X(8) - dx * .55, Yy(12) - dy * .55, X(13) + dx * .55, Yy(23) + dy * .55, C.sat, .95, .2); box(g, X(12) - dx / 2, Yy(3) - dy / 2, X(12) + dx / 2, Yy(3) + dy / 2, C.blue, 1, .22, .5);
    return { pt: 1.75, size: [1.95, 1.95], wide: [2.4, 2.1], view: [.42, .42], sway: .12, parts: [[9, (o, j, n, t, i) => { const c = j % (NT * NF), k = c % NT, f = floor(c / NT), y = type(k, f), z = hz[y] * (.75 + .25 * sin(t * 1.6 - k * .5)), a = RA[i], b = RB[i], e = RC[i]; o.x = X(k) + (a - .5) * dx * .82; o.y = Yy(f) + (b - .5) * dy * .82; o.z = e < .62 ? z : z * (e - .62) * 2.6; if (e >= .62) { if (a < .5) o.x = X(k) + (b < .5 ? -1 : 1) * dx * .41; else o.y = Yy(f) + (b < .5 ? -1 : 1) * dy * .41; } const s = exp(-frac(t * .28 - k / NT) * 9); rgb(o, cs[y], (e < .62 ? .55 : .28) + .5 * s); o.s = .012; }], [.6, stars()]],
      hot: { ssb: [X(4.5), Yy(12), .5], pdcch: [X(.5), Yy(19), .3], pdsch: [X(12), Yy(9.5), .12], dmrs: [X(8), Yy(4), .36], re: [X(12), Yy(3), .25], rb: [X(11), Yy(22), .22] }, tags: [['time →', [1.1, -1.85, 0], 'small'], ['frequency ↑', [-1.35, 1.82, 0], 'small']] };
  },
  access({ g }) {
    const L = -1.45, R = 1.45, Y = [1.55, .95, .35, -.25, -.85, -1.45]; line(g, [[L, 1.85, 0], [L, -1.8, 0], [R, 1.85, 0], [R, -1.8, 0]], C.mute, .8, true); put(phone(g, .34), L, 2.05, 0); const s = put(satellite(g, .32), R, 2.05, 0);
    const go = (r, up, c, k) => { const a = [up ? L : R, Y[r] + .12, 0], b = [up ? R : L, Y[r] - .16, 0]; line(g, [a, b], c, .35); return flow(a, b, c, { packs: 3, speed: .35, w: .035, s: .02, tail: .12 }); };
    return { size: [1.95, 2.25], wide: [2.3, 2], view: [.12, .06], tick(t) { s.rotation.set(.4, .3, 0); }, parts: [[1, go(0, 0, C.gold)], [1, go(1, 0, C.sat)], [1, ball([L, Y[2], 0], .13, C.blue, .9, .016)], [.5, ring([L, Y[2], 0], .2, C.blue)], [1, go(3, 1, C.up)], [.7, go(4, 0, C.down)], [.7, go(5, 1, C.down)], [.8, curve((u, t) => [mix(L, R, u), Y[2] + (u < .02 ? 0 : 0) - .02, 0, u < .5 ? 0 : 0], C.pink, 0)], [.8, curve((u, t) => [R + .0, mix(Y[3] - .16, Y[5] - .16, u), 0], C.pink, .8)], [1, stars()]],
      hot: { sync: [.3, Y[0], 0], sib19: [-.1, Y[1], 0], gnss: [L + .1, Y[2], 0], prach: [-.1, Y[3], 0], msg: [-.2, Y[4], 0], ta: [R, Y[5] + .1, 0] } };
  },
  harq({ g }) {
    const A = [-1.5, 0, 0], B = [1.5, 0, 0]; let v = { rtt: 26, proc: 16 }; put(satellite(g, .42), -1.55, .02, 0).rotation.set(.4, .5, 0); put(phone(g, .55), 1.6, 0, 0).rotation.y = -.4;
    const S = t => { const per = max(v.proc, v.rtt + 2); return { per, tau: (t * 11) % per }; };
    return { off: { procs: [0, -44], ack: [30, 40], koff: [0, -78] }, size: [2, 1.35], wide: [2.4, 1.3], view: [.1, .25], tick(t, dt, w) { v = w; }, parts: [[6, (o, j, n, t, i) => { const { per, tau } = S(t), k = j % v.proc; let a = tau - k; if (a < 0) a += per; const h = v.rtt / 2, q = RB[i] * TAU, r = .055 * sqrt(RC[i]); if (a < h) { const u = a / h; o.x = mix(A[0] + .3, B[0] - .15, u); o.y = .15 + sin(u * PI) * .6; rgb(o, C.down, .9); } else if (a < h * 2) { const u = a / h - 1; o.x = mix(B[0] - .15, A[0] + .3, u); o.y = -.15 - sin(u * PI) * .5; rgb(o, C.up, .75); } else { o.x = A[0] + .1 + (k % 8) * .085; o.y = -1 - floor(k / 8) * .1; rgb(o, C.mute, .8); } o.x += cos(q) * r; o.y += sin(q) * r; o.z = sin(q * 2) * r; o.s = .018; }],
      [1, curve((u, t) => [mix(-1.2, 1.35, u), .15 + sin(u * PI) * .6, 0], C.down, .25, .009)], [1, curve((u, t) => [mix(-1.2, 1.35, u), -.15 - sin(u * PI) * .5, 0], C.up, .25, .009)], [.8, stars()]],
      hot: { procs: [-.45, .7, 0], ack: [.4, -.62, 0], koff: [1.5, .35, 0] }, tags: [['data →', [0, .98, 0], 'small'], ['← “OK”', [-.4, -.88, 0], 'small']] };
  },
  stack({ g }) {
    const ids = ['nas', 'rrc', 'pdcp', 'rlc', 'mac', 'phy'], cs = [C.pink, C.down, C.gold, C.up, C.blue, C.sat], y = k => 1.4 - k * .5; let m = 0; const s = satellite(g, .46); put(phone(g, .4), -1.35, -1.95, 0);
    const fr = new T.Group(); box(fr, .55, -1.36, 1.95, 1.15, C.gold, .9, .3); g.add(fr);
    const X = [-1.3, 1.25], lift = k => k ? m * .3 : 0;
    return { size: [2.1, 2.2], wide: [2.4, 2], view: [.32, .16], tick(t, dt, v) { m += (v.pay - m) * min(1, dt * 5); fr.position.z = m * .3 - .3; fr.visible = m > .5; s.position.set(mix(0, 1.25, m), mix(-1.62, 1.78, m), .1); s.rotation.set(.4, .4, 0); },
      parts: [[6, (o, j, n, t, i) => { const k = j % 6, r = floor(j / 6) % 2, e = RC[i], w = .55; let a = RA[i] * 2 - 1, b = RB[i] * 2 - 1; if (e < .4) { if (e < .2) a = a > 0 ? 1 : -1; else b = b > 0 ? 1 : -1; } o.x = X[r] + a * w; o.y = y(k) + (e < .4 ? (e * 5 % 1 - .5) * .16 : .08); o.z = b * .32 + (r ? lift(k) : 0); rgb(o, cs[k], (e < .4 ? .7 : .38)); o.s = .012; }],
        [2.4, (o, j, n, t, i) => { const k = j % 6, u = frac(RA[i] * .12 + floor(j / 6) % 3 / 3 + t * (.16 + k * .03)), d = k % 2 ? u : 1 - u; o.x = mix(X[0] + .6, X[1] - .6, d); o.y = y(k) + (RB[i] - .5) * .05 - (1 - m) * (k === 5 ? sin(d * PI) * .3 : 0); o.z = (RC[i] - .5) * .06 + d * lift(k); rgb(o, cs[k], .8 * min(1, u * 8, (1 - u) * 8)); o.s = .014; }], [.8, stars()]],
      hot: Object.fromEntries(ids.map((d, k) => [d, [(k % 2 ? .12 : -.12), y(k) + .02, .1]])), tags: [['Your phone', [X[0], 1.8, 0], 'small'], [v => v.pay ? '' : 'On the ground', [X[1], 1.8, 0], 'small'], [v => v.pay ? 'In orbit' : 'Mirror', [1.25, -1.62, .3], 'small']] };
  },
  handover({ g }) {
    const G = -1.15, per = 9, S = (k, t) => { const u = frac(t / per + k / 2); return [mix(-2.3, 2.3, u), 1.25 - (u - .5) ** 2 * .8, 0, u]; }; let mode = 0, m = 0; const ss = [satellite(g, .42), satellite(g, .42)], cn = [0, 1].flatMap(k => [-1, 0, 1].map(b => ({ k, b, c: cone(g, [0, 1, 0], [0, G, 0], .42, k ? C.up : C.down, .12) }))); put(phone(g, .42), 0, G + .25, .3);
    const foot = (k, b, t) => { const s = S(k, t), mv = s[0] + b * .84, hold = b * .84; return [mix(mv, hold, m), G, 0, mode ? (s[3] > .25 && s[3] < .75 ? 1 : 0) : 1]; };
    return { size: [2.05, 1.7], wide: [2.4, 1.6], view: [.18, .3], tick(t, dt, v) { mode = v.b; m += (mode - m) * min(1, dt * 5); ss.forEach((s, k) => { s.position.set(...S(k, t).slice(0, 3)); s.rotation.set(.35, 0, 0); }); cn.forEach(q => { const f = foot(q.k, q.b, t); aim(q.c, S(q.k, t).slice(0, 3), f); q.c.visible = !!f[3]; }); },
      parts: [[4, (o, j, n, t, i) => { const q = j % 6, k = q % 2, b = floor(q / 2) - 1, f = foot(k, b, t), a = RA[i] * TAU, e = RC[i] < .5, r = .42 * (e ? 1 : sqrt(RB[i])); o.x = f[0] + cos(a) * r; o.y = G + .01; o.z = sin(a) * r; rgb(o, k ? C.up : C.down, f[3] * (e ? .8 : .35)); o.s = .014; }],
        [2, (o, j, n, t, i) => { const N = floor(sqrt(n * 1.6)), x = j % N, z = floor(j / N); o.x = (x / N - .5) * 4.6 + (z % 2) * .03; o.y = G - .02; o.z = (z / (n / N) - .5) * 2.4; const h = abs(sin(o.x * 2.6) * sin(o.z * 2.6)); rgb(o, C.blue, .1 + .3 * (h < .12 ? 1 : .2)); o.s = .012; }], [.9, stars()]],
      hot: { ho: t => S(frac(t / per) < .5 ? 0 : 1, t).slice(0, 3), sweep: t => { const s = S(frac(t / per + .5) > .3 && frac(t / per + .5) < .75 ? 1 : 0, t); return mode ? [-.84, G, 0] : [clamp(s[0] + .4, -1.5, 1.5), G, .1]; }, held: [0, G + .2, .35], track: [1.25, G, .95] } };
  },
  releases({ g }) {
    const n = 6, X = k => -1.6 + k * .64, Y = k => -1.5 + k * .5, cs = [C.blue, C.up, C.gold, C.down, C.pink, C.sat], ids = ['r15', 'r17', 'r18', 'r19', 'r20', 'r21'], yr = ['2017', '2022', '2024', '2025', '2027', '2029'];
    ids.forEach((d, k) => { const h = Y(k) + 1.85, m = new T.Mesh(new T.BoxGeometry(.56, h, .56), new T.MeshStandardMaterial({ color: new T.Color(...cs[k]).multiplyScalar(k > 3 ? .1 : .3), roughness: .6 })); m.position.set(X(k), Y(k) - h / 2, 0); g.add(m); const e = new T.LineSegments(new T.EdgesGeometry(m.geometry), basic(cs[k], 1)); e.material = new T.LineBasicMaterial({ color: new T.Color(...cs[k]), opacity: k > 3 ? .5 : .9, transparent: true }); e.position.copy(m.position); g.add(e); });
    return { size: [2.05, 1.95], wide: [2.5, 1.85], view: [-.4, .32], parts: [[3.2, (o, j, N, t, i) => { const k = j % n, u = frac(RA[i] + t * (.05 + .05 * RB[i])); o.x = X(k) + (RB[i] - .5) * .5; o.y = Y(k) + u * .55; o.z = (RC[i] - .5) * .5; rgb(o, cs[k], .8 * (1 - u) ** 2 * (k > 3 ? .5 : 1)); o.s = .014; }],
      [1.4, (o, j, N, t, i) => { const u = frac(j % 5 / 5 + t * .06 - RA[i] ** 2 * .05) * 5.4, k = floor(u), f = u - k; o.x = X(k) + f * .64; o.y = Y(k) + .1 + step(.35, .65, f) * .5 + sin(f * PI) * .16; o.z = .1 + (RB[i] - .5) * .05; rgb(o, C.sat, .9 * (1 - RA[i])); o.s = .02; }], [1.2, stars()]],
      hot: Object.fromEntries(ids.map((d, k) => [d, [X(k), Y(k) + .06, .28]])), tags: yr.map((y, k) => [y, [X(k), Y(k) - .22, .3], 'num']) };
  },
  payload({ g }) {
    const A = [-1.35, -1.2, 0], D = [1.35, -1.2, 0]; let m = 0; const T0 = 9, s = satellite(g, .62), s2 = satellite(g, .42), chip = new T.Mesh(new T.BoxGeometry(.17, .13, .17), basic(C.down, .95)); g.add(chip); put(phone(g, .55), A[0], A[1] - .1, 0).rotation.y = .4; put(dish(g, .8), D[0], -1.65, 0);
    const S = t => m === 2 ? [mix(-1.25, 1.25, step(.25, .75, frac(t / T0))) - 0, 1.1, 0] : [m === 1 ? -.75 : 0, 1.1, 0], S2 = [1.05, 1.35, -.2];
    return { size: [1.95, 1.85], wide: [2.4, 1.75], view: [.1, .12], tick(t, dt, v) { m = v.pay; const q = S(t); s.position.x += (q[0] - s.position.x) * min(1, dt * 5); s.position.y = q[1]; s.rotation.set(.4, .2, 0); s2.position.set(...S2); s2.rotation.set(.4, -.3, 0); s2.visible = m === 1; chip.visible = m === 1; chip.position.set(s.position.x, 1.22, 0); chip.rotation.y = t; },
      parts: [[4, (o, j, n, t, i) => { const q = [s.position.x, 1.05, 0], a = RB[i] * TAU, w = .06 * sqrt(RC[i]); let u, p, c = C.up, al = .9, noise = 0; if (m === 2) { const f = frac(t / T0), d = RA[i]; if (f < .28) { u = clamp(f / .28 * 2 - d, 0, 1); p = [mix(A[0], q[0], u), mix(A[1], q[1], u)]; } else if (f < .74) p = [q[0] + (RB[i] - .5) * .5, q[1] + .28 + (RC[i] - .5) * .22], c = C.gold; else { u = clamp((f - .74) / .26 * 2 - d, 0, 1); p = [mix(q[0], D[0], u), mix(q[1], D[1], u)]; c = C.blue; al = 1 - step(.9, 1, u) * .8; } }
          else { u = frac(j % 9 / 9 + t * .16 - RA[i] * RA[i] * .05); const L = m === 1 ? 3 : 2, k = floor(u * L), f = u * L - k, pts = m === 1 ? [A, q, S2, D] : [A, q, D]; p = [mix(pts[k][0], pts[k + 1][0], f), mix(pts[k][1], pts[k + 1][1], f)]; noise = m === 0 ? .05 + u * .13 : k === 0 ? .05 + f * .07 : .012; c = m === 0 ? C.up : k ? C.down : C.up; }
          const r = m === 2 ? w * .8 : noise * sqrt(RC[i]); o.x = p[0] + cos(a) * r; o.y = p[1] + sin(a) * r; o.z = sin(a * 2) * r; rgb(o, c, al * (1 - RA[i] * .3)); o.s = .017; }], [1.2, disc([0, -1.68, 0], 2.3, C.land, .35)], [1, stars()]],
      hot: { transparent: t => m === 0 ? S(t) : [-.2, .1, 0], regen: t => m === 1 ? S(t) : [.55, .55, 0], store: t => m === 2 ? [s.position.x, 1.3, 0] : [.9, -.2, 0] } };
  },
  spectrum({ g }) {
    const ids = ['mnoband', 'b_l', 'b_s', 'b_ku', 'b_ka'], f = [.9, 1.6, 2, 12, 28], cs = [C.down, C.blue, C.up, C.gold, C.pink], Y = k => 1.5 - k * .78; ids.forEach((d, k) => line(g, [[-1.9, Y(k), 0], [1.9, Y(k), 0]], cs[k], .25));
    return { size: [1.95, 1.95], wide: [2.4, 1.85], view: [.3, .12], parts: [[8, (o, j, n, t, i) => { const k = j % 5, x = mix(-1.85, 1.85, RA[i]), L = 1.5 / f[k] ** .72, w = x / L * TAU - t * 3.2, h = i % 3, A = .24 - k * .018; o.x = x; o.y = Y(k) + sin(w) * A * (h ? 1 : RB[i]); o.z = cos(w) * A * .8 * (h ? 1 : RB[i]); rgb(o, cs[k], (h ? .85 : .3) * (.55 + .45 * min(1, (1.85 - abs(x)) * 3))); o.s = .015; }], [.8, stars()]],
      hot: Object.fromEntries(ids.map((d, k) => [d, [k % 2 ? .75 : -.75, Y(k), .2]])), tags: ['0.7 to 2.6 GHz', '1.6 GHz', '2 GHz', '12 GHz', '28 GHz'].map((x, k) => [x, [k % 2 ? -1.1 : 1.1, Y(k) - .36, 0], 'small']) };
  },
  permit({ g }) {
    const R = 1.15, spin = sway(100, .4, .12); globe(g, R); const it = [[R * 1.32, C.blue, .35]];
    return { free: true, size: [1.9, 1.9], view: [.1, .3], push: 1.3, parts: [[3, landPart(R, spin, undefined, C.land, .012, .85)],
      [2.6, (o, j, n, t, i) => { const k = j % 9, q = P.satAt((j % 40) * 9 + k * 4, RA[i] * 360 + t * (4 + k * .2), 26 + k * 8.86), r = R * (1.09 + k * .012); o.x = q[0] * r; o.y = q[1] * r; o.z = q[2] * r; rgb(o, C.up, .42); o.s = .009; }],
      [1, (o, j, n, t, i) => { const q = RA[i] * TAU + t * .1, r = R * 1.42 + (RB[i] - .5) * .05; o.x = cos(q) * r; o.y = sin(q) * r * .28; o.z = sin(q) * r * .96; rgb(o, C.blue, .8); o.s = .013; }],
      [.9, (o, j, n, t, i) => { const c = LAUNCHES[j % LAUNCHES.length], a = RA[i] * TAU, r = 4 * (.4 + .6 * frac(t * .5 + j % 7 / 7)), p = turn(ll(c[1] + sin(a) * r, c[2] + cos(a) * r, R * 1.01), spin(t)); o.x = p[0]; o.y = p[1]; o.z = p[2]; rgb(o, C.down, p[2] > 0 ? .8 : 0); o.s = .013; }], [1.1, stars()]],
      hot: { scs: onGlobe(R, 34, 125, spin), mssband: [-R * 1.36, .02, .45], wrc: [R * 1.0, -.36, R * 1.0], permitted: [.45, R * 1.02, .3] } };
  },
  players({ g, port }) {
    const d = { p_starlink: [650, .30, .010, C.down, 53], p_ast: [12, .36, .055, C.up, 53], p_amazon: [24, .42, .02, C.gold, 52], p_skylo: [4, .56, .042, C.blue, 0], p_iridium: [66, .34, .018, C.sat, 86], p_china: [370, .38, .01, C.pink, 60], p_elveo: [9, .32, .02, C.up, 97] }, ids = Object.keys(d);
    const at = port ? [[-.95, 1.5], [.95, 1.5], [-1.2, .1], [0, .25], [1.2, .1], [-.75, -1.2], [.75, -1.2]] : [[-1.9, .75], [-.65, .75], [.65, .75], [1.9, .75], [-1.3, -.85], [0, -.85], [1.3, -.85]]; ids.forEach((k, i) => globe(g, .24, [...at[i], 0]));
    return { size: [1.95, 2.05], wide: [2.7, 1.65], view: [.15, .22], push: 2, parts: [[2.4, (o, j, n, t, i) => { const k = j % 7, L = (floor(j / 7) % LANDN) * 3, p = turn([LAND[L], LAND[L + 1], LAND[L + 2]], t * .15 + k); o.x = at[k][0] + p[0] * .24; o.y = at[k][1] + p[1] * .24; o.z = p[2] * .24; rgb(o, C.land, p[2] > 0 ? .5 : 0); o.s = .007; }],
      [3.4, (o, j, n, t, i) => { const k = j % 7, q = d[ids[k]], m = floor(j / 7), N = q[0], s = m % N, pl = max(1, Math.round(sqrt(N / 1.8))), p = P.satAt(s % pl / pl * 360, floor(s / pl) / Math.ceil(N / pl) * 360 + s % pl * 25 + (k === 3 ? t * 8 : t * 26), q[4]), r = q[1]; const c = m / N < 1 || N < 100 ? 1 : 0; o.x = at[k][0] + p[0] * r; o.y = at[k][1] + p[1] * r; o.z = p[2] * r; rgb(o, q[3], c * min(.95, N * 8 / n * 7 + .12)); o.s = q[2]; if (N === 12) { o.x += (RA[i] - .5) * .07; o.y += (RB[i] - .5) * .07; o.s = .014; } }], [.9, stars()]],
      hot: Object.fromEntries(ids.map((k, i) => [k, [at[i][0], at[i][1] - .4, .1]])) };
  },
  growth({ g, port }) {
    const X = lon => ((lon + 180 + 0) % 360 - 180) / 180 * 1.95, Y = lat => lat / 90 * 1.12 - .08, M = new Float32Array(LANDN * 2); for (let k = 0; k < LANDN; k++) { M[k * 2] = X(Math.atan2(LAND[k * 3], LAND[k * 3 + 2]) / rad); M[k * 2 + 1] = Y(Math.asin(LAND[k * 3 + 1]) / rad); } let v = { mon: 24 };
    return { size: [2.02, 1.15], wide: [2.15, 1.2], view: [0, -.42], tick(t, dt, w) { v = w; }, parts: [[5, (o, j, n, t, i) => { const k = j % LANDN; o.x = M[k * 2]; o.y = M[k * 2 + 1]; rgb(o, C.land, o.y < -.82 ? 0 : .42); o.s = .011; }],
      [3, (o, j, n, t, i) => { const c = LAUNCHES[j % LAUNCHES.length], on = c[3] <= v.mon, h = RB[i], a = RA[i] * TAU, k = i % 3; if (k) { o.x = X(c[2]) + cos(a) * .012; o.y = Y(c[1]) + sin(a) * .012; o.z = h * (.16 + (24 - c[3]) * .018) * (on ? 1 : .02); rgb(o, C.down, on ? .9 * (1 - h * .6) : .1); } else { const r = .02 + frac(t * .4 + c[3] / 9) * .13; o.x = X(c[2]) + cos(a) * r; o.y = Y(c[1]) + sin(a) * r; rgb(o, C.gold, on ? .8 * (1 - r / .16) : 0); } o.s = .013; }],
      [.4, (o, j, n, t, i) => { const a = RA[i] * TAU, r = .015 + .02 * RB[i]; o.x = X(80.7) + cos(a) * r; o.y = Y(7.6) + sin(a) * r; o.z = .02; rgb(o, C.gold, .8); o.s = .011; }], [.7, stars()]],
      hot: { o_first: [X(174), Y(-41), .1], o_lk: [X(80.7), Y(7.6), .02], o_live: [X(-98), Y(39), .2], money: [X(-52), Y(-10), .1] } };
  },
  limits({ g }) {
    const S = [0, 1.55, 0], G = -1.15; let u = 40, cap = 3; put(satellite(g, .6), ...S).rotation.set(.4, .3, 0); cone(g, S, [0, G, 0], 1.35, C.down, .14); put(tower(g, .42), 1.62, G - .02, .35);
    const man = k => { const q = k * 2.39996, r = sqrt((k + .5) / u) * 1.25; return [cos(q) * r, G, sin(q) * r]; };
    return { size: [1.95, 1.9], wide: [2.4, 1.8], view: [.15, .3], tick(t, dt, v) { u = v.u; cap = v.cap; }, parts: [[4.6, (o, j, n, t, i) => { const p = man(j % u), q = frac(RA[i] + t * .3), s = q * q * .3 + q * .7; o.x = mix(S[0], p[0], s); o.y = mix(S[1], p[1], s); o.z = mix(0, p[2], s); rgb(o, C.down, (cap > 9 ? .95 : .4) * (u < 40 ? .8 : 1) * min(1, q * 6)); o.s = cap > 9 ? .018 : .012; }],
      [1.5, (o, j, n, t, i) => { const p = man(j % u), a = RA[i] * TAU, r = .03 * RB[i]; o.x = p[0] + cos(a) * r; o.y = G + .02 + RC[i] * .06; o.z = p[2] + sin(a) * r; rgb(o, C.sat, .8); o.s = .014; }], [.8, ring([0, 0, 0], 0, C.down, 0)], [.8, (o, j, n, t, i) => { const q = j / n * TAU; o.x = cos(q) * 1.35; o.y = G; o.z = sin(q) * 1.35; rgb(o, C.down, .8); o.s = .014; }],
      [.7, (o, j, n, t, i) => { const c = j % 7, a = RA[i] * TAU, e = c ? .15 : 0, h = c / 6 * TAU; o.x = 1.62 + cos(h) * e + cos(a) * .07; o.y = G; o.z = .35 + sin(h) * e + sin(a) * .07; rgb(o, C.up, .8); o.s = .01; }], [.9, stars()]],
      hot: { capacity: [0, .5, .1], cells: [1.62, G + .3, .35], reuse: [-.8, G, .9], voice: () => { const p = man(min(u - 1, 3)); return [p[0], p[1] + .1, p[2]]; } } };
  },
  roadmap({ g }) {
    const n = 9, pt = u => [sin(u * PI * 2.6 + .4) * 1.0, -1.85 + u * 3.75, cos(u * PI * 2.6 + .4) * .55], cs = [C.blue, C.up, C.down, C.gold, C.pink, C.up, C.down, C.blue, C.gold], N = k => pt(k / (n - 1));
    line(g, Array.from({ length: 120 }, (_, i) => pt(i / 119)), C.sat, .35);
    return { size: [1.75, 2.15], wide: [2.4, 2.05], view: [.1, .1], sway: .15, parts: [[3.6, (o, j, m, t, i) => { const k = j % n, p = N(k), plan = k > 4, a = RA[i] * TAU, b = Math.acos(2 * RB[i] - 1), r = plan ? .13 : .12 * Math.cbrt(RC[i]); if (plan) { const q = a + t; o.x = p[0] + cos(q) * r; o.y = p[1] + sin(q) * r; o.z = p[2]; } else { o.x = p[0] + sin(b) * cos(a + t) * r; o.y = p[1] + cos(b) * r; o.z = p[2] + sin(b) * sin(a + t) * r; } rgb(o, cs[k], plan ? .6 : .85); o.s = .015; }],
      [3, (o, j, m, t, i) => { const u = frac(RA[i] + t * .03), p = pt(u), a = RB[i] * TAU, r = .05 * RC[i]; o.x = p[0] + cos(a) * r; o.y = p[1] + sin(a) * r; o.z = p[2] + sin(a * 2) * r; rgb(o, u < .56 ? C.down : C.blue, u < .56 ? .6 : .3); o.s = .012; }], [1.2, stars()]],
      hot: Object.fromEntries(Array.from({ length: n }, (_, k) => ['m' + (2022 + k), N(k)])) };
  },
  sixg({ g }) {
    const L = [-1.45, -.45, .55, 1.55], W = [1.75, 1.45, 1.3, .9], cs = [C.land, C.gold, C.down, C.blue], node = (k, j) => { const N = [9, 4, 6, 2][k], a = j / N * TAU + k; return [cos(a) * W[k] * .62, L[k], sin(a) * W[k] * .45]; };
    [0, 3, 6].forEach(j => put(tower(g, .3), ...node(0, j))); const sats = [0, 1, 2, 3, 4, 5].map(() => satellite(g, .2)), geo = [0, 1].map(j => put(satellite(g, .3), ...node(3, j))); put(phone(g, .5), .1, L[0] + .22, .75);
    const mv = (j, t) => { const a = j / 6 * TAU + t * .25; return [cos(a) * W[2] * .75, L[2], sin(a) * W[2] * .5]; };
    const link = (j, t) => { const k = j % 12; if (k < 4) return [[.1, L[0] + .4, .75], mv(k, t)]; if (k < 7) return [mv(k - 4, t), mv(k - 3, t)]; if (k < 9) return [node(1, k - 7), mv(k - 5, t)]; if (k < 11) return [mv(k - 9, t), node(3, k - 9)]; return [[.1, L[0] + .4, .75], node(0, 0)]; };
    return { size: [1.95, 2], wide: [2.4, 1.9], view: [.3, .28], sway: .16, tick(t) { sats.forEach((s, j) => s.position.set(...mv(j, t))); }, parts: [[3.4, (o, j, n, t, i) => { const k = j % 4, m = floor(j / 4), q = m * 2.39996, r = sqrt((m + .5) / (n / 4)) * W[k]; o.x = cos(q) * r; o.y = L[k] + sin(r * 5 - t * 1.5) * .02; o.z = sin(q) * r * .7; rgb(o, cs[k], .4 * (1 - r / W[k] * .6)); o.s = .012; }],
      [3.2, (o, j, n, t, i) => { const [a, b] = link(j, t), k = j % 12, u = frac(floor(j / 12) % 4 / 4 + t * .35 - RA[i] ** 2 * .08), w = .018; o.x = mix(a[0], b[0], u) + (RB[i] - .5) * w; o.y = mix(a[1], b[1], u) + (RC[i] - .5) * w; o.z = mix(a[2], b[2], u); rgb(o, k < 4 ? C.up : k < 7 ? C.pink : k === 11 ? C.up : C.sat, .85 * (1 - RA[i] * .6)); o.s = .014; }],
      [.6, (o, j, n, t, i) => { const p = node(1, j % 4), a = RA[i] * TAU; o.x = p[0] + cos(a) * .1; o.y = p[1] + (RB[i] - .5) * .03; o.z = p[2] + sin(a) * .03; rgb(o, C.gold, .9); o.s = .014; }], [1, stars()]],
      hot: { unified: [.1, L[0] + .3, .8], coverage19: [-.9, L[1] - .15, .3], nrntn: t => [.75, L[2], .5], iotntn: [-.35, L[3], .3] }, tags: [['Ground', [1.55, L[0] - .12, 0], 'small'], ['Stratosphere', [1.3, L[1] - .12, 0], 'small'], ['Low orbit', [-1.35, L[2] + .02, 0], 'small'], ['High orbit', [1.1, L[3], 0], 'small']] };
  },
};

/* ---------- The mind map: chapters, stages and parts as one constellation ---------- */
export function mapScene(CH, ST, focus) {
  const deg = a => a * TAU, chAt = {}, stAt = {}, tpAt = {}, col = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
  CH.forEach((c, i) => { const a = deg(i / CH.length) - .5; chAt[c.id] = [sin(a) * 1.2, cos(a) * 1.5, (i % 2 ? -.35 : .35)]; const mine = ST.filter(s => s.ch === c.id); mine.forEach((s, k) => { const q = deg(k / mine.length) + a, w = .5; stAt[s.id] = [chAt[c.id][0] + sin(q) * w, chAt[c.id][1] + cos(q) * w, chAt[c.id][2] + (k % 2 ? .12 : -.12)]; s.topics.forEach((x, m) => { const e = deg(m / s.topics.length) + q, r = .155; tpAt[x.id] = [stAt[s.id][0] + sin(e) * r, stAt[s.id][1] + cos(e) * r, stAt[s.id][2] + (m % 2 ? .04 : -.04)]; }); }); });
  const ch = CH.find(c => c.id === focus), st = ST.find(s => s.id === focus), O = [0, 0, 0], at = id => tpAt[id] || stAt[id] || chAt[id];
  const tree = [], cross = []; CH.forEach(c => { const k = col(c.c); tree.push([O, chAt[c.id], k, .9]); ST.filter(s => s.ch === c.id).forEach(s => { tree.push([chAt[c.id], stAt[s.id], k, .7]); s.topics.forEach(x => { tree.push([stAt[s.id], tpAt[x.id], k, .55]); x.rel.forEach(r => { const o = ST.find(q => q.id === r || q.topics.some(y => y.id === r)); if (o !== s && (st ? s === st : ch ? s.ch === ch.id && o.ch !== s.ch : o.ch !== s.ch)) cross.push([tpAt[x.id], at(r), k]); }); }); }); });
  const mine = s => st ? s === st : !ch || s.ch === ch.id, nodes = [[O, C.sat, .13, 5], ...CH.map(c => [chAt[c.id], col(c.c), .085, 4]), ...ST.map(s => [stAt[s.id], col(CH.find(c => c.id === s.ch).c), .034, 1.2, mine(s) ? .85 : .2]), ...ST.flatMap(s => s.topics.map(x => [tpAt[x.id], C[x.c], .011, .3, mine(s) ? .85 : .2]))], bag = nodes.flatMap((n, i) => Array(Math.round(n[3] * 10)).fill(i));
  return ({ g }) => { line(g, tree.flatMap(l => [l[0], l[1]]), C.sat, .13, true);
    return { free: true, size: st ? [.33, .33] : ch ? [.86, .86] : [1.8, 2.05], wide: st ? [.36, .3] : ch ? [1, .8] : [2.5, 2.1], look: st ? stAt[st.id] : ch ? chAt[ch.id] : O, view: [0, 0], sway: st || ch ? .12 : .22, push: 1.25, near: .7, pt: st ? .5 : ch ? .85 : 1.3,
      parts: [[4, (o, j, n, t, i) => { const k = nodes[bag[(j * 7919) % bag.length]], q = RA[i] * TAU + t * .5, b = Math.acos(2 * RB[i] - 1), r = k[2] * Math.cbrt(RC[i]); o.x = k[0][0] + sin(b) * cos(q) * r; o.y = k[0][1] + cos(b) * r; o.z = k[0][2] + sin(b) * sin(q) * r; rgb(o, k[1], k[4] ?? (ch || st ? .3 : .85)); o.s = k[2] > .03 ? .012 : .006; }],
        [2, (o, j, n, t, i) => { const l = tree[j % tree.length], u = frac(RA[i] + t * .12); o.x = mix(l[0][0], l[1][0], u); o.y = mix(l[0][1], l[1][1], u); o.z = mix(l[0][2], l[1][2], u); rgb(o, l[2], l[3] * .6 * sin(u * PI)); o.s = .006; }],
        [2.4, (o, j, n, t, i) => { const l = cross[j % cross.length]; if (!l) { o.a = 0; return; } const u = frac(RA[i] + t * .1), b = .35 * sin(u * PI); o.x = mix(l[0][0], l[1][0], u) * (1 - b * .4); o.y = mix(l[0][1], l[1][1], u) * (1 - b * .4); o.z = mix(l[0][2], l[1][2], u) + b; rgb(o, l[2], (st ? .6 : ch ? .28 : .22) * sin(u * PI)); o.s = .007; }], [1, stars()]],
      hot: { ...chAt, ...stAt, ...tpAt, home: O } }; };
}
