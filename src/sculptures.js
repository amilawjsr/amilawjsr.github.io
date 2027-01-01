/* One artwork for every craft, chapter and project. Each is a list of [share of particles, how to place one].
   The whole number of a kind is its way of moving, the fraction is its phase or strength:
   0 rests, 1 carries a pulse of light, 2 turns, 3 rises, 4 falls, 5 ripples outward, 6 beats with the music, 7 flies.
   Below zero it moves like water. */
import { TAU, R, G, hex, mix, ramp, pal, fill, out, string, electric, magnetic, front } from './clay.js';
import { body, sign } from './glyphs.js';
const { sin, cos, sqrt, abs, floor, pow, exp, PI, max, min, hypot } = Math;
const pick = (a) => a[floor(R() * a.length)], F = (v) => max(0, min(0.998, v)), wrap = (v) => F(v - floor(v));
const ball = () => { const a = R() * TAU, u = R() * 2 - 1, s = sqrt(1 - u * u); return [cos(a) * s, u, sin(a) * s]; };
const at = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const bend = (a, m, b, t) => at(at(a, m, t), at(m, b, t), t);
const WARM = hex('#ffdca0'), WHITE = hex('#fff6e6');
const mixture = (list) => { let s = 0; const cum = list.map(([w]) => (s += w)); return (n) => fill(n, () => { const q = R() * s; return list[cum.findIndex((c) => q <= c)][1](); }, 0.05); };
const glow = (x, y, z, r, col, b = 0.8, k = 6.05) => () => { const v = ball(), m = abs(G()) * r; return out(x + v[0] * m, y + v[1] * m, z + v[2] * m, k, col, b, 0.2 + R() * 0.4); };
const sea = (P, y, amp = 0.8, r = 5) => () => { const a = R() * TAU, m = sqrt(R()) * r; return out(cos(a) * m, y, sin(a) * m, -amp, ramp(P, 0.1 + R() * 0.5), 0.4 * exp(-m * 0.25), R() * 0.35); };
const noise = (x, z) => sin(x * 1.7 + sin(z * 1.3) * 1.4) * 0.5 + sin(z * 2.3 + sin(x * 1.9) * 1.2) * 0.3 + sin(x * 4.3 + z * 3.7) * 0.14 + sin(x * 8.1 - z * 7.3) * 0.06;

/* A straight or hanging string between two points. `sag` lets it hang or rise */
const cord = (a, b, sag, mode, col, b0 = 0.6, size = 0.16) => () => { const f = R(), p = at(a, b, f); return out(p[0], p[1] + sin(f * PI) * sag, p[2], string(mode, f), col, b0, size); };
/* Edges of a box: middle, half sizes */
const crate = (x, y, z, a, b, c, w = 0.005) => { const e = [R() * 2 - 1, R() * 2 - 1, R() * 2 - 1], k = floor(R() * 3); for (let i = 0; i < 3; i++) if (i !== k) e[i] = R() < 0.5 ? -1 : 1; return [x + e[0] * a + G() * w, y + e[1] * b + G() * w, z + e[2] * c + G() * w]; };
const any = (list) => () => pick(list)();

