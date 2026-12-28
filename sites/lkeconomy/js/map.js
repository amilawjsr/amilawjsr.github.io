/* The mind map: chapters on the left, everything inside the chosen one on the right. */
import { SCENES, CHAPTERS } from './scenes.js';
import { t, cname, dname, iname, day } from './i18n.js';
import { VERSION } from './version.js';
import { HUE, esc, place, light } from './art.js';
import { ALL, DIST, L } from './data.js';

const NUMS = { people: ['pop', 'life', 'child', 'births', 'old', 'urban', 'literacy', 'college', 'internet', 'power', 'poverty', 'gini'], income: ['income', 'gdppc', 'gdp', 'growth', 'invest'], prices: ['inflation', 'fx'], tax: ['revenue', 'govdebt', 'interest', 'defence'], world: ['exports', 'imports', 'ca', 'reserves', 'months', 'remit', 'remitgdp', 'fdi', 'extdebt', 'manuf'], work: ['agri', 'agrijobs', 'unemp', 'youth', 'women'] };
export const nameOf = s => s.idea ? t('ui').kIdea : t('s')[s.id][0];
/** [group title, [[label, screen, state to open it with]]] */
function inside(ch) {
  const u = t('ui'), out = [[u.screens, SCENES.filter(s => s.ch === ch).map(s => [nameOf(s), s.id])]], num = [];
  for (const k of NUMS[ch] || []) num.push([iname(k), 'explore', { k }]);
  for (const k of { prices: ['fever', 'rupee'], peers: ['wrong'] }[ch] || []) t(k).forEach((s, i) => num.push([s[0].replace(/\*/g, ''), k, { k: i }]));
  if (ch === 'tax') for (const y of [2025, 2022, 2019, 2015, 2010, 2005, 2000]) num.push([`${t('s').budget[0]}: ${y}`, 'budget', { y }]);
  if (ch === 'peers') for (const k of Object.keys(t('wk'))) num.push([t('wk')[k][0], 'region', { k, y: 2026 }]);
  if (ch === 'crash') t('storm').forEach((s, k) => num.push([`${k + 1}. ${s[0].replace(/\*/g, '')}`, 'storm', { k }]));
  if (ch === 'places') for (const k of Object.keys(L.d)) num.push([t('dm')[k][0], 'district', { k }]);
  if (ch === 'next') for (const k of ['f_gdp', 'f_growth', 'f_income', 'f_prices', 'f_debt']) num.push([t('fc')[k][0], 'ahead', { k }]);
  if (num.length) out.push([ch === 'crash' ? t('s').storm[0] : u.numbers, num]);
  if (ch === 'places') out.push([t('chs').places, DIST.map(d => [dname(d), 'district', { d }])]);
  if (ch === 'peers') out.push([u.compare, ALL.filter(c => c !== 'lka').map(c => [cname(c), 'explore', { k: 'income', c }])]);
  return out;
}
export function makeMap(open, here) {
  const el = document.querySelector('#map'); let ch = 'people';
  const btn = ([l, id, st], extra = '') => `<button type="button" data-go="${id}" data-st='${esc(JSON.stringify(st || {}))}' class="${here() === id && !st ? 'cur' : ''}">${esc(l)}${extra}</button>`;
  function fillRight() {
    el.querySelectorAll('.node').forEach(n => n.setAttribute('aria-expanded', n.dataset.ch === ch)); el.style.setProperty('--c', HUE[ch]); el.style.setProperty('--tint', light(HUE[ch], .88));
    el.querySelector('.leaves').innerHTML = `<div class="top"><svg viewBox="-74 -66 148 132" aria-hidden="true">${place(ch, 8)}</svg><p><b>${esc(t('ch')[ch])}</b>${esc(t('sum')[ch])}</p></div>` + inside(ch).map(([h, a]) => `<h3>${esc(h)}</h3><div class="set${a.length > 12 ? ' tight' : ''}">${a.map(x => btn(x)).join('')}</div>`).join('');
    el.querySelector('.leaves').scrollTop = 0; wires();
  }
  function wires() {
    const svg = el.querySelector('.wires'), box = el.querySelector('.tree').getBoundingClientRect(), n = el.querySelector(`.node[data-ch=${ch}]`)?.getBoundingClientRect(), right = el.querySelector('.leaves').getBoundingClientRect(); if (!n) return;
    svg.setAttribute('viewBox', `0 0 ${box.width} ${box.height}`); const x1 = n.right - box.left, y1 = Math.min(box.height - 6, Math.max(6, n.top + n.height / 2 - box.top)); let d = '';
    for (const h of el.querySelectorAll('.leaves .top,.leaves h3')) { const r = h.getBoundingClientRect(), y = r.top + r.height / 2; if (y < right.top || y > right.bottom) continue; const x2 = right.left - box.left + 3, y2 = y - box.top, m = (x1 + x2) / 2; d += `M${x1} ${y1}C${m} ${y1} ${m} ${y2} ${x2} ${y2}`; }
    svg.innerHTML = `<path d="${d}"/>`;
  }
  function show() {
    const u = t('ui'); ch = SCENES.find(s => s.id === here())?.ch || ch;
    el.innerHTML = `<header><h2>${esc(u.map)}</h2><button type="button" class="town">${esc(u.town)}</button><button type="button" class="town" data-go="now" data-st="{}">${esc(u.drive)}</button><button type="button" class="x" aria-label="${esc(u.close)}"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button><input id="find" type="search" autocomplete="off" placeholder="${esc(u.find)}" aria-label="${esc(u.find)}"></header><div class="hits" hidden></div><div class="tree"><svg class="wires" aria-hidden="true"></svg><div class="nodes">${CHAPTERS.map((c, i) => `<button type="button" class="node" data-ch="${c}" style="--c:${HUE[c]}"><i>${i + 1}</i><span>${esc(t('ch')[c])}</span></button>`).join('')}</div><div class="leaves"></div></div><footer class="ver">LKEconomy ${esc(u.version)} ${VERSION}, ${esc(day())}</footer>`;
    el.hidden = false; fillRight(); el.querySelector('.leaves').onscroll = wires; el.querySelector('.nodes').onscroll = wires; el.querySelector(`.node[data-ch=${ch}]`).scrollIntoView({ block: 'nearest' }); wires();
    el.querySelector('#find').oninput = e => { const q = e.target.value.trim().toLowerCase(), h = el.querySelector('.hits'); h.hidden = !q; el.querySelector('.tree').hidden = !!q; if (!q) return wires(); const all = CHAPTERS.flatMap(c => inside(c).flatMap(g => g[1].map(x => [x, c]))).filter(([x, c]) => (x[0] + ' ' + t('ch')[c]).toLowerCase().includes(q)).slice(0, 30); h.innerHTML = all.map(([x, c]) => btn(x, `<small style="color:${HUE[c]}">${esc(t('ch')[c])}</small>`)).join('') || `<p>${esc(u.none)}</p>`; };
  }
  const hide = () => { el.hidden = true; el.innerHTML = ''; };
  el.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.classList.contains('x')) return hide(); if (b.classList.contains('town') && !b.dataset.go) { hide(); return open('home'); } if (b.dataset.ch) { ch = b.dataset.ch; return fillRight(); } const st = JSON.parse(b.dataset.st); hide(); open(b.dataset.go, Object.keys(st).length ? st : null); };
  return { show, hide, get on() { return !el.hidden; }, wires: () => { if (!el.hidden && !el.querySelector('.tree').hidden) wires(); } };
}
