/* One scene at a time. Tap to go on, tap the left edge to go back. */
import { makeField } from './field.js';
import { SCENES, CHAPTERS, series, last } from './scenes.js';
import { makeAtlas } from './atlas.js';
import { LANGS, getLang, setLang, t, w, fill, fmt, cname, dname, iname } from './i18n.js';

const $ = s => document.querySelector(s), NS = 'http://www.w3.org/2000/svg';
const still = matchMedia('(prefers-reduced-motion: reduce)'), calm = () => still.matches;
const field = makeField($('#sky'), calm), svg = $('#over'), tip = $('#tip'), stage = $('#stage');
const state = {}; for (const s of SCENES) state[s.id] = { ...(s.init || {}) };
let at = 0, over = {}, timer = 0, story = false, storyTimer = 0;
const scene = () => SCENES[at], st = () => state[scene().id];
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const rich = s => esc(s).replace(/\*(.+?)\*/g, '<b>$1</b>');
const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private window */ } } };

/* ---- drawing words over the dots ---- */
function pencil() {
  const g = document.createElementNS(NS, 'g'), els = [];
  const text = (x, y, str, o = {}) => { const e = document.createElementNS(NS, 'text'); e.setAttribute('x', x.toFixed(1)); e.setAttribute('y', y.toFixed(1)); e.setAttribute('text-anchor', o.a || 'middle'); e.setAttribute('class', `${o.f ? 'fig ' : ''}${o.b ? 'b ' : ''}${o.c ? 'c-' + o.c : ''}`); if (o.s) e.style.fontSize = o.s + 'px'; if (o.op) e.style.opacity = o.op; e.textContent = str; g.append(e); els.push(e); return e; };
  const o = { g, text,
    path: (d, cls) => { const e = document.createElementNS(NS, 'path'); e.setAttribute('d', d); e.setAttribute('class', cls); g.append(e); },
    tag: (x, y, str) => { const e = text(x, y + 5, str, { b: 1, s: 14 }); e.dataset.tag = 1; },
    big: (x, y, main, sub) => { text(x, y + (sub === '' ? 14 : 6), main, { f: 1, b: 1, s: 38 }); if (sub !== '') text(x, y + 30, sub, { s: 16 }); },
    legend: L => { $('#legend').innerHTML = L.map(([c, s]) => `<span><i style="background:var(--${c})"></i>${esc(s)}</span>`).join(''); } };
  o.done = fast => { svg.replaceChildren(g); g.setAttribute('class', fast ? '' : 'fresh'); for (const e of els) { if (e.dataset.tag) { const b = e.getBBox(), r = document.createElementNS(NS, 'rect'); for (const [k, v] of Object.entries({ x: b.x - 8, y: b.y - 3, width: b.width + 16, height: b.height + 6, rx: 9, class: 'tag' })) r.setAttribute(k, v); g.insertBefore(r, e); } const b = e.getBBox(); let dx = 0; if (b.x < 4) dx = 4 - b.x; else if (b.x + b.width > innerWidth - 4) dx = innerWidth - 4 - b.x - b.width; if (dx) e.setAttribute('x', +e.getAttribute('x') + dx); } };
  return o;
}

function words() {
  const s = scene(), v = s.vars(st()), T = t('s')[s.id], f = x => fill(x, v);
  $('#title').innerHTML = rich(f(T[1])); $('#sub').textContent = f(T[2]); document.title = `${T[0]} · LKEconomy`;
}
function render(fast) {
  const s = scene(); s.fix?.(st()); words(); $('#legend').textContent = ''; tip.hidden = true;
  const early = pencil(); s.draw({ dot() {}, rnd: () => .5, left() {} }, { x: 0, y: 0, w: 300, h: 300 }, st(), early); // the legend decides how much room the picture has
  const r = stage.getBoundingClientRect(), b = { x: r.left, y: r.top + 4, w: r.width, h: r.height - 8 }; over = pencil();
  field.paint(pen => s.draw(pen, b, st(), over), { ms: fast ? 420 : 1500, swirl: fast ? 0 : 1, live: s.live, dust: .17 }); over.done(fast);
}

