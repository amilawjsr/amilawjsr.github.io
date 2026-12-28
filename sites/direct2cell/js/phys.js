// The physics behind the live numbers. Distances in km, frequencies in GHz, angles in degrees.
export const RE = 6371, MU = 398600.4418, C = 299792.458, GEO = 35786;
const rad = Math.PI / 180;
export const speed = h => Math.sqrt(MU / (RE + h));                       // km/s
export const period = h => 2 * Math.PI * Math.sqrt((RE + h) ** 3 / MU);   // s
/** Distance from phone to satellite when it stands `e` degrees above the horizon */
export const slant = (h, e) => { const s = Math.sin(e * rad); return Math.sqrt((RE * s) ** 2 + 2 * RE * h + h * h) - RE * s; };
/** Angle at the Earth's centre between the phone and the point below the satellite */
export const central = (h, e) => Math.acos(RE * Math.cos(e * rad) / (RE + h)) / rad - e;
/** Seconds in view above a minimum elevation, for a pass straight overhead (Earth's own spin ignored) */
export const passTime = (h, e) => period(h) * 2 * central(h, e) / 360;
/** Share of the globe that sees one satellite above a minimum elevation */
export const capShare = (h, e) => (1 - Math.cos(central(h, e) * rad)) / 2;
export const delay = km => km / C * 1000;                                 // ms, one way
export const fspl = (km, f) => 92.45 + 20 * Math.log10(km) + 20 * Math.log10(f);
/** Doppler in kHz at elevation `e` for a satellite coming straight at you */
export const doppler = (h, e, f) => f * 1e6 * speed(h) * RE * Math.cos(e * rad) / (RE + h) / C;
export const lambda = f => 29.9792458 / f;                                // cm
export const gain = (m2, f, eff = 0.6) => 10 * Math.log10(eff * 4 * Math.PI * m2 / (lambda(f) / 100) ** 2);
export const beamDeg = (d, f) => 0.886 * (lambda(f) / 100) / d / rad;     // half-power width of a square array
export const noise = (mhz, nf) => -174 + 10 * Math.log10(mhz * 1e6) + nf; // dBm
/** Worked downlink: satellite transmit power in dBm, array in m2 */
export function budget({ h = 360, e = 60, f = 1.99, m2 = 6, tx = 37, extra = 10, phone = -3, mhz = 5, nf = 7 }) {
  const g = gain(m2, f), loss = fspl(slant(h, e), f), rx = tx + g - loss - extra + phone, n = noise(mhz, nf), snr = rx - n;
  return { tx, g, eirp: tx + g, loss, extra, phone, rx, n, snr, mbps: 0.75 * mhz * Math.log2(1 + 10 ** (snr / 10)) };
}
/** Share of the time a stop-and-wait sender is really sending */
export const harqUse = (proc, slotMs, rttMs) => Math.min(1, proc * slotMs / (rttMs + 2 * slotMs));
/** Average share of the populated latitudes (60S to 60N) in view of at least one of `n` satellites in even planes */
export function coverage(n, h, e, inc = 53) {
  const planes = Math.max(1, Math.round(Math.sqrt(n / 1.6))), per = Math.ceil(n / planes), sats = [];
  for (let k = 0; k < n; k++) { const p = Math.floor(k / per); sats.push(satAt(p / planes * 360, (k % per) / per * 360 + p * 137.5 / per, inc)); }
  const cosC = Math.cos(central(h, e) * rad), M = 700, G = Math.PI * (3 - Math.sqrt(5)); let hit = 0;
  for (let i = 0; i < M; i++) {
    const y = (1 - (2 * i + 1) / M) * Math.sin(60 * rad), r = Math.sqrt(1 - y * y), x = Math.cos(i * G) * r, z = Math.sin(i * G) * r;
    for (const s of sats) if (s[0] * x + s[1] * y + s[2] * z >= cosC) { hit++; break; }
  }
  return hit / M;
}
/** Unit vector of a satellite: plane rotation, angle along the orbit, tilt */
export function satAt(raan, u, inc) {
  const a = u * rad, o = raan * rad, i = inc * rad, x = Math.cos(a), y = Math.sin(a) * Math.sin(i), z = Math.sin(a) * Math.cos(i);
  return [x * Math.cos(o) - z * Math.sin(o), y, x * Math.sin(o) + z * Math.cos(o)];
}