const ART = {};
/* ---------- Signal ---------- */
ART['transport'] = [['#082a52', '#1668c0', '#54d6ff', '#eafcff'], (P) => {
  const seg = [], ends = [];
  (function grow(p, a, b, len, k, s) { const e = [p[0] + cos(a) * cos(b) * len, p[1] + sin(a) * len, p[2] + cos(a) * sin(b) * len]; seg.push([p, e, s, k]); if (!k) { ends.push(e); return; } const m = k > 5 ? 3 : 2; for (let i = 0; i < m; i++) grow(e, a * 0.55 + (i - (m - 1) / 2) * 0.62 + G() * 0.1, b * 0.55 + (R() - 0.5) * 1.1, len * 0.84, k - 1, s + 1); })([-2.45, 0.2, 0], 0, 0, 0.98, 7, 0);
  const level = Array.from({ length: 8 }, (_, s) => seg.filter((g) => g[2] === s));
  return [[8, () => { const [a, b, s, k] = pick(level[floor(pow(R(), 0.6) * 8)]), t = R(), p = at(a, b, t), w = 0.005 + k * 0.006; return out(p[0] + G() * w, p[1] + G() * w, p[2] + G() * w, 1 + F((s + t) / 8.1), ramp(P, 0.35 + s * 0.08), 0.5, 0.1 + k * 0.04); }],
    [1.2, () => { const e = pick(ends); return out(e[0] + G() * 0.03, e[1] + G() * 0.03, e[2] + G() * 0.03, 6.1, P[3], 0.6, R() * 0.5); }]];
}, { cam: [0.1, 0.1, 6.6, 0.2, 0.3], fig: { x: -2.1, y: -1.35, to: [-2.2, 0.05, 0] } }];
ART['proof'] = [['#0a2350', '#2a6cf0', '#5ff0e0', '#ffffff'], (P) => [[1, () => {
  const u = R(), a = u * TAU * 11, d = exp(-u * 1.25), w = 0.008;
  return out(1.95 * sin(a * 2 + 0.6) * d + G() * w, 0.15 + 1.35 * sin(a * 3.01) * d + G() * w, 1.3 * sin(a * 1.997 + 1.9) * d + G() * w, 1 + wrap(u * 3), ramp(P, 0.25 + u * 0.7), 0.4 + u * 0.3, R() * 0.3);
}]], { cam: [0.4, 0.15, 6.4, 0.2, 0.7] }];
ART['fabric'] = [['#102a5c', '#2f7fd0', '#7fe0e8', '#ffe0a8'], (P) => [[1, () => {
  const i = floor(R() * 34), warp = R() < 0.5, u = R() * 2 - 1, v = (i + 0.5) / 17 - 1, up = sin(u * PI * 17 + (i % 2) * PI) * 0.05, gold = i % 11 === 5;
  const x = (warp ? v : u) * 2.3, z = (warp ? u : v) * 1.9;
  return out(x + G() * 0.006, (warp ? up : -up) + G() * 0.006, z + G() * 0.006, -0.98, gold ? P[3] : ramp(P, warp ? 0.35 : 0.6), gold ? 0.85 : 0.42, gold ? 0.35 : 0.12);
}]], { cam: [0.6, 0.62, 6.4, 0.2, 0.25], fig: { to: [-0.9, -0.25, 0.4] } }];
ART['trust'] = [['#06203a', '#1d6ea8', '#74d8ff', '#ffe2ac'], (P) => [
  [5, () => { const i = floor(R() * 22), h = R() * PI / 2, a = i / 22 * TAU + (R() < 0.5 ? h : -h) * 1.4, r = 1.75; return out(cos(a) * cos(h) * r, -1 + sin(h) * r, sin(a) * cos(h) * r, 1 + wrap(h / PI * 2), ramp(P, 0.45 + h * 0.2), 0.5, 0.15); }],
  [3, () => { const a = R() * TAU, m = sqrt(R()) * 2.7, dome = m < 1.75 ? -1 + sqrt(3.06 - m * m) : -1; return out(cos(a) * m, 2.3, sin(a) * m, 4 + F((2.3 - dome) / 4), P[2], 0.42, 0.12 + R() * 0.15); }],
  [1, glow(0, -0.72, 0, 0.13, P[3], 0.9)], [0.6, () => { const a = R() * TAU, m = abs(G()) * 0.6; return out(cos(a) * m, -1, sin(a) * m, 0, P[3], 0.4 * exp(-m), 0.2); }]],
{ cam: [0.2, 0.2, 6.4, 0.16, 0.4], fig: { x: -0.32, y: -1.02, s: 0.42, to: [0, -0.7, 0] } }];
ART['telco-cloud'] = [['#0b2244', '#3c78b8', '#a8dcff', '#ffffff'], (P) => {
  const puff = Array.from({ length: 16 }, (_, i) => { const a = i / 16 * TAU, m = i < 4 ? 0.3 : 1.15; return [cos(a) * m * 1.35, 0.95 + (i < 4 ? 0.35 : 0) + G() * 0.09, sin(a) * m * 0.5, i < 4 ? 0.62 : 0.42 + R() * 0.16]; });
  return [[6, () => { const c = pick(puff), v = ball(), m = c[3] * (0.9 + R() * 0.12); if (v[1] < -0.3) v[1] = -0.3; const l = 0.5 + v[1] * 0.5; return out(c[0] + v[0] * m, c[1] + v[1] * m, c[2] + v[2] * m, 0.5, ramp(P, 0.2 + l * 0.75), 0.16 + l * 0.5, R() * 0.3); }],
    [3, () => { const c = pick(puff); return out(c[0] + G() * 0.22, c[1] - 0.15, c[2] + G() * 0.22, 4 + 0.5, P[2], 0.6, 0.12); }],
    [2, () => { const a = R() * TAU; return out(cos(a) * 2.4, -1.2, sin(a) * 2.4, 5 + floor(R() * 5) / 5, P[1], 0.8, 0.2); }], [1.5, sea(P, -1.2, 0.2, 3)]];
}, { cam: [0.2, 0.2, 6.5, 0.16, 0.3] }];
ART['conductor'] = [['#1a1650', '#3a5fe0', '#62e4e8', '#ffd08a'], (P) => [[1, () => {
  const row = floor(R() * 6), r = 0.95 + row * 0.42, c = 14 + row * 7, i = floor(R() * c), a = PI * (0.04 + 0.92 * (i + 0.5) / c), h = (0.65 + row * 0.26) * (0.7 + 0.3 * sin(a * 3 + row)), u = R();
  return out(cos(a) * r + G() * 0.006, -1.15 + row * 0.12 + u * h, -sin(a) * r + 0.9 + G() * 0.006, u > 0.97 ? 6.15 : 1 + wrap(a / PI + row * 0.16), ramp(P, 0.3 + row * 0.13), u > 0.97 ? 0.95 : 0.5, u > 0.97 ? 0.6 : 0.14);
}]], { cam: [0, 0.3, 6.2, 0.2, 0.18], fig: { x: 0, y: -1.42, z: 0.9, s: 0.5, to: [0.55, 0.1, 0] } }];
ART['light'] = [['#081c3c', '#2456a0', '#60b8ff', '#ffc874'], (P) => {
  const star = [0, 1.75, 0], H = Array.from({ length: 22 }, (_, i) => { const a = i * 2.4, m = 0.55 + sqrt(i / 22) * 1.9; return [cos(a) * m, -1.1, sin(a) * m, 0.13 + R() * 0.07]; });
  return [[4, () => { const h = pick(H), t = R(), p = bend(star, [h[0] * 0.75, 0.9, h[2] * 0.75], [h[0], h[1] + h[3] * 1.8, h[2]], t); return out(...p, 1 + F(t * 0.99), P[2], 0.5, 0.12); }],
    [4, () => { const [x, y, z, s] = pick(H), e = floor(R() * 3), u = R() * 2 - 1, a = R() < 0.5 ? -1 : 1, b = R() < 0.5 ? -1 : 1; if (R() < 0.35) { const t = R(); return out(x + a * s * (1 - t), y + s + t * s * 0.8, z + (R() < 0.5 ? b * s : u * s), 0, P[3], 0.4, 0.12); } const q = [[u * s, a * s * 0.5 + s * 0.5, b * s], [a * s, u * s * 0.5 + s * 0.5, b * s], [a * s, b * s * 0.5 + s * 0.5, u * s]][e]; return out(x + q[0], y + q[1], z + q[2], 0, P[3], 0.4, 0.12); }],
    [1.2, () => { const h = pick(H); return out(h[0] + G() * 0.03, h[1] + 0.09 + G() * 0.03, h[2] + G() * 0.03, 6.1, WARM, 0.8, 0.5); }], [0.7, glow(...star, 0.07, WHITE)], [2, sea(P, -1.12, 0.06, 3.4)]];
}, { cam: [0.3, 0.36, 6.4, 0.16, 0.5], fig: { to: [-0.02, 1.72, 0] } }];
/* ---------- Season ---------- */
ART['identity'] = [['#5a1a0c', '#d0491a', '#ffa848', '#fff0cc'], (P) => [[1, () => {
  const i = floor(sqrt(R()) * 24), r = (i + 0.6) / 24, a = R() * TAU, m = r + 0.045 * sin(a * 2 + r * 7) + 0.02 * sin(a * 5 + i) * r, x = cos(a) * m * 1.15 + 0.12 * (1 - r) * sin(a * 0.5), y = sin(a) * m * 1.62;
  const gap = sin(a * 3 + i * 1.9) + sin(a * 7 + i * 4.1) > 1.35;
  return out(x + G() * 0.008, y + 0.2 + G() * 0.008, 0.45 * (1 - r * r) + G() * 0.01, 1 + wrap((y + 1.7) / 6.8), ramp(P, 0.3 + (1 - r) * 0.5), gap ? 0.05 : 0.62, R() * 0.25);
}]], { cam: [0.1, 0.02, 6.4, 0.16, 0.35], fig: { to: [-0.8, -0.3, 0.2] } }];
ART['listening'] = [['#6a2c0c', '#d9822a', '#ffd488', '#fffaf0'], (P) => {
  const c = [-0.25, 0.65, 0], S = Array.from({ length: 170 }, ball).filter((v) => v[0] < 0.55 || R() < 0.35), loose = Array.from({ length: 20 }, () => [0.7 + R() * 1.8, 0.3 + R() * 1.4, G() * 0.6]);
  const tuft = (p, d, s, k) => { const v = ball(), t = R(); return out(p[0] + (d[0] * 0.5 + v[0]) * t * s, p[1] + (d[1] * 0.5 + v[1]) * t * s, p[2] + (d[2] * 0.5 + v[2]) * t * s, k, ramp(P, 0.55 + t * 0.45), 0.5, 0.1); };
  return [[6, () => { const d = pick(S), p = d.map((v, i) => c[i] + v * 0.85); return tuft(p, d, 0.22, 0.6); }], [2, () => { const d = pick(S), t = R(); return out(c[0] + d[0] * t * 0.85, c[1] + d[1] * t * 0.85, c[2] + d[2] * t * 0.85, 1 + F(t), P[1], 0.45, 0.1); }],
    [1, () => { const t = R(), p = bend([-0.6, -1.7, 0], [-0.1, -0.6, 0], c, t); return out(p[0] + G() * 0.014, p[1], p[2] + G() * 0.014, 1 + F(t), P[1], 0.6, 0.2); }], [0.4, glow(...c, 0.07, P[1])],
    [2.2, () => tuft(pick(loose), [0.3, 1, 0], 0.2, 3.12)]];
}, { cam: [0, 0.05, 6.2, 0.14, 0.3], fig: { x: -1.7, to: [-0.5, -1.2, 0] } }];
ART['recall'] = [['#4a1c0a', '#b8621e', '#ffcf80', '#fff8e4'], (P) => {
  const leaf = (s, x) => -0.75 + 0.42 * sin(pow(x, 0.62) * PI * 0.92) * (1 - x * 0.35) + s * 0.03;
  return [[7, () => { const side = R() < 0.5 ? -1 : 1, x = R(), z = R() * 2 - 1, layer = floor(R() * R() * 5), row = floor((z + 1) * 11), ink = layer === 0 && abs(z) < 0.86 && x > 0.12 && x < 0.9 && row % 2 && sin(x * 43 + row * 7) > -0.55; return out(side * x * 1.75, leaf(-layer, x), z * 1.12, 0.3, ink ? P[3] : ramp(P, 0.2 + x * 0.2), ink ? 0.85 : 0.17, ink ? 0.2 : 0.12); }],
    [2.4, () => { const a = R() * TAU, m = abs(G()) * 0.4; return out(cos(a) * m * 1.5, -0.6, sin(a) * m, 3.6, ramp(P, 0.6 + R() * 0.4), 0.75, 0.2 + R() * 0.4); }],
    [1.4, () => { const t = R(), a = floor(R() * 3) * TAU / 3 + t * 7, m = 0.1 + t * 0.75; return out(cos(a) * m, -0.6 + t * 2.4, sin(a) * m, 1 + F(t), P[2], 0.5 * (1.1 - t), 0.2); }]];
}, { cam: [0.25, 0.42, 6.2, 0.14, 0.4], fig: { to: [-0.3, -0.45, 0.2] } }];
/* ---------- Mind ---------- */
ART['context'] = [['#04302c', '#0c8a70', '#6cf0c0', '#ffe6b0'], (P) => {
  const book = Array.from({ length: 1080 }, () => [0.55 + R() * 0.45, R(), R() < 0.05]);
  return [[8, () => { const a = floor(R() * 90), s = floor(R() * 12), [h, c, lit] = book[s * 90 + a], g = (a + 0.12 + R() * 0.76) / 90 * TAU + s * 0.3, r = 1.5 - s * 0.045; return out(cos(g) * r, -1.45 + s * 0.27 + R() * h * 0.22, sin(g) * r, lit ? 6.02 : 0, lit ? P[3] : ramp(P, 0.15 + c * 0.6), lit ? 0.9 : 0.34 + c * 0.2, lit ? 0.4 : 0.14); }],
    [2, () => { const s = floor(R() * 13), a = R() * TAU, r = 1.56 - s * 0.045; return out(cos(a) * r, -1.48 + s * 0.27, sin(a) * r, 1 + wrap(a / TAU), P[2], 0.6, 0.12); }],
    [1.4, () => { const m = abs(G()) * 0.16, a = R() * TAU; return out(cos(a) * m, -1.4, sin(a) * m, 3.85, P[3], 0.75, R() * 0.5); }]];
}, { cam: [0.2, 0.34, 6.5, 0.16, 0.8], fig: { to: [-0.1, -1, 0] } }];
ART['evolution'] = [['#053a3e', '#10a088', '#8cf8d0', '#ff9ad0'], (P) => [
  [5, () => { const t = R() * 2 - 1, s = R() < 0.5 ? 0 : PI, a = t * 6.2 + s; return out(cos(a) * 0.72 + G() * 0.035, 0.2 + t * 1.75, sin(a) * 0.72 + G() * 0.035, 2.3, s ? P[2] : P[3], 0.6, R() * 0.35); }],
  [3, () => { const i = floor(R() * 40) / 40, t = i * 2 - 1, a = t * 6.2, u = R() * 2 - 1; return out(cos(a) * 0.72 * u, 0.2 + t * 1.75, sin(a) * 0.72 * u, 2.3, u > 0 ? P[2] : P[3], abs(u) < 0.06 ? 0.9 : 0.4, 0.14); }],
  [1.6, () => { const a = R() * TAU, m = 1 + R() * 0.9; return out(cos(a) * m, -1.5, sin(a) * m, 3.8, P[2], 0.4, R() * 0.3); }]],
{ cam: [0, 0.12, 6.4, 0.16, 0.2], fig: { to: [-0.35, -1.1, 0] } }];
ART['gateway'] = [['#06323c', '#1492a0', '#80f4d8', '#ffe8b8'], (P) => {
  const C = pal('#ff7eb0', '#ffb45c', '#6ec8ff', '#a58cff', '#7cf0a4', '#ff8a6a', '#5ce8e0'), S = Array.from({ length: 21 }, (_, i) => [-3.4, 0.2 + sin(i * 2.4) * (0.5 + (i % 5) * 0.33), cos(i * 2.4) * (0.5 + (i % 5) * 0.33), C[i % 7]]);
  return [[4, () => { const a = R() * TAU, b = R() * TAU, r = 1.42 + cos(b) * 0.075; return out(sin(b) * 0.075, 0.2 + sin(a) * r, cos(a) * r, 1 + wrap(a / TAU), ramp(P, 0.5 + 0.3 * cos(b)), 0.55, 0.2); }],
    [1.4, () => { const a = R() * TAU, m = sqrt(R()) * 1.35; return out(G() * 0.02, 0.2 + sin(a) * m, cos(a) * m, 0.5, P[1], 0.22, 0.12); }],
    [4.6, () => { const s = pick(S), t = R(), p = bend(s.slice(0, 3), [-1.2, 0.2 + (s[1] - 0.2) * 0.75, s[2] * 0.75], [0, 0.2, 0], t); return out(p[0] + G() * 0.008, p[1] + G() * 0.012, p[2] + G() * 0.012, 1 + F(t), s[3], 0.55, 0.18); }],
    [2, () => { const t = R(), w = 0.05; return out(t * 3.6, 0.2 + G() * w, G() * w, 1 + F(t), WHITE, 0.6, R() * 0.4); }]];
}, { cam: [-0.75, 0.12, 6.5, 0.16, 0.3], fig: { to: [-0.55, -0.6, 0.6] } }];
ART['flow'] = [['#043838', '#0ea07a', '#5cf0e0', '#ffffff'], (P) => [[1, () => {
  const a = R() * TAU, d = 1 + sin(a) * sin(a), v = (R() * 2 - 1), lane = floor((v + 1) * 5.5), w = 0.27 * v, tw = a / 2;
  return out(2.35 * cos(a) / d + sin(a) * w * 0.5 * cos(tw), 0.2 + 2.6 * sin(a) * cos(a) / d + w * cos(tw), 0.55 * sin(a) + w * sin(tw), 1 + wrap(a / TAU + lane * 0.09), ramp(P, 0.3 + lane * 0.055), abs(v) > 0.95 ? 0.8 : 0.36, abs(v) > 0.95 ? 0.2 : R() * 0.3);
}]], { cam: [0.2, 0.2, 6.4, 0.18, 0.5] }];
/* ---------- Together ---------- */
ART['finops'] = [['#0a3a2c', '#1f9a68', '#8af0c0', '#ffd890'], (P) => { // what is used and what it is worth, in balance
  const L = [-1.5, -0.42], T = [1.5, -0.42], pan = (c) => () => { const a = R() * TAU, m = R() < 0.4 ? 1 : sqrt(R()); return out(c[0] + cos(a) * m * 0.62, c[1] - 0.16 * (1 - m * m), sin(a) * m * 0.62, 0, P[2], m === 1 ? 0.7 : 0.25, 0.15); };
  const rope = (c) => () => { const a = floor(R() * 3) * TAU / 3 + 0.5, t = R(); return out(c[0] + cos(a) * 0.62 * t, 1.3 - t * (1.3 - c[1]), sin(a) * 0.62 * t, 1 + F(t), P[2], 0.45, 0.1); };
  const grain = Array.from({ length: 504 }, () => { const m = sqrt(R()) * 0.55, a = R() * TAU; return [cos(a) * m, R() * (0.58 - m) * 1.05, sin(a) * m]; });
  return [[1, pan(L)], [1, pan(T)], [0.7, rope(L)], [0.7, rope(T)],
    [2.6, () => { const g = pick(grain); return out(L[0] + g[0] + G() * 0.006, L[1] + 0.02 + g[1] + G() * 0.006, g[2] + G() * 0.006, 0.4, P[1], 0.6, 0.25); }],
    [0.9, () => { const i = floor(R() * 3), v = ball(), m = abs(G()) * 0.035; return out(T[0] + (i - 1) * 0.24 + v[0] * m, T[1] + 0.1 + v[1] * m, v[2] * m, 6.02, P[3], 0.9, 0.5); }],
    [1.2, () => { const t = R() * 2 - 1; return out(t * 1.5, 1.3 + 0.12 * cos(t * PI * 0.5) + G() * 0.015, G() * 0.015, 1 + F(abs(t)), P[2], 0.7, 0.2); }],
    [1.3, () => { const t = R(), a = R() * TAU, r = 0.045 + pow(1 - t, 8) * 0.55 + 0.02 * sin(t * 40); return out(cos(a) * r, -1.25 + t * 2.75, sin(a) * r, 0, ramp(P, 0.3 + t * 0.4), 0.45, 0.15); }], [0.3, glow(0, 1.56, 0, 0.05, P[3])]];
}, { cam: [0.12, 0.14, 6.5, 0.16, 0.35], fig: { x: -0.62, y: -1.28, s: 0.42, to: [-0.05, 1.3, 0] } }];
ART['agents'] = [['#0a3050', '#1f8fc0', '#86f0d8', '#ffffff'], (P) => [
  [8, () => { const side = R() < 0.5 ? -1 : 1, s = pow(R(), 0.85), feather = floor(s * 26), f = (s * 26) % 1, v = R(), tip = max(0, s - 0.55) * 2.2, ch = (1.25 - s * 0.6) * (1 - tip * (f > 0.62 ? 0.55 : 0.1)), z = -0.35 - sin(s * 2.6) * 0.5 + s * s * 1.15 + v * ch, edge = v < 0.05 || f < 0.12; return out(side * (0.1 + s * 2.35), 0.25 + s * 0.15, z, 7.8, ramp(P, 0.25 + s * 0.35 + (edge ? 0.3 : 0) - v * 0.1), edge ? 0.8 : 0.36, 0.16 + (feather % 2) * 0.06); }],
  [1.5, () => { const t = R() * 2 - 1, r = 0.115 * sqrt(max(0, 1 - t * t)) * (t < 0 ? 1 : 1 - t * 0.35), a = R() * TAU; return out(cos(a) * r, 0.25 + sin(a) * r * 0.8, -0.1 + t * 0.6, 7.8, P[2], 0.5, 0.16); }],
  [1, () => { const v = R() * 2 - 1, t = R(); return out(v * t * 0.42, 0.25, 0.42 + t * 0.6 - abs(v) * 0.1, 7.8, ramp(P, 0.4 + t * 0.3), 0.4, 0.15); }],
  [1.8, () => { const side = R() < 0.5 ? -1 : 1; return out(side * (0.4 + R() * 1.9), -0.4 - R() * 1.1, G() * 1.2, 3.35, P[2], 0.45, 0.2 + R() * 0.3); }]],
{ cam: [0.12, 1, 6.1, 0.2, 0.22], fig: { to: [-0.4, -0.1, 0] } }];
ART['reliability'] = [['#081c40', '#1d5aa0', '#5cd0d8', '#ffe0a0'], (P) => [
  [3, () => { const t = R(), a = R() * TAU, r = 0.36 - t * 0.17 + (t > 0.95 ? 0.07 : 0); return out(cos(a) * r, -0.85 + t * 2, sin(a) * r, 0, floor(t * 6) % 2 ? P[2] : P[1], 0.22 + 0.4 * max(0, cos(a - 1)), 0.15); }],
  [1.2, () => { const a = R() * TAU, m = sqrt(R()) * 1.1, h = max(0, 0.42 * (1 - m) + noise(cos(a) * m * 3, sin(a) * m * 3) * 0.12); return out(cos(a) * m, -1.22 + h, sin(a) * m, 0, P[1], 0.35, 0.15); }],
  [0.7, glow(0, 1.27, 0, 0.07, WHITE, 0.95, 6.05)], [0.3, () => { const a = R() * TAU, t = R(); return out(cos(a) * 0.2 * (1 - t), 1.4 + t * 0.25, sin(a) * 0.2 * (1 - t), 0, P[2], 0.5, 0.15); }],
  [3.6, () => { const t = pow(R(), 0.6), side = R() < 0.5 ? -1 : 1, w = 0.03 + t * 0.34, a = R() * TAU, m = sqrt(R()) * w; return out(side * (0.1 + t * 3.8), 1.27 + sin(a) * m * 0.6, cos(a) * m, 2.4, P[3], 0.42 * (1.05 - t), R() * 0.4); }], [3.4, sea(P, -1.2, 0.75, 5)]],
{ cam: [0, 0.2, 6.6, 0.16, 0.2], fig: { x: 0.48, y: -1.0, s: 0.36, d: -1, to: [0.05, 1.2, 0] } }];
/* ---------- Weight ---------- */
ART['worth'] = [['#3a1206', '#c05a1a', '#ffc060', '#fff2d0'], (P) => {
  const rad = (y) => 0.045 + 0.88 * pow(sin(min(1, abs(y) / 1.4) * PI * 0.56), 1.25);
  return [[3, () => { const y = (R() * 2 - 1) * 1.4, a = R() * TAU, r = rad(y); return out(cos(a) * r, 0.2 + y, sin(a) * r, 1 + wrap(a / TAU + y * 0.2), hex('#ffdcb0'), 0.24, 0.12); }],
    [1, () => { const a = R() * TAU, m = 0.8 + R() * 0.25, s = R() < 0.5 ? -1 : 1; return out(cos(a) * m, 0.2 + s * 1.43, sin(a) * m, 0, P[1], 0.55, 0.2); }],
    [2.2, () => { const y = 0.12 + R() * 0.72, a = R() * TAU, m = sqrt(R()) * rad(y); return y > 0.55 + m * 0.35 ? out(cos(a) * m, 0.65 + m * 0.35, sin(a) * m, 0.2, P[3], 0.6, 0.2) : out(cos(a) * m, 0.2 + y, sin(a) * m, 0.2, P[2], 0.42, 0.18); }],
    [2.8, () => { const a = R() * TAU, m = sqrt(R()) * 0.85, top = 0.72 * (1 - m / 0.88); return out(cos(a) * m, -1.18 + R() * top, sin(a) * m, 0.2, ramp(P, 0.4 + R() * 0.5), 0.45, 0.18); }],
    [0.9, () => out(G() * 0.013, 0.25, G() * 0.013, 4.2, P[3], 0.9, 0.25)], [0.4, () => { const a = R() * TAU; return out(cos(a) * 0.6, -0.48 - R() * 0.1, sin(a) * 0.6, 5 + R() * 0.99, P[3], 0.4, 0.2); }]];
}, { cam: [0.2, 0.14, 6.4, 0.16, 0.5], fig: { to: [-0.12, 0.2, 0] } }];
ART['threats'] = [['#300a06', '#a83a14', '#ff9c4c', '#ffffff'], (P) => {
  const door = Array.from({ length: 9 }, (_, i) => i * 2.3 + 0.4), ring = (i) => 0.35 + i * 0.235, path = [];
  for (let i = 8; i >= 0; i--) { const from = i === 8 ? door[8] - 0.01 : door[i + 1], r = ring(i) - 0.117; let d = door[i] - from; d = ((d % TAU) + TAU * 1.5) % TAU - PI; if (i < 8) path.push([ring(i + 1) - 0.117, r, from, from]); path.push([r, r, from, from + d]); door[i] = from + d; }
  const len = path.map(([a, b, c, d]) => abs(a - b) + abs(c - d) * a), tot = len.reduce((a, b) => a + b); let run = 0; const cum = len.map((l) => (run += l));
  return [[8, () => { const i = floor(sqrt(R() * 0.98 + 0.02) * 9), r = ring(i), a = R() * TAU; let g = ((a - door[i]) % TAU + TAU) % TAU; if (g > PI) g -= TAU; const h = pow(R(), 0.6), open = abs(g) * r < 0.13; return out(cos(a) * r, -0.35 + h * 0.3, sin(a) * r, 0, ramp(P, 0.15 + h * 0.5), open ? 0 : h > 0.93 ? 0.75 : 0.26, 0.14); }],
    [2.2, () => { const v = R() * tot, i = max(0, cum.findIndex((c) => c >= v)), [r0, r1, a0, a1] = path[i], t = 1 - (cum[i] - v) / len[i], r = r0 + (r1 - r0) * t, a = a0 + (a1 - a0) * t; return out(cos(a) * r + G() * 0.012, -0.3 + G() * 0.012, sin(a) * r + G() * 0.012, 1 + F(v / tot), P[3], 0.75, 0.35); }], [0.7, glow(0, -0.2, 0, 0.09, WARM)]];
}, { cam: [0.3, 0.82, 6.3, 0.2, 0.25], fig: { to: [-0.8, -0.6, 0.6] } }];
ART['evaluation'] = [['#2a0e08', '#8a3a1c', '#ff9e58', '#fff4e0'], (P) => {
  const h = (x, z) => { const d = hypot(x, z * 1.2), ridge = 1 - abs(noise(x * 1.6 + 2, z * 1.6)); return -1.25 + 2.35 * exp(-d * 0.95 - 0.12 * d * d) * (0.72 + 0.28 * ridge) + max(0, 0.75 * ridge - 0.42) * min(1, d * 0.6) * 1.1; };
  return [[8, () => { const x = G() * 1.35, z = G() * 0.95, y = h(x, z), l = (h(x + 0.05, z) - y) * 9, snow = y > 0.35; return out(x, y, z, 0, snow ? P[3] : ramp(P, 0.2 + (y + 1.2) * 0.3), max(0.1, 0.5 + l * 0.42), 0.18 + (snow ? 0.1 : 0)); }],
    [1.8, () => { const t = R(), m = 1.75 * pow(1 - t, 1.1), a = t * 11 + 0.6, x = cos(a) * m, z = sin(a) * m * 0.8; return out(x + G() * 0.01, h(x, z) + 0.035, z + G() * 0.01, 1 + F(t), WARM, 0.8, 0.35); }], [0.6, glow(0.42, 1.78, 0, 0.045, WHITE)]];
}, { cam: [0, 0.2, 6.3, 0.12, 0.05], fig: { x: -0.02, y: 0.92, z: 0.2, s: 0.3, to: [0.42, 1.72, 0] } }];
/* ---------- Bloom ---------- */
ART.musica = [['#3a0a50', '#c02a90', '#ff8a5c', '#ffe890'], (P) => [ // a song walks in and comes out as worlds
  [6, () => { const i = floor(pow(R(), 0.8) * 8), z = 2.2 - i * 1.25, a = R() * PI, leg = R() < 0.42, s = R() < 0.5 ? -1 : 1, w = 1.05, b = R() * TAU, m = 0.05 * sqrt(R()), edge = R() < 0.5; return out((leg ? s * w : cos(a) * w) + cos(b) * m, leg ? -1 + R() * 1.3 : 0.3 + sin(a) * w, z + sin(b) * m, edge ? 1 + wrap(i * 0.12 + 0.02) : 0, ramp(P, 0.2 + i * 0.1), 0.5, 0.18); }],
  [4, () => { const z = 2.6 - R() * 11, i = floor(R() * 44), x = (i / 21.5 - 1) * 0.92, h = 0.12 + 0.75 * abs(sin(i * 0.7 + floor(z * 2) * 0.9) * sin(i * 0.23)) * exp(-x * x); return R() < 0.45 ? out(x, -1, z, -0.4, P[1], 0.5, 0.2) : out(x, -1 + R() * h * 0.5, floor(z * 2) / 2, 6 + F(h * 0.4), ramp(P, 0.35 + h), 0.55, 0.2); }],
  [2.4, () => { const a = R() * TAU, m = sqrt(R()) * 1.5, band = sin((sin(a) * m) * 9) > 0.55; return out(cos(a) * m, 0.65 + sin(a) * m, -9, 6.02, ramp(P, 0.55 + sin(a) * 0.3), band ? 0.15 : 0.6, 0.3); }],
  [1.6, () => { const i = floor(R() * 572), a = i * 2.4, r = 1.6 + (i / 572) * 2.4; return out(cos(a) * r, 0.5 + sin(a) * r * 0.7 + G() * 0.01, -2 + sin(i) * 2, 6.03, ramp(P, (i % 44) / 44), 0.9, 0.4); }]],
{ cam: [0, 0.06, 6.2, 0.14, 0.12], far: 0.3, fig: { x: 0.12, y: -1.1, z: 0.8, s: 0.42, to: [0.2, 0.3, -4] } }];
ART['lk-tax-calculator'] = [['#04303c', '#1897b8', '#5cd6e8', '#ffffff'], (P) => { // 800 dots, one salary: what you keep, what you save, what you share
  const D = Array.from({ length: 800 }, (_, i) => { const row = i % 8, a = floor(i / 8) / 100 * TAU + row * 0.031; return [a, 0.92 + row * 0.115, i]; }), order = D.map((d) => d).sort((a, b) => b[1] - a[1] || a[0] - b[0]), kind = new Map(order.map((d, i) => [d[2], i < 100 ? 2 : i < 164 ? 1 : 0])), C = [P[1], hex('#ffc24a'), hex('#ff5540')];
  return [[9, () => { const [a, r, i] = pick(D), k = kind.get(i), v = ball(), m = 0.036, o = k === 2 ? 0.16 : k === 1 ? 0.07 : 0; return out(cos(a) * (r + o) + v[0] * m, 0.25 + sin(a) * (r + o) + v[1] * m, v[2] * m + k * 0.12, k ? 6.05 : 0.15, C[k], 0.5 + max(0, v[2]) * 0.4, 0.16); }],
    [1.2, () => { const i = floor(R() * 30), a = i / 30 * TAU, t = R(); return out(cos(a) * (2 + t * 0.9), 0.25 + sin(a) * (2 + t * 0.9) * 0.8, 0.3, 1 + F(t), C[2], 0.5 * (1 - t), 0.2); }], [1, () => { const a = R() * TAU; return out(cos(a) * 0.78, 0.25 + sin(a) * 0.78, 0, 1 + wrap(a / TAU), P[3], 0.5, 0.15); }], [0.5, glow(0, 0.25, 0, 0.09, P[3])]];
}, { cam: [0.1, 0.02, 7.9, 0.17, 0.4], fig: { x: -2.4, y: -1.35, to: [-1.55, -0.5, 0] } }];
ART['autonomous-networks-atlas'] = [['#4a1c0c', '#d8602c', '#ffb878', '#fff2dc'], (P) => { // one town, sixteen places, 229 lights
  const T = Array.from({ length: 16 }, (_, i) => { const a = i * 0.83 - 0.6, m = 0.45 + i * 0.125; return [cos(a) * m * 1.25, sin(a) * m, 0.12 + (i % 3) * 0.035, 0.22 + ((i * 7) % 5) * 0.09, i % 3]; });
  return [[7, () => { const [x, z, w, h, roof] = pick(T), q = R(), s = R() < 0.5 ? -1 : 1, u = R() * 2 - 1, v = R(), side = R() < 0.5, edge = R() < 0.4; if (q < 0.3) { const t = R(); return roof === 0 ? out(x + u * w * (1 - t), -1 + h + t * w * 1.5, z + (side ? s : u) * w * (1 - t), 0, P[1], 0.6, 0.16) : roof === 1 ? out(x + cos(u * PI) * w * sqrt(1 - t * t), -1 + h + t * w * 1.2, z + sin(u * PI) * w * sqrt(1 - t * t), 0, P[1], 0.6, 0.16) : out(x + u * w * 1.2, -1 + h, z + (R() * 2 - 1) * w * 1.2, 0, P[1], 0.55, 0.16); }
      const e = edge ? (R() < 0.5 ? -1 : 1) : u, win = !edge && abs(abs(u) - 0.5) < 0.2 && sin(v * h * 60) > 0; return out(x + (side ? s : e) * w, -1 + v * h, z + (side ? e : s) * w, win ? 6.02 : 0, win ? hex('#ffd67a') : P[2], win ? 0.95 : edge ? 0.6 : 0.2, win ? 0.3 : 0.13); }],
    [2.4, () => { const i = floor(R() * 15), t = R(), a = T[i], b = T[i + 1]; return out(a[0] + (b[0] - a[0]) * t + G() * 0.012, -0.99, a[1] + (b[1] - a[1]) * t + G() * 0.012, 1 + F((i + t) / 16 * 0.98), P[3], 0.8, 0.3); }],
    [1.4, () => { const i = floor(R() * 229), a = T[i % 16], g = i * 2.4; return out(a[0] + cos(g) * 0.12, -0.45 + (i / 229) * 0.9 + a[3], a[1] + sin(g) * 0.12, 3.03, P[3], 0.9, 0.5); }],
    [2, () => { const a = R() * TAU, m = sqrt(R()) * 2.7; return out(cos(a) * m * 1.15, -1.02, sin(a) * m, 0, ramp(P, R() * 0.4), 0.3 * exp(-m * 0.3), 0.2); }]];
}, { cam: [0.3, 0.42, 6, 0.14, 0.5], fig: { x: -1.75, y: -1.3, to: [-0.4, -0.3, 0] } }];
ART['mcp-a2a-mastery'] = [['#062448', '#1d5fc4', '#6fd0ff', '#ff7a5c'], (P) => { // cranes lift straight up and down, ships speak side to side
  const crane = [[-1.75, -0.9], [-0.95, -1.25], [-0.1, -1.4]], ship = [[0.15, 0.1, 1], [1.35, -0.7, 0.85], [2.3, 0.35, 1.05], [1.15, 0.9, 1.1]], RED = P[3];
  const bar = (a, b, c, w = 0.012) => { const t = R(), p = at(a, b, t); return out(p[0] + G() * w, p[1] + G() * w, p[2] + G() * w, 0, c, 0.6, 0.15); };
  return [[4, () => { const [x, z] = pick(crane), q = R(); if (q < 0.4) { const s = R() < 0.5 ? -1 : 1, y = R(); return R() < 0.7 ? bar([x + s * 0.07, -1, z], [x + s * 0.07, 0.75, z], hex('#ffc84a')) : bar([x - 0.07, -1 + floor(y * 12) * 0.145, z], [x + 0.07, -0.86 + floor(y * 12) * 0.145, z], hex('#ffc84a'), 0.005); } if (q < 0.6) return bar([x - 0.3, 0.75, z], [x + 0.75, 0.75, z], hex('#ffc84a')); if (q < 0.68) return bar([x, 1, z], [x + 0.75, 0.75, z], hex('#ffc84a'), 0.006); if (q < 0.88) { const up = R() < 0.5; return out(x + 0.6 + G() * 0.01, -0.95 + (up ? 0 : 1.6), z + G() * 0.01, up ? 3.38 : 4.38, P[2], 0.9, 0.3); } const e = [R() * 2 - 1, R() * 2 - 1, R() * 2 - 1]; e[floor(R() * 3)] = R() < 0.5 ? -1 : 1; return out(x + 0.6 + e[0] * 0.12, -0.05 + e[1] * 0.09, z + e[2] * 0.1, 0, P[2], 0.6, 0.15); }],
    [3.4, () => { const [x, z, s] = pick(ship), q = R(); if (q < 0.45) { const t = R() * 2 - 1, h = R(); return out(x + t * 0.46 * s * (0.62 + h * 0.38), -1.04 + h * 0.2 * s, z + (R() < 0.5 ? -1 : 1) * 0.09 * (1 - t * t), 0, RED, 0.55, 0.16); } if (q < 0.55) return bar([x - 0.05, -0.85, z], [x - 0.05, -0.02 * s, z], WHITE, 0.006); const side = R() < 0.62, edge = R() < 0.5, v = R(), u = edge ? 1 : R(), w = side ? 0.46 * pow(1 - v, 0.7) : 0.2 * (1 - v); return R() < 0.25 ? out(x - 0.05 + (side ? 1 : -1) * R() * (side ? 0.46 : 0.2) * s, -0.74, z, 0, WHITE, 0.6, 0.15) : out(x - 0.05 + (side ? 0.03 + u * w : -0.03 - u * w) * s, -0.74 + v * (side ? 0.78 : 0.55) * s, z + 0.07 * sin(u * 3), 0.2, WHITE, edge ? 0.7 : 0.2, 0.14); }],
    [3, () => { const i = floor(R() * 4), a = ship[i], b = ship[(i + 1) % 4], t = R(), p = bend([a[0] + 0.3, -0.92, a[1]], [(a[0] + b[0]) / 2, -0.6, (a[1] + b[1]) / 2], [b[0] - 0.35, -0.92, b[1]], t); return out(p[0] + G() * 0.008, p[1] + G() * 0.008, p[2], 1 + F(t), RED, 0.7, 0.2); }],
    [1.3, () => { const t = R(), a = R() * TAU, r = 0.17 - t * 0.07; return out(2.35 + cos(a) * r, -1 + t * 1.15, -1.3 + sin(a) * r, 0, floor(t * 5) % 2 ? WHITE : RED, 0.5, 0.16); }], [0.5, glow(2.35, 0.27, -1.3, 0.06, WHITE)],
    [0.8, () => { const i = floor(R() * 14), a = PI + i / 13 * PI, v = ball(), m = abs(G()) * 0.025; return out(cos(a) * 2.75 + v[0] * m, -0.85 + v[1] * m, sin(a) * 2 + v[2] * m, 6.02, hex('#ffd880'), 0.95, 0.5); }], [4, sea(P, -1.05, 0.32, 4.6)]];
}, { cam: [0.12, 0.2, 6.3, 0.26, 0.3], fig: { x: -1.95, y: -1.3, z: 0.4, s: 0.42, to: [-1.1, 0.2, -0.4] } }];
ART['autonomous-networks'] = [['#2a0a5c', '#8a3af0', '#ff7ac8', '#fff0ff'], (P) => [ // six levels, each one freer
  [9, () => { const i = floor(sqrt(R()) * 5.99), r = 0.42 + i * 0.27, a = R() * TAU, b = R() * TAU, w = 0.022, t = i * 0.55 + 0.35, x = cos(a) * (r + cos(b) * w), y = sin(a) * (r + cos(b) * w); return out(x, 0.2 + y * cos(t * 0.6), y * sin(t * 0.6) + sin(b) * w, 2 + F(0.75 - i * 0.11), ramp(P, 0.3 + i * 0.12), 0.62, R() * 0.28); }], [1, glow(0, 0.2, 0, 0.11, WHITE, 0.9)],
  [1.4, () => { const i = floor(R() * 8), a = i / 8 * TAU, v = ball(), m = abs(G()) * 0.045; return out(cos(a) * 2.1 + v[0] * m, 0.2 + sin(a * 2) * 0.35 + v[1] * m, sin(a) * 2.1 + v[2] * m, 2.12, ramp(P, 0.4 + i * 0.07), 0.9, 0.5); }]],
{ cam: [0.2, 0.25, 6.4, 0.18, 0.6] }];
ART['an-visual-atlas'] = [['#04363c', '#12a0a0', '#9af0b0', '#ffc060'], (P) => [
  [7, () => { const i = floor(R() * 230), a = i / 230 * TAU, u = R(), r = 0.36 + u * 0.68 * (0.86 + 0.14 * sin(i * 2.7)), w = 0.03 * sin(u * 9 + i); return out(cos(a + w) * r, 0.2 + sin(a + w) * r, 0.3 * (1 - r), 6 + 0.12, u < 0.22 ? P[3] : ramp(P, 0.7 - u * 0.5), 0.3 + 0.4 * abs(sin(i * 1.3)), 0.14); }],
  [1, () => { const a = R() * TAU, r = 1.06 + G() * 0.015; return out(cos(a) * r, 0.2 + sin(a) * r, 0, 1 + wrap(a / TAU), P[2], 0.6, 0.2); }],
  [2, () => { const x = R() * 2 - 1, s = R() < 0.5 ? 1 : -0.85, l = floor(R() * 3) * 0.07; return out(x * 2.3, 0.2 + s * ((1.12 + l) * pow(max(0, 1 - x * x), 0.8)), -0.2 - l, 1 + F((x + 1) / 2), ramp(P, 0.6), 0.5 - l * 1.5, 0.18); }],
  [1.4, () => { const i = floor(R() * 44), x = i / 22 - 1 + 0.02, u = R(), y = 1.2 * pow(max(0, 1 - x * x), 0.8); return out(x * 2.3 + x * u * 0.35, 0.2 + y + u * 0.38 * (1 - x * x * 0.5), -0.2 + u * 0.2, 1 + F(u), P[2], 0.5 * (1 - u * 0.7), 0.13); }],
  [0.3, glow(-0.14, 0.36, 0.35, 0.03, WHITE, 0.9, 0)],
  [1, () => { const i = floor(R() * 10), j = floor(R() * 6), a = i / 10 * TAU + 0.3, v = ball(), m = abs(G()) * (j ? 0.012 : 0.028), b = j / 5 * TAU; return out(cos(a) * 1.28 + (j ? cos(b) * 0.09 : 0) + v[0] * m, 0.2 + sin(a) * 1.28 + (j ? sin(b) * 0.09 : 0) + v[1] * m, 0.12, 6.04, j ? P[2] : P[3], 0.9, 0.35); }]],
{ cam: [0, 0, 6.4, 0.16, 0.3], fig: { to: [-0.95, -0.5, 0] } }];
ART['autonomous-quiz-arena'] = [['#4a0a2c', '#d03a5c', '#ff9c6a', '#fff0c0'], (P) => [
  [9, () => { const s = floor(R() * 4), bay = floor(R() * 40), u = R(), h = R(), a = (bay + u) / 40 * TAU, broken = s === 3 && sin(a * 1.0 + 0.5) > 0.25, arch = abs(u - 0.5) < 0.3 && h < 0.45 + 0.35 * sqrt(max(0, 1 - pow((u - 0.5) / 0.3, 2))), rim = h > 0.93, r = 1.75 + s * 0.06; return out(cos(a) * r, -1.05 + (s + h) * 0.36, sin(a) * r * 0.82, 0, ramp(P, 0.25 + s * 0.16), broken ? 0 : arch ? 0.02 : rim ? 0.7 : 0.36, 0.15); }],
  [2.4, () => { const s = floor(R() * 7), a = R() * TAU, r = 0.8 + s * 0.12; return out(cos(a) * r, -1.05 + s * 0.13, sin(a) * r * 0.82, 1 + wrap(a / TAU + s * 0.13), P[2], 0.45, 0.15); }],
  [1.6, () => { const a = R() * TAU, m = abs(G()) * 0.22; return out(cos(a) * m, -1.05, sin(a) * m, 3.8, P[3], 0.7, R() * 0.5); }]],
{ cam: [0.3, 0.42, 6.4, 0.18, 0.4], fig: { to: [-0.1, -0.8, 0] } }];
ART['autonomous-networks-quiz-battle'] = [['#1c0c50', '#ff4a7a', '#4ad8ff', '#ffffff'], (P) => [
  [9, () => { const s = R() < 0.5 ? 0 : 1, u = pow(R(), 1.6), a = -u * 4.6 + s * PI, r = 1.35 - u * 1.0, w = 0.02 + u * 0.17; return out(cos(a) * r + G() * w, 0.2 + G() * w * 0.8 + sin(a) * 0.35, sin(a) * r + G() * w, 2.62, s ? P[1] : P[2], (1.05 - u) * 0.7, u < 0.05 ? 0.75 : R() * 0.4); }],
  [1.4, () => { const s = R() < 0.5 ? 0 : PI, v = ball(), m = abs(G()) * 0.075; return out(cos(s) * 1.35 + v[0] * m, 0.2 + v[1] * m, sin(s) * 1.35 + v[2] * m, 2.62, WHITE, 0.8, 0.5); }], [1, () => { const a = R() * TAU; return out(cos(a) * 2.2, 0.2, sin(a) * 2.2, 5 + floor(R() * 4) / 4, P[R() < 0.5 ? 1 : 2], 0.6, 0.2); }]],
{ cam: [0, 0.62, 6.3, 0.18, 0.2] }];
ART['context-layer'] = [['#240a4c', '#7a3ad8', '#ff90c0', '#ffe4b0'], (P) => {
  const node = Array.from({ length: 34 }, () => [(R() * 2 - 1) * 1.4, floor(R() * 4), (R() * 2 - 1) * 1.1]);
  return [[7, () => { const i = floor(R() * 5), e = R() < 0.25, g = R() < 0.5; let x = R() * 2 - 1, z = R() * 2 - 1; if (e) { if (g) x = x < 0 ? -1 : 1; else z = z < 0 ? -1 : 1; } else if (g) x = (floor(x * 8) + 0.5) / 8; else z = (floor(z * 7) + 0.5) / 7; return out(x * 1.6, -1 + i * 0.6, z * 1.3, -0.35, ramp(P, 0.25 + i * 0.16), e ? 0.7 : 0.26, 0.13); }],
    [2.4, () => { const n = pick(node), t = R(); return out(n[0], -1 + (n[1] + t) * 0.6, n[2], 1 + F(t), P[3], 0.5, 0.15); }], [1, () => { const n = pick(node); return out(n[0] + G() * 0.025, -1 + n[1] * 0.6 + G() * 0.025, n[2] + G() * 0.025, 6.05, P[3], 0.85, 0.5); }]];
}, { cam: [0.7, 0.38, 6.6, 0.16, 0.35] }];
/* ---------- Human ---------- */
const flame = (x, y, z, s, P) => () => { const t = pow(R(), 1.3), w = 0.2 * sin(pow(t, 0.55) * PI) * s, a = R() * TAU, m = sqrt(R()) * w; return out(x + cos(a) * m, y + t * s, z + sin(a) * m, 3.02 + 0.05 * s, ramp(P, 1 - t * 0.75), 0.75, 0.2 + R() * 0.4); };
const FIRE = pal('#b02a10', '#ff7a24', '#ffc860', '#fff8e0');
ART['fluency'] = [['#1c2444', '#4a5a90', '#ffb060', '#fff2d0'], (P) => { // one flame lights the others, and loses nothing
  const C = Array.from({ length: 9 }, (_, i) => { const a = -PI * 0.92 + i / 8 * PI * 0.84; return [cos(a) * 1.9, -0.7, -sin(a) * 1.5 - 0.6, 0.42 + (i % 3) * 0.07]; });
  return [[4, () => { const [x, y, z, s] = pick(C); return flame(x, y, z, s, FIRE)(); }], [2.2, flame(0, -0.55, 0.2, 1.25, FIRE)],
    [2.4, () => { const [x, y, z, , ] = pick(C), a = R() * TAU, h = R(); return out(x + cos(a) * 0.09, y - 0.05 - h * 0.55, z + sin(a) * 0.09, 0, P[1], 0.2 + 0.5 * (1 - h) * (1 - h), 0.15); }],
    [0.8, () => { const a = R() * TAU, h = R(); return out(cos(a) * 0.15, -0.6 - h * 0.65, 0.2 + sin(a) * 0.15, 0, P[2], 0.15 + 0.6 * (1 - h) * (1 - h), 0.15); }],
    [2, () => { const c = pick(C), t = R(), p = bend([0, 0.1, 0.2], [c[0] * 0.5, 0.9, c[2] * 0.5], [c[0], c[1] + 0.12, c[2]], t); return out(...p, 1 + F(t), P[2], 0.45, 0.12); }], [1.4, sea(P, -1.27, 0.05, 3)]];
}, { cam: [0, 0.24, 6.3, 0.16, 0.3], fig: { to: [-0.12, -0.3, 0.2] } }];
ART['teams'] = [['#1a1c3c', '#50508a', '#ff9a50', '#fff0d0'], (P) => {
  const seat = [-2.75, -2.2, -0.95, -0.4, 0.3, 2.85].map((a) => [cos(a) * 1.15, sin(a) * 0.95]);
  return [[4, flame(0, -1.08, 0, 1.15, FIRE)], [1.6, () => { const a = R() * TAU, m = abs(G()) * 0.2; return out(cos(a) * m, -0.6, sin(a) * m, 3.65, P[2], 0.8, R() * 0.4); }],
    [0.8, () => { const i = floor(R() * 5), a = i / 5 * PI, t = R() * 2 - 1; return out(cos(a) * t * 0.36, -1.12 + (1 - abs(t)) * 0.14 + G() * 0.012, sin(a) * t * 0.36, 0, FIRE[1], 0.5, 0.2); }],
    [4, () => { const [x, z] = pick(seat), q = R(), v = ball(), l = hypot(x, z), nx = -x / l, nz = -z / l; let p; if (q < 0.2) p = [v[0] * 0.085, 0.62 + v[1] * 0.1, v[2] * 0.085]; else if (q < 0.65) { const h = R(); p = [v[0] * (0.17 - h * 0.06), 0.1 + h * 0.42, v[2] * (0.17 - h * 0.06)]; } else { const h = R(), s = R() < 0.5 ? -0.08 : 0.08; p = [nx * h * 0.34 - nz * s + v[0] * 0.04, 0.1 + sin(h * PI) * 0.17 + v[1] * 0.03, nz * h * 0.34 + nx * s + v[2] * 0.04]; } const lit = 0.3 + 0.7 * max(0, v[0] * nx + v[2] * nz); return out(x + p[0], -1.15 + p[1], z + p[2], 0, hex('#ffb878'), lit * 0.62, 0.14); }],
    [2.4, () => { const a = R() * TAU, m = abs(G()) * 1.3; return out(cos(a) * m, -1.16, sin(a) * m, 0, ramp(FIRE, 0.4), 0.42 * exp(-m * 0.8), 0.2); }]];
}, { cam: [0.1, 0.26, 5.6, 0.16, 0.3], fig: { x: -1.75, y: -1.3, to: [-0.15, -0.7, 0] } }];
ART.road = [['#141c3c', '#40548c', '#e8a070', '#fff0d4'], (P) => { // three places, one road
  const X = (z) => sin((z + 1) * 0.62) * (1.0 + (2.6 - z) * 0.07) * 0.8, Z = () => 2.8 - pow(R(), 1.3) * 13, gate = [1, -2.4, -6.4];
  return [[4, () => { const z = Z(), s = R() < 0.5 ? -1 : 1; return out(X(z) + s * 0.42 + G() * 0.012, -1.1, z, 1 + wrap(-z / 15.8 + 0.18), P[3], 0.6, 0.25); }], [2, () => { const z = Z(); return out(X(z) + (R() * 2 - 1) * 0.4, -1.12, z, 0, P[2], 0.24, 0.15); }],
    [4, () => { const i = floor(R() * 3), z = gate[i], a = R() * PI, w = 0.72 + i * 0.12, leg = R() < 0.45, s = R() < 0.5 ? -1 : 1, b = R() * TAU; return out(X(z) + (leg ? s * w : cos(a) * w) + cos(b) * 0.035, leg ? -1.1 + R() * 1.1 : sin(a) * w, z + sin(b) * 0.035, 0, ramp(P, 0.45 + i * 0.25), 0.5 + i * 0.15, 0.2); }],
    [4, () => { const z = Z(), x = X(z) + (R() < 0.5 ? -1 : 1) * (0.6 + R() * R() * 5); return out(x, -1.15 + max(0, noise(x, z)) * min(1.2, abs(x - X(z)) * 0.3), z, 0, ramp(P, 0.1 + R() * 0.35), 0.35, R() * 0.25); }], [0.7, glow(X(-10), -0.5, -10.4, 0.5, WARM)]];
}, { cam: [0, 0.14, 6.2, 0.14, 0.12], far: 0.3, fig: { x: 0.45, y: -1.32, z: 1.4, s: 0.46, d: -1, to: [0.2, -0.75, -4] } }];

