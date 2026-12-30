/* A globe of stars. Every technology is a star, every field a constellation, and light grows out of the middle to reach them, in the order they were learned. */
import { TAU, R, G, hex, mix, out, string, pal } from './clay.js';
const { sin, cos, PI, floor, sqrt, min } = Math, RAD = 2.4;
export const INK = pal('#ffd08a', '#5fd4ff', '#7f9cff', '#ff8fa8', '#ffb060', '#8ff0a8', '#c79aff', '#6ff0e0');
/* Stars stand left and right of a line in turn, so every name has room beside it */
export function chart(groups) {
  let i = 0; return groups.flatMap((s, g) => s.stars.map(([name, to], j) => { const n = s.stars.length, side = j % 2 ? 1 : -1, high = min(0.82, n * 0.095), a = high * (1 - 2 * (j + 0.5) / n), w = g / groups.length * TAU, o = w + side * (0.1 + 0.075 * (0.5 + 0.5 * sin(j * 2.3 + g * 1.7))) / cos(a);
    return { i: i++, g, w, name, to, side, p: [sin(o) * cos(a) * RAD, sin(a) * RAD, cos(o) * cos(a) * RAD] }; }));
}
export function globe(groups, ties = []) {
  const S = chart(groups), W = [1, 0.97, 0.9], one = () => S[floor(R() * S.length)], ball = (r) => { const u = R() * 2 - 1, a = R() * TAU, s = sqrt(1 - u * u); return [cos(a) * s * r, u * r, sin(a) * s * r]; };
  const near = S.map((s) => S.filter((o) => o !== s && o.g === s.g).sort((a, b) => Math.hypot(...a.p.map((v, i) => v - s.p[i])) - Math.hypot(...b.p.map((v, i) => v - s.p[i]))).slice(0, 2));
  const over = (a, b, f, lift = 1) => { const v = a.map((x, i) => x + (b[i] - x) * f), l = Math.hypot(...v); return v.map((x) => x / l * RAD * lift); };
  const T = ties.map(([a, b], i) => [S.find((s) => s.name === a), S.find((s) => s.name === b), i]), N = S.length;
  return { sky: true, cam: [0, 0.1, 6.6, 0, 0], make: () => () => {
    if (T.length && R() < 0.3) { // what one field gave to another
      const [a, b, i] = T[floor(R() * T.length)], f = R(), k = floor(R() * 3) - 1, far = Math.hypot(...a.p.map((v, j) => v - b.p[j])) / RAD; let p = a.p.map((v, j) => v + (b.p[j] - v) * f); if (Math.hypot(...p) < 0.5) p = p.map((v, j) => v + [0, 1, 0][j] * 0.6);
      const l = Math.hypot(...p), r = RAD * (1 + (0.12 + 0.2 * far + k * 0.006) * sin(PI * f)); return out(...p.map((v) => v / l * r), string(2 + i % 6, f), mix(INK[a.g], INK[b.g], f), 1, 0.3).concat(N + 0.6 + i / T.length * 2.4 + f * 0.8); }
    const q = R();
    if (q < 0.2) { const s = one(), v = ball(Math.abs(G()) * 0.045); return out(s.p[0] + v[0], s.p[1] + v[1], s.p[2] + v[2], 0, mix(INK[s.g], W, 0.65), 0.75, 0.2 + R() * 0.45).concat(s.i + 1); } // the star
    if (q < 0.31) { const s = one(), a = R() * TAU, n = Math.hypot(s.p[0], s.p[2]), x = [s.p[2] / n, 0, -s.p[0] / n], r = 0.1 + 0.03 * floor(R() * 2), h = 1.01; return out(s.p[0] * h + x[0] * cos(a) * r, s.p[1] * h + sin(a) * r, s.p[2] * h + x[2] * cos(a) * r, 1 + min(0.998, a / TAU), INK[s.g], 0.6, 0.14).concat(s.i + 1); } // and its orbit
    if (q < 0.53) { const s = one(), m = near[s.i][floor(R() * near[s.i].length)], f = R(), k = floor(R() * 3) - 1, p = over(s.p, m.p, f, 1 + k * 0.008); return out(...p, string(1 + (s.i + k + 1) % 5, f), INK[s.g], 0.6, 0.14).concat(Math.max(s.i, m.i) + 0.6 + f * 0.4); }
    if (q < 0.74) { const s = one(), f = R(), k = floor(R() * 2), e = f * f * (3 - 2 * f), b = sin(PI * f) * 0.24, y = 0.5 * sin(PI * f) * (k ? 1 : -1) * 0.5; return out(s.p[0] * e + b * sin(s.i * 2.4), s.p[1] * f + y, s.p[2] * e + b * cos(s.i * 2.4), string(2 + s.i % 6, f), mix(W, INK[s.g], f), 0.16 + 0.28 * f, 0.12).concat(s.i + f * 0.9 + 0.1); } // the way light took to reach it
    if (q < 0.86) { const v = ball(RAD * (1 + Math.abs(G()) * 0.02)); return out(...v, 0, mix([0.35, 0.45, 1], [0.95, 0.5, 0.8], 0.5 + 0.5 * sin(v[0] * 1.4 + v[1] * 2)), 0.2 + R() * 0.2, R() * 0.28).concat(0); }
    if (q < 0.94) { const n = floor(R() * 3), a = R() * TAU, t = [0.36, -0.42, 1.25][n], r = RAD * (1.13 + n * 0.07), x = cos(a) * r, y = sin(a) * r; return out(x, y * sin(t), y * cos(t), string(3 + n * 2, a / TAU), INK[(n * 3 + 1) % 8], 0.4, 0.12).concat(0); }
    const v = ball(Math.abs(G()) * 0.2); return out(...v, 6.3, mix([1, 0.7, 0.4], W, R()), 0.7, 0.2 + R() * 0.4).concat(0);
  } };
}
