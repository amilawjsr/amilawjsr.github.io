/* Reading the numbers and the district outlines. */
const D = window.DATA;
/* The size of the economy, 2015 to 2031: World Bank, then the IMF from 2025 */
D.f_gdp = { lka: [2015, ...D.gdp.lka.slice(2015 - D.gdp.lka[0] + 1, 2025 - D.gdp.lka[0] + 1), ...window.MORE.road.map(r => r[1])] };
export const GEO = window.GEO, L = window.LOCAL, ALL = Object.keys(window.COUNTRY), SOUTH = new Set(window.SOUTH), DIST = Object.keys(GEO);
export const at = (k, c, y) => { const s = D[k]?.[c]; return s ? s[y - s[0] + 1] ?? null : null; };
/** The value that year, or the nearest earlier one */
export const near = (k, c, y) => { for (let j = 0; j < 12; j++) { const v = y - j >= (D[k]?.[c]?.[0] ?? 9999) ? at(k, c, y - j) : null; if (v != null) return v; } return D[k]?.[c]?.[1] ?? null; };
export const last = (k, c) => { const s = D[k]?.[c]; if (!s) return null; for (let i = s.length - 1; i > 0; i--) if (s[i] != null) return { y: s[0] + i - 1, v: s[i] }; return null; };
export const series = (k, c) => { const s = D[k]?.[c] || [0]; return s.slice(1).map((v, i) => [s[0] + i, v]).filter(p => p[1] != null); };
/** What 1 unit of money from the end of year y costs at the end of year z */
export const priced = (c, y, z = 2025) => { let p = 1; for (let i = y + 1; i <= z; i++) { const v = at('inflation', c, i); if (v == null) return null; p *= 1 + v / 100; } return p; };
export const PROV = d => d[0];
export const popOf = p => DIST.filter(d => PROV(d) === p).reduce((q, d) => q + L.d.pop[d], 0), POP = DIST.reduce((q, d) => q + L.d.pop[d], 0);
/** Centre of each district's largest piece */
export const middle = Object.fromEntries(DIST.map(d => { const r = [...GEO[d]].sort((a, b) => b.length - a.length)[0]; let A = 0, X = 0, Y = 0; for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) { const q = r[j] * r[i + 1] - r[i] * r[j + 1]; A += q; X += (r[j] + r[i]) * q; Y += (r[j + 1] + r[i + 1]) * q; } return [d, [X / A / 3, Y / A / 3]]; }));
export const ringPath = (d, X, Y) => GEO[d].map(r => { let s = ''; for (let i = 0; i < r.length; i += 2) s += (i ? 'L' : 'M') + X(r[i]).toFixed(1) + ' ' + Y(r[i + 1]).toFixed(1); return s + 'Z'; }).join('');