/* ---------- Within: a life in five lights, then how they think and what they hope for ---------- */
ART.engineer = [['#141a4c', '#3f5cf0', '#8fd0ff', '#ffffff'], (P) => [ // a coil and its field: the first thing they learned to see
  [8, () => { const i = floor(R() * 14), L = [0.75, 1.15, 1.6, 2.1][floor(R() * 4)], a = i / 14 * TAU, h = 0.12 + R() * (PI - 0.24), r = L * sin(h) * sin(h); return out(cos(a) * r * sin(h), 0.25 + r * cos(h) * 0.95, sin(a) * r * sin(h), 1 + wrap(h / PI), ramp(P, 0.95 - L * 0.28), 0.5, 0.13); }],
  [2, () => { const t = R() * 2 - 1, a = t * 34; return out(cos(a) * 0.17, 0.25 + t * 0.5, sin(a) * 0.17, 1 + F((t + 1) / 2), hex('#ffb060'), 0.34, 0.12); }], [0.8, glow(0, 0.25, 0, 0.1, P[3])], [1.2, () => { const a = R() * TAU; return out(cos(a) * 2.4, -1.15, sin(a) * 2.4, 5 + floor(R() * 4) / 4, P[1], 0.6, 0.2); }]],
{ cam: [0.2, 0.22, 6.4, 0.16, 0.6], fig: { to: [-0.15, -0.2, 0] } }];
ART.tower = [['#031a38', '#1268b0', '#58d0ff', '#ffffff'], (P) => { // a mast speaks. The electric field swings one way, the magnetic field the other, and phones light up
  const M = [[0, 0, 1], [-2.5, -0.9, 0.62], [2.55, -1.1, 0.66], [-1.5, -2.6, 0.5], [1.6, -2.9, 0.5]], ROSE = hex('#ff5fa8'), BLUE = hex('#5fe4ff'), GOLD = hex('#ffd070');
  const mast = () => { const [x, z, s] = R() < 0.5 ? M[0] : pick(M), h = 2.3 * s, leg = floor(R() * 4) * PI / 2 + PI / 4, r = (t) => (0.3 * (1 - t) + 0.035) * s; if (R() < 0.45) { const t = R(); return out(x + cos(leg) * r(t), -1.1 + t * h, z + sin(leg) * r(t), 0, P[2], 0.65, 0.15); } const c = floor(R() * 12), u = R(), n = leg + PI / 2, a = r(c / 12), b = r((c + 1) / 12); return out(x + cos(leg) * a * (1 - u) + cos(n) * b * u, -1.1 + (c + u) / 12 * h, z + sin(leg) * a * (1 - u) + sin(n) * b * u, 0, P[1], 0.7, 0.12); };
  const panel = () => { const [x, z, s] = pick(M), a = floor(R() * 3) * TAU / 3 + 0.5, y = -1.1 + 2.3 * s; return out(x + cos(a) * 0.12 * s + G() * 0.012, y - 0.02 + (R() - 0.5) * 0.34 * s, z + sin(a) * 0.12 * s + G() * 0.012, 6.03, WHITE, 0.8, 0.22); };
  const ways = [0.3, 1.2, 2.1, 2.95], phones = ways.slice(0, 4).map((a) => [cos(a) * 3.15, sin(a) * 1.35 + 0.2]);
  const wave = () => { const a = pick(ways), f = R(), m = 0.12 + f * 3.1, x = cos(a) * m, z = sin(a) * m * 0.75, y = 1.12 - f * f * 1.1; return R() < 0.55 ? out(x, y, z, electric(f), BLUE, 0.9, 0.19) : out(x, y, z, magnetic(f), ROSE, 0.8, 0.16); };
  const links = M.slice(1).flatMap(([x, z, s], i) => [0, 1, 2].map((k) => cord([0, 0.75 - k * 0.12, 0], [x, -1.1 + 2.3 * s - k * 0.1, z], -0.16 - k * 0.05, 1 + ((i + k) % 5), k ? P[2] : GOLD, 0.6, 0.14)));
  return [[4, mast], [0.9, panel], [6.5, wave], [3.4, any(links)],
    [3.4, () => { const v = ball(), k = floor(R() * 5); return out(v[0] * 3.6, abs(v[1]) * 1.5 - 0.1, v[2] * 3, front(k / 5), P[2], 0.6, 0.12); }],
    [1.3, () => { const i = floor(R() * 12), L = R() < 0.5 ? 0.8 : 1.25, a = i / 12 * TAU, h = 0.16 + R() * (PI - 0.32), r = L * sin(h) * sin(h); return out(cos(a) * r * sin(h), 1.12 + r * cos(h) * 0.9, sin(a) * r * sin(h), 1 + wrap(h / PI), hex('#a58bff'), 0.42, 0.1); }],
    [0.9, () => { const [x, z] = pick(phones), e = R() < 0.6; const p = e ? crate(x, -0.88, z, 0.085, 0.16, 0.012, 0.003) : [x + (R() - 0.5) * 0.14, -0.88 + (R() - 0.5) * 0.27, z]; return out(...p, 6.04, e ? WHITE : BLUE, e ? 0.85 : 0.5, 0.18); }],
    [0.9, () => { const [x, z] = pick(phones), a = R() * TAU, m = 0.2 + floor(R() * 3) * 0.12; return out(x + cos(a) * m, -1.08, z + sin(a) * m, 1 + wrap(m * 2), GOLD, 0.8, 0.16); }],
    [0.6, glow(0, 1.2, 0, 0.06, P[3])], [2, () => { const x = G() * 2.2, z = G() * 1.6 - 0.8, city = R() < 0.35; return out(x, -1.11 + (city ? R() * R() * 0.18 : 0), z, city ? 6.02 : 0, city ? GOLD : P[1], city ? 0.75 : 0.3, city ? 0.26 : 0.16); }]];
}, { cam: [0.2, 0.2, 7.9, 0.17, 0.3], far: 0.72, fig: { x: -0.95, y: -1.4, z: 0.5, s: 0.5, to: [-0.05, 0.8, 0] } }];
/* The island itself, strung together */
const LAND = [[80.03, 9.83], [80.25, 9.83], [80.55, 9.45], [80.83, 9.25], [80.95, 8.95], [81.23, 8.57], [81.4, 8.2], [81.55, 7.95], [81.7, 7.7], [81.85, 7.3], [81.87, 6.95], [81.7, 6.5], [81.3, 6.2], [80.95, 6.05], [80.6, 5.93], [80.2, 6.03], [80, 6.4], [79.87, 6.8], [79.84, 7.1], [79.8, 7.5], [79.72, 7.95], [79.76, 8.25], [79.9, 8.55], [79.92, 8.8], [80.05, 9], [80.1, 9.3], [79.95, 9.55], [79.7, 9.65], [79.85, 9.78]].map(([x, y]) => [(x - 80.77) * 1.22, (7.75 - y) * 1.02]);
const TOWNS = [[79.86, 6.93, 1], [80.64, 7.29, 0.85], [80.22, 6.05, 0.6], [80.01, 9.67, 0.75], [81.23, 8.57, 0.7], [81.7, 7.72, 0.6], [80.4, 8.31, 0.65], [80.36, 7.48, 0.5], [81.12, 6.14, 0.55], [81.05, 6.98, 0.6], [80.5, 8.95, 0.45], [81.3, 7.3, 0.45]].map(([x, y, s]) => [(x - 80.77) * 1.22, (7.75 - y) * 1.02, s]);
const onLand = (x, z) => { let c = false; for (let i = 0, j = LAND.length - 1; i < LAND.length; j = i++) { const [a, b] = LAND[i], [p, q] = LAND[j]; if ((b > z) !== (q > z) && x < (p - a) * (z - b) / (q - b) + a) c = !c; } return c; };
ART.telecom = [['#03202c', '#0f7f9c', '#5fe8d8', '#fff0c8'], (P) => {
  const high = (x, z) => 0.5 * exp(-((x + 0.02) ** 2 * 5 + (z - 0.8) ** 2 * 5)) + 0.03 * noise(x * 3, z * 3), Y = -0.75, tip = ([x, z, s]) => [x, Y + high(x, z) + 0.75 * s, z];
  const net = []; TOWNS.forEach((a, i) => TOWNS.forEach((b, j) => { const d = hypot(a[0] - b[0], a[1] - b[1]); if (j > i && (d < 1.05 || i === 0)) net.push([a, b, d, net.length]); }));
  const strings = net.flatMap(([a, b, d, i]) => [0, 1].map((k) => cord(tip(a), tip(b), 0.12 + d * (0.2 + k * 0.05), 1 + (i + k) % 6, k ? P[2] : P[3], 0.62, 0.15)));
  const cables = [[-3.6, 0.3], [-3.2, 2.6], [3.4, 2.4], [3.7, -0.6]].map(([x, z], i) => cord([TOWNS[i % 2 ? 2 : 0][0], Y, TOWNS[i % 2 ? 2 : 0][1]], [x * 1.3, Y - 0.05, z * 1.3], 0, 4 + i, hex('#6fb0ff'), 0.7, 0.18));
  return [[3.4, () => { const i = floor(R() * LAND.length), a = LAND[i], b = LAND[(i + 1) % LAND.length], t = R(), w = 0.012; return out(a[0] + (b[0] - a[0]) * t + G() * w, Y - R() * R() * 0.12, a[1] + (b[1] - a[1]) * t + G() * w, 1 + wrap((i + t) / LAND.length), P[2], 0.9, 0.2); }],
    [5, () => { let x, z; do { x = R() * 3 - 1.5; z = R() * 4.4 - 2.2; } while (!onLand(x, z)); const h = high(x, z), lamp = R() < 0.09; return out(x, Y + h, z, lamp ? 6.02 : 0, lamp ? hex('#ffcf80') : ramp(P, 0.25 + h), lamp ? 0.9 : 0.42, lamp ? 0.3 : 0.14); }],
    [1.6, () => { const c = pick(TOWNS), t = R(), y = tip(c)[1], g = Y + high(c[0], c[1]), l = floor(R() * 3) * TAU / 3, r = 0.07 * c[2] * (1 - t); return out(c[0] + cos(l) * r, g + (y - g) * t, c[1] + sin(l) * r, 0, WHITE, 0.6, 0.14); }],
    [1.7, () => { const c = pick(TOWNS), a = R() * TAU, m = (1 + floor(R() * 4)) * 0.085 * c[2]; return out(c[0] + cos(a) * m, tip(c)[1], c[1] + sin(a) * m, 1 + wrap(1 - m), hex('#7fe8ff'), 0.7, 0.14); }],
    [0.9, () => { const c = pick(TOWNS), y = tip(c)[1], v = ball(), m = abs(G()) * 0.022; return out(c[0] + v[0] * m, y + v[1] * m, c[1] + v[2] * m, 6.05, WHITE, 0.9, 0.4); }], [6, any(strings)], [1.8, any(cables)], [2.6, sea(P, Y - 0.12, 0.35, 5)]];
}, { cam: [0.08, 0.98, 8.3, 0.23, 0.28], fig: { x: -2.5, y: -1.35, to: [-1.1, -0.1, 0] } }];
ART.bridge = [['#2c1206', '#c8602a', '#ffb45c', '#8fe8ff'], (P) => { // six machines that never spoke, tuned to one heart
  const S = [['tower', '#5fd4ff'], ['drum', '#ff8a5c'], ['cloud', '#a9b8ff'], ['finger', '#6cf0b4'], ['phone', '#ffd86a'], ['chip', '#ff8ad0']].map(([g, c], i) => { const a = PI / 2 + PI / 6 + i / 6 * TAU, x = cos(a) * 2.35, y = 0.3 + sin(a) * 1.12; return { g: sign(g), c: hex(c), p: [x, y, i % 2 ? 0.35 : -0.35], a }; });
  const hub = [0, 0.3, 0], R0 = 0.42;
  return [[3.4, () => { const s = pick(S), [x, y] = s.g(), k = 0.3; return out(s.p[0] + x * k + G() * 0.005, s.p[1] + y * k + G() * 0.005, s.p[2], 0.1, s.c, 0.95, 0.2); }],
    [2.4, () => { const s = pick(S), a = R() * TAU, q = floor(R() * 3), r = 0.46 + q * 0.035; return a / TAU > 0.93 ? out(s.p[0] + G() * 0.02, s.p[1] + G() * 0.02, s.p[2], 0, s.c, 0.1, 0.1) : out(s.p[0] + cos(a) * r, s.p[1] + sin(a) * r * (q ? 1 : 1), s.p[2] + (q - 1) * 0.06, 1 + wrap(a / TAU * (q + 1)), s.c, 0.6, 0.15); }],
    [8, () => { const s = pick(S), i = floor(R() * 7), f = R(), d = [hub[0] - s.p[0], hub[1] - s.p[1], hub[2] - s.p[2]], l = hypot(...d), u = [d[0] / l, d[1] / l], from = [s.p[0] + u[0] * 0.48, s.p[1] + u[1] * 0.48, s.p[2]], to = [-u[0] * R0, hub[1] - u[1] * R0, 0], p = at(from, to, f), o = (i - 3) * 0.05 * (0.35 + sin(f * PI) * 1.3) * (1 - f * 0.4); return out(p[0] - u[1] * o, p[1] + u[0] * o, p[2] + (i % 2 ? 0.05 : -0.05) * sin(f * PI), string(1 + i, f), ramp([s.c, s.c, WHITE], f), 0.62, 0.15); }],
    [3, () => { const ring = floor(R() * 3), a = R() * TAU, tooth = sin(a * 12) > 0 ? 0.055 : 0, r = R0 + tooth, c = cos(a) * r, d = sin(a) * r; return ring === 0 ? out(c, hub[1] + G() * 0.02, d, 2.5, P[2], 0.8, 0.18) : ring === 1 ? out(c, hub[1] + d, G() * 0.02, 1 + wrap(a / TAU * 2), P[3], 0.85, 0.18) : out(c * 0.7, hub[1] + d * 0.7 + c * 0.15, d * 0.4, 1 + wrap(a / TAU), WHITE, 0.8, 0.18); }],
    [1.3, glow(...hub, 0.13, WHITE, 0.8)], [1.6, () => { const i = floor(R() * 48), a = i / 48 * TAU, t = R(); return out(cos(a) * (0.6 + t * 2.6), hub[1] + sin(a) * (0.6 + t * 1.5), -0.6, 1 + wrap(t + i * 0.13), P[2], 0.3 * (1 - t), 0.13); }],
    [2, () => { const a = R() * TAU, m = [1.0, 2.35, 2.95][floor(R() * 3)]; return out(cos(a) * m, hub[1] + sin(a) * m * 0.476, -0.1, 1 + wrap(a / TAU * 3), P[1], 0.4, 0.12); }]];
}, { cam: [0.1, 0.04, 6.8, 0.13, 0.42], far: 0.66, fig: { x: -2.6, y: -1.35, to: [-0.5, -0.05, 0] } }];
ART.city = [['#04261c', '#1f9a5a', '#8df0a0', '#ffd98a'], (P) => { // from field to table, carried by software that thinks
  const GOLD = hex('#ffcf5a'), RED = hex('#ff5a48'), CYAN = hex('#6fe8ff'), code = sign('code'), brain = Array.from({ length: 44 }, (_, i) => { const y = 1 - (i + 0.5) / 22, r = sqrt(1 - y * y), a = i * 2.4; return [cos(a) * r * 0.72, 0.62 + y * 0.6, sin(a) * r * 0.6]; }), near = brain.flatMap((a, i) => brain.map((b, j) => [a, b, j]).filter(([, b, j]) => j > i && hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 0.52));
  const wheat = Array.from({ length: 15 }, (_, i) => [-3.35 + (i % 5) * 0.2 + G() * 0.03, (floor(i / 5) - 1) * 0.32, 1 + R() * 0.35, G() * 0.12]), Y = -0.95;
  const apple = () => { const h = R() * PI, a = R() * TAU, r = 0.27 * sin(h) * (1 + 0.16 * cos(h)), y = 0.25 * cos(h) - 0.09 * exp(-((sin(h) / 0.35) ** 2)) * (cos(h) > 0 ? 1 : -0.5); return [r * cos(a), y, r * sin(a)]; };
  const carrot = () => { const t = pow(R(), 0.6), a = R() * TAU, r = 0.12 * t * (1 + 0.05 * sin(t * 40)); return [t * 0.62, 0, 0, r * cos(a), r * sin(a)]; };
  const items = [[-2.0, -0.66, 0.4], [-1.45, -0.83, 0.1]], truck = [1.55, Y, 0.35], plate = [3.2, Y + 0.12, 0.1];
  return [[3.2, () => { const [x, z, h, lean] = pick(wheat), q = R(); if (q < 0.35) { const t = R(); return out(x + lean * t * t, Y + t * h, z, 0.2, GOLD, 0.55, 0.12); } const k = floor(R() * 9), s = k % 2 ? 1 : -1, v = ball(), t = 1 - k * 0.045; return out(x + lean * t * t + s * 0.035 + v[0] * 0.02, Y + t * h + v[1] * 0.045, z + v[2] * 0.02, 0.25, GOLD, 0.8, 0.17); }],
    [1.6, () => { const p = apple(), [x, y, z] = items[0]; return R() < 0.06 ? out(x + R() * 0.12, y + 0.24 + R() * 0.14, z, 0, P[2], 0.9, 0.2) : out(x + p[0], y + p[1], z + p[2], 0.1, RED, 0.5 + 0.5 * max(0, p[0] * -2 + p[1] * 2), 0.17); }],
    [1.2, () => { const [x, y, z] = items[1]; if (R() < 0.25) { const f = R(), i = floor(R() * 5) - 2; return out(x + 0.4 + f * 0.3, y + 0.62 + f * 0.28 + i * f * 0.06, z + i * 0.03, 0.2, P[2], 0.75, 0.15); } const [t, , , a, b] = carrot(); return out(x - 0.12 + t * 0.72 + a * 0.6, y + t * 0.9 - a * 0.7, z + b, 0.1, hex('#ff9a3c'), 0.65, 0.16); }],
    [3, () => { const i = floor(R() * 9), f = R(), o = (i - 4) * 0.07, p = bend([-2.7, Y + 0.55 + o, o], [-1.5, 1 + o, o], [-0.62, 0.62 + o * 1.4, 0], f); return out(...p, string(1 + i % 7, f), ramp([GOLD, P[2], CYAN], f), 0.6, 0.15); }],
    [3, () => { const i = floor(R() * 9), f = R(), o = (i - 4) * 0.07, p = bend([0.62, 0.62 + o * 1.4, 0], [1.6, 0.9 + o, o], [1.75, Y + 0.72 + o * 0.5, 0.35], f); return out(...p, string(1 + i % 7, f), ramp([CYAN, P[2], GOLD], f), 0.6, 0.15); }],
    [4.4, () => { const [a, b, j] = pick(near), f = R(), p = at(a, b, f); return out(...p, string(1 + j % 3, f), ramp([P[2], CYAN], a[1]), 0.6, 0.13); }], [1.5, () => { const a = pick(brain), v = ball(), m = abs(G()) * 0.02; return out(a[0] + v[0] * m, a[1] + v[1] * m, a[2] + v[2] * m, 6.05, WHITE, 0.85, 0.34); }],
    [1.6, () => { const [x, y] = code(); return out(x * 0.34, 0.62 + y * 0.34, 0.68, 0.1, WHITE, 1, 0.24); }],
    [1.5, () => { const i = floor(R() * 26), a = i / 26 * TAU, t = R(), k = floor(t * 12); return out(cos(a) * 0.95, -0.7 + t * 2.6, sin(a) * 0.75, k * 7 % 5 < 2 ? 3.12 : 0, k * 3 % 4 ? P[1] : CYAN, 0.4, 0.13); }],
    [2.8, () => { const [x, y, z] = truck, q = R(); let p, c = WHITE; if (q < 0.42) p = crate(x, y + 0.43, z, 0.44, 0.27, 0.22); else if (q < 0.62) { p = crate(x + 0.62, y + 0.33, z, 0.15, 0.17, 0.2); if (p[1] > y + 0.42 && p[0] > x + 0.62) p[0] -= 0.07; } else if (q < 0.86) { const a = R() * TAU, w = pick([-0.25, 0.1, 0.62]), m = R() < 0.7 ? 0.1 : 0.03; p = [x + w + cos(a) * m, y + 0.08 + sin(a) * m, z + (R() < 0.5 ? 0.2 : -0.2)]; c = CYAN; } else { const t = R(); return out(x + 0.8 + t * 0.7, y + 0.2 + G() * 0.05 * t, z + G() * 0.1 * t, 0.2, GOLD, 0.5 * (1 - t), 0.2); } return out(...p, 0, c, 0.75, 0.16); }],
    [2, () => { const [x, y, z] = plate, q = R(), a = R() * TAU; if (q < 0.3) return out(x + cos(a) * 0.42, y, z + sin(a) * 0.36, 1 + wrap(a / TAU), WHITE, 0.8, 0.18); if (q < 0.85) { const h = R() * PI / 2, i = floor(a / TAU * 14) / 14 * TAU; return out(x + cos(i) * cos(h) * 0.34, y + 0.02 + sin(h) * 0.32, z + sin(i) * cos(h) * 0.3, 1 + wrap(h / PI), GOLD, 0.7, 0.16); } if (q < 0.9) return out(x + G() * 0.02, y + 0.37 + G() * 0.02, z, 6.05, WHITE, 0.9, 0.3); return out(x + G() * 0.1, y + 0.4, z + G() * 0.06, 3.14, GOLD, 0.6, 0.35); }],
    [2, () => { const x = (R() * 2 - 1) * 3.9, k = R(); return k < 0.5 ? out(x, Y - 0.02, (R() < 0.5 ? 0.85 : -0.75), 1 + wrap(x / 7.8 + 0.5), P[2], 0.6, 0.16) : out(floor(x * 3) / 3 + R() * 0.16, Y - 0.02, 0.05, 1 + wrap(x / 7.8 + 0.5), WHITE, 0.6, 0.18); }]];
}, { cam: [0.08, 0.1, 6.6, 0.2, 0.22], far: 0.86, fig: { x: -0.95, y: -1.32, z: 0.4, s: 0.44, to: [-0.3, 0.2, 0.3] } }];
ART.forge = [['#0c1236', '#4a5cf0', '#7fe0ff', '#ffd0f0'], (P) => { // software, floor by floor: clouds and boxes, a river of releases, agents at work, one mind above
  const Y = [-1.05, -0.38, 0.3], W = 1.75, D = 1.05, PINK = hex('#ff8ad8'), MINT = hex('#7cf5c0'), GOLD = hex('#ffd98a');
  const boxes = Array.from({ length: 24 }, (_, i) => [(i % 8 - 3.5) * 0.42, (floor(i / 8) - 1) * 0.6, 0.09 + (i * 7 % 4) * 0.02]), agents = Array.from({ length: 9 }, (_, i) => { const a = i / 9 * TAU; return [cos(a) * 1.25, Y[2] + 0.17, sin(a) * 0.72]; }), bot = sign('agent'), mind = [0, 1.25, 0];
  return [[2.6, () => { const k = floor(R() * 3), t = R() * 2 - 1, s = R() < 0.5 ? -1 : 1, e = R() < 0.5; return out(e ? t * W : s * W, Y[k], e ? s * D : t * D, 1 + wrap(t / 2 + 0.5), [P[1], MINT, PINK][k], 0.9, 0.18); }],
    [2, () => { const k = floor(R() * 3), g = R() < 0.5; return out(g ? floor(R() * 15 - 7) / 7 * W : (R() * 2 - 1) * W, Y[k], g ? (R() * 2 - 1) * D : floor(R() * 9 - 4) / 4 * D, 0, [P[1], MINT, PINK][k], 0.22, 0.1); }],
    [3, () => { const [x, z, h] = pick(boxes); return out(...crate(x, Y[0] + h + 0.01, z, 0.11, h, 0.11, 0.003), 0.05, P[2], 0.7, 0.13); }],
    [3, () => { const a = R() * TAU, d = 1 + sin(a) ** 2, w = floor(R() * 5 - 2) * 0.035; return out(cos(a) / d * (1.45 + w), Y[1] + 0.06, sin(a) * cos(a) / d * (1.7 + w), 1 + wrap(a / TAU * 2), ramp([MINT, WHITE, MINT], a / TAU), 0.75, 0.17); }],
    [3, () => { const a = pick(agents), [x, y] = bot(); return out(a[0] + x * 0.15, a[1] + y * 0.15, a[2], 0.15, WHITE, 0.95, 0.19); }],
    [3, () => { const i = floor(R() * 9), j = (i + 1 + floor(R() * 4)) % 9, f = R(), p = at(agents[i], agents[j], f); return out(p[0], p[1] + sin(f * PI) * 0.12, p[2], string(1 + (i + j) % 4, f), PINK, 0.5, 0.12); }],
    [3, () => { const i = floor(R() * 9), f = R(), p = bend(agents[i], [agents[i][0] * 0.7, 0.95, agents[i][2] * 0.7], mind, f); return out(...p, string(1 + i % 6, f), ramp([PINK, GOLD], f), 0.65, 0.15); }],
    [3.6, () => { const i = floor(R() * 36), a = i / 36 * TAU, f = R(); return out(cos(a) * W * 0.96, Y[0] + f * (Y[2] - Y[0]), sin(a) * D * 0.95, string(1 + i % 7, f), ramp([P[1], MINT, PINK], f), 0.5, 0.12); }],
    [2.2, () => { const v = ball(), g = floor(R() * 5), a = R() * TAU, r = 0.32; return R() < 0.5 ? out(mind[0] + v[0] * 0.24, mind[1] + v[1] * 0.24, v[2] * 0.24, 2.3, GOLD, 0.6, 0.15) : out(cos(a) * r * cos(g), mind[1] + sin(a) * r, cos(a) * r * sin(g), 1 + wrap(a / TAU), WHITE, 0.7, 0.14); }], [0.9, glow(...mind, 0.09, GOLD)],
    [1.2, () => { const l = floor(R() * 15), n = floor(R() * 9), on = (l * 7 + n * 5) % 4 < 2; return out((R() < 0.5 ? -1 : 1) * (2.15 + n * 0.09 + R() * 0.06), -1 + l * 0.15, -0.2, on ? 1 + wrap(l / 15 + n * 0.05) : 0, on ? P[2] : P[1], on ? 0.7 : 0.1, 0.15); }]];
}, { cam: [0.5, 0.3, 7.5, 0.18, 0.5], fig: { x: -2.3, y: -1.4, to: [-0.6, 0.9, 0] } }];
ART.sight = [['#1c1040', '#6a4ae0', '#ffb070', '#7cffc4'], (P) => { // teaching machines to see the road
  const C = [[0.75, 0.9, 1], [-0.85, -1.4, 1], [0.95, -3.8, 1], [-0.7, -6.6, 1]], Z = () => 2.8 - pow(R(), 1.2) * 13;
  const car = (z) => { const u = R() * 2 - 1, q = R(), s = R() < 0.5 ? -1 : 1, prof = [[-0.5, 0.02], [-0.5, 0.2], [-0.27, 0.24], [-0.15, 0.42], [0.2, 0.42], [0.34, 0.24], [0.5, 0.2], [0.5, 0.02], [-0.5, 0.02]]; const i = floor(R() * 8), t = R(), a = prof[i], b = prof[i + 1]; return [(q < 0.7 ? s : u) * 0.27, a[1] + (b[1] - a[1]) * t, (a[0] + (b[0] - a[0]) * t) * 1.15]; };
  return [[4, () => { const [x, z] = pick(C), p = car(); return out(x + p[0], -1.05 + p[1], z + p[2], 0, P[2], 0.62, 0.16); }],
    [2.6, () => { const [x, z] = pick(C), c = floor(R() * 8), sx = c & 1 ? 1 : -1, sy = c & 2 ? 1 : 0, sz = c & 4 ? 1 : -1, ax = floor(R() * 3), t = R() * 0.3, p = [sx * 0.4, sy * 0.62, sz * 0.72]; p[ax] -= (ax === 1 ? (sy ? 1 : -1) * 0.62 : ax ? sz * 1.44 : sx * 0.8) * t; return out(x + p[0], -1.08 + p[1], z + p[2], 6.04, P[3], 0.95, 0.28); }],
    [3, () => { const z = Z(), l = floor(R() * 4); if (l === 1 || l === 2) { const d = floor(z * 1.4) / 1.4 + R() * 0.35; return out(0 + G() * 0.015, -1.1, d, 1 + wrap(-z / 13), WHITE, 0.6, 0.2); } return out((l ? 1 : -1) * 1.6 + G() * 0.015, -1.1, z, 1 + wrap(-z / 13), P[1], 0.8, 0.25); }],
    [2.6, () => { const c = pick(C), t = R(), e = [c[0] + (R() < 0.5 ? -0.4 : 0.4), -1.08 + (R() < 0.5 ? 0 : 0.62), c[1] + 0.7], p = at([0, 1.5, 1.6], e, t); return out(...p, 1 + F(t), P[3], 0.16, 0.1); }], [2.4, () => { const s = R() < 0.5 ? -1 : 1, z = Z(), x = 2 + R() * R() * 4; return out(s * x, -1.1 + R() * R() * (0.6 + noise(x, floor(z)) * 0.8), z, 0, ramp(P, R() * 0.4), 0.4, 0.2); }], [0.8, glow(0, -0.5, -10, 0.5, P[2], 0.6)]];
}, { cam: [0, 0.12, 6.2, 0.14, 0.12], far: 0.3, fig: { x: -1.5, y: -1.32, z: 0.6, to: [0, 0.2, 1] } }];
ART.integrator = [['#101428', '#5a6cb8', '#d8e4ff', '#ffffff'], (P) => { // confusion goes in, order comes out
  const S = pal('#ff5a6e', '#ff9a4a', '#ffe06a', '#6af09a', '#5ad0ff', '#6a7cff', '#c070ff'), V = [[0, 1.25], [-0.95, -0.5], [0.95, -0.5]];
  return [[3.6, () => { const i = floor(R() * 3), a = V[i], b = V[(i + 1) % 3], t = R(), s = R() < 0.5 ? -0.4 : 0.4, k = R(); if (k < 0.2) return out(a[0], a[1], s * (R() * 2 - 1), 0, P[2], 0.7, 0.18); if (k < 0.3) return out(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, (R() * 2 - 1) * 0.4, 0, P[1], 0.24, 0.12); return out(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, s, 1 + F((i + t) / 3), P[2], 0.7, 0.2); }],
    [4, () => { const f = pow(R(), 0.7), s = floor(R() * 26), q = s * 1.7 + f * (6 + s % 5 * 3), w = (1 - f) * (0.5 + (s % 6) * 0.11); return out(-3.5 + f * 3.02, 0.35 + sin(q) * w + (1 - f) * G() * 0.12, cos(q * 1.3 + s) * w, 1 + F(f), ramp(P, 0.3 + f * 0.7), 0.4, 0.15 + R() * 0.15); }],
    [6, () => { const i = floor(R() * 7), t = R(), y = 0.42 - i * 0.045; return out(0.42 + t * 3.3, y + (0.62 - i * 0.24) * t + G() * (0.006 + t * 0.012), G() * 0.05, 1 + F(t * 0.96), S[i], 0.75, 0.2 + R() * 0.15); }], [1, () => { const t = R(); return out(-0.48 + t * 0.9, 0.35 + 0.05 * t + G() * 0.03 * t, G() * 0.03, 1 + F(t), WHITE, 0.6, 0.25); }]];
}, { cam: [0, 0.04, 6.6, 0.12, 0.3], fig: { x: -0.05, y: -1.12, to: [0, 0.2, 0] } }];
ART.architect = [['#14183c', '#4a5cd0', '#8fe8d8', '#ffd09a'], (P) => { // a person and a machine, growing one world between them
  const W = 1.45, base = -1.2, H = 2.15, land = (v) => noise(v[0] * 2.2 + 3, v[2] * 2.2 + v[1] * 2.6) > 0.1;
  return [[4.4, () => { const [x, y, z, t] = body(); return out(-W + x * H, base + y * H, z * H, 1 + wrap(t * 0.5 + 0.2), P[3], 0.55, 0.14); }],
    [4.4, () => { const [x, y, z] = body(), g = 0.075, X = x * H, Y = y * H, q = (v) => (floor(v / g) + 0.5) * g, e = floor(R() * 3), o = [G() * 0.004, G() * 0.004, G() * 0.004]; o[e] = (R() - 0.5) * g; return out(W + q(X) + o[0], base + q(Y) + o[1], q(z * H) + o[2], 0, P[2], 0.55, 0.13); }],
    [3, () => { let v = ball(), k = 0; const grid = R() < 0.3; while (!grid && !land(v) && k++ < 8) v = ball(); return out(v[0] * 0.5, 0.3 + v[1] * 0.5, v[2] * 0.5, 2.25, grid ? P[1] : hex('#9af0b8'), grid ? 0.3 : 0.6, 0.2); }],
    [3, () => { const s = R() < 0.5 ? -1 : 1, t = R(), k = floor(R() * 9), f = k / 9 * TAU + t * 6, w = 0.07 * sin(t * PI), p = bend([s * (W - 0.55), base + 0.47 * H, 0.1], [s * 0.75, 0.75, 0.2], [s * 0.35, 0.3, 0], t); return out(p[0], p[1] + cos(f) * w, p[2] + sin(f) * w, 1 + F(t), s < 0 ? P[3] : P[2], 0.65, 0.18); }],
    [1.4, () => { const a = R() * TAU, r = 0.75 + G() * 0.012; return out(cos(a) * r, 0.3 + sin(a) * 0.2, sin(a) * r, 1 + wrap(a / TAU), WHITE, 0.5, 0.2); }], [1.4, () => { const a = R() * TAU, m = sqrt(R()) * 2.4; return out(cos(a) * m, base, sin(a) * m, 0, P[1], 0.4 * exp(-m * 0.6), 0.2); }]];
}, { cam: [0, 0.08, 6.4, 0.14, 0.35], fig: { y: -60, still: true } }];

