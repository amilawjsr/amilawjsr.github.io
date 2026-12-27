/* Where every particle rests in each world. A world is [x, y, z, kind] and [r, g, b, size] per particle.
   The shader in engine.js gives each of the nine worlds its own way of moving. */
import { TAU, R, G, hex, mix, ramp, pal, fill, out, string } from './clay.js';
/* A spiral galaxy */
function origin(n) {
  const P = pal('#fff1d8', '#ffc3a0', '#e07ab8', '#7c7cff', '#3f7dff', '#59d0ff');
  const S = Array.from({ length: 26 }, (_, i) => { const a = i * 2.4, u = (i / 25) * 1.5 - 0.75, b = a + 2.2 + R() * 1.6; return [[Math.cos(a) * 4.6, u * 2.6, Math.sin(a) * 4.6], [Math.cos(b) * 4.6, -u * 2 + G() * 0.5, Math.sin(b) * 4.6]]; });
  return fill(n, () => {
    if (R() < 0.13) { const i = Math.floor(R() * 26), f = R(), [a, b] = S[i]; return out(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f, string(1 + i % 7, f), P[(i % 5) + 1], 0.42, 0.1); }
    if (R() < 0.17) { const r = Math.abs(G()) * 0.34; const a = R() * TAU, u = R() * 2 - 1, s = Math.sqrt(1 - u * u); return out(Math.cos(a) * s * r, u * r * 0.7, Math.sin(a) * s * r, 0, ramp(P, r * 0.35), 0.75, R() * 0.4); }
    const r = 0.3 + Math.pow(R(), 0.72) * 3.3, arm = Math.floor(R() * 2) * Math.PI + (R() < 0.3 ? Math.PI / 2 : 0);
    const a = arm + Math.log(r + 0.25) * 2.7 + G() * (0.1 + 0.26 / (r + 0.4)) * (R() < 0.35 ? 2.4 : 1), hot = R() < 0.035;
    return out(Math.cos(a) * r, G() * 0.07 * (1.4 - r * 0.25), Math.sin(a) * r, 0, hot ? hex('#ff9ec4') : ramp(P, 0.12 + r * 0.26 + G() * 0.07), hot ? 1 : 0.42 + R() * 0.4, hot ? 0.75 : R() * 0.45);
  });
}
/* A moonlit sea. Signals cross it as rings of light */
function signal(n) {
  const moon = [0.9, 1.35, -4.5, 1.05], P = pal('#062c55', '#0f6fae', '#44c4e8', '#d9fbff');
  return fill(n, () => {
    const q = R();
    if (q < 0.15) {
      const a = R() * TAU, s = Math.sqrt(R()), x = Math.cos(a) * s, u = Math.sin(a) * s, z = Math.sqrt(1 - s * s);
      const crater = Math.sin(x * 5.1 + 1) * Math.sin(u * 6.3) * Math.sin((x + u) * 3.7 + 2), lit = 0.35 + 0.65 * Math.max(0, x * -0.45 + u * 0.4 + z * 0.75);
      return out(moon[0] + x * moon[3], moon[1] + u * moon[3], moon[2] + z * moon[3], 1, mix(hex('#e9f6ff'), hex('#7fb4da'), Math.max(0, crater) * 1.6), lit * (1 - Math.max(0, crater) * 0.75), 0.42);
    }
    const z = 3.6 - Math.pow(R(), 1.15) * 13, x = (R() * 2 - 1) * (2.6 + (3.6 - z) * 0.62);
    const glit = Math.exp(-Math.pow((x - moon[0] * (1 - (z + 4.5) / 14)) / (0.34 + Math.max(0, z + 4.5) * 0.09), 2));
    return out(x, -1.15, z, 2, ramp(P, 0.12 + R() * 0.4 + glit * 0.55), 0.42 + R() * 0.3 + glit * 0.6, glit > 0.4 && R() < 0.2 ? 0.7 : R() * 0.4);
  }, 0.05);
}
/* An autumn tree, with its roots */
function season(n) {
  const seg = [], tips = [];
  // Branches leave evenly around their parent, so the crown always fills out
  (function grow(p, d, len, w, k, turn) {
    const e = [p[0] + d[0] * len, p[1] + d[1] * len, p[2] + d[2] * len]; seg.push([p, e, w, w * 0.7]);
    if (k < 4) tips.push(e); if (k === 0) return;
    const m = k > 4 ? 4 : 3;
    for (let i = 0; i < m; i++) {
      const g = turn + (i / m) * TAU + (R() - 0.5) * 0.7, lean = 0.35 + R() * 1.05, x = Math.cos(g) * lean, z = Math.sin(g) * lean;
      const v = [d[0] * 0.75 + x, d[1] * 0.75 + 0.12, d[2] * 0.75 + z], l = Math.hypot(...v); grow(e, v.map((c) => c / l), len * (0.68 + R() * 0.12), w * 0.6, k - 1, g + 1.3);
    }
  })([0, -1.75, 0], [0.06, 1, 0], 1.02, 0.15, 5, 0.4);
  const wood = seg.length, big = seg.map((_, i) => i).filter((i) => seg[i][2] > 0.05);
  for (let i = 0; i < 13; i++) { let p = [0, -1.72, 0], a = R() * TAU, w = 0.09; for (let j = 0; j < 7; j++) { const e = [p[0] + Math.cos(a) * 0.3, p[1] - 0.035 - j * 0.02, p[2] + Math.sin(a) * 0.3]; seg.push([p, e, w, w * 0.75]); p = e; a += (R() - 0.5) * 1.1; w *= 0.75; } }
  const area = seg.map(([a, b, w]) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) * (w + 0.02)); let sum = 0; const cum = area.map((v) => (sum += v));
  const L = pal('#6d160c', '#c2330f', '#f0701c', '#ffb03a', '#ffe08a');
  return fill(n, () => {
    const q = R();
    if (q < 0.26) {
      const v = R() * sum; let i = Math.max(0, cum.findIndex((c) => c >= v)); if (R() < 0.42) i = R() < 0.4 ? 0 : big[Math.floor(R() * big.length)]; const [a, b, w0, w1] = seg[i], t = R(), w = w0 + (w1 - w0) * t, g = R() * TAU;
      const lit = 0.5 + 0.5 * Math.cos(g - 0.7);
      return out(a[0] + (b[0] - a[0]) * t + Math.cos(g) * w, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t + Math.sin(g) * w, 0, i < wood ? hex('#e08a50') : hex('#b05a30'), 0.3 + lit * 0.5, 0.2);
    }
    if (q < 0.8) { const t = tips[Math.floor(R() * tips.length)], s = 0.13; return out(t[0] + G() * s, t[1] + G() * s, t[2] + G() * s, 1, ramp(L, 0.15 + R() * 0.65 + (t[1] - 0.9) * 0.2), 0.38 + R() * 0.45, R() * 0.52); }
    if (q < 0.845) { const t = tips[Math.floor(R() * tips.length)]; return out(t[0] + G() * 0.5, R(), t[2] + G() * 0.5, 2, ramp(L, 0.3 + R() * 0.7), 0.85, 0.45 + R() * 0.3); }
    const r = Math.abs(G()) * 1.7, a = R() * TAU; return out(Math.cos(a) * r, -1.8 + G() * 0.02, Math.sin(a) * r, 0, ramp(L, R() * 0.75), 0.5 * Math.exp(-r * 0.3), R() * 0.45);
  });
}
/* A mind: folded surface outside, threads of thought inside */
function mind(n) {
  const P = pal('#04352f', '#0a8a6e', '#48e0ac', '#d8fff0');
  const fold = (x, y, z) => { const a = Math.sin(x * 8.2 + Math.sin(y * 6.1 + z * 3.3) * 1.8), b = Math.sin(y * 8.7 + Math.sin(z * 6.4 - x * 3.9) * 1.9), c = Math.sin(z * 7.6 + Math.sin(x * 5.8 + y * 3.6) * 1.7); return Math.abs(a + b + c) / 3; };
  const hubs = Array.from({ length: 44 }, () => { const a = R() * TAU, u = R() * 2 - 1, s = Math.sqrt(1 - u * u), r = 0.35 + R() * 0.45; return [Math.cos(a) * s * r * 1.2, 0.2 + u * r * 1.05, Math.sin(a) * s * r * 1.6]; });
  return fill(n, () => {
    const q = R();
    if (q < 0.2) { const a = hubs[Math.floor(R() * 44)], b = hubs[Math.floor(R() * 44)], t = R(), s = Math.sin(t * Math.PI) * 0.12; return out(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + s, a[2] + (b[2] - a[2]) * t, 2, hex('#8affd8'), 0.4, t < 0.03 ? 0.7 : 0.1); }
    const a = R() * TAU, u = R() * 2 - 1, s = Math.sqrt(1 - u * u); let x = Math.cos(a) * s, y = u, z = Math.sin(a) * s;
    if (q < 0.27) { const f = 0.5 + 0.5 * Math.sin(y * 34); return out(x * 0.62, -0.72 + y * 0.34, -1.05 + z * 0.5, 1, ramp(P, 0.2 + f * 0.5), 0.2 + f * 0.4, 0.15); }
    if (q < 0.29) { const h = R(); return out(x * 0.16, -0.7 - h * 0.85, -0.45 - h * 0.25 + z * 0.16, 1, ramp(P, 0.4), 0.35, 0.15); }
    const f = fold(x * 1.25, y * 1.1, z * 1.55), ridge = Math.min(1, f * 2.1), rad = 0.9 + ridge * 0.12, side = x < 0 ? -1 : 1;
    x = side * (0.045 + Math.abs(x) * 1.15 * rad); y = y < -0.25 ? -0.25 + (y + 0.25) * 0.72 : y;
    return out(x, 0.25 + y * 1.18 * rad, z * 1.62 * rad, 1, ramp(P, ridge * 0.72 + 0.08), 0.05 + ridge * ridge * ridge * 0.85, R() * 0.25);
  });
}
/* A flock. The shader flies it: x is place along the path, y distance from it, z angle */
function together(n) {
  const P = pal('#1a9c5c', '#5df0a0', '#58c8ff', '#4a7dff');
  return fill(n, () => { const f = Math.floor(R() * 3), u = Math.pow(R(), 1.4), edge = Math.pow(R(), 0.6); return out(f + u * 0.999, edge, R() * TAU, 1, ramp(P, f * 0.3 + u * 0.35 + R() * 0.1), 0.3 + R() * 0.45, R() * 0.45); });
}
/* A black hole */
function weight(n) {
  const P = pal('#fff6e0', '#ffc070', '#ff7a24', '#a82a0a', '#38100a');
  return fill(n, () => {
    const q = R(), a = R() * TAU;
    if (q < 0.2) { const r = 0.93 + Math.pow(R(), 2.2) * 0.42; return out(Math.cos(a) * r, Math.sin(a) * r, 0, 1, ramp(P, (r - 0.93) * 1.5), 0.8 * Math.exp(-(r - 0.93) * 4.5), R() * 0.3); }
    if (q < 0.24) return out(Math.cos(a), G() * 0.5, Math.sin(a), 3, hex('#ffb070'), 0.6, 0.3 + R() * 0.3);
    const r = 1.12 + Math.pow(R(), 1.5) * 2.9, band = 0.6 + 0.4 * Math.sin(r * 17) * Math.sin(r * 7.3 + 1);
    return out(Math.cos(a) * r, G() * 0.018 * r, Math.sin(a) * r, 2, ramp(P, (r - 1.12) * 0.36 + G() * 0.05), (0.2 + 0.6 * Math.exp(-(r - 1.12) * 0.9)) * band, R() * 0.4);
  });
}
/* A flower, petals set by the golden angle */
function bloom(n) {
  const P = pal('#ffe9b0', '#ff9ab4', '#f0509a', '#a03ad0', '#5530b8'), K = 46;
  return fill(n, () => {
    const q = R();
    if (q < 0.07) { const r = Math.sqrt(R()) * 0.34, a = R() * TAU; return out(Math.cos(a) * r, 0.34 + Math.sqrt(Math.max(0, 0.13 - r * r)) + R() * 0.05, Math.sin(a) * r, 0, hex('#ffd468'), 0.75, R() * 0.6); }
    if (q < 0.09) { const a = R() * TAU; return out(Math.cos(a) * (0.3 + R() * 2), R(), Math.sin(a) * (0.3 + R() * 2), 2, hex('#ffc6dc'), 0.8, 0.5 + R() * 0.3); }
    const i = Math.floor(Math.pow(R(), 0.62) * K), f = i / K, a = i * 2.39996, L = 0.5 + f * 1.95, u = Math.pow(R(), 0.75), edge = R() < 0.24;
    const w = Math.pow(Math.sin(Math.PI * Math.pow(u, 0.62)), 0.8) * 0.3 * L, v = edge ? (R() < 0.5 ? -1 : 1) * (0.97 + R() * 0.03) : R() * 2 - 1;
    const tilt = 1.18 - f * 1.02, rad = L * u * Math.cos(tilt * (1 - u * 0.25)), h = L * u * Math.sin(tilt * (1 - u * 0.35)) - v * v * -0.12 * L, s = v * w, vein = 0.75 + 0.25 * Math.sin(v * 16);
    return out(Math.cos(a) * rad - Math.sin(a) * s, h - 0.35, Math.sin(a) * rad + Math.cos(a) * s, 1, ramp(P, 0.12 + u * 0.4 + f * 0.42), (edge ? 0.95 : 0.4 + u * 0.3) * vein, edge ? 0.4 : R() * 0.36);
  });
}
/* A person, drawn only with light */
async function human(n) {
  const img = new Image(); img.src = '/assets/portrait-points.webp'; await img.decode();
  const S = 300, cv = document.createElement('canvas'); cv.width = cv.height = S; const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, S, S);
  const d = g.getImageData(0, 0, S, S).data, cum = new Float32Array(S * S); let sum = 0;
  for (let i = 0; i < S * S; i++) { const l = (d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11) / 255, y = i / S / S; sum += l > 0.03 ? (0.05 + Math.pow(l, 1.25)) * (y > 0.72 ? 1 - (y - 0.72) * 2.6 : 1) : 0; cum[i] = sum; }
  return fill(n, () => {
    if (R() < 0.08) { const a = R() * TAU; return out(Math.cos(a) * (1.2 + R() * 2), R(), G() * 0.8, 2, hex('#ffc490'), 0.5, 0.3 + R() * 0.4); }
    const v = R() * sum; let a = 0, b = S * S - 1; while (a < b) { const m = (a + b) >> 1; if (cum[m] < v) a = m + 1; else b = m; }
    const x = (a % S + R()) / S, y = (Math.floor(a / S) + R()) / S, col = [d[a * 4] / 255, d[a * 4 + 1] / 255, d[a * 4 + 2] / 255], l = col[0] * 0.3 + col[1] * 0.59 + col[2] * 0.11;
    const bulge = Math.exp(-(Math.pow((x - 0.47) / 0.2, 2) + Math.pow((y - 0.36) / 0.26, 2))) * 0.75;
    return out((x - 0.49) * 4.1, (0.5 - y) * 4.1 + 0.2, bulge + l * 0.22, 1, mix(col, [l * 1.1, l, l * 0.92], 0.2), 0.62 + (1 - l) * 0.3, 0.1 + R() * 0.12);
  });
}
/* The edge of a planet at first light */
function dawn(n) {
  const C = [0, -5.75, -1.5], B = 5.5, P = pal('#0c1c4c', '#2a56c8', '#8fc4ff', '#fff0d8');
  const towns = Array.from({ length: 60 }, () => [G() * 0.36, 0.25 + R() * 0.6]);
  return fill(n, () => {
    const q = R();
    if (q < 0.3) { const a = (R() - 0.5) * 2.1, hot = Math.exp(-Math.pow((a - 0.42) / 0.3, 2)), h = Math.pow(R(), 2.2) * (0.12 + hot * 0.6), r = B + h; return out(C[0] + Math.sin(a) * r, C[1] + Math.cos(a) * r, C[2], 1, mix(hex('#4f8dff'), hex('#ffd9a8'), hot), (0.45 + hot * 0.7) * Math.exp(-h * 3.5), R() * 0.4); }
    if (q < 0.42) { const [tx, ty] = towns[Math.floor(R() * 60)], x = tx + G() * 0.035, a = ty + G() * 0.03; return out(C[0] + Math.sin(x) * Math.cos(a) * B, C[1] + Math.cos(x) * Math.cos(a) * B, C[2] + Math.sin(a) * B, 1, hex('#ffc070'), 0.85, R() * 0.35); }
    if (q < 0.56) { const a = 0.42 + G() * 0.34; return out(C[0] + Math.sin(a) * B, R(), C[2] + G() * 0.4, 2, mix(hex('#ffb27a'), hex('#ffe9cc'), R()), 0.6, 0.15 + R() * 0.45); }
    const x = (R() - 0.5) * 2, a = R() * 1.2, lit = Math.exp(-a * 3.6) * (0.4 + 0.6 * Math.exp(-Math.pow((x - 0.42) / 0.45, 2)));
    return out(C[0] + Math.sin(x) * Math.cos(a) * B, C[1] + Math.cos(x) * Math.cos(a) * B, C[2] + Math.sin(a) * B, 1, ramp(P, 0.12 + lit), 0.2 + lit * 0.8, R() * 0.3);
  }, 0.12);
}
/* cam: turn, tilt, distance, lift, sway. far: how much the camera steps back on a tall screen. */
export const WORLDS = {
  origin: { make: origin, sky: ['#04061a', '#2440c4', '#c05a9e'], cam: [0.3, 0.72, 6.6, 0.12, 0.2], fig: { x: -1.75, y: -1.32, to: [-0.3, 0, 0] } },
  signal: { make: signal, sky: ['#010812', '#0b4f8c', '#46c8e6'], cam: [0, 0.07, 6, 0, 0.1], far: 0.12, fig: { x: -1.25, y: -1.02, z: 0.4, s: 0.46, to: [0.55, 1, -3] } },
  season: { make: season, sky: ['#120604', '#8f3010', '#f0a040'], cam: [0.4, 0.05, 6.6, 0.16, 0.35], fig: { x: 1.35, y: -1.72, d: -1, to: [0.3, 0.7, 0] } },
  mind: { make: mind, sky: ['#010e0d', '#08705c', '#6ff0c4'], cam: [1.05, 0.12, 5.9, 0.2, 0.4], fig: { x: -1.6, y: -1.45, to: [-0.4, -0.2, 0] } },
  together: { make: together, sky: ['#010c14', '#127a56', '#4a9cff'], cam: [0, 0.1, 6.6, 0.16, 0.25], fig: { x: -1.5, y: -1.55, to: [0, 0.3, 0] } },
  weight: { make: weight, sky: ['#020102', '#4a1606', '#ff9a40'], cam: [0, 0.17, 6, 0.2, 0.06], fig: { x: -1.7, y: -1.5, to: [-0.75, -0.55, 0] } },
  bloom: { make: bloom, sky: ['#0d0418', '#7a2a90', '#ff86a8'], cam: [0.2, 0.78, 6.2, 0.2, 0.3], fig: { x: 1.75, y: -1.5, d: -1, to: [0.3, 0.1, 0] } },
  human: { make: human, sky: ['#05070d', '#26385c', '#d79a68'], cam: [0, 0, 7.1, 0.12, 0.24], far: 0.62, fig: { x: 1.7, y: -1.75, d: -1, to: [0.75, 0.35, 0.5] } },
  dawn: { make: dawn, sky: ['#050a1e', '#3450b4', '#ffb27a'], cam: [0, 0, 6, 0, 0.02], far: 0.12, fig: { x: -0.42, y: -0.27, z: -1.5, s: 0.42, still: true } },
};
