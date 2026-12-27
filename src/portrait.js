/* A person, woven from light. The photograph decides how bright each thread and each particle is */
import { R, G, TAU, hex, mix, out } from './clay.js';
const S = 300, IN = 4.1, X = (u) => (u - 0.49) * IN, Y = (v) => (0.5 - v) * IN + 0.2;
let D = null, cum = null, total = 0;
export async function load() {
  if (D) return; const img = new Image(); img.src = '/assets/portrait-points.webp'; await img.decode();
  const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, S, S); const d = g.getImageData(0, 0, S, S).data;
  cum = new Float32Array(S * S); for (let i = 0; i < S * S; i++) { const l = lum(d, i), v = i / S / S; total += l > 0.03 ? (0.05 + Math.pow(l, 1.5)) * (v > 0.72 ? 1 - (v - 0.72) * 2.6 : 1) : 0; cum[i] = total; } D = d;
}
const lum = (d, i) => (d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11) / 255;
/* Loose hairs and leftovers of the background would tangle the threads */
const solid = (i) => { let n = 0; for (const o of [-4, 4, -4 * S, 4 * S]) n += lum(D, Math.max(0, Math.min(S * S - 1, i + o))) > 0.03; return n > 2; };
const relief = (u, v, l) => Math.exp(-(((u - 0.47) / 0.2) ** 2 + ((v - 0.36) / 0.26) ** 2)) * 0.8 + l * 0.2;
/* Particles: the face itself, and warm sparks rising around it */
export function portrait() {
  const spark = hex('#ffc490');
  return () => {
    if (!D) return null; // the photograph is still on its way
    if (R() < 0.05) { const a = R() * TAU; return out(Math.cos(a) * (1.5 + R() * 2.2), -2 + R(), G() * 0.9, 3.05 + R() * 0.7, spark, 0.6, 0.25 + R() * 0.35); }
    const q = R() * total; let a = 0, b = S * S - 1; while (a < b) { const m = (a + b) >> 1; if (cum[m] < q) a = m + 1; else b = m; }
    const u = (a % S + R()) / S, v = (Math.floor(a / S) + R()) / S, l = lum(D, a), col = [D[a * 4] / 255, D[a * 4 + 1] / 255, D[a * 4 + 2] / 255];
    return out(X(u), Y(v), relief(u, v, l), 0.08, mix(col, [l * 1.15, l, l * 0.9], 0.15), 0.4 + (1 - l) * 0.3, 0.08 + R() * 0.12);
  };
}
/* Threads: [x, y, z, brightness] and [thread, along, across?] for each end of every short piece. They come from far away and pass through the face */
export function threads(rows, steps) {
  const P = [], K = [], at = (across, row, f) => {
    const s = (f - 0.5) * (across ? 11 : 6.4), u = across ? s / IN + 0.49 : row, v = across ? row : 0.5 - (s - 0.2) / IN, inside = u > 0 && u < 1 && v > 0 && v < 1, i = inside ? Math.floor(v * S) * S + Math.floor(u * S) : 0, l = inside ? lum(D, i) : 0, on = l > 0.03 && solid(i) ? 1 : 0;
    return [X(u), Y(v) + (across ? l * 0.05 : 0), on * relief(u, v, l) + (across ? 0.02 : -0.02), on ? 0.05 + Math.pow(l, 1.75) * 0.8 * (v > 0.8 ? Math.max(0, 1 - (v - 0.8) * 4) : 1) : 0.035];
  };
  for (let r = 0; r < rows * 1.35; r++) { const across = r < rows, row = across ? (r + 0.5) / rows : (r - rows + 0.5) / (rows * 0.35), n = across ? steps : Math.floor(steps * 0.7); let a = at(across, row, 0); for (let i = 1; i <= n; i++) { const b = at(across, row, i / n); P.push(...a, ...b); K.push(row, (i - 1) / n, +across, row, i / n, +across); a = b; } }
  return { p: new Float32Array(P), k: new Float32Array(K) };
}