ART.emblem = [['#0d0a24', '#8a3f5c', '#ffb878', '#fff3dc'], (P) => { // the emblem. A figure that is an A, a string that is a W, a head that is the first spark
  const U = (x, y) => [(x - 32) / 21, (33 - y) / 21 + 0.22], cubic = (a, b, c, d, t) => { const e = 1 - t; return a * e * e * e + 3 * b * e * e * t + 3 * c * e * t * t + d * t * t * t; }, tone = (y) => ramp([hex('#f0806a'), P[2], P[3]], (y + 1) / 2.2);
  const wave = (f) => { const s = floor(f * 2.999), t = f * 3 - s, m = [[20.5, 38, 22.5, 52, 27.5, 52, 29.5, 42], [29.5, 42, 31.17, 35.33, 32.83, 35.33, 34.5, 42], [34.5, 42, 36.5, 52, 41.5, 52, 43.5, 38]][min(2, s)]; return U(cubic(m[0], m[2], m[4], m[6], t), cubic(m[1], m[3], m[5], m[7], t)); };
  const [sx, sy] = U(32, 8), RR = 28.5 / 21;
  return [[5, () => { const f = R(), s = floor(R() * 7), a = 0.42 + f * (TAU - 0.84), q = s / 7 * TAU + a * 9, w = 0.028; return out(sin(a) * (RR + cos(q) * w), 0.22 + cos(a) * (RR + cos(q) * w), sin(q) * w, 1 + wrap(f), tone(cos(a)), 0.6, 0.15); }],
    [6, () => { const s = R() < 0.5 ? -1 : 1, t = R(), [x, y] = U(32 + s * 20.5 * t, 19.5 + 33 * t), u = R() * 2 - 1, e = R() < 0.4 ? Math.sign(u) : u; return out(x + e * 0.075 * s, y + e * 0.047, (R() * 2 - 1) * 0.09, 1 + wrap(1 - t), tone(y), abs(e) === 1 ? 0.8 : 0.42, 0.16); }],
    [7, () => { const f = R(), i = floor(R() * 7), [x, y] = wave(f), o = (i - 3) * 0.022; return out(x + G() * 0.004, y + o, o * 1.5, string(3 + i % 5, f), mix(tone(y), hex('#8fe4ff'), i % 3 === 1 ? 0.7 : 0), 0.62, 0.16); }],
    [2.6, () => { const a = R() * TAU, c = pow(abs(cos(a)), 3) * Math.sign(cos(a)), d = pow(abs(sin(a)), 3) * Math.sign(sin(a)), m = R() < 0.4 ? 1 : sqrt(R()), r = 0.38 * m; return out(sx + c * r, sy + d * r, G() * 0.015, 6.06, P[3], 0.75, 0.2); }], [0.7, glow(sx, sy, 0, 0.07, WHITE)],
    [2.4, () => { const i = floor(R() * 56), a = i / 56 * TAU, t = R(), m = 0.42 + t * (0.8 + (i * 7 % 5) * 0.6); return out(sx + cos(a) * m, sy + sin(a) * m, -0.3, 1 + wrap(t + i * 0.13), P[2], 0.34 * (1 - t), 0.13); }],
    [1.6, () => { const a = R() * TAU, m = 1.55 + floor(R() * 4) * 0.3; return out(cos(a) * m, U(32, 61.5)[1], sin(a) * m * 0.5, 1 + wrap(a / TAU * 2), P[1], 0.5, 0.13); }]];
}, { cam: [0, 0.03, 7.3, 0.08, 0.42], fig: { x: -2.1, y: -1.14, s: 0.46, to: [-1.0, -0.2, 0] } }];

