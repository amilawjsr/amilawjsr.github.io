/* The tools every world and sculpture is shaped with. A particle is [x, y, z, kind, red, green, blue, size]. */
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

/* A shape is a recipe for one particle. The engine asks for as many as it needs, a few at a time */
export const fill = (n, fn) => fn;
export const out = (x, y, z, kind, col, b, size) => [x, y, z, kind, col[0] * b, col[1] * b, col[2] * b, size];

/* The small figure present in every scene, and the thread of light from their hand.
   They stay upright in front of the camera: kind 8 is the body, 8.1 to 8.4 the thread. */
export const BODY = 1500;
export function stamp( { x = -1.55, y = -1.3, z = 0, s = 0.5, d = 1, to = [-0.35, -0.1, 0], still = false } = {}, light = [1, 0.8, 0.6]) {
  const arm = still ? [[0.1, 0.8], [0.14, 0.6], [0.13, 0.44]] : [[0.1, 0.8], [0.27, 0.87], [0.36, 1.1]];
  const hand = [x + arm[2][0] * s * d, y + arm[2][1] * s, z];
  return (i) => {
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
    return [x + px * s * d, y + py * s, z + pz * s, k, c[0] * b, c[1] * b, c[2] * b, size];
  };
}
