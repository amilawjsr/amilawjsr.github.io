/* One artwork for every piece of work. Each is a list of [share of particles, how to place one].
   The whole number of a kind is its way of moving, the fraction is its phase or strength:
   0 rests, 1 carries a pulse of light, 2 turns, 3 rises, 4 falls, 5 ripples outward, 6 beats with the music, 7 flies.
   Below zero it moves like water. */
import { TAU, R, G, hex, ramp, pal, fill, out } from './clay.js';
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

const ART = {};
/* ---------- Signal ---------- */
ART['ipmpls-5g'] = [['#082a52', '#1668c0', '#54d6ff', '#eafcff'], (P) => {
  const seg = [], ends = [];
  (function grow(p, a, b, len, k, s) { const e = [p[0] + cos(a) * cos(b) * len, p[1] + sin(a) * len, p[2] + cos(a) * sin(b) * len]; seg.push([p, e, s, k]); if (!k) { ends.push(e); return; } const m = k > 5 ? 3 : 2; for (let i = 0; i < m; i++) grow(e, a * 0.55 + (i - (m - 1) / 2) * 0.62 + G() * 0.1, b * 0.55 + (R() - 0.5) * 1.1, len * 0.84, k - 1, s + 1); })([-2.45, 0.2, 0], 0, 0, 0.98, 7, 0);
  const level = Array.from({ length: 8 }, (_, s) => seg.filter((g) => g[2] === s));
  return [[8, () => { const [a, b, s, k] = pick(level[floor(pow(R(), 0.6) * 8)]), t = R(), p = at(a, b, t), w = 0.005 + k * 0.006; return out(p[0] + G() * w, p[1] + G() * w, p[2] + G() * w, 1 + F((s + t) / 8.1), ramp(P, 0.35 + s * 0.08), 0.5, 0.1 + k * 0.04); }],
    [1.2, () => { const e = pick(ends); return out(e[0] + G() * 0.03, e[1] + G() * 0.03, e[2] + G() * 0.03, 6.1, P[3], 0.6, R() * 0.5); }]];
}, { cam: [0.1, 0.1, 6.6, 0.2, 0.3], fig: { x: -2.1, y: -1.35, to: [-2.2, 0.05, 0] } }];
ART['network-test-measurement'] = [['#0a2350', '#2a6cf0', '#5ff0e0', '#ffffff'], (P) => [[1, () => {
  const u = R(), a = u * TAU * 11, d = exp(-u * 1.25), w = 0.008;
  return out(1.95 * sin(a * 2 + 0.6) * d + G() * w, 0.15 + 1.35 * sin(a * 3.01) * d + G() * w, 1.3 * sin(a * 1.997 + 1.9) * d + G() * w, 1 + wrap(u * 3), ramp(P, 0.25 + u * 0.7), 0.4 + u * 0.3, R() * 0.3);
}]], { cam: [0.4, 0.15, 6.4, 0.2, 0.7] }];
ART['sdwan-ucpe'] = [['#102a5c', '#2f7fd0', '#7fe0e8', '#ffe0a8'], (P) => [[1, () => {
  const i = floor(R() * 34), warp = R() < 0.5, u = R() * 2 - 1, v = (i + 0.5) / 17 - 1, up = sin(u * PI * 17 + (i % 2) * PI) * 0.05, gold = i % 11 === 5;
  const x = (warp ? v : u) * 2.3, z = (warp ? u : v) * 1.9;
  return out(x + G() * 0.006, (warp ? up : -up) + G() * 0.006, z + G() * 0.006, -0.98, gold ? P[3] : ramp(P, warp ? 0.35 : 0.6), gold ? 0.85 : 0.42, gold ? 0.35 : 0.12);
}]], { cam: [0.6, 0.62, 6.4, 0.2, 0.25], fig: { to: [-0.9, -0.25, 0.4] } }];
ART['sase-strategy'] = [['#06203a', '#1d6ea8', '#74d8ff', '#ffe2ac'], (P) => [
  [5, () => { const i = floor(R() * 22), h = R() * PI / 2, a = i / 22 * TAU + (R() < 0.5 ? h : -h) * 1.4, r = 1.75; return out(cos(a) * cos(h) * r, -1 + sin(h) * r, sin(a) * cos(h) * r, 1 + wrap(h / PI * 2), ramp(P, 0.45 + h * 0.2), 0.5, 0.15); }],
  [3, () => { const a = R() * TAU, m = sqrt(R()) * 2.7, dome = m < 1.75 ? -1 + sqrt(3.06 - m * m) : -1; return out(cos(a) * m, 2.3, sin(a) * m, 4 + F((2.3 - dome) / 4), P[2], 0.42, 0.12 + R() * 0.15); }],
  [1, glow(0, -0.72, 0, 0.13, P[3], 0.9)], [0.6, () => { const a = R() * TAU, m = abs(G()) * 0.6; return out(cos(a) * m, -1, sin(a) * m, 0, P[3], 0.4 * exp(-m), 0.2); }]],
{ cam: [0.2, 0.2, 6.4, 0.16, 0.4], fig: { x: -0.32, y: -1.02, s: 0.42, to: [0, -0.7, 0] } }];
ART['cloud-native-core'] = [['#0b2244', '#3c78b8', '#a8dcff', '#ffffff'], (P) => {
  const puff = Array.from({ length: 16 }, (_, i) => { const a = i / 16 * TAU, m = i < 4 ? 0.3 : 1.15; return [cos(a) * m * 1.35, 0.95 + (i < 4 ? 0.35 : 0) + G() * 0.09, sin(a) * m * 0.5, i < 4 ? 0.62 : 0.42 + R() * 0.16]; });
  return [[6, () => { const c = pick(puff), v = ball(), m = c[3] * (0.9 + R() * 0.12); if (v[1] < -0.3) v[1] = -0.3; const l = 0.5 + v[1] * 0.5; return out(c[0] + v[0] * m, c[1] + v[1] * m, c[2] + v[2] * m, 0.5, ramp(P, 0.2 + l * 0.75), 0.16 + l * 0.5, R() * 0.3); }],
    [3, () => { const c = pick(puff); return out(c[0] + G() * 0.22, c[1] - 0.15, c[2] + G() * 0.22, 4 + 0.5, P[2], 0.6, 0.12); }],
    [2, () => { const a = R() * TAU; return out(cos(a) * 2.4, -1.2, sin(a) * 2.4, 5 + floor(R() * 5) / 5, P[1], 0.8, 0.2); }], [1.5, sea(P, -1.2, 0.2, 3)]];
}, { cam: [0.2, 0.2, 6.5, 0.16, 0.3] }];
ART['network-orchestration'] = [['#1a1650', '#3a5fe0', '#62e4e8', '#ffd08a'], (P) => [[1, () => {
  const row = floor(R() * 6), r = 0.95 + row * 0.42, c = 14 + row * 7, i = floor(R() * c), a = PI * (0.04 + 0.92 * (i + 0.5) / c), h = (0.65 + row * 0.26) * (0.7 + 0.3 * sin(a * 3 + row)), u = R();
  return out(cos(a) * r + G() * 0.006, -1.15 + row * 0.12 + u * h, -sin(a) * r + 0.9 + G() * 0.006, u > 0.97 ? 6.15 : 1 + wrap(a / PI + row * 0.16), ramp(P, 0.3 + row * 0.13), u > 0.97 ? 0.95 : 0.5, u > 0.97 ? 0.6 : 0.14);
}]], { cam: [0, 0.3, 6.2, 0.2, 0.18], fig: { x: 0, y: -1.42, z: 0.9, s: 0.5, to: [0.55, 0.1, 0] } }];
ART['gpon-programme'] = [['#081c3c', '#2456a0', '#60b8ff', '#ffc874'], (P) => {
  const star = [0, 1.75, 0], H = Array.from({ length: 22 }, (_, i) => { const a = i * 2.4, m = 0.55 + sqrt(i / 22) * 1.9; return [cos(a) * m, -1.1, sin(a) * m, 0.13 + R() * 0.07]; });
  return [[4, () => { const h = pick(H), t = R(), p = bend(star, [h[0] * 0.75, 0.9, h[2] * 0.75], [h[0], h[1] + h[3] * 1.8, h[2]], t); return out(...p, 1 + F(t * 0.99), P[2], 0.5, 0.12); }],
    [4, () => { const [x, y, z, s] = pick(H), e = floor(R() * 3), u = R() * 2 - 1, a = R() < 0.5 ? -1 : 1, b = R() < 0.5 ? -1 : 1; if (R() < 0.35) { const t = R(); return out(x + a * s * (1 - t), y + s + t * s * 0.8, z + (R() < 0.5 ? b * s : u * s), 0, P[3], 0.4, 0.12); } const q = [[u * s, a * s * 0.5 + s * 0.5, b * s], [a * s, u * s * 0.5 + s * 0.5, b * s], [a * s, b * s * 0.5 + s * 0.5, u * s]][e]; return out(x + q[0], y + q[1], z + q[2], 0, P[3], 0.4, 0.12); }],
    [1.2, () => { const h = pick(H); return out(h[0] + G() * 0.03, h[1] + 0.09 + G() * 0.03, h[2] + G() * 0.03, 6.1, WARM, 0.8, 0.5); }], [0.7, glow(...star, 0.07, WHITE)], [2, sea(P, -1.12, 0.06, 3.4)]];
}, { cam: [0.3, 0.36, 6.4, 0.16, 0.5], fig: { to: [-0.02, 1.72, 0] } }];
/* ---------- Season ---------- */
ART['trcsl-imei'] = [['#5a1a0c', '#d0491a', '#ffa848', '#fff0cc'], (P) => [[1, () => {
  const i = floor(sqrt(R()) * 24), r = (i + 0.6) / 24, a = R() * TAU, m = r + 0.045 * sin(a * 2 + r * 7) + 0.02 * sin(a * 5 + i) * r, x = cos(a) * m * 1.15 + 0.12 * (1 - r) * sin(a * 0.5), y = sin(a) * m * 1.62;
  const gap = sin(a * 3 + i * 1.9) + sin(a * 7 + i * 4.1) > 1.35;
  return out(x + G() * 0.008, y + 0.2 + G() * 0.008, 0.45 * (1 - r * r) + G() * 0.01, 1 + wrap((y + 1.7) / 6.8), ramp(P, 0.3 + (1 - r) * 0.5), gap ? 0.05 : 0.62, R() * 0.25);
}]], { cam: [0.1, 0.02, 6.4, 0.16, 0.35], fig: { to: [-0.8, -0.3, 0.2] } }];
ART['telco-solutions-portfolio'] = [['#6a2c0c', '#d9822a', '#ffd488', '#fffaf0'], (P) => {
  const c = [-0.25, 0.65, 0], S = Array.from({ length: 170 }, ball).filter((v) => v[0] < 0.55 || R() < 0.35), loose = Array.from({ length: 20 }, () => [0.7 + R() * 1.8, 0.3 + R() * 1.4, G() * 0.6]);
  const tuft = (p, d, s, k) => { const v = ball(), t = R(); return out(p[0] + (d[0] * 0.5 + v[0]) * t * s, p[1] + (d[1] * 0.5 + v[1]) * t * s, p[2] + (d[2] * 0.5 + v[2]) * t * s, k, ramp(P, 0.55 + t * 0.45), 0.5, 0.1); };
  return [[6, () => { const d = pick(S), p = d.map((v, i) => c[i] + v * 0.85); return tuft(p, d, 0.22, 0.6); }], [2, () => { const d = pick(S), t = R(); return out(c[0] + d[0] * t * 0.85, c[1] + d[1] * t * 0.85, c[2] + d[2] * t * 0.85, 1 + F(t), P[1], 0.45, 0.1); }],
    [1, () => { const t = R(), p = bend([-0.6, -1.7, 0], [-0.1, -0.6, 0], c, t); return out(p[0] + G() * 0.014, p[1], p[2] + G() * 0.014, 1 + F(t), P[1], 0.6, 0.2); }], [0.4, glow(...c, 0.07, P[1])],
    [2.2, () => tuft(pick(loose), [0.3, 1, 0], 0.2, 3.12)]];
}, { cam: [0, 0.05, 6.2, 0.14, 0.3], fig: { x: -1.7, to: [-0.5, -1.2, 0] } }];
ART['rag-knowledge'] = [['#4a1c0a', '#b8621e', '#ffcf80', '#fff8e4'], (P) => {
  const leaf = (s, x) => -0.75 + 0.42 * sin(pow(x, 0.62) * PI * 0.92) * (1 - x * 0.35) + s * 0.03;
  return [[7, () => { const side = R() < 0.5 ? -1 : 1, x = R(), z = R() * 2 - 1, layer = floor(R() * R() * 5), row = floor((z + 1) * 11), ink = layer === 0 && abs(z) < 0.86 && x > 0.12 && x < 0.9 && row % 2 && sin(x * 43 + row * 7) > -0.55; return out(side * x * 1.75, leaf(-layer, x), z * 1.12, 0.3, ink ? P[3] : ramp(P, 0.2 + x * 0.2), ink ? 0.85 : 0.17, ink ? 0.2 : 0.12); }],
    [2.4, () => { const a = R() * TAU, m = abs(G()) * 0.4; return out(cos(a) * m * 1.5, -0.6, sin(a) * m, 3.6, ramp(P, 0.6 + R() * 0.4), 0.75, 0.2 + R() * 0.4); }],
    [1.4, () => { const t = R(), a = floor(R() * 3) * TAU / 3 + t * 7, m = 0.1 + t * 0.75; return out(cos(a) * m, -0.6 + t * 2.4, sin(a) * m, 1 + F(t), P[2], 0.5 * (1.1 - t), 0.2); }]];
}, { cam: [0.25, 0.42, 6.2, 0.14, 0.4], fig: { to: [-0.3, -0.45, 0.2] } }];
/* ---------- Mind ---------- */
ART['enterprise-context-platform'] = [['#04302c', '#0c8a70', '#6cf0c0', '#ffe6b0'], (P) => {
  const book = Array.from({ length: 1080 }, () => [0.55 + R() * 0.45, R(), R() < 0.05]);
  return [[8, () => { const a = floor(R() * 90), s = floor(R() * 12), [h, c, lit] = book[s * 90 + a], g = (a + 0.12 + R() * 0.76) / 90 * TAU + s * 0.3, r = 1.5 - s * 0.045; return out(cos(g) * r, -1.45 + s * 0.27 + R() * h * 0.22, sin(g) * r, lit ? 6.02 : 0, lit ? P[3] : ramp(P, 0.15 + c * 0.6), lit ? 0.9 : 0.34 + c * 0.2, lit ? 0.4 : 0.14); }],
    [2, () => { const s = floor(R() * 13), a = R() * TAU, r = 1.56 - s * 0.045; return out(cos(a) * r, -1.48 + s * 0.27, sin(a) * r, 1 + wrap(a / TAU), P[2], 0.6, 0.12); }],
    [1.4, () => { const m = abs(G()) * 0.16, a = R() * TAU; return out(cos(a) * m, -1.4, sin(a) * m, 3.85, P[3], 0.75, R() * 0.5); }]];
}, { cam: [0.2, 0.34, 6.5, 0.16, 0.8], fig: { to: [-0.1, -1, 0] } }];
ART['ai-native-sdlc'] = [['#053a3e', '#10a088', '#8cf8d0', '#ff9ad0'], (P) => [
  [5, () => { const t = R() * 2 - 1, s = R() < 0.5 ? 0 : PI, a = t * 6.2 + s; return out(cos(a) * 0.72 + G() * 0.035, 0.2 + t * 1.75, sin(a) * 0.72 + G() * 0.035, 2.3, s ? P[2] : P[3], 0.6, R() * 0.35); }],
  [3, () => { const i = floor(R() * 40) / 40, t = i * 2 - 1, a = t * 6.2, u = R() * 2 - 1; return out(cos(a) * 0.72 * u, 0.2 + t * 1.75, sin(a) * 0.72 * u, 2.3, u > 0 ? P[2] : P[3], abs(u) < 0.06 ? 0.9 : 0.4, 0.14); }],
  [1.6, () => { const a = R() * TAU, m = 1 + R() * 0.9; return out(cos(a) * m, -1.5, sin(a) * m, 3.8, P[2], 0.4, R() * 0.3); }]],
{ cam: [0, 0.12, 6.4, 0.16, 0.2], fig: { to: [-0.35, -1.1, 0] } }];
ART['llm-gateway'] = [['#06323c', '#1492a0', '#80f4d8', '#ffe8b8'], (P) => {
  const C = pal('#ff7eb0', '#ffb45c', '#6ec8ff', '#a58cff', '#7cf0a4', '#ff8a6a', '#5ce8e0'), S = Array.from({ length: 21 }, (_, i) => [-3.4, 0.2 + sin(i * 2.4) * (0.5 + (i % 5) * 0.33), cos(i * 2.4) * (0.5 + (i % 5) * 0.33), C[i % 7]]);
  return [[4, () => { const a = R() * TAU, b = R() * TAU, r = 1.42 + cos(b) * 0.075; return out(sin(b) * 0.075, 0.2 + sin(a) * r, cos(a) * r, 1 + wrap(a / TAU), ramp(P, 0.5 + 0.3 * cos(b)), 0.55, 0.2); }],
    [1.4, () => { const a = R() * TAU, m = sqrt(R()) * 1.35; return out(G() * 0.02, 0.2 + sin(a) * m, cos(a) * m, 0.5, P[1], 0.22, 0.12); }],
    [4.6, () => { const s = pick(S), t = R(), p = bend(s.slice(0, 3), [-1.2, 0.2 + (s[1] - 0.2) * 0.75, s[2] * 0.75], [0, 0.2, 0], t); return out(p[0] + G() * 0.008, p[1] + G() * 0.012, p[2] + G() * 0.012, 1 + F(t), s[3], 0.55, 0.18); }],
    [2, () => { const t = R(), w = 0.05; return out(t * 3.6, 0.2 + G() * w, G() * w, 1 + F(t), WHITE, 0.6, R() * 0.4); }]];
}, { cam: [-0.75, 0.12, 6.5, 0.16, 0.3], fig: { to: [-0.55, -0.6, 0.6] } }];
ART['next-gen-cicd'] = [['#043838', '#0ea07a', '#5cf0e0', '#ffffff'], (P) => [[1, () => {
  const a = R() * TAU, d = 1 + sin(a) * sin(a), v = (R() * 2 - 1), lane = floor((v + 1) * 5.5), w = 0.27 * v, tw = a / 2;
  return out(2.35 * cos(a) / d + sin(a) * w * 0.5 * cos(tw), 0.2 + 2.6 * sin(a) * cos(a) / d + w * cos(tw), 0.55 * sin(a) + w * sin(tw), 1 + wrap(a / TAU + lane * 0.09), ramp(P, 0.3 + lane * 0.055), abs(v) > 0.95 ? 0.8 : 0.36, abs(v) > 0.95 ? 0.2 : R() * 0.3);
}]], { cam: [0.2, 0.2, 6.4, 0.18, 0.5] }];
/* ---------- Together ---------- */
ART['agentic-finops'] = [['#0a3a2c', '#1f9a68', '#8af0c0', '#ffd890'], (P) => { // three weeks weigh the same as three hours
  const L = [-1.5, -0.42], T = [1.5, -0.42], pan = (c) => () => { const a = R() * TAU, m = R() < 0.4 ? 1 : sqrt(R()); return out(c[0] + cos(a) * m * 0.62, c[1] - 0.16 * (1 - m * m), sin(a) * m * 0.62, 0, P[2], m === 1 ? 0.7 : 0.25, 0.15); };
  const rope = (c) => () => { const a = floor(R() * 3) * TAU / 3 + 0.5, t = R(); return out(c[0] + cos(a) * 0.62 * t, 1.3 - t * (1.3 - c[1]), sin(a) * 0.62 * t, 1 + F(t), P[2], 0.45, 0.1); };
  const grain = Array.from({ length: 504 }, () => { const m = sqrt(R()) * 0.55, a = R() * TAU; return [cos(a) * m, R() * (0.58 - m) * 1.05, sin(a) * m]; });
  return [[1, pan(L)], [1, pan(T)], [0.7, rope(L)], [0.7, rope(T)],
    [2.6, () => { const g = pick(grain); return out(L[0] + g[0] + G() * 0.006, L[1] + 0.02 + g[1] + G() * 0.006, g[2] + G() * 0.006, 0.4, P[1], 0.6, 0.25); }],
    [0.9, () => { const i = floor(R() * 3), v = ball(), m = abs(G()) * 0.035; return out(T[0] + (i - 1) * 0.24 + v[0] * m, T[1] + 0.1 + v[1] * m, v[2] * m, 6.02, P[3], 0.9, 0.5); }],
    [1.2, () => { const t = R() * 2 - 1; return out(t * 1.5, 1.3 + 0.12 * cos(t * PI * 0.5) + G() * 0.015, G() * 0.015, 1 + F(abs(t)), P[2], 0.7, 0.2); }],
    [1.3, () => { const t = R(), a = R() * TAU, r = 0.045 + pow(1 - t, 8) * 0.55 + 0.02 * sin(t * 40); return out(cos(a) * r, -1.25 + t * 2.75, sin(a) * r, 0, ramp(P, 0.3 + t * 0.4), 0.45, 0.15); }], [0.3, glow(0, 1.56, 0, 0.05, P[3])]];
}, { cam: [0.12, 0.14, 6.5, 0.16, 0.35], fig: { x: -0.62, y: -1.28, s: 0.42, to: [-0.05, 1.3, 0] } }];
ART['agentic-deployment'] = [['#0a3050', '#1f8fc0', '#86f0d8', '#ffffff'], (P) => [
  [8, () => { const side = R() < 0.5 ? -1 : 1, s = pow(R(), 0.85), feather = floor(s * 26), f = (s * 26) % 1, v = R(), tip = max(0, s - 0.55) * 2.2, ch = (1.25 - s * 0.6) * (1 - tip * (f > 0.62 ? 0.55 : 0.1)), z = -0.35 - sin(s * 2.6) * 0.5 + s * s * 1.15 + v * ch, edge = v < 0.05 || f < 0.12; return out(side * (0.1 + s * 2.35), 0.25 + s * 0.15, z, 7.8, ramp(P, 0.25 + s * 0.35 + (edge ? 0.3 : 0) - v * 0.1), edge ? 0.8 : 0.36, 0.16 + (feather % 2) * 0.06); }],
  [1.5, () => { const t = R() * 2 - 1, r = 0.115 * sqrt(max(0, 1 - t * t)) * (t < 0 ? 1 : 1 - t * 0.35), a = R() * TAU; return out(cos(a) * r, 0.25 + sin(a) * r * 0.8, -0.1 + t * 0.6, 7.8, P[2], 0.5, 0.16); }],
  [1, () => { const v = R() * 2 - 1, t = R(); return out(v * t * 0.42, 0.25, 0.42 + t * 0.6 - abs(v) * 0.1, 7.8, ramp(P, 0.4 + t * 0.3), 0.4, 0.15); }],
  [1.8, () => { const side = R() < 0.5 ? -1 : 1; return out(side * (0.4 + R() * 1.9), -0.4 - R() * 1.1, G() * 1.2, 3.35, P[2], 0.45, 0.2 + R() * 0.3); }]],
{ cam: [0.12, 1, 6.1, 0.2, 0.22], fig: { to: [-0.4, -0.1, 0] } }];
ART['ai-sre'] = [['#081c40', '#1d5aa0', '#5cd0d8', '#ffe0a0'], (P) => [
  [3, () => { const t = R(), a = R() * TAU, r = 0.36 - t * 0.17 + (t > 0.95 ? 0.07 : 0); return out(cos(a) * r, -0.85 + t * 2, sin(a) * r, 0, floor(t * 6) % 2 ? P[2] : P[1], 0.22 + 0.4 * max(0, cos(a - 1)), 0.15); }],
  [1.2, () => { const a = R() * TAU, m = sqrt(R()) * 1.1, h = max(0, 0.42 * (1 - m) + noise(cos(a) * m * 3, sin(a) * m * 3) * 0.12); return out(cos(a) * m, -1.22 + h, sin(a) * m, 0, P[1], 0.35, 0.15); }],
  [0.7, glow(0, 1.27, 0, 0.07, WHITE, 0.95, 6.05)], [0.3, () => { const a = R() * TAU, t = R(); return out(cos(a) * 0.2 * (1 - t), 1.4 + t * 0.25, sin(a) * 0.2 * (1 - t), 0, P[2], 0.5, 0.15); }],
  [3.6, () => { const t = pow(R(), 0.6), side = R() < 0.5 ? -1 : 1, w = 0.03 + t * 0.34, a = R() * TAU, m = sqrt(R()) * w; return out(side * (0.1 + t * 3.8), 1.27 + sin(a) * m * 0.6, cos(a) * m, 2.4, P[3], 0.42 * (1.05 - t), R() * 0.4); }], [3.4, sea(P, -1.2, 0.75, 5)]],
{ cam: [0, 0.2, 6.6, 0.16, 0.2], fig: { x: 0.48, y: -1.0, s: 0.36, d: -1, to: [0.05, 1.2, 0] } }];
/* ---------- Weight ---------- */
ART['token-economy'] = [['#3a1206', '#c05a1a', '#ffc060', '#fff2d0'], (P) => {
  const rad = (y) => 0.045 + 0.88 * pow(sin(min(1, abs(y) / 1.4) * PI * 0.56), 1.25);
  return [[3, () => { const y = (R() * 2 - 1) * 1.4, a = R() * TAU, r = rad(y); return out(cos(a) * r, 0.2 + y, sin(a) * r, 1 + wrap(a / TAU + y * 0.2), hex('#ffdcb0'), 0.24, 0.12); }],
    [1, () => { const a = R() * TAU, m = 0.8 + R() * 0.25, s = R() < 0.5 ? -1 : 1; return out(cos(a) * m, 0.2 + s * 1.43, sin(a) * m, 0, P[1], 0.55, 0.2); }],
    [2.2, () => { const y = 0.12 + R() * 0.72, a = R() * TAU, m = sqrt(R()) * rad(y); return y > 0.55 + m * 0.35 ? out(cos(a) * m, 0.65 + m * 0.35, sin(a) * m, 0.2, P[3], 0.6, 0.2) : out(cos(a) * m, 0.2 + y, sin(a) * m, 0.2, P[2], 0.42, 0.18); }],
    [2.8, () => { const a = R() * TAU, m = sqrt(R()) * 0.85, top = 0.72 * (1 - m / 0.88); return out(cos(a) * m, -1.18 + R() * top, sin(a) * m, 0.2, ramp(P, 0.4 + R() * 0.5), 0.45, 0.18); }],
    [0.9, () => out(G() * 0.013, 0.25, G() * 0.013, 4.2, P[3], 0.9, 0.25)], [0.4, () => { const a = R() * TAU; return out(cos(a) * 0.6, -0.48 - R() * 0.1, sin(a) * 0.6, 5 + R() * 0.99, P[3], 0.4, 0.2); }]];
}, { cam: [0.2, 0.14, 6.4, 0.16, 0.5], fig: { to: [-0.12, 0.2, 0] } }];
ART['billing-threat-models'] = [['#300a06', '#a83a14', '#ff9c4c', '#ffffff'], (P) => {
  const door = Array.from({ length: 9 }, (_, i) => i * 2.3 + 0.4), ring = (i) => 0.35 + i * 0.235, path = [];
  for (let i = 8; i >= 0; i--) { const from = i === 8 ? door[8] - 0.01 : door[i + 1], r = ring(i) - 0.117; let d = door[i] - from; d = ((d % TAU) + TAU * 1.5) % TAU - PI; if (i < 8) path.push([ring(i + 1) - 0.117, r, from, from]); path.push([r, r, from, from + d]); door[i] = from + d; }
  const len = path.map(([a, b, c, d]) => abs(a - b) + abs(c - d) * a), tot = len.reduce((a, b) => a + b); let run = 0; const cum = len.map((l) => (run += l));
  return [[8, () => { const i = floor(sqrt(R() * 0.98 + 0.02) * 9), r = ring(i), a = R() * TAU; let g = ((a - door[i]) % TAU + TAU) % TAU; if (g > PI) g -= TAU; const h = pow(R(), 0.6), open = abs(g) * r < 0.13; return out(cos(a) * r, -0.35 + h * 0.3, sin(a) * r, 0, ramp(P, 0.15 + h * 0.5), open ? 0 : h > 0.93 ? 0.75 : 0.26, 0.14); }],
    [2.2, () => { const v = R() * tot, i = max(0, cum.findIndex((c) => c >= v)), [r0, r1, a0, a1] = path[i], t = 1 - (cum[i] - v) / len[i], r = r0 + (r1 - r0) * t, a = a0 + (a1 - a0) * t; return out(cos(a) * r + G() * 0.012, -0.3 + G() * 0.012, sin(a) * r + G() * 0.012, 1 + F(v / tot), P[3], 0.75, 0.35); }], [0.7, glow(0, -0.2, 0, 0.09, WARM)]];
}, { cam: [0.3, 0.82, 6.3, 0.2, 0.25], fig: { to: [-0.8, -0.6, 0.6] } }];
ART['agent-benchmarking'] = [['#2a0e08', '#8a3a1c', '#ff9e58', '#fff4e0'], (P) => {
  const h = (x, z) => { const d = hypot(x, z * 1.2), ridge = 1 - abs(noise(x * 1.6 + 2, z * 1.6)); return -1.25 + 2.35 * exp(-d * 0.95 - 0.12 * d * d) * (0.72 + 0.28 * ridge) + max(0, 0.75 * ridge - 0.42) * min(1, d * 0.6) * 1.1; };
  return [[8, () => { const x = G() * 1.35, z = G() * 0.95, y = h(x, z), l = (h(x + 0.05, z) - y) * 9, snow = y > 0.35; return out(x, y, z, 0, snow ? P[3] : ramp(P, 0.2 + (y + 1.2) * 0.3), max(0.1, 0.5 + l * 0.42), 0.18 + (snow ? 0.1 : 0)); }],
    [1.8, () => { const t = R(), m = 1.75 * pow(1 - t, 1.1), a = t * 11 + 0.6, x = cos(a) * m, z = sin(a) * m * 0.8; return out(x + G() * 0.01, h(x, z) + 0.035, z + G() * 0.01, 1 + F(t), WARM, 0.8, 0.35); }], [0.6, glow(0.42, 1.78, 0, 0.045, WHITE)]];
}, { cam: [0, 0.2, 6.3, 0.12, 0.05], fig: { x: -0.02, y: 0.92, z: 0.2, s: 0.3, to: [0.42, 1.72, 0] } }];
/* ---------- Bloom ---------- */
ART.musica = [['#3a0a50', '#c02a90', '#ff8a5c', '#ffe890'], (P) => { // a crown that sings
  const bar = Array.from({ length: 96 }, (_, i) => 0.25 + 0.85 * abs(sin(i * 0.41) * sin(i * 0.173 + 1)) + R() * 0.12);
  return [[7, () => { const i = floor(R() * 96), a = i / 96 * TAU, u = R(), r = 1.15 + u * bar[i]; return out(cos(a) * r + G() * 0.007, 0, sin(a) * r + G() * 0.007, 6 + F(u * bar[i] * 0.85), ramp(P, 0.15 + (r - 1) * 0.65), 0.65, 0.2 + u * 0.3); }],
    [3, () => { const i = floor(R() * 26), r = 0.25 + i * 0.032, a = R() * TAU; return out(cos(a) * r, 0, sin(a) * r, 2.5, ramp(P, 0.3 + 0.4 * abs(sin(a))), 0.2 + 0.5 * pow(abs(sin(a)), 6), 0.12); }], [0.5, glow(0, 0, 0, 0.08, P[3])],
    [1.6, () => { const a = R() * TAU, r = 1 + R(); return out(cos(a) * r, 0.05, sin(a) * r, 3.4, P[3], 0.6, R() * 0.5); }]];
}, { cam: [0.2, 0.95, 6.3, 0.2, 0.3], fig: { to: [-0.8, -0.3, 0.4] } }];
ART['lk-tax-calculator'] = [['#4a1c04', '#d8781c', '#ffd050', '#fffbe0'], (P) => [ // everyone gives a slice
  [9, () => { let a = R() * TAU; const cut = a < 1.05, dx = cut ? 0.55 : 0, seg = a / TAU * 12, f = seg % 1, m = sqrt(R()), rim = R() < 0.25 ? 1 : m, top = R() < 0.6, ox = cos(0.525) * dx, oz = sin(0.525) * dx, line = min(f, 1 - f) * m < 0.028 || rim > 0.94; return out(cos(a) * rim * 1.5 + ox, (top ? 0.2 : R() * 0.4 - 0.2) + (cut ? 0.22 : 0) - 0.05, sin(a) * rim * 1.5 + oz, cut ? 6.04 : 0.2, cut ? P[3] : ramp(P, 0.3 + m * 0.3), line ? 0.85 : top ? 0.3 : 0.2, line ? 0.2 : R() * 0.25); }],
  [1.2, () => { const a = 0.525 + G() * 0.2, m = 1 + R() * 0.9; return out(cos(a) * m + 0.4, 0.4, sin(a) * m + 0.2, 3.3, P[2], 0.7, R() * 0.5); }]],
{ cam: [0.35, 0.68, 6.3, 0.18, 0.4] }];
ART['autonomous-networks-atlas'] = [['#1a1060', '#5a48e0', '#6ee0ff', '#ffd0f0'], (P) => {
  const town = Array.from({ length: 16 }, ball), land = (v) => noise(v[0] * 2.2 + 1, v[2] * 2.2 + v[1] * 2.6) > 0.12;
  return [[5, () => { let v = ball(), k = 0; while (!land(v) && k++ < 8) v = ball(); return out(v[0] * 1.35, 0.2 + v[1] * 1.35, v[2] * 1.35, 2.2, ramp(P, 0.4 + v[1] * 0.2), 0.5, 0.2); }],
    [2, () => { const a = R() * TAU, i = floor(R() * 9), lat = R() < 0.5, b = lat ? (i + 1) / 10 * PI : R() * PI, g = lat ? a : i / 9 * TAU; return out(sin(b) * cos(g) * 1.35, 0.2 + cos(b) * 1.35, sin(b) * sin(g) * 1.35, 2.2, P[1], 0.35, 0.1); }],
    [2, () => { const i = floor(R() * 15), t = R(), p = at(town[i], town[i + 1], t), l = hypot(...p) || 1, m = 1.37 + sin(t * PI) * 0.22; return out(p[0] / l * m, 0.2 + p[1] / l * m, p[2] / l * m, 2.2, P[3], t < 0.04 || t > 0.96 ? 1 : 0.55, t < 0.04 || t > 0.96 ? 0.6 : 0.15); }],
    [1, () => { const a = R() * TAU, r = 1.85 + G() * 0.05; return out(cos(a) * r, 0.2 + cos(a) * 0.4, sin(a) * r, 2.35, P[2], 0.4, R() * 0.35); }]];
}, { cam: [0.2, 0.3, 6.3, 0.18, 0.2] }];
ART['autonomous-networks'] = [['#2a0a5c', '#8a3af0', '#ff7ac8', '#fff0ff'], (P) => [ // six levels, each one freer
  [9, () => { const i = floor(sqrt(R()) * 5.99), r = 0.42 + i * 0.27, a = R() * TAU, b = R() * TAU, w = 0.022, t = i * 0.55 + 0.35, x = cos(a) * (r + cos(b) * w), y = sin(a) * (r + cos(b) * w); return out(x, 0.2 + y * cos(t * 0.6), y * sin(t * 0.6) + sin(b) * w, 2 + F(0.75 - i * 0.11), ramp(P, 0.3 + i * 0.12), 0.62, R() * 0.28); }], [1, glow(0, 0.2, 0, 0.11, WHITE, 0.9)],
  [1, () => { const v = ball(); return out(v[0] * 2, 0.2 + v[1] * 2, v[2] * 2, 2.1, P[2], 0.35, R() * 0.4); }]],
{ cam: [0.2, 0.25, 6.4, 0.18, 0.6] }];
ART['an-visual-atlas'] = [['#04363c', '#12a0a0', '#9af0b0', '#ffc060'], (P) => [
  [7, () => { const i = floor(R() * 230), a = i / 230 * TAU, u = R(), r = 0.36 + u * 0.68 * (0.86 + 0.14 * sin(i * 2.7)), w = 0.03 * sin(u * 9 + i); return out(cos(a + w) * r, 0.2 + sin(a + w) * r, 0.3 * (1 - r), 6 + 0.12, u < 0.22 ? P[3] : ramp(P, 0.7 - u * 0.5), 0.3 + 0.4 * abs(sin(i * 1.3)), 0.14); }],
  [1, () => { const a = R() * TAU, r = 1.06 + G() * 0.015; return out(cos(a) * r, 0.2 + sin(a) * r, 0, 1 + wrap(a / TAU), P[2], 0.6, 0.2); }],
  [2, () => { const x = R() * 2 - 1, s = R() < 0.5 ? 1 : -0.85, l = floor(R() * 3) * 0.07; return out(x * 2.3, 0.2 + s * ((1.12 + l) * pow(max(0, 1 - x * x), 0.8)), -0.2 - l, 1 + F((x + 1) / 2), ramp(P, 0.6), 0.5 - l * 1.5, 0.18); }],
  [1.4, () => { const i = floor(R() * 44), x = i / 22 - 1 + 0.02, u = R(), y = 1.2 * pow(max(0, 1 - x * x), 0.8); return out(x * 2.3 + x * u * 0.35, 0.2 + y + u * 0.38 * (1 - x * x * 0.5), -0.2 + u * 0.2, 1 + F(u), P[2], 0.5 * (1 - u * 0.7), 0.13); }],
  [0.3, glow(-0.14, 0.36, 0.35, 0.03, WHITE, 0.9, 0)]],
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
ART['ai-fluency'] = [['#1c2444', '#4a5a90', '#ffb060', '#fff2d0'], (P) => { // one flame lights the others, and loses nothing
  const C = Array.from({ length: 9 }, (_, i) => { const a = -PI * 0.92 + i / 8 * PI * 0.84; return [cos(a) * 1.9, -0.7, -sin(a) * 1.5 - 0.6, 0.42 + (i % 3) * 0.07]; });
  return [[4, () => { const [x, y, z, s] = pick(C); return flame(x, y, z, s, FIRE)(); }], [2.2, flame(0, -0.55, 0.2, 1.25, FIRE)],
    [2.4, () => { const [x, y, z, , ] = pick(C), a = R() * TAU, h = R(); return out(x + cos(a) * 0.09, y - 0.05 - h * 0.55, z + sin(a) * 0.09, 0, P[1], 0.2 + 0.5 * (1 - h) * (1 - h), 0.15); }],
    [0.8, () => { const a = R() * TAU, h = R(); return out(cos(a) * 0.15, -0.6 - h * 0.65, 0.2 + sin(a) * 0.15, 0, P[2], 0.15 + 0.6 * (1 - h) * (1 - h), 0.15); }],
    [2, () => { const c = pick(C), t = R(), p = bend([0, 0.1, 0.2], [c[0] * 0.5, 0.9, c[2] * 0.5], [c[0], c[1] + 0.12, c[2]], t); return out(...p, 1 + F(t), P[2], 0.45, 0.12); }], [1.4, sea(P, -1.27, 0.05, 3)]];
}, { cam: [0, 0.24, 6.3, 0.16, 0.3], fig: { to: [-0.12, -0.3, 0.2] } }];
ART['tiny-teams'] = [['#1a1c3c', '#50508a', '#ff9a50', '#fff0d0'], (P) => {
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

export const SCULPTURES = Object.fromEntries(Object.entries(ART).map(([id, [colours, shape, o]]) => [id, { art: true, sky: [colours[0], colours[1], colours[2]], make: (n) => mixture(shape(colours.map(hex)))(n), ...o }]));