/* ---------- A career, its breadth, and two smaller worlds ---------- */
ART.ascent = [['#0c0a2c', '#4a4ae0', '#ff9a6c', '#fff0d0'], (P) => { // one path of light, climbing through four worlds towards a star
  const HUE = [hex('#7a8cff'), hex('#4fdcff'), hex('#ffb45c'), hex('#ff7ac0'), hex('#fff0d0')], way = (u) => { const a = 2.75 + u * 7.4, r = 2.75 * (1 - u * 0.62); return [cos(a) * r, -1.2 + u * 2.35 + sin(u * PI) * 0.1, sin(a) * r * 0.8]; }, tone = (u) => ramp(HUE, u);
  const W = [['spark', 0.09, 0.27], ['tower', 0.35, 0.33], ['bridge', 0.6, 0.35], ['agent', 0.85, 0.38]].map(([g, u, r], i) => { const p = way(u); return { g: sign(g), p: [p[0], p[1] + r + 0.12, p[2]], r, c: HUE[i], u }; }), top = way(1), star = [top[0], top[1] + 0.32, top[2]];
  const leaf = Array.from({ length: 90 }, (_, i) => { const u = 0.08 + (i / 90) * 0.9, p = way(u), a = i * 2.4, l = 0.35 + R() * 0.75; return [p, [p[0] + cos(a) * l, p[1] + 0.15 + R() * 0.55, p[2] + sin(a) * l], u, i]; });
  return [[9, () => { const f = R(), s = floor(R() * 11), o = (s - 5) / 5, p = way(f), l = hypot(p[0], p[2]) || 1, w = 0.24 * (1 - f * 0.5); return out(p[0] + p[0] / l * o * w, p[1] - abs(o) * 0.02, p[2] + p[2] / l * o * w, string(2 + s % 7, wrap(f * 3)), tone(f), 0.45 + f * 0.4, 0.15); }],
    [3, () => { const f = R(), p = way(f); return out(p[0] + G() * 0.02, p[1] + 0.02 + G() * 0.012, p[2] + G() * 0.02, 1 + wrap(f * 5), WHITE, 0.75, 0.22); }],
    [3.6, () => { const w = pick(W), [x, y] = w.g(), k = w.r * 0.66; return out(w.p[0] + x * k + G() * 0.004, w.p[1] + y * k + G() * 0.004, w.p[2] + 0.02, 0.1, mix(w.c, WHITE, 0.35), 1, 0.2); }],
    [4, () => { const w = pick(W), q = floor(R() * 4), a = R() * TAU, r = w.r * (1.06 + (q % 2) * 0.1), t = q * 0.8; return out(w.p[0] + cos(a) * r, w.p[1] + sin(a) * r * (q < 2 ? 1 : cos(t)), w.p[2] + (q < 2 ? 0 : sin(a) * r * sin(t)), 1 + wrap(a / TAU * 2), w.c, 0.62, 0.15); }],
    [2.6, () => { const [a, b, u, i] = pick(leaf), f = R(), p = at(a, b, f); return R() < 0.25 ? out(b[0] + G() * 0.012, b[1] + G() * 0.012, b[2] + G() * 0.012, 6.03, tone(u), 0.9, 0.35) : out(p[0], p[1] + sin(f * PI) * 0.08, p[2], string(1 + i % 5, f), tone(u), 0.42, 0.12); }],
    [1.4, glow(...star, 0.12, WHITE, 0.9)], [2, () => { const i = floor(R() * 40), a = i / 40 * TAU, t = pow(R(), 1.6), l = i % 5 ? 0.45 : 1.15; return out(star[0] + cos(a) * t * l, star[1] + sin(a) * t * l, star[2], 1 + wrap(t + i * 0.17), P[3], 0.6 * (1 - t), 0.16); }],
    [1.6, () => { const f = R(), p = way(f); return out(p[0] + G() * 0.05, -1.25 + (p[1] + 1.2) * R(), p[2] + G() * 0.05, 3.03, tone(f), 0.2, 0.12); }], [2, sea(P, -1.28, 0.4, 4.6)]];
}, { cam: [0.1, 0.17, 7.9, 0.16, 0.22], fig: { x: -2.35, y: -1.32, z: 0.6, to: [-1.6, -0.6, 0.7] } }];
ART.breadth = [['#0c0a30', '#5a4ae0', '#ffb070', '#fff2d8'], (P) => { // a career as a river: each field joins in the year it began, winds around the others, and all of them arrive as one light
  const C = pal('#ffd08a', '#5fd4ff', '#7f9cff', '#ff8fa8', '#ffb060', '#8ff0a8', '#c79aff', '#6ff0e0'), X = [-2.75, -1.55, -1.45, -1.3, -0.2, 0.55, 0.65, 0.75], END = 1.95, wide = (x) => 1.05 * pow(max(0, (END - x) / 4.7), 0.62);
  const road = (i, x, k) => { const a = x * 1.25 + i / 8 * TAU + 0.6, w = wide(x) * (0.8 + 0.2 * sin(i * 2.7)), o = k * TAU, r = 0.02 + 0.1 * wide(x) * (0.6 + 0.4 * sin(x * 3 + i)), join = min(1, (x - X[i]) / 1.15), e = 1 - join * join * (3 - 2 * join), far = i % 2 ? 1 : -1; return [x - e * 0.35, 0.1 + cos(a) * w * (1 - e) + far * e * e * (1.25 + (i % 3) * 0.2) + cos(o + x * 4) * r, sin(a) * w * (1 - e) + sin(o + x * 4) * r - e * 0.6]; };
  return [[22, () => { const i = floor(R() * 8), f = R(), x = X[i] + (END - X[i]) * f, k = floor(R() * 4) / 4; return out(...road(i, x, k), string(1 + (i + floor(k * 4)) % 5, f), C[i], 0.8 - 0.55 * f * f, 0.16 - 0.04 * f); }],
    [5, () => { const i = floor(R() * 8), f = R(), x = X[i] + (END - X[i]) * f, p = road(i, x, R()); return out(p[0] + G() * 0.02, p[1] + G() * 0.03, p[2] + G() * 0.03, 1 + wrap(f * 3 + i * 0.13), C[i], 0.7 - 0.45 * f, 0.15 + R() * 0.12); }],
    [3, () => { const g = [-1.42, -0.2, 0.66][floor(R() * 3)], a = R() * TAU, k = floor(R() * 2), r = wide(g) + 0.34 + k * 0.05; return out(g + G() * 0.004, 0.1 + cos(a) * r, sin(a) * r, 1 + wrap(a / TAU * 3), WHITE, 0.5 - k * 0.25, 0.14); }],
    [1, glow(END, 0.1, 0, 0.07, WHITE, 0.8)], [3, () => { const v = ball(), f = R(), q = floor(R() * 8), r = 0.1 + f * (0.35 + (q % 3) * 0.2); return out(END + v[0] * r, 0.1 + v[1] * r, v[2] * r, 5 + F(f), C[q], 0.55, 0.14); }],
    [3, () => { const a = R() * TAU, q = floor(R() * 4), r = 0.42 + q * 0.12, t = q * 0.8; return out(END + cos(a) * r * cos(t), 0.1 + sin(a) * r, cos(a) * r * sin(t), string(3 + q, a / TAU), C[q * 2], 0.6, 0.14); }],
    [1.6, () => out((R() * 2 - 1) * 3, G() * 0.9, G() * 0.9, 0, C[floor(R() * 8)], 0.25, R() * 0.35)]];
}, { cam: [-0.34, 0.14, 6.6, 0.16, 0.4] }];
ART.tools = [['#0a1230', '#4a62e8', '#5fe0c8', '#fff0d0'], (P) => { // tools are tried on the same piece of work. Light measures each one, and the one that helps people most rises
  const L = [[0, 0.7], [0.16, 1.05], [0.32, 0.6], [0.32, 0.95], [0.48, 0.5], [0.32, 0.75], [0.16, 0.4], [0, 0.85]].map(([x, w], i) => ({ x: -0.72 + x, w, y: 1.62 - i * 0.15, i })), INK = pal('#7f9cff', '#5fe0c8', '#ffc875', '#c79aff');
  const T = [[-2.15, 0.75], [-1.3, 1.1], [1.25, 1.65], [2.1, 0.9]].map(([x, h], i) => ({ x, h, i, z: 0.35 - (i % 2) * 0.3, best: i === 2, c: INK[i] })), Y = -1.05;
  const gem = (r) => { const v = ball(), m = abs(v[0]) + abs(v[1]) + abs(v[2]), e = R() < 0.55; if (e) v[floor(R() * 3)] = 0; const n = e ? abs(v[0]) + abs(v[1]) + abs(v[2]) || 1 : m; return [v[0] / n * r, v[1] / n * r * 1.35, v[2] / n * r]; };
  return [[4, () => out(...crate(0, 1.08, 0, 0.98, 0.82, 0.03), 0, mix(P[1], WHITE, 0.3), 0.6, 0.14)], [1, () => out(-0.98 + R() * 1.96, 1.74, 0.03, 0, P[1], 0.5, 0.12)],
    [8, () => { const l = pick(L), f = R(), n = floor(f * 5); return out(l.x + f * l.w * 1.1, l.y + G() * 0.01, 0.04, 1 + wrap(f * 0.5 - l.i * 0.12), INK[(n + l.i) % 4], 0.85, 0.15); }],
    [6, () => { const t = pick(T), f = R(), k = floor(R() * 10) / 10 * TAU; return out(t.x + cos(k) * 0.17, Y + f * t.h, t.z + sin(k) * 0.17, 1 + wrap(f * 1.4), t.c, t.best ? 0.85 : 0.5, 0.14); }],
    [2.4, () => { const t = pick(T), n = floor(R() * 7) / 7, a = R() * TAU; return out(t.x + cos(a) * 0.23, Y + n * t.h, t.z + sin(a) * 0.23, 0.2, mix(t.c, WHITE, 0.3), 0.5, 0.12); }],
    [6, () => { const t = pick(T), [x, y, z] = gem(t.best ? 0.25 : 0.18); return out(t.x + x, Y + t.h + 0.36 + y, t.z + z, 6.1, mix(t.c, WHITE, t.best ? 0.45 : 0.1), t.best ? 1 : 0.7, 0.15); }],
    [5, () => { const t = pick(T), l = L[1 + t.i], f = R(), k = floor(R() * 3) - 1, p = bend([t.x, Y + t.h + 0.36, t.z], [t.x * 0.8, 2 + t.i % 2 * 0.2, 0.6], [t.x < 0 ? -0.98 : 0.98, l.y - k * 0.05, 0.02], f); return out(...p, string(1 + (t.i + k + 1) % 5, f), t.c, 0.5, 0.14); }],
    [4, () => { const f = R(), i = floor(R() * 9), x = (i - 4) * 0.34, p = bend([x, Y - 0.34, 0.95], [x * 0.7, 0, 0.8], [x * 0.18, 0.28, 0.06], f); return out(...p, 1 + wrap(f + i * 0.13), mix(P[2], P[3], i / 9), 0.36, 0.13); }],
    [3.6, () => { const i = floor(R() * 9), x = (i - 4) * 0.34, h = R(); return h < 0.4 ? out(x + G() * 0.022, Y - 0.2 + G() * 0.024, 0.95, 6.1, P[3], 0.8, 0.15) : out(x + (R() - 0.5) * 0.14 * (1 - h * 0.4), Y - 0.27 - (h - 0.4) * 0.36, 0.95, 0, P[3], 0.6, 0.14); }], [1.5, sea(P, -1.6, 0.18, 3.4)]];
}, { cam: [0.1, 0.12, 8, 0.16, 0.4] }];
ART.taut = [['#0c1030', '#4a58e8', '#ff8fa8', '#ffe2b0'], (P) => { // short skills, each with its own thread. Together they become one cloth, and a golden stitch is the way through it
  const INK = pal('#ff9a6c', '#ffd27a', '#7ff0c0', '#6cc8ff', '#c08bff'), N = 5, Y = 0.42, X0 = -0.35, X1 = 2.5, card = (i) => [-2.35 + (i % 2) * 0.2, Y + (2 - i) * 0.46, 0.25 - (i % 2) * 0.3];
  const cloth = (u, v) => { const w = u * u; return [X0 + (X1 - X0) * u, Y + (v - 0.5) * 2 * (0.98 - 0.1 * sin(u * 5)) + sin(u * 4.6 + 0.4) * 0.16 * w, sin(u * 6.2 + v * 2.2) * 0.3 * (0.2 + w)]; };
  const way = [[0, 0.5], [0.16, 0.78], [0.32, 0.36], [0.5, 0.7], [0.68, 0.24], [0.86, 0.56], [1, 0.5]], along = (f) => { const q = min(5.999, f * 6), i = floor(q), e = q - i, s = e * e * (3 - 2 * e); return cloth((i + e) / 6 * 0.98, way[i][1] + (way[i + 1][1] - way[i][1]) * s); };
  return [[11, () => { const j = floor(R() * 45), v = (j + 0.5) / 45, u = R(), p = cloth(u, v), i = min(4, floor((1 - v) * N)), up = sin(u * PI * 30 + (j % 2) * PI) * 0.025; return out(p[0], p[1], p[2] + up, 1 + wrap(u * 0.8 + j * 0.37), mix(INK[i], WHITE, j % 3 === 1 ? 0.3 : 0), 0.85, 0.15); }],
    [7, () => { const j = floor(R() * 60), u = (j + 0.5) / 60, v = R(), p = cloth(u, v), i = min(4, floor((1 - v) * N)), up = -sin(v * PI * 45 + (j % 2) * PI) * 0.025, dye = sin(u * 26) * sin(v * 15) > 0.25; return out(p[0], p[1], p[2] + up, 0, dye ? mix(INK[(i + 2) % N], P[3], 0.35) : mix(P[1], INK[i], 0.3), dye ? 0.9 : 0.45, 0.14); }],
    [6, () => { const i = floor(R() * N), k = floor(R() * 7), v = 1 - (i + (k + 0.5) / 7) / N, c = card(i), f = R(), p = bend([c[0] + 0.3, c[1], c[2]], [-1.1, c[1] * 0.6 + Y * 0.4 + (k - 3) * 0.02, 0.5], cloth(0, v), f); return out(...p, string(1 + (i + k) % 5, f), INK[i], 0.75, 0.14); }],
    [6, () => { const i = floor(R() * N), c = card(i), e = R(), u = R() * 2 - 1, n = floor(R() * 3); return e < 0.55 ? out(c[0] + (R() < 0.5 ? Math.sign(u) * 0.3 : u * 0.3), c[1] + (R() < 0.5 ? (R() < 0.5 ? -0.17 : 0.17) : (R() * 2 - 1) * 0.17), c[2], 6.1, INK[i], 0.8, 0.14) : out(c[0] - 0.2 + R() * (n === 2 ? 0.22 : 0.4), c[1] + 0.085 - n * 0.085, c[2] + 0.01, 1 + wrap(R() * 0.3 + n * 0.3 + i * 0.2), mix(INK[i], WHITE, 0.5), 0.7, 0.13); }],
    [4, () => { const f = R(), d = wrap(f * 34); if (d > 0.66) return out(0, -9, 0, 0, P[3], 0, 0); const p = along(f); return out(p[0] + G() * 0.008, p[1] + G() * 0.008, p[2] + 0.07, 1 + wrap(f), mix(P[3], WHITE, 0.4), 1, 0.19); }],
    [2, () => { const i = 1 + floor(R() * 5), p = cloth(i / 6 * 0.98, way[i][1]), a = R() * TAU; return out(p[0] + cos(a) * 0.085, p[1] + sin(a) * 0.085, p[2] + 0.09, 6.1, P[3], 0.95, 0.15); }],
    [1.6, () => { const f = R(), p = cloth(0.98, 0.5), w = 0.018 * (1 - f); return out(p[0] + 0.06 + f * 0.62, p[1] + f * 0.24 + G() * w, p[2] + 0.08 + G() * w, 0, WHITE, 0.95, 0.15); }],
    [1.4, () => { const s = R() < 0.5 ? 0 : 1, v = R() * 1.12 - 0.06, p = cloth(0, v); return out(p[0] - 0.02 + s * 0.05, p[1], p[2], 0, P[3], 0.7, 0.15); }], [1.5, sea(P, -1.4, 0.18, 3.5)]];
}, { cam: [0.1, 0.1, 7.3, 0.2, 0.4] }];
ART.relay = [['#1a0a34', '#7a4cf0', '#ff9a6c', '#ffeccc'], (P) => { // a voice becomes a goal. It is handed from one specialist to the next, and comes back as an answer
  const N = 6, RAD = 1.12, C = [0.25, 0.42, 0], INK = pal('#ff9a6c', '#ffcf7a', '#8ff0b0', '#66d8ff', '#a58bff', '#ff8ad0'), S = Array.from({ length: N }, (_, i) => { const a = PI + (i + 0.5) / N * TAU; return { a, c: INK[i], p: [C[0] + cos(a) * RAD * 1.25, C[1] + sin(a) * RAD, sin(a * 2) * 0.25] }; });
  return [[7, () => { const f = R(), x = -2.9 + f * 2.1, e = sin(PI * f) * (0.35 + 0.65 * abs(sin(f * 19))) * 0.62, k = floor(R() * 7) / 3 - 1; return out(x, C[1] + e * k * sin(f * 34 + k), k * 0.12, string(3 + floor(k + 1), f), mix(P[1], P[2], f), 0.75, 0.14); }],
    [5, () => { const b = floor(R() * 30), x = -2.9 + b * 0.07, e = sin(PI * b / 30) * (0.2 + 0.8 * abs(sin(b * 2.3))) * 0.7; return out(x, C[1] + (R() * 2 - 1) * e, -0.25, 6.2, P[2], 0.5, 0.13); }],
    [3, () => { const v = ball(), r = 0.27; return out(C[0] + v[0] * r, C[1] + v[1] * r, v[2] * r, 2.15, mix(P[3], P[2], R() * 0.5), 0.8, 0.15); }], [1.3, glow(...C, 0.08, P[3], 0.9)],
    [7, () => { const s = pick(S), v = ball(), q = floor(R() * 2), r = 0.19 + q * 0.07; if (q) { const a = R() * TAU; return out(s.p[0] + cos(a) * r, s.p[1] + sin(a) * r, s.p[2], 1 + wrap(a / TAU), s.c, 0.6, 0.13); } return out(s.p[0] + v[0] * r, s.p[1] + v[1] * r, s.p[2] + v[2] * r, 6.08, s.c, 0.75, 0.15); }],
    [7, () => { const i = floor(R() * N), a = S[i], b = S[(i + 1) % N], f = R(), k = floor(R() * 3) - 1, m = a.p.map((v, j) => C[j] + ((v + b.p[j]) / 2 - C[j]) * 1.45), p = bend(a.p, m, b.p, f); return out(p[0], p[1] + k * 0.025, p[2] + k * 0.03, 1 + wrap((i + f) / N), mix(a.c, b.c, f), 0.95, 0.16); }],
    [4, () => { const s = pick(S), f = R(), p = at(C, s.p, f); return out(...p, string(1 + floor(s.a) % 5, f), s.c, 0.35, 0.12); }],
    [4, () => { const f = R(), k = floor(R() * 5) / 2 - 1, p = bend([C[0], C[1], 0], [1.5, 0.2, 0.7], [2.5, C[1], 0.15], f); return out(p[0], p[1] + k * 0.05 * (1 - f), p[2], 1 + wrap(f), P[3], 0.6, 0.14); }],
    [4, () => { const e = R(), u = R() * 2 - 1, v = R() * 2 - 1, n = floor(R() * 5); return e < 0.5 ? out(2.5 + (R() < 0.5 ? Math.sign(u) * 0.3 : u * 0.3), C[1] + (R() < 0.5 ? Math.sign(v) * 0.4 : v * 0.4), 0.15, 0, P[3], 0.6, 0.14) : out(2.3 + R() * (n % 2 ? 0.4 : 0.3), C[1] + 0.26 - n * 0.13, 0.16, 1 + wrap(R() * 0.4 + n * 0.2), INK[n], 0.8, 0.14); }], [1.5, sea(P, -1.5, 0.2, 3.5)]];
}, { cam: [0.04, 0.12, 7.3, 0.2, 0.4] }];
ART.midula = [['#1c0f08', '#b5532c', '#e6a94c', '#fff0d2'], (P) => { // the open courtyard at the heart of a Sri Lankan house. The sky comes in, and the lamps are lit
  const IN = 0.86, OUT = 2.05, LOW = 0.02, TOP = 0.86, side = () => floor(R() * 4) * PI / 2, turn = (x, y, z, a) => [x * cos(a) - z * sin(a), y, x * sin(a) + z * cos(a)], LAMP = hex('#ffb45a'), LEAF = hex('#5fc08a'), SKY = hex('#8fb4ff');
  const roof = (u, f) => { const q = f < 0.5 ? f * 2 : 2 - f * 2, r = IN - 0.1 + f * (OUT - IN + 0.2); return [u * r, LOW + 0.28 + q * (TOP - LOW - 0.28), r]; }; // two slopes: one toward the garden, one toward the courtyard
  const lamps = Array.from({ length: 8 }, (_, i) => { const a = floor(i / 2) * PI / 2; return turn((i % 2 ? 1 : -1) * 0.45, 0.02, IN, a); });
  return [[10, () => { const a = side(), n = floor(R() * 26), u = (n / 25) * 2 - 1, f = R(); return out(...turn(...roof(u, f), a), 0, mix(P[1], P[2], f * 0.5 + R() * 0.2), 0.55, 0.14); }],
    [4, () => { const a = side(), k = floor(R() * 3), f = [0, 0.5, 1][k], u = R() * 2 - 1; return out(...turn(...roof(u, f), a), 1 + wrap(u * 0.5 + a), mix(P[2], WHITE, 0.4), 0.9, 0.17); }],
    [4, () => { const i = floor(R() * 4) * PI / 2, f = R(); return out(...turn(...roof(1, f), i), 0, mix(P[2], WHITE, 0.3), 0.85, 0.16); }],
    [6, () => { const a = side(), f = floor(R() * 9) / 8, u = R() * 2 - 1; return out(...turn(...roof(u, f), a), 0.3, mix(P[1], P[3], f === 0.5 ? 0.7 : 0.15), f === 0.5 ? 0.9 : 0.45, 0.14); }],
    [5, () => { const a = side(), n = floor(R() * 5) / 2 - 1, k = R() * TAU; return out(...turn(n * IN + cos(k) * 0.035, -0.78 + R() * (LOW + 1.02), IN + sin(k) * 0.035, a), 0, mix(P[2], WHITE, 0.25), 0.65, 0.14); }],
    [3, () => { const a = side(), k = floor(R() * 2); return out(...turn((R() * 2 - 1) * (k ? OUT : IN + 0.12), -0.8, k ? OUT : IN + 0.12, a), 0, P[1], 0.5, 0.13); }],
    [5, () => { const l = pick(lamps); return glow(l[0], l[1], l[2], 0.05, LAMP, 0.85, 6.15)(); }], [2.4, () => { const l = pick(lamps), a = R() * TAU, m = sqrt(R()) * 0.5; return out(l[0] + cos(a) * m, -0.79, l[2] + sin(a) * m, 0.5, LAMP, 0.3 * (1 - m * 1.6), 0.18); }],
    [5, () => { const f = R(), a = floor(R() * 40) / 40 * TAU, r = 0.12 + (floor(R() * 4) / 4) * 0.55; return out(cos(a) * r * (1 + f * 0.25), -0.78 + f * 3.3, sin(a) * r * (1 + f * 0.25), 1 + wrap(1 - f + r), mix(SKY, WHITE, 0.35), 0.36 * (1 - f * 0.65), 0.12); }],
    [3, () => { const a = R() * TAU, m = floor(R() * 3) / 3 * 0.4 + 0.12; return out(cos(a) * m, -0.77, sin(a) * m, 5 + F(m), mix(SKY, WHITE, 0.4), 0.7, 0.14); }],
    [3, () => { const i = floor(R() * 4), a = i * PI / 2 + PI / 4, f = R(), t = R() * TAU, s = sin(PI * f) * 0.09; return out(cos(a) * 0.62 + cos(t) * (f * 0.2 + s), -0.78 + f * 0.42, sin(a) * 0.62 + sin(t) * (f * 0.2 + s), 0.6, mix(LEAF, P[3], f * 0.3), 0.6, 0.15); }], [1.6, sea(P, -1.15, 0.12, 3.6)]];
}, { cam: [0.5, 0.52, 6.5, 0.2, 0.5] }];
ART['context-atlas'] = [['#06203c', '#2a6cf0', '#5ff0b0', '#ffe6b0'], (P) => { // a question lands among thousands of cards. The nearest ones wake, and only they become the answer
  const Q = [0.35, -0.5, 0.2], cards = Array.from({ length: 70 }, (_, i) => { const a = i * 2.4, r = 0.45 + sqrt(i / 70) * 2.1; return [cos(a) * r, -0.55 + sin(i * 1.7) * 0.28, sin(a) * r * 0.75, i]; }), near = [...cards].sort((a, b) => hypot(a[0] - Q[0], a[2] - Q[2]) - hypot(b[0] - Q[0], b[2] - Q[2])).slice(0, 6), A = [0.35, 1.25, 0.1], book = [-2.1, 1.05, -0.3];
  const card = (c, k = 1) => { const u = R() * 2 - 1, v = R() * 2 - 1, e = R(), w = 0.11 * k, h = 0.15 * k; return e < 0.4 ? [c[0] + Math.sign(u) * w, c[1] + v * h, c[2]] : e < 0.7 ? [c[0] + u * w, c[1] + Math.sign(v) * h, c[2]] : [c[0] + u * w * 0.7, c[1] + (floor(R() * 3) - 1) * h * 0.45, c[2]]; };
  return [[6, () => out(...card(pick(cards)), 0.3, P[1], 0.5, 0.13)], [5, () => out(...card(pick(near), 1.15), 6.1, P[2], 1, 0.2)],
    [4, () => { const r = floor(R() * 4), a = R() * TAU, m = 0.25 + r * 0.33; return out(Q[0] + cos(a) * m, Q[1], Q[2] + sin(a) * m * 0.75, 1 + wrap(1 - r * 0.25), P[3], 0.7 - r * 0.13, 0.15); }], [1.6, glow(...Q, 0.08, P[3], 1)],
    [5, () => { const c = pick(near), f = R(), k = floor(R() * 3) - 1, p = bend(c, [c[0] * 1.25, 0.6, c[2]], A, f); return out(p[0] + k * 0.02, p[1], p[2] + k * 0.02, string(1 + c[3] % 5, f), mix(P[2], WHITE, f), 0.7, 0.16); }],
    [4, () => { const v = ball(), m = abs(v[0]) + abs(v[1]) + abs(v[2]), r = 0.36; return out(A[0] + v[0] / m * r, A[1] + v[1] / m * r * 1.3, A[2] + v[2] / m * r, 2.1, R() < 0.3 ? WHITE : P[2], 0.7, 0.16); }], [1.4, glow(...A, 0.09, WHITE, 1)],
    [3.4, () => { const s = R() < 0.5 ? -1 : 1, q = floor(R() * 5), u = R(), v = R() * 2 - 1, e = R() < 0.5; return out(book[0] + s * (e ? u : floor(u * 5) / 5) * 0.42, book[1] + (e ? floor(v * 4) / 4 : v) * 0.34 + (e ? 0 : 0), book[2] - u * 0.12 - q * 0.02, 0.2, mix(P[3], WHITE, 0.4), 0.7, 0.15); }],
    [4, () => { const c = pick(cards), f = R(), p = bend(book, [(book[0] + c[0]) / 2, 1.2, c[2]], c, f); return out(...p, 1 + wrap(f + c[3] * 0.17), P[1], 0.32, 0.12); }], [1.4, sea(P, -1.2, 0.2, 3.4)]];
}, { cam: [0.2, 0.2, 6.6, 0.18, 0.5] }];
ART.mila = [['#04241c', '#0f9c6c', '#ffc857', '#f4ffe8'], (P) => { // the same basket on four shelves. Light runs to every shop, and the lowest price glows
  const S = [[-2.05, 1.15], [-0.75, 0.62], [0.65, 1.4], [2.0, 0.9]].map(([x, h], i) => ({ x, h, i, z: i % 2 ? -0.35 : 0.15, best: i === 1 })), T = pal('#ff8a6c', '#8ff07c', '#ffc857', '#c79aff', '#ff6f8f', '#7fe0ff'), B = [0, -1.15, 1.0], Y = -0.75;
  const fruit = Array.from({ length: 11 }, (_, i) => [B[0] + ((i % 4) - 1.5) * 0.19, B[1] + 0.16 + floor(i / 4) * 0.15, B[2] + (i % 3 - 1) * 0.12, 0.085 + (i % 3) * 0.014, i % 6]);
  return [[5, () => { const s = pick(S), q = crate(s.x, Y + 0.32, s.z, 0.42, 0.32, 0.28); return out(...q, 0, s.best ? P[2] : P[1], 0.75, 0.15); }],
    [3, () => { const s = pick(S), u = R(), n = floor(u * 6), f = R(); return out(s.x - 0.46 + u * 0.92, Y + 0.66 - f * 0.14, s.z + 0.28 + f * 0.16, 0.2, n % 2 ? WHITE : s.best ? P[2] : P[1], 0.7, 0.15); }],
    [6, () => { const s = pick(S), f = R(), a = floor(R() * 14) / 14 * TAU; return out(s.x + cos(a) * 0.12, Y + 0.75 + f * s.h, s.z + sin(a) * 0.12, 1 + wrap(f * 1.5), s.best ? P[2] : mix(P[1], WHITE, 0.25), s.best ? 0.95 : 0.5, 0.15); }],
    [2.6, () => { const s = pick(S), a = R() * TAU, r = sqrt(R()) * 0.02 + (s.best ? 0.24 : 0.19); return out(s.x + cos(a) * r, Y + 0.78 + s.h, s.z + sin(a) * r, 2.3, s.best ? WHITE : P[1], s.best ? 1 : 0.6, 0.18); }], [1.4, () => { const s = S[1]; return glow(s.x, Y + 0.8 + s.h, s.z, 0.09, P[2], 1)(); }],
    [5, () => { const s = pick(S), f = R(), k = floor(R() * 3) - 1, p = bend(B, [s.x * 0.8, -0.9 + (s.best ? 0.2 : 0), 0.9], [s.x, Y + 0.02, s.z + 0.3], f); return out(p[0], p[1] + 0.1 + k * 0.02, p[2], string(1 + s.i, f), s.best ? P[2] : P[1], s.best ? 0.85 : 0.45, 0.15); }],
    [5, () => { const [x, y, z, r, c] = pick(fruit), v = ball(); return out(x + v[0] * r, y + v[1] * r, z + v[2] * r, 6.05, T[c], 0.8, 0.17); }],
    [3.6, () => { const a = R() * TAU, h = R(), g = R() < 0.6, y = g ? floor(h * 4) / 4 : h, w = 0.36 + y * 0.12, t = g ? a : floor(a / TAU * 18) / 18 * TAU; return out(B[0] + cos(t) * w, B[1] - 0.12 + y * 0.3, B[2] + sin(t) * w * 0.6, 0, P[3], 0.6, 0.14); }],
    [1.2, () => { const f = R() * PI; return out(B[0] + cos(f) * 0.46, B[1] + 0.2 + sin(f) * 0.42, B[2], 0, P[3], 0.8, 0.16); }], [1.6, sea(P, -1.45, 0.2, 3.6)]];
}, { cam: [0.14, 0.16, 6.6, 0.18, 0.4] }];
ART.events = [['#3a1608', '#d0702a', '#ffc070', '#9fe8ff'], (P) => { // boxes that never touch. Between them a few calm strings carry everything
  const L = Array.from({ length: 5 }, (_, i) => 0.95 - i * 0.42), B = [-1, 1].flatMap((s) => [0.95, 0.1, -0.75].map((y, i) => [s * (2.25 + (i % 2) * 0.22), y, (i - 1) * 0.35, s]));
  const J = B.flatMap((b, i) => [0, 2, 4].map((k) => [b, L[(i + k) % 5], i + k]));
  return [[5, () => { const i = floor(R() * 5), k = floor(R() * 3) - 1, f = R(); return out((f * 2 - 1) * 1.45, L[i] + k * 0.03, k * 0.05, string(2 + i, f), i % 2 ? P[3] : P[2], 0.7, 0.15); }],
    [3.4, () => { const b = pick(B), h = R() < 0.7 ? 0.25 : 0.13, [x, y, z] = crate(...b.slice(0, 3), h, h, h); return out(x, y, z, 0, b[3] < 0 ? P[2] : P[3], 0.65, 0.15); }], [1, () => { const b = pick(B); return glow(b[0], b[1], b[2], 0.05, WHITE, 0.8)(); }],
    [4, () => { const [b, y, i] = pick(J), f = R(), p = bend([b[0] - b[3] * 0.27, b[1], b[2]], [b[3] * 1.75, b[1], 0], [b[3] * 1.4, y, 0], f); return out(p[0], p[1], p[2], 1 + wrap(b[3] < 0 ? f + i * 0.13 : 1 - f + i * 0.13), b[3] < 0 ? P[2] : P[3], 0.6, 0.15); }],
    [2.2, () => { const i = floor(R() * 5), n = floor(R() * 7), x = -1.3 + n * 0.43 + (i % 2) * 0.12, a = R() * TAU; return out(x + cos(a) * 0.075, L[i] + sin(a) * 0.075, 0.02, 6 + (n + i) % 5 * 0.1, WHITE, 0.8, 0.18); }], [1.2, sea(P, -1.25, 0.3, 4)]];
}, { cam: [0.35, 0.12, 6.4, 0.2, 0.5] }];
ART.lkeconomy = [['#06283a', '#1590a8', '#ffd060', '#fff6dc'], (P) => { // a town of light where money is a river of small golden dots
  const H = Array.from({ length: 11 }, (_, i) => { const a = i / 11 * TAU, r = i % 2 ? 1.95 : 1.35; return [cos(a) * r, sin(a) * r * 0.85, 0.16 + (i * 7 % 5) * 0.035, 0.22 + (i * 5 % 7) * 0.075, i]; }), T = pal('#5fe0d0', '#7fb8ff', '#ff9a7c', '#c79aff', '#9af0a0'), Y = -0.95;
  const roads = H.map((h, i) => [h, H[(i + 2) % 11], i]), river = hex('#ffcf5a');
  return [[4.4, () => { const [x, z, w, h, i] = pick(H), q = crate(x, Y + h, z, w, h, w); return out(...q, 0, T[i % 5], 0.7, 0.15); }],
    [1.8, () => { const [x, z, w, h, i] = pick(H), t = R(), s = R() < 0.5 ? -1 : 1, u = R() < 0.5 ? -1 : 1; return out(x + s * w * (1 - t), Y + h * 2 + t * w * 1.1, z + u * w * (1 - t), 0, mix(T[i % 5], WHITE, 0.3), 0.75, 0.15); }],
    [1.4, () => { const [x, z, w, h, i] = pick(H), a = floor(R() * 2), b = floor(R() * max(1, floor(h * 6))); return out(x + (a - 0.5) * w + G() * 0.012, Y + 0.14 + b * 0.2 + G() * 0.012, z + w + 0.01, 6.02 + (i % 4) * 0.2, river, 0.9, 0.22); }],
    [5, () => { const [a, b, i] = pick(roads), f = R(), k = floor(R() * 3) - 1, p = bend([a[0], Y + a[3] * 2, a[1]], [(a[0] + b[0]) * 0.3, 0.85 + (i % 3) * 0.22, (a[1] + b[1]) * 0.3], [b[0], Y + b[3] * 2, b[1]], f); return out(p[0], p[1] + k * 0.02, p[2] + k * 0.02, 1 + wrap(f + i * 0.21), river, 0.75, 0.17); }],
    [3.2, () => { const a = R() * TAU, q = R(), r = q < 0.5 ? 0.46 : q < 0.75 ? 0.38 : 0.46 * sqrt(R()); return out(cos(a) * r, 0.72 + sin(a) * r, G() * 0.03, 2.1, q < 0.75 ? river : P[3], q < 0.75 ? 0.7 : 0.1, 0.18); }], [1.2, () => { const t = R() * TAU; return out(sin(t * 2) * 0.05 + sin(t) * 0.14, 0.72 + cos(t) * 0.24, 0.03, 2.1, WHITE, 0.9, 0.18); }],
    [1.6, () => { const a = R() * TAU; return out(cos(a) * 2.55, Y, sin(a) * 2.2, 1 + wrap(a / TAU * 4), P[1], 0.6, 0.15); }], [2, sea(P, Y - 0.05, 0.3, 3.4)]];
}, { cam: [0.2, 0.3, 6.6, 0.2, 0.6] }];

