/* Pieces that several screens share: chart frames, country bars, flow bands, the raised island. */
import { w, cname, pname } from './i18n.js';
import { ALL, SOUTH, DIST, GEO, middle, ringPath } from './data.js';
import { K, HUE, T, R, Pth, G, pill, hot, place, wide, wrap, light, dark } from './art.js';

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), f1 = v => Math.round(v * 10) / 10, D = window.DATA;
export const row = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
export const year = (min, max, extra = {}) => ({ type: 'year', key: 'y', min, max, ...extra });
export const rival = has => ({ type: 'country', key: 'c', list: ALL.filter(c => c !== 'lka' && has(c)) });
export const tone = c => c === 'lka' ? K.sun : SOUTH.has(c) ? '#2ba79c' : '#5f87d8';

/* ---- shared pictures ---- */
export const fitGrid = (W, H, n, ratio = 1) => { let best = 1, s = 0; for (let c = 1; c <= n; c++) { if (n === 100 && ![5, 10, 20, 25].includes(c)) continue; const k = Math.min(W / c, H / Math.ceil(n / c) / ratio); if (k > s) { s = k; best = c; } } const rows = Math.ceil(n / best); return { s, at: i => [(W - best * s) / 2 + (i % best + .5) * s, (H - rows * s * ratio) / 2 + (Math.floor(i / best) + .5) * s * ratio] }; };
/** Line or column frame with years along the bottom */
export function frame(W, H, a, z, lo, hi, { l = 8, r = 14, t: top = 26, b = 30, ticks = [], f = v => v } = {}) {
  const X = y => l + (y - a) / (z - a) * (W - l - r), Y = v => top + (hi - v) / (hi - lo) * (H - top - b), step = (z - a) > 50 ? (W < 480 ? 20 : 10) : (z - a) > 18 ? 10 : 5; let s = '';
  for (const v of ticks) s += Pth(`M${l} ${f1(Y(v))}H${W - r}`, { s: v === 0 ? K.soft : K.line, sw: v === 0 ? 2 : 1.2 }) + (v === 0 && ticks.length > 1 ? '' : l > 20 ? T(l - 7, Y(v), f(v), { z: 13, a: 'end', c: K.soft, v: 'mid' }) : T(l, Y(v) - 5, f(v), { z: 13, a: 'start', c: K.soft, halo: 1 }));
  for (let y = Math.ceil(a / step) * step; y <= z; y += step) s += T(X(y), H - b + 20, y, { z: 13, c: K.soft, a: X(y) < 18 ? 'start' : X(y) > W - 24 ? 'end' : 'middle' });
  return { X, Y, s };
}
export const lineOf = (S, X, Y) => S.map((p, i) => (i ? 'L' : 'M') + f1(X(p[0])) + ' ' + f1(Y(p[1]))).join('');
export const nice = m => { const e = 10 ** Math.floor(Math.log10(m)); return [1, 2, 2.5, 5, 10].map(k => k * e).find(v => m / v <= 4) || 10 * e; };
export const ticksTo = (lo, hi) => { const st = nice(hi - lo), o = []; for (let v = Math.ceil(lo / st) * st; v <= hi + 1e-9; v += st) o.push(Math.round(v * 1e6) / 1e6); return o; };
/** Bars side by side for countries */
export function bars(W, H, rows, draw, lab = clamp(W * .3, 84, 150)) { const h = H / rows.length; return rows.map((r, i) => { const [c] = r; return hot('c:' + c, `<rect x="0" y="${f1(-h / 2)}" width="${W}" height="${f1(h)}" fill="${c === 'lka' ? light(K.sun, .82) : 'transparent'}" rx="8"/>` + T(lab - 8, 0, cname(c), { z: Math.min(15, h * .6), a: 'end', b: c === 'lka', v: 'mid', c: c === 'lka' ? '#8f4c00' : K.ink }) + draw(r, lab, h, i), cname(c)).replace('<g class="hot', `<g data-id="${c}" transform="translate(0 ${f1((i + .5) * h)})" class="hot`); }).join(''); }
/** Thick bands from blocks on one side to a hub on the other */
export function bands(W, H, parts, { side, hub, hubW, z = W > 560 ? 18 : 15 }) {
  const all = parts.reduce((s, p) => s + p.v, 0), gap = Math.min(22, H * .05), lab = clamp(W * .36, 116, 210), usable = H - gap * (parts.length - 1), inner = usable * .74, min = Math.min(40, usable / parts.length * .84);
  let hs = parts.map(p => p.v / all * usable); const small = hs.filter(h => h < min).length, big = usable - small * min, sumBig = hs.filter(h => h >= min).reduce((s, h) => s + h, 0); const slots = hs.map(h => h < min ? min : h / sumBig * big), k = Math.min(...slots.map((s, i) => s / parts[i].v));
  let y = 0, q = (H - all * k) / 2, s = '', o = ''; const L0 = side === 'l';
  parts.forEach((p, i) => { const h = p.v * k, cy = y + slots[i] / 2, x1 = L0 ? lab : W - lab, x2 = L0 ? W - hubW : hubW, m = (x1 + x2) / 2, a = cy - h / 2, d = `M${x1} ${f1(a)}C${m} ${f1(a)} ${m} ${f1(q)} ${x2} ${f1(q)}V${f1(q + h)}C${m} ${f1(q + h)} ${m} ${f1(a + h)} ${x1} ${f1(a + h)}Z`, mid = L0 ? `M${x1} ${f1(cy)}C${m} ${f1(cy)} ${m} ${f1(q + h / 2)} ${x2} ${f1(q + h / 2)}` : `M${x2} ${f1(q + h / 2)}C${m} ${f1(q + h / 2)} ${m} ${f1(cy)} ${x1} ${f1(cy)}`;
    const bx = L0 ? 0 : W - lab, hh = Math.max(min - 2, h), tall = hh > 72 || (hh > 54 && wrap(p.n, z, 1, lab - 16).length < 2), room = lab - (tall ? 16 : 24 + wide(p.s, 16, 1)), nz = Math.min(z, z * room / Math.max(...p.n.split(' ').map(q => wide(q, z, 1)))), two = wrap(p.n, nz, 1, room), lz = two.length > 1 && !tall ? Math.min(nz, (hh - 6) / 2.3) : nz;
    s += hot(p.k, `<path d="${d}" fill="${p.c}" opacity=".38" class="fade" style="--d:${.25 + i * .12}s"/><path class="flow" d="${mid}" fill="none" stroke="${p.c}" stroke-width="${f1(clamp(h * .22, 3, 9))}" stroke-dasharray="2 20" stroke-linecap="round"/><g class="pop" style="--d:${i * .12}s">${R(bx, cy - hh / 2, lab, hh, p.c, { r: 9 })}${T(bx + 10, cy - (tall ? (two.length > 1 ? 13 : 9) : 0), p.n, { z: lz, b: 1, a: 'start', c: '#fff', W: room + 2, v: 'mid' })}${tall ? T(bx + 10, cy + hh / 2 - 9, p.s, { z: 19, b: 1, a: 'start', c: '#fff' }) : T(bx + lab - 8, cy, p.s, { z: 16, b: 1, a: 'end', c: '#fff', v: 'mid' })}</g>`, p.n); y += slots[i] + gap; q += h; });
  return s + G(L0 ? W - hubW / 2 : hubW / 2, H / 2, hub((all * k)), { cls: 'pop', d: .5 });
}
export const govHub = (W, u, label) => h => `<rect x="${-W / 2}" y="${f1(-h / 2)}" width="${W}" height="${f1(h)}" rx="10" fill="${light(HUE.tax, .55)}"/>` + place('tax', u) + pill(0, u * 9.4, label, { z: 14, bg: HUE.tax, W: W + 16 });
export const mapScale = (W, H) => { const k = Math.min(W / 2260, H / 3960); return { k, X: v => W / 2 + (v - 1254) * k, Y: v => H / 2 + (v - 2022) * k }; };
/** The island with each district pushed up like a block */
export function relief(W, H, height, colour, group = d => d) {
  const tilt = .72, up = H * .17, k = Math.min(W / 2350, (H - up - 14) / (3960 * tilt)), X = v => W / 2 + (v - 1254) * k, Y = v => up + 6 + (v - 40) * k * tilt; let s = `<g opacity=".12" transform="translate(6 12)">${DIST.map(d => `<path d="${ringPath(d, X, Y)}"/>`).join('')}</g>`;
  for (const d of [...DIST].sort((a, b) => middle[a][1] - middle[b][1])) { const h = height(d) * up, c = colour(d); let wall = ''; for (const r of GEO[d]) for (let i = 0; i < r.length - 2; i += 2) { let [x1, y1, x2, y2] = [X(r[i]), Y(r[i + 1]), X(r[i + 2]), Y(r[i + 3])]; if (x1 > x2) [x1, y1, x2, y2] = [x2, y2, x1, y1]; wall += `M${f1(x1)} ${f1(y1)}L${f1(x2)} ${f1(y2)}V${f1(y2 - h)}L${f1(x1)} ${f1(y1 - h)}Z`; } s += hot('p:' + group(d), `<path d="${wall}" fill="${dark(c, .34)}" stroke="${dark(c, .34)}" stroke-width=".6"/><path d="${ringPath(d, X, v => Y(v) - h)}" fill="${c}" stroke="${light(c, .55)}" stroke-width=".8"/>`, pname(group(d))); }
  return { s, X, Y, up };
}