/* ---- controls ---- */
function controls() {
  const box = $('#controls'), s = scene(), q = st(); box.textContent = '';
  const make = (tag, props, kids = []) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
  for (const c of s.controls?.(q) || []) {
    if (c.type === 'year') {
      const out = make('output', { textContent: q[c.key] }), range = make('input', { type: 'range', min: c.min, max: c.max, value: q[c.key] });
      const name = t('ui')[c.label || 'year']; range.setAttribute('aria-label', name);
      range.oninput = () => { stopYears(); q[c.key] = +range.value; out.textContent = range.value; later(); };
      const row = make('div', { className: 'year' });
      if (s.play) { const b = make('button', { type: 'button', className: 'mini' }); b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="p" d="M7 4.500v15l12-7.500z"/><path class="q" d="M7 5h3.500v14H7zM13.500 5H17v14h-3.500z"/></svg>'; b.setAttribute('aria-label', name); b.onclick = () => (timer ? stopYears() : runYears()); row.append(b); }
      else if (c.label) row.append(make('label', { textContent: name }));
      row.append(range, out); box.append(row);
      row.sync = () => { range.value = q[c.key]; out.textContent = q[c.key]; };
    } else if (c.type === 'chips' || c.type === 'steps') {
      const opts = c.type === 'steps' ? [...Array(c.n)].map((_, i) => [i, i + 1]) : c.options, row = make('div', { className: 'chips ' + c.type }); row.setAttribute('role', 'group');
      for (const [v, l] of opts) { const b = make('button', { type: 'button', textContent: l }); if (c.type === 'steps') b.setAttribute('aria-label', `${t('ui').step} ${l}`); b.setAttribute('aria-pressed', q[c.key] === v); b.onclick = () => { q[c.key] = v; controls(); render(); }; row.append(b); } box.append(row);
    } else {
      const label = { country: cname, district: dname, indicator: iname, measure: k => t('dm')[k][0] }[c.type], sel = make('select', {});
      const list = c.type === 'district' ? Object.keys(window.GEO) : c.list; for (const v of list) sel.append(new Option(label(v), v, false, v === q[c.key]));
      sel.onchange = () => { q[c.key] = sel.value; s.fix?.(q); controls(); render(); };
      box.append(make('label', { className: 'pick' }, [make('span', { textContent: t('ui')[{ country: 'compare', district: 'district' }[c.type] || 'show'] }), sel]));
    }
  }
}
let due = 0; const later = () => { if (!due) due = requestAnimationFrame(() => { due = 0; render(true); }); };
function stopYears() { clearInterval(timer); timer = 0; document.body.classList.remove('running'); }
function runYears(wait = 0) {
  const [a, z] = scene().play, q = st(); stopYears(); q.y = a; const sync = () => document.querySelectorAll('.year').forEach(r => r.sync?.()); sync(); if (!wait) render(true);
  document.body.classList.add('running'); const t0 = performance.now() + wait, span = 5200;
  timer = setInterval(() => { const p = (performance.now() - t0) / span; if (p < 0) return; const y = Math.min(z, Math.round(a + p * (z - a))); if (y !== q.y) { q.y = y; sync(); render(true); } if (y >= z) stopYears(); }, 60);
}

/* ---- going places ---- */
function go(i, opt = {}) {
  stopYears(); at = (i + SCENES.length) % SCENES.length; const s = scene(); if (opt.set) Object.assign(st(), opt.set);
  document.body.dataset.ch = s.ch; const auto = s.play && !calm() && !opt.set; if (auto) st().y = s.play[0]; if (s.steps && !opt.set) st().k = opt.back ? s.steps - 1 : 0;
  controls(); hint(); render(); bar(); $('#back').disabled = at === 0; const end = at === SCENES.length - 1; $('#next').setAttribute('aria-label', end ? t('ui').again : t('ui').next);
  history.replaceState(null, '', `#${getLang()}/${s.id}`); if (auto) runYears(1500); if (story) arm();
}
const next = () => { const s = scene(); if (s.steps && st().k < s.steps - 1) { st().k++; controls(); render(); if (story) arm(); return; } go(at + 1); };
const back = () => { const s = scene(); if (s.steps && st().k > 0) { st().k--; controls(); render(); return; } if (at) go(at - 1, { back: true }); };
const open = (id, set = {}) => { quiet(); go(SCENES.findIndex(s => s.id === id), { set: Object.keys(set).length ? set : undefined }); };
const atlas = makeAtlas(field, calm, open);
const openMap = () => { quiet(); stopYears(); svg.replaceChildren(); tip.hidden = true; atlas.show(); };
const closeMap = () => { atlas.close(); render(); };

function bar() {
  const el = $('#bar'); if (!el.children.length) for (const [ch] of CHAPTERS) { const g = document.createElement('div'); SCENES.forEach((s, i) => { if (s.ch !== ch) return; const b = document.createElement('button'); b.type = 'button'; b.dataset.i = i; b.onclick = () => { quiet(); go(i); }; g.append(b); }); g.style.flexGrow = g.children.length; el.append(g); }
  el.querySelectorAll('button').forEach(b => { const i = +b.dataset.i; b.className = i < at ? 'past' : i === at ? 'now' : ''; b.setAttribute('aria-label', t('s')[SCENES[i].id][0]); b.title = t('s')[SCENES[i].id][0]; if (i === at) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
}
function hint() {
  let row = $('#begin'); row?.remove(); if (at) return; row = document.createElement('div'); row.id = 'begin'; row.dataset.own = '';
  for (const [txt, act, cls] of [[t('ui').start, next, 'go'], [t('ui').map, openMap, ''], [t('ui').play, play, '']]) { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = txt; b.onclick = act; row.append(b); } $('#controls').append(row);
}
/* the story plays itself */
function arm() { clearTimeout(storyTimer); storyTimer = setTimeout(() => { if (at === SCENES.length - 1) quiet(); else next(); }, scene().play ? 11000 : scene().steps ? 4600 : 8000); }
function play() { story = true; document.body.classList.add('story'); $('#plainBtn').textContent = t('ui').stop; go(at + 1); }
function quiet() { if (!story) return; story = false; clearTimeout(storyTimer); document.body.classList.remove('story'); $('#plainBtn').textContent = t('ui').plain; }

/* ---- hands ---- */
const own = e => e.target.closest('button,a,input,select,label,dialog,[data-own],#atlas,summary');
let down = null, held = 0, reading = false;
function read(x, y) {
  const r = over.read?.(x, y); svg.querySelector('.cross')?.remove(); if (!r) { tip.hidden = true; return; }
  tip.innerHTML = r.text.map((s, i) => `<${i ? 'span' : 'b'}>${esc(s)}</${i ? 'span' : 'b'}>`).join(''); tip.hidden = false; const W = tip.offsetWidth, H = tip.offsetHeight;
  tip.style.transform = `translate(${Math.min(innerWidth - W - 8, Math.max(8, r.x - W / 2))}px,${Math.max(8, r.y - H - 16)}px)`;
  const c = document.createElementNS(NS, 'circle'); c.setAttribute('class', 'cross'); c.setAttribute('cx', r.x); c.setAttribute('cy', r.y); c.setAttribute('r', 6); svg.append(c);
}
addEventListener('pointerdown', e => { if (atlas.on || own(e)) return; down = { x: e.clientX, y: e.clientY }; reading = false; clearTimeout(held); if (e.pointerType !== 'mouse') held = setTimeout(() => { reading = true; read(e.clientX, e.clientY); }, 260); });
addEventListener('pointermove', e => {
  if (atlas.on) { field.mouse[2] = 0; return; }
  field.mouse[0] = e.clientX; field.mouse[1] = e.clientY; field.mouse[2] = e.pointerType === 'mouse' || down ? 34 : 0;
  if (e.pointerType === 'mouse' ? !own(e) : reading) read(e.clientX, e.clientY); else if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 12) clearTimeout(held);
});
addEventListener('pointerup', e => {
  clearTimeout(held); if (e.pointerType !== 'mouse') field.mouse[2] = 0; if (!down || atlas.on) return; const dx = e.clientX - down.x, dy = e.clientY - down.y; down = null;
  if (reading) { reading = false; tip.hidden = true; svg.querySelector('.cross')?.remove(); return; }
  if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy)) { quiet(); return dx < 0 ? next() : back(); } if (Math.hypot(dx, dy) > 14) return;
  if (story) return quiet(); const p = over.pick?.(e.clientX, e.clientY); if (p) { if (p.go) return open(p.go, { k: p.k }); Object.assign(st(), p); controls(); return render(); }
  e.clientX < innerWidth * .2 ? back() : next();
});
addEventListener('pointercancel', () => { down = null; reading = false; clearTimeout(held); field.mouse[2] = 0; tip.hidden = true; });
document.addEventListener('mouseleave', () => { field.mouse[2] = 0; tip.hidden = true; });
let wheel = 0, spun = 0; addEventListener('wheel', e => { if (atlas.on || $('#plain').open || e.target.closest('select')) return; const n = performance.now(), d = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX, fresh = n - wheel > 180; wheel = n; if (Math.abs(d) < 8 || (!fresh && n - spun < 1400) || n - spun < 650) return; spun = n; quiet(); d > 0 ? next() : back(); }, { passive: true });
addEventListener('keydown', e => {
  if (e.key === 'Escape' && atlas.on) return atlas.deep ? atlas.home() : closeMap(); if (atlas.on || $('#plain').open || e.metaKey || e.ctrlKey || e.altKey) return;
  const f = e.target; if (f.matches?.('input,select')) return; if ((e.key === ' ' || e.key === 'Enter') && f.closest?.('button,summary,a')) return;
  if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); quiet(); next(); } else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(e.key)) { e.preventDefault(); quiet(); back(); } else if (e.key === 'Home') go(0); else if (e.key === 'm') openMap();
});