ART.direct2cell = [['#1a0a2e', '#5a3cd0', '#7ff0c8', '#ffb070'], (P) => { // one phone on the edge of the world, one satellite, and light between them
  const C = [0, -7.35], E = 6.2, land = (a, r = E) => [sin(a) * r, C[1] + cos(a) * r], ph = [-1.35, land(-0.22)[1] + 0.2], sat = [1.35, 1.3, -0.2], tow = [1.55, land(0.25)[1]], orbit = 8.75;
  return [[4.4, () => { const a = (R() * 2 - 1) * 0.5, z = (R() * 2 - 1) * 2.2, h = max(0, noise(a * 9, z)) * 0.1, [x, y] = land(a, sqrt(E * E - z * z * 0.6) + h); return out(x, y, z, 0.2, ramp(P, 0.15 + h * 6), 0.42, R() * 0.3); }],
    [1.6, () => { const a = (R() * 2 - 1) * 0.42, [x, y] = land(a, E + 0.1 + R() * R() * 0.4); return out(x, y, G() * 0.5, 1 + wrap(a * 3), P[2], 0.3, 0.12); }],
    [2.6, () => { const u = R() * 2 - 1, v = R() * 2 - 1, e = R(), w = 0.17, h = 0.33, p = e < 0.5 ? [Math.sign(u) * w, v * h] : e < 0.8 ? [u * w, Math.sign(v) * h] : [u * w * 0.8, v * h * 0.8]; return out(ph[0] + p[0], ph[1] + 0.2 + p[1], 0.1, 0, e < 0.8 ? WHITE : P[2], e < 0.8 ? 0.9 : 0.5, 0.18); }],
    [3.4, () => { const e = R(), u = R(), v = R(), s = R() < 0.5 ? -1 : 1, t = 0.32; const [x, y] = e < 0.35 ? [(u - 0.5) * 0.26, (v - 0.5) * 0.3] : e < 0.9 ? [s * (0.2 + floor(u * 5) / 5 * 0.75 + (R() < 0.5 ? R() * 0.15 : 0)), (v - 0.5) * 0.3] : [(u - 0.5) * 1.8, 0]; return out(sat[0] + x * cos(t) - y * sin(t), sat[1] + x * sin(t) + y * cos(t), sat[2] + G() * 0.02, 0, e < 0.35 ? P[3] : P[2], 0.8, 0.17); }],
    [6, () => { const f = R(), k = R() < 0.6, p = at([ph[0], ph[1] + 0.6, 0.1], [sat[0] - 0.1, sat[1] - 0.2, sat[2]], f); return out(p[0], p[1], p[2], k ? electric(f) : magnetic(f), k ? P[2] : P[3], 0.75, 0.17); }],
    [2.2, () => { const f = R(), q = floor(R() * 4), p = bend([sat[0], sat[1] - 0.15, sat[2]], [1.9 + q * 0.06, 0.2, 0], [tow[0], tow[1] + 0.9, 0], f); return out(...p, string(1 + q, f), P[3], 0.5, 0.13); }],
    [2, () => { const h = R(), s = R() < 0.5 ? -1 : 1, w = 0.17 * (1 - h * 0.85), x = R() < 0.6 ? s * w : (R() * 2 - 1) * w; return out(tow[0] + x, tow[1] + (R() < 0.6 ? h : floor(h * 7) / 7) * 0.95, G() * 0.02, 0, mix(P[3], WHITE, 0.3), 0.7, 0.15); }],
    [1.8, () => { const r = floor(R() * 4), a = R() * TAU, m = 0.3 + r * 0.24; return out(ph[0] + cos(a) * m, ph[1] - 0.12 + sin(a) * m * 0.25, 0.1 + sin(a) * m * 0.6, 1 + wrap(r * 0.25), P[2], 0.5 - r * 0.09, 0.14); }],
    [1.4, () => { const a = (R() * 2 - 1) * 0.36, [x, y] = land(a, orbit); return out(x, y, -0.2, string(4, wrap(a / 0.72 + 0.5)), P[1], 0.8, 0.14); }]];
}, { cam: [0.12, 0.06, 6.6, 0.16, 0.3] }];
ART['segment-routing-atlas'] = [['#06203e', '#1f6fe0', '#ffd34a', '#eafcff'], (P) => { // the packet carries its own way, written as rings of light. Each stop takes one off
  const N = [[-2.3, 0, 0], [-1.25, 0.95, -0.5], [-1.2, -0.85, 0.5], [0, 1.1, -0.7], [0, -0.95, 0.7], [1.25, 0.95, -0.5], [1.2, -0.85, 0.5], [2.3, 0, 0]], L = [[0, 1], [0, 2], [1, 2], [1, 3], [2, 4], [3, 4], [3, 5], [4, 6], [5, 6], [5, 7], [6, 7]], way = [0, 2, 4, 3, 5, 7], tone = [P[2], hex('#7ff0c8'), hex('#ff9ac0'), hex('#8fb0ff'), WHITE];
  return [[4, () => { const [a, b] = pick(L), f = R(), k = floor(R() * 3) - 1, p = at(N[a], N[b], f); return out(p[0], p[1] + k * 0.025, p[2] + k * 0.02, string(1 + (a + b) % 4, f), P[1], 0.42, 0.12); }],
    [6, () => { const i = floor(R() * 5), f = R(), a = R() * TAU, p = at(N[way[i]], N[way[i + 1]], f), w = 0.035 + 0.02 * sin(f * 20); return out(p[0] + cos(a) * w, p[1] + sin(a) * w, p[2] + sin(a) * w, 1 + wrap((i + f) / 5 * 2), P[2], 0.75, 0.17); }],
    [5, () => { const n = floor(R() * 8), on = way.includes(n), v = ball(), r = on ? 0.17 : 0.12; return out(N[n][0] + v[0] * r, N[n][1] + v[1] * r, N[n][2] + v[2] * r, 6.1, on ? P[3] : P[1], on ? 0.75 : 0.6, 0.15); }],
    [6, () => { const i = floor(R() * 5), left = 5 - i, q = floor(R() * left), a = R() * TAU, p = at(N[way[i]], N[way[i + 1]], 0.5), r = 0.24, h = 0.17 + q * 0.12; return out(p[0] + cos(a) * r, p[1] + h, p[2] + sin(a) * r, 2.4, tone[q + i], 0.85, 0.19); }],
    [1.4, () => { const i = floor(R() * 5), p = at(N[way[i]], N[way[i + 1]], 0.5); return glow(p[0], p[1], p[2], 0.05, WHITE, 1)(); }], [1.6, sea(P, -1.75, 0.25, 3.6)]];
}, { cam: [0.24, 0.16, 6.5, 0.2, 0.5] }];
ART['transformer-atlas'] = [['#04202e', '#0f8f9c', '#5ef0d8', '#ffd8a0'], (P) => { // words look at each other, floor above floor, until one new word is left
  const T = 7, x = (i) => (i - (T - 1) / 2) * 0.62, Y = [-1.5, -0.62, 0.26, 1.02], hue = [P[2], hex('#7fa8ff'), hex('#ff9ad0')];
  return [[3.6, () => { const i = floor(R() * T), f = floor(R() * 3), [a, b, c] = crate(x(i), Y[f], 0, 0.17, 0.12, 0.17); return out(a, b, c, 0, f ? hue[f - 1] : P[3], 0.7, 0.16); }],
    [9, () => { const f = floor(R() * 3), j = floor(R() * T), i = floor(R() * (j + 1)), h = floor(R() * 2) ? 1 : -1, g = R(), strong = (i * 7 + j * 3 + f) % 4 === 0, p = bend([x(i), Y[f] + 0.13, 0], [(x(i) + x(j)) / 2, Y[f] + 0.6, h * (0.35 + (j - i) * 0.2)], [x(j), Y[f + 1] - 0.13, 0], g); return out(...p, string(1 + (i + j) % 6, g), mix(hue[f], WHITE, strong ? 0.35 : 0), strong ? 0.85 : 0.26, strong ? 0.17 : 0.1); }],
    [2.6, () => { const i = floor(R() * T), g = R(); return out(x(i) + G() * 0.008, Y[0] + g * (Y[3] - Y[0]), G() * 0.008, 1 + wrap(g * 2 + i * 0.13), P[1], 0.7, 0.14); }],
    [3, () => { const i = floor(R() * T), g = R(), p = bend([x(i), Y[3], 0], [x(i) * 0.6, 1.5, 0], [2.35, 1.5, 0], g); return out(...p, string(2 + i % 5, g), P[3], 0.2 + 0.5 * g, 0.14); }],
    [2, glow(2.35, 1.5, 0, 0.12, P[3], 0.95)], [1.6, () => { const a = R() * TAU, q = floor(R() * 3), r = 0.26 + q * 0.07; return out(2.35 + cos(a) * r, 1.5 + sin(a) * r * cos(q), sin(a) * r * sin(q + 0.5), 1 + wrap(a / TAU * 2), WHITE, 0.7, 0.15); }],
    [1.8, () => { const f = floor(R() * 3) + 1, u = R() * 2 - 1, v = R() * 2 - 1; return out(u * 2.3, Y[f], v * 0.75, -0.2, hue[f - 1], 0.2, 0.12); }]];
}, { cam: [0.38, 0.14, 6.6, 0.22, 0.4] }];

export const SCULPTURES = Object.fromEntries(Object.entries(ART).map(([id, [colours, shape, o]]) => [id, { art: true, colours, sky: [colours[0], colours[1], colours[2]], make: (n) => mixture(shape(colours.map(hex)))(n), ...o }]));
