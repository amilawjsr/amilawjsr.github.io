/* The tools every world and sculpture is shaped with */
export const TAU = Math.PI * 2;
let seed = 9;
export const R = () => ((seed = (seed * 48271) % 2147483647) / 2147483647);
export const G = () => Math.sqrt(-2 * Math.log(R() + 1e-9)) * Math.cos(TAU * R());
export const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
export const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
export const ramp = (list, t) => { const c = list, k = Math.min(0.9999, Math.max(0, t)) * (c.length - 1), i = Math.floor(k); return mix(c[i], c[i + 1], k - i); };
export const pal = (...h) => h.map(hex);

/* A string that vibrates. mode 1 to 8 is how many waves stand on it, f is how far along it a particle sits.
   A field wave: the electric part swings up and down, the magnetic part from side to side. A front: a sphere of radio leaving the mast */
const part = (v) => Math.min(0.998, Math.max(0, v));
export const string = (mode, f) => 9 + mode + part(f), electric = (f) => 20 + part(f), magnetic = (f) => 21 + part(f), front = (f) => 22 + part(f);

export function fill(n, fn, dust = 0.07) {
  const p = new Float32Array(n * 4), c = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) {
    let o;
    if (R() < dust) { // distant stars, kind 9
      const a = R() * TAU, h = G() * 4, d = 5 + R() * 9;
      const w = 0.25 + R() * R() * 0.75; o = [Math.cos(a) * d, h, -Math.abs(Math.sin(a) * d) - 1, 9, 0.7 * w, 0.8 * w, w, 0.15 + R() * 0.35];
      if (R() < 0.25) { const j = Math.floor(R() * 6), f = R(), x = f * 2 - 1; o = [x * 10, 2.3 - j * 0.75 + x * x * (j % 2 ? 1.1 : -0.8), -4 - j * 0.5, string(2 + j, f), 0.3, 0.38, 0.62, 0.06]; } // far away, strings
    } else o = fn(i, n);
    p.set(o.slice(0, 4), i * 4);
    for (let k = 0; k < 4; k++) c[i * 4 + k] = Math.max(0, Math.min(255, o[4 + k] * 255));
  }
  return { p, c };
}
export const out = (x, y, z, kind, col, b, size) => [x, y, z, kind, col[0] * b, col[1] * b, col[2] * b, size];

/* The small figure present in every scene, and the thread of light from their hand.
   They stay upright in front of the camera: kind 8 is the body, 8.1 to 8.4 the thread. */
export const BODY = 1500;
export function stamp(world, { x = -1.55, y = -1.3, z = 0, s = 0.5, d = 1, to = [-0.35, -0.1, 0], still = false } = {}, light = [1, 0.8, 0.6]) {
  const arm = still ? [[0.1, 0.8], [0.14, 0.6], [0.13, 0.44]] : [[0.1, 0.8], [0.27, 0.87], [0.36, 1.1]];
  const hand = [x + arm[2][0] * s * d, y + arm[2][1] * s, z];
  for (let i = 0; i < BODY; i++) {
    let px, py, pz = G() * 0.02, k = 8, c = [1, 0.86, 0.68], b = 0.62, size = 0.12; const q = i / BODY, u = R(), v = R() * 2 - 1;
    if (q < 0.08) { const a = R() * TAU, m = Math.sqrt(R()); px = Math.cos(a) * m * 0.062; py = 0.93 + Math.sin(a) * m * 0.075; }
    else if (q < 0.3) { py = 0.84 - u * 0.5; px = v * (0.105 + Math.max(0, u - 0.35) * 0.07) * (u < 0.08 ? 0.6 + u * 5 : 1); }
    else if (q < 0.42) { py = u * 0.4; px = (v < 0 ? -1 : 1) * (0.052 + (1 - u) * 0.025) + G() * 0.014; }
    else if (q < 0.47) { py = 0.8 - u * 0.36; px = -0.11 - u * 0.03 + G() * 0.011; }
    else if (q < 0.54) { const [A, B] = u < 0.5 ? [arm[0], arm[1]] : [arm[1], arm[2]], t = (u * 2) % 1; px = A[0] + (B[0] - A[0]) * t + G() * 0.011; py = A[1] + (B[1] - A[1]) * t + G() * 0.011; }
    else if (q < 0.6) { const a = R() * TAU, m = Math.abs(G()) * 0.24; px = Math.cos(a) * m; py = -0.01 + Math.sin(a) * m * 0.16; b = 0.25; c = light; }
    else { // the thread
      if (still) { b = 0; px = py = 0; } else {
        const f = Math.pow(u, 0.8), m = [(hand[0] + to[0]) / 2 - 0.25 * d, (hand[1] + to[1]) / 2 + 0.35], w = f * f * f * 0.12, e = 1 - f;
        px = (e * e * hand[0] + 2 * e * f * m[0] + f * f * to[0] + G() * w - x) / s / d; py = (e * e * hand[1] + 2 * e * f * m[1] + f * f * to[1] + G() * w - y) / s; pz = (f * (to[2] - z) + G() * w) / s;
        k = 8.1 + f * 0.3; c = mix(c, light, f); b = 0.75 * (1 - f * 0.55); size = 0.1 + (1 - f) * 0.2;
      }
    }
    world.p.set([x + px * s * d, y + py * s, z + pz * s, k], i * 4);
    for (let j = 0; j < 3; j++) world.c[i * 4 + j] = Math.min(255, c[j] * b * 255);
    world.c[i * 4 + 3] = size * 255;
  }
  return hand;
}
/* Before the beginning: everything there will ever be, held in one hand */
export function seedOf(n, fig) {
  const w = { p: new Float32Array(n * 4), c: new Uint8Array(n * 4) }, h = stamp(w, fig);
  for (let i = BODY; i < n; i++) { const m = Math.abs(G()) * 0.014, a = R() * TAU; w.p.set([h[0] + Math.cos(a) * m, h[1] + 0.03 + Math.sin(a) * m, h[2], 8.05], i * 4); w.c.set(i % 9 ? [0, 0, 0, 0] : [70, 60, 48, 30], i * 4); }
  for (let i = Math.floor(BODY * 0.6); i < BODY; i++) w.c.fill(0, i * 4, i * 4 + 3);
  w.hand = [h[0], h[1] + 0.03, h[2]]; return w;
}