/* ---- in plain words ---- */
const TABLE = { crowd: ['people'], babies: ['child', 'life'], ages: ['young', 'old'], mountain: ['income'], race: ['income'], pulse: ['growth'], note: ['inflation'], fire: ['inflation'], basket: ['inflation'], dollar: ['fx'], share: ['revenue'], debt: ['debt'], interest: ['interest'], crates: ['food', 'manuf'], abroad: ['remit', 'remitgdp'], tank: ['months'], jobs: ['agri', 'industry', 'services'], women: ['women'], galaxy: ['income', 'life'] };
const label = k => ({ people: () => iname('pop'), young: () => w('kids'), debt: () => iname('govdebt') }[k] || (() => iname(k)))();
const WB = ['World Bank, World Development Indicators', 'https://databank.worldbank.org/source/world-development-indicators'], GM = ['Gapminder: income, life expectancy and child deaths from 1940', 'https://www.gapminder.org/data/'], MF = ['IMF, World Economic Outlook, October 2026', 'https://www.imf.org/external/datamapper/profile/LKA'], CR = ['IMF Country Report 26/111, May 2026', 'https://www.imf.org/en/publications/cr/issues/2026/05/27/sri-lanka-fifth-and-sixth-reviews-under-the-extended-arrangement-under-the-extended-fund-576370'], CE = ['Census of Population and Housing 2024', 'https://www.statistics.gov.lk/Resource/en/Population/CPH_2024/CPH2024_Final_Eng.pdf'], PB = ['Department of Census and Statistics, Pocket Book 2026', 'https://www.statistics.gov.lk/Publication/PocketBook2026'], PR = ['Department of Census and Statistics, poor households by district', 'https://www.statistics.gov.lk/abstract2024/CHAP4/4.7.pdf'], PG = ['Central Bank of Sri Lanka, Provincial GDP 2024', 'https://www.cbsl.gov.lk/en/news/provincial-gross-domestic-product-2024'], PV = ['World Bank poverty estimates, reported by Daily FT', 'https://www.ft.lk/front-page/Poverty-declining-but-still-above-pre-crisis-levels-World-Bank/44-798344'], MD = ['Maddison Project 2020, population before 1960', 'https://www.rug.nl/ggdc/historicaldevelopment/maddison/'], GD = ['IMF, Global Debt Database', 'https://www.imf.org/external/datamapper/datasets/GDD'], MP = ['District outlines: lk_admin_regions', 'https://github.com/nuuuwan/lk_admin_regions'];
const SRC = { island: [CE, MP], crowd: [MD, WB], babies: [GM], mountain: [GM], race: [GM], pulse: [GM, MD, WB], galaxy: [GM, WB], note: [WB, MF], fire: [WB, MF, ['Daily FT, national inflation, November 2026', 'https://www.ft.lk/front-page/NCPI-inflation-hits-three-and-a-half-year-high-of-9-8-in-Nov/44-801843']], basket: [WB, MF], taxin: [CR], taxout: [CR], share: [MF], debt: [GD, MF], interest: [MF, CR], dollars: [CR], abroad: [WB, MP], tank: [WB, CR], poor: [WB, PV], money: [PG, CE, MP], district: [CE, PB, PR, MP], ranks: [WB, MF, GM], explore: [WB, MF, GM], ahead: [MF], you: [CE], storm: [['IMF Country Report 22/91, March 2022', 'https://www.imf.org/en/publications/cr/issues/2022/03/25/sri-lanka-2021-article-iv-consultation-press-release-staff-report-and-statement-by-the-515737'], WB] };
$('#plainBtn').onclick = () => {
  if (story) return quiet(); const s = scene(), T = t('s')[s.id], v = s.vars(st()), d = $('#plain'), keys = s.id === 'explore' ? [st().k] : TABLE[s.id];
  d.querySelector('h2').textContent = T[0]; d.querySelector('.say').textContent = fill(T[3], v); d.querySelector('h3').textContent = t('ui').source; d.querySelector('.shut').textContent = t('ui').close; d.querySelector('summary').textContent = t('ui').nums;
  d.querySelector('.src').innerHTML = (SRC[s.id] || [WB]).map(([n, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${esc(n)}</a></li>`).join('');
  const D = d.querySelector('details'), box = d.querySelector('.nums'); D.open = false; D.hidden = false;
  if (s.id === 'district') { const L = window.LOCAL.d; box.innerHTML = `<table><tr><td></td>${`<th>${esc(dname(st().d))}</th>`}</tr>${Object.keys(L).map(k => `<tr><th>${esc(t('dm')[k][0])}</th><td>${fmt('d_' + k, L[k][st().d])}</td></tr>`).join('')}</table>`; D.open = true; }
  else if (keys) { const S = keys.map(k => new Map(series(k, 'lka'))), ys = [...new Set(S.flatMap(m => [...m.keys()]))].sort((a, b) => b - a); box.innerHTML = `<table><tr><th>${t('ui').year}</th>${keys.map(k => `<th>${esc(label(k))}</th>`).join('')}</tr>${ys.map(y => `<tr><td>${y}</td>${S.map((m, i) => `<td>${m.has(y) ? fmt(keys[i], m.get(y)) : '–'}</td>`).join('')}</tr>`).join('')}</table>`; }
  else D.hidden = true;
  d.showModal(); d.querySelector('div').scrollTop = 0;
};
$('#plain').addEventListener('click', e => { if (e.target.id === 'plain' || e.target.matches('.shut')) $('#plain').close(); });

/* ---- language ---- */
function speak(l, keep) {
  setLang(l); document.documentElement.lang = getLang(); if (keep) store.set('lk-lang', getLang()); const u = t('ui');
  $('#langs').innerHTML = LANGS.map(([k, s, n]) => `<button type="button" lang="${k}" aria-label="${n}" aria-pressed="${k === getLang()}" data-l="${k}">${s}</button>`).join('');
  $('#mapBtn span').textContent = u.map; $('#mapBtn').setAttribute('aria-label', u.map); $('#back').setAttribute('aria-label', u.back); $('#next').setAttribute('aria-label', u.next); $('#plainBtn').textContent = u.plain;
}
$('#langs').onclick = e => { const l = e.target.closest('button')?.dataset.l; if (!l) return; const running = timer; quiet(); speak(l, true); stopYears(); if (running) st().y = scene().play[1]; controls(); hint(); render(true); bar(); history.replaceState(null, '', `#${l}/${scene().id}`); };
$('#next').onclick = () => { quiet(); next(); }; $('#back').onclick = () => { quiet(); back(); }; $('#mapBtn').onclick = openMap; $('#closeMap').onclick = closeMap; $('#brand').onclick = () => { quiet(); go(0); };
$('#brand').setAttribute('aria-label', 'LKEconomy');

let size = `${innerWidth}x${innerHeight}`; addEventListener('resize', () => { const n = `${innerWidth}x${innerHeight}`; if (n === size) return; size = n; field.resize(); atlas.on ? atlas.resize() : render(true); });
const where = () => { const [a, b] = decodeURIComponent(location.hash.slice(1)).split('/'); const l = LANGS.some(x => x[0] === a) ? a : null, id = b || (l ? '' : a); return [l, id]; };
addEventListener('hashchange', () => { const [l, id] = where(); if (l) speak(l); if (id === 'map') return openMap(); const i = SCENES.findIndex(s => s.id === id); if (i >= 0) { if (atlas.on) atlas.close(); go(i); } });
{
  const [l, id] = where(), n = (navigator.language || 'en').slice(0, 2); speak(l || store.get('lk-lang') || (['si', 'ta'].includes(n) ? n : 'en'));
  const start = () => { go(Math.max(0, SCENES.findIndex(s => s.id === id))); if (id === 'map') openMap(); };
  Promise.race([document.fonts?.ready, new Promise(r => setTimeout(r, 900))]).then(start);
}
