/* One picture at a time: words, picture, next. */
import { SCENES, CHAPTERS } from './scenes.js';
import { series, last, L } from './data.js';
import { HUE, light, dark, esc } from './art.js';
import { makeMap, nameOf } from './map.js';
import { LANGS, getLang, setLang, t, w, fill, fmt, cname, dname, iname, pct } from './i18n.js';

const $ = s => document.querySelector(s), NS = 'http://www.w3.org/2000/svg', calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const stage = $('#stage'), card = $('#card'), tip = $('#tip'), sheet = $('#sheet');
const state = {}; for (const s of SCENES) state[s.id] = { ...(s.init || {}) };
let at = 0, over = {}, timer = 0, story = false, storyTimer = 0;
const scene = () => SCENES[at], st = () => state[scene().id], idx = id => SCENES.findIndex(s => s.id === id);
const rich = s => esc(s).replace(/\*(.+?)\*/g, '<b>$1</b>');
const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* private window */ } } };

/* ---- words ---- */
const text = () => { const s = scene(), v = s.vars(st()); if (s.idea) { const [a, ...b] = t('idea')[s.idea]; return { name: t('ui').kIdea, title: a, sub: '', beats: b.map(x => fill(x, v)), plain: t('sum')[s.idea] }; } const [name, a, b, c] = t('s')[s.id]; return { name, title: fill(a, v), sub: fill(b, v), beats: [], plain: fill(c, v) }; };
function words() {
  const s = scene(), T = text(), u = t('ui');
  $('#kind').textContent = s.kind ? u[s.kind] : ''; 
  $('#title').innerHTML = rich(T.title); $('#sub').textContent = T.sub + (s.tap && s.id !== 'you' && innerHeight > 700 ? (/[.!?]$/.test(T.sub) ? ' ' : '. ') + u.tapPart : ''); $('#sub').hidden = !T.sub;
  $('#beats').hidden = !T.beats.length; $('#beats').innerHTML = T.beats.map((b, i) => `<li class="${i === st().k ? 'now' : i < st().k ? 'was' : 'yet'}"><i>${i + 1}</i><span>${esc(b)}</span></li>`).join('');
  $('#means').innerHTML = s.idea ? '' : `<b>${esc(u.means)}</b><p>${esc(T.plain)}</p><button type="button" data-more>${esc(u.source)}</button>`; $('#means').hidden = !!s.idea;
  $('#legend').innerHTML = (s.legend?.(st()) || []).map(([c, n]) => `<span><i style="background:${c}"></i>${esc(n)}</span>`).join('');
  document.title = `${T.name} · LKEconomy`;
}

/* ---- picture ---- */
/** how: 1 or -1 = new screen, [x, y] = dive into that point, 'step' = same screen moves on, 'live' = a slider is moving */
function draw(how = 'live') {
  const s = scene(); s.fix?.(st()); words(); tip.hidden = true;
  const W = Math.round(stage.clientWidth), H = Math.round(stage.clientHeight), old = stage.querySelector('svg:last-of-type'), was = {};
  if (how === 'live' && old) old.querySelectorAll('[data-id]').forEach(e => was[e.dataset.id] = e.getAttribute('transform'));
  over = { line: (S, X, Y, f, more = []) => { over.read = { S, X, Y, f, more }; } };
  const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('width', W); svg.setAttribute('height', H); svg.setAttribute('role', 'group'); svg.setAttribute('aria-label', $('#title').textContent);
  if (how === 'live') svg.classList.add('live'); svg.innerHTML = s.draw(W, H, st(), over);
  if (old && (how === 'live' || how === 'step' || calm())) stage.querySelectorAll('svg').forEach(e => e.remove());
  stage.append(svg);
  if (calm()) { for (const l of svg.querySelectorAll('animateMotion')) l.parentNode.remove(); return; }
  if (how === 'live') { for (const e of svg.querySelectorAll('[data-id]')) { const a = was[e.dataset.id], b = e.getAttribute('transform'); if (a && a !== b) { const css = v => v.replace(/([-\d.]+) ([-\d.]+)/, '$1px,$2px'); e.animate([{ transform: css(a) }, { transform: css(b) }], { duration: 320, easing: 'ease-out' }); } } return; }
  for (const e of svg.querySelectorAll('.level')) e.animate([{ transform: `translate(0px,${e.dataset.from}px)` }, { transform: `translate(0px,${e.dataset.to}px)` }], { duration: 1500, easing: 'cubic-bezier(.4,0,.2,1)' });
  if (how === 'step') return;
  const dive = Array.isArray(how), org = dive ? `${how[0]}px ${how[1]}px` : '50% 50%';
  if (old) { stage.querySelectorAll('svg').forEach(e => { if (e !== svg && e !== old) e.remove(); }); old.style.transformOrigin = org; old.style.pointerEvents = 'none'; old.animate(dive ? [{ transform: 'none', opacity: 1 }, { transform: 'scale(3.2)', opacity: 0 }] : [{ transform: 'none', opacity: 1 }, { transform: `translateX(${-60 * how}px)`, opacity: 0 }], { duration: dive ? 480 : 240, easing: 'ease-in', fill: 'forwards' }).onfinish = () => old.remove(); }
  svg.animate(dive ? [{ transform: 'scale(.7)', opacity: 0 }, { transform: 'none', opacity: 1 }] : [{ transform: `translateX(${70 * how}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, delay: dive ? 200 : 60, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'backwards' });
}

/* ---- controls ---- */
function controls() {
  const box = $('#controls'), s = scene(), q = st(), u = t('ui'); box.textContent = '';
  const make = (tag, props, kids = []) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
  if (s.id === 'home') { box.append(...[[u.start, () => next(), 'go'], [u.play, play, '']].map(([textContent, onclick, className]) => make('button', { type: 'button', className: 'btn ' + className, textContent, onclick }))); }
  for (const c of s.controls?.(q) || []) {
    if (c.type === 'year') {
      const out = make('output', { textContent: q[c.key] }), range = make('input', { type: 'range', id: 'year', min: c.min, max: c.max, value: q[c.key] }), name = u[c.label || 'year'], row = make('div', { className: 'year' }); range.setAttribute('aria-label', name);
      range.oninput = () => { stopYears(); q[c.key] = +range.value; out.textContent = range.value; later(); };
      if (s.play) { const b = make('button', { type: 'button', className: 'mini' }); b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="p" d="M7 4.500v15l12-7.500z"/><path class="q" d="M7 5h3.500v14H7zM13.500 5H17v14h-3.500z"/></svg>'; b.setAttribute('aria-label', `${name} ${s.play.join('–')}`); b.onclick = () => (timer ? stopYears() : runYears()); row.append(b); } else row.append(make('label', { textContent: name, htmlFor: 'year' }));
      row.append(range, out); row.sync = () => { range.value = q[c.key]; out.textContent = q[c.key]; }; box.append(row);
    } else if (c.type === 'chips' || c.type === 'steps') {
      const opts = c.type === 'steps' ? [...Array(c.n)].map((_, i) => [i, i + 1]) : c.options, row = make('div', { className: 'chips ' + c.type });
      for (const [v, l] of opts) { const b = make('button', { type: 'button', textContent: l }); if (c.type === 'steps') b.setAttribute('aria-label', `${u.step} ${l}`); b.setAttribute('aria-pressed', q[c.key] === v); b.onclick = () => { quiet(); shut(); q[c.key] = v; controls(); chrome(); draw('step'); }; row.append(b); } box.append(row);
    } else {
      const lab = { country: cname, district: dname, indicator: iname, measure: k => t('dm')[k][0] }[c.type], sel = make('select', { id: 'sel-' + c.key }), list = c.type === 'district' ? Object.keys(window.GEO) : c.list;
      for (const v of list) sel.append(new Option(lab(v), v, false, v === q[c.key])); sel.onchange = () => { q[c.key] = sel.value; s.fix?.(q); shut(); controls(); draw('step'); };
      box.append(make('label', { className: 'pick' }, [make('span', { textContent: u[{ country: 'compare', district: 'district' }[c.type] || 'show'] }), sel]));
    }
  }
}
let due = 0; const later = () => { if (!due) due = requestAnimationFrame(() => { due = 0; draw('live'); }); };
function stopYears() { clearInterval(timer); timer = 0; document.body.classList.remove('running'); }
function runYears() {
  const [a, z] = scene().play, q = st(), sync = () => document.querySelectorAll('.year').forEach(r => r.sync?.()); stopYears(); shut(); q.y = a; sync(); draw('live'); document.body.classList.add('running'); const t0 = performance.now();
  timer = setInterval(() => { const y = Math.min(z, Math.round(a + (performance.now() - t0) / 6000 * (z - a))); if (y !== q.y) { q.y = y; sync(); draw('live'); } if (y >= z) stopYears(); }, 90);
}

/* ---- a tapped part explains itself ---- */
const LINK = { t_vat: 'share', t_income: 'share', t_excise: 'share', t_trade: 'share', s_interest: 'interest', s_help: 'ages', i_goods: 'crates', i_remit: 'abroad', o_oil: 'tank', o_left: 'tank', o_inc: 'debt', open: 'crates', peace: 'pulse', crash: 'storm', kids: 'babies', workAge: 'jobs', industry: 'crates' };
function shut() { card.hidden = true; stage.querySelectorAll('.picked').forEach(e => e.classList.remove('picked')); }
function tell({ title, big, body, rows, go: to, el }) {
  shut(); el?.classList.add('picked'); const u = t('ui');
  card.innerHTML = `<h2>${esc(title)}</h2>${big ? `<strong>${esc(big)}</strong>` : ''}${rows ? `<dl>${rows.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>` : ''}${body ? `<p>${esc(body)}</p>` : ''}<div>${to ? `<button type="button" class="btn go" data-see>${esc(to[2] || u.see)}</button>` : ''}<button type="button" class="btn" data-ok>${esc(u.got)}</button></div>`; card.hidden = false;
  card.querySelector('[data-ok]').onclick = shut; if (to) card.querySelector('[data-see]').onclick = () => open(to[0], to[1]);
}
function part(el, x, y) {
  const key = el.dataset.k, i = key.indexOf(':'), kind = key.slice(0, i), k = key.slice(i + 1), s = scene(), q = st(), r = stage.getBoundingClientRect(), where = [x - r.left, y - r.top]; quiet();
  if (kind === 'ch') return go(SCENES.findIndex(s => s.ch === k), { how: where });
  if (kind === 'go') return open(k, null, where); if (kind === 'i') return open('explore', { k }, where);
  if (kind === 'k') { shut(); q.k = +k; controls(); return draw('step'); } if (kind === 'd') { q.d = k; controls(); return draw('live'); }
  if (kind === 'p') return tell({ ...over.pick(key), el, go: ['district'] });
  if (kind === 'c') { const m = { basket: 'inflation', interest: 'interest' }[s.id] || 'income', f = c => { const v = last(m, c); return v ? fmt(m, v.v) : '–'; }; return tell({ el, title: cname(k), rows: [...(k === 'lka' ? [] : [[cname(k), f(k)]]), [cname('lka'), f('lka')]], body: `${iname(m)}. ${t('ind')[m][1]}`, go: ['explore', k === 'lka' ? { k: m } : { k: m, c: k }] }); }
  const n = k.slice(2), usd = [...L.usd.in, ...L.usd.out].find(p => p[0] === k), big = /^t_/.test(k) ? w('rsBn', L.tax[n].toLocaleString('en-US')) : /^s_/.test(k) ? w('rsBn', L.spend[n].toLocaleString('en-US')) : usd ? fmt('remit', usd[1] / 1000) : { agri: 1, industry: 1, services: 1 }[k] ? pct(last(k, 'lka').v) : ''; const to = LINK[k];
  tell({ el, title: w(k), big, body: t('more')[k], go: to && to !== s.id ? [to] : null });
}

/* ---- going places ---- */
function go(i, { how, set, push = true } = {}) {
  stopYears(); shut(); map.hide(); const from = at; at = (i + SCENES.length) % SCENES.length; const s = scene(); if (set) Object.assign(st(), set); else if (s.steps) st().k = how === -1 ? s.steps - 1 : 0;
  const c = s.ch ? HUE[s.ch] : '#0c6f78', b = document.body.style; b.setProperty('--c', c); b.setProperty('--tint', light(c, .9)); b.setProperty('--deep', dark(c, .35)); document.body.dataset.id = s.id; document.body.classList.toggle('home', !s.ch); $('#words').scrollTop = 0;
  controls(); words(); chrome(); draw(how ?? (at >= from ? 1 : -1)); const url = `#${getLang()}/${s.id}`; if (push && location.hash !== url) history.pushState(null, '', url); if (story) arm();
}
const next = () => { const s = scene(); shut(); if (s.steps && st().k < s.steps - 1) { st().k++; controls(); draw('step'); chrome(); if (story) arm(); return; } go(at + 1, { how: 1 }); };
const back = () => { const s = scene(); shut(); if (s.steps && st().k > 0) { st().k--; controls(); draw('step'); chrome(); return; } if (at) go(at - 1, { how: -1 }); };
const open = (id, set, where) => { quiet(); go(idx(id), { set, how: where }); };
const map = makeMap(open, () => scene().id);

/** Everything around the picture that says where you are */
function chrome() {
  const s = scene(), u = t('ui'), n = CHAPTERS.indexOf(s.ch), mine = SCENES.filter(x => x.ch === s.ch), more = s.steps && st().k < s.steps - 1, nx = SCENES[at + 1];
  $('#here').hidden = !s.ch; if (s.ch) { $('#here i').textContent = n + 1; $('#here span').textContent = t('ch')[s.ch]; }
  $('#steps').innerHTML = s.ch ? mine.map(x => { const i = SCENES.indexOf(x); return `<button type="button" data-i="${i}" class="${i < at ? 'was' : i === at ? 'now' : ''}"${i === at ? ' aria-current="step"' : ''}><span>${esc(nameOf(x))}</span></button>`; }).join('') : '';
  $('#rail').innerHTML = `<button type="button" class="logo" data-i="0"><img src="img/logo.svg" alt="" width="38" height="38">LKEconomy</button><button type="button" class="all${s.ch ? '' : ' now'}" data-i="0">${esc(u.town)}</button>` + CHAPTERS.map((c, i) => `<div class="${c === s.ch ? 'open' : ''}" style="--c:${HUE[c]}"><button type="button" class="chap" data-i="${SCENES.findIndex(x => x.ch === c)}"><i>${i + 1}</i>${esc(t('ch')[c])}</button>${c === s.ch ? mine.map(x => `<button type="button" class="${x === s ? 'now' : ''}" data-i="${SCENES.indexOf(x)}">${esc(nameOf(x))}</button>`).join('') : ''}</div>`).join('') + `<button type="button" class="btn" data-map>${esc(u.map)}</button>`;
  $('#rail .now')?.scrollIntoView({ block: 'nearest' });
  const [a, b] = !nx && !more ? ['', u.again] : more ? [u.next, `${st().k + 2} / ${s.steps}`] : nx.ch !== s.ch ? [u.nextCh, t('ch')[nx.ch]] : [u.next, nameOf(nx)]; $('#next small').textContent = a; $('#next b').textContent = b; $('#next').setAttribute('aria-label', `${a} ${b}`);
  $('#back').disabled = !at; $('#back').setAttribute('aria-label', u.back); $('#mapBtn span').textContent = u.map; $('#meansBtn span').textContent = u.means; $('#meansBtn').hidden = !!s.idea; $('#stop').textContent = u.stop;
}

/* the story plays itself */
function arm() { clearTimeout(storyTimer); storyTimer = setTimeout(() => { if (at === SCENES.length - 1) quiet(); else next(); }, scene().idea ? 5500 : scene().steps ? 4800 : 8500); }
function play() { story = true; document.body.classList.add('story'); go(at + 1); }
function quiet() { if (!story) return; story = false; clearTimeout(storyTimer); document.body.classList.remove('story'); chrome(); }

/* ---- hands ---- */
let down = null, scrub = false;
function read(x) {
  const q = over.read, r = stage.getBoundingClientRect(), svg = stage.querySelector('svg:last-of-type'); svg?.querySelector('.cursor')?.remove(); if (!q) return;
  const p = q.S.reduce((m, p) => Math.abs(q.X(p[0]) - (x - r.left)) < Math.abs(q.X(m[0]) - (x - r.left)) ? p : m), px = q.X(p[0]), py = q.Y(p[1]);
  tip.innerHTML = `<b>${p[0]}: ${esc(q.f(p[1]))}</b>` + q.more.map(([n, m]) => m.has(p[0]) ? `<span>${esc(n)}: ${esc(q.f(m.get(p[0])))}</span>` : '').join(''); tip.hidden = false; tip.style.transform = `translate(${Math.round(Math.min(innerWidth - tip.offsetWidth - 6, Math.max(6, r.left + px - tip.offsetWidth / 2)))}px,${Math.round(Math.max(6, r.top + py - tip.offsetHeight - 16))}px)`;
  const g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'cursor'); g.innerHTML = `<path d="M${px} 0V${stage.clientHeight - 30}"/><circle cx="${px}" cy="${py}" r="7"/>`; svg.append(g);
}
const unread = () => { tip.hidden = true; stage.querySelector('.cursor')?.remove(); };
stage.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY, hot: e.target.closest('.hot') }; scrub = false; });
stage.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { if (over.read) read(e.clientX); return; } if (down && over.read && (scrub || Math.abs(e.clientX - down.x) > 8)) { scrub = true; read(e.clientX); } });
stage.addEventListener('pointerleave', unread);
stage.addEventListener('pointercancel', () => { down = null; scrub = false; unread(); });
stage.addEventListener('pointerup', e => {
  if (!down) return; const dx = e.clientX - down.x, dy = e.clientY - down.y, h = down.hot; down = null; if (scrub) { scrub = false; setTimeout(unread, 1600); return; } if (e.pointerType !== 'mouse') unread();
  if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) && !(over.read && e.pointerType === 'mouse')) { quiet(); return dx < 0 ? next() : back(); } if (Math.hypot(dx, dy) > 14) return;
  if (h) return part(h, e.clientX, e.clientY); if (!card.hidden) return shut(); if (story) return quiet(); if (scene().id !== 'home') next();
});
stage.addEventListener('keydown', e => { const h = e.target.closest?.('.hot'); if (h && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.stopPropagation(); const r = h.getBoundingClientRect(); part(h, r.left + r.width / 2, r.top + r.height / 2); } });
let wheel = 0, spun = 0; stage.addEventListener('wheel', e => { const n = performance.now(), d = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX, fresh = n - wheel > 180; wheel = n; if (Math.abs(d) < 8 || (!fresh && n - spun < 1400) || n - spun < 650) return; spun = n; quiet(); d > 0 ? next() : back(); }, { passive: true });
addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (map.on) return map.hide(); return shut(); } if (map.on || sheet.open || e.metaKey || e.ctrlKey || e.altKey || e.target.matches?.('input,select') || ((e.key === ' ' || e.key === 'Enter') && e.target.closest?.('button,summary,a'))) return;
  if (['ArrowRight', 'PageDown', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); quiet(); next(); } else if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); quiet(); back(); } else if (e.key === 'Home') open('home'); else if (e.key === 'm') map.show();
});
document.addEventListener('click', e => { const b = e.target.closest('#rail button,#steps button'); if (b) { if ('map' in b.dataset) return map.show(); quiet(); return go(+b.dataset.i); } if (e.target.closest('[data-more]')) explain(); });
$('#next').onclick = () => { quiet(); next(); }; $('#back').onclick = () => { quiet(); back(); }; $('#mapBtn').onclick = $('#here').onclick = () => { quiet(); shut(); map.show(); }; $('#brand').onclick = () => open('home'); $('#meansBtn').onclick = explain; $('#stop').onclick = quiet;

/* ---- what it means, the numbers and the sources ---- */
const TABLE = { crowd: ['people'], babies: ['child', 'life'], ages: ['young', 'old'], mountain: ['income'], race: ['income'], pulse: ['growth'], note: ['inflation'], fire: ['inflation'], basket: ['inflation'], dollar: ['fx'], share: ['revenue'], debt: ['debt'], interest: ['interest'], crates: ['food', 'manuf'], abroad: ['remit', 'remitgdp'], tank: ['months'], jobs: ['agri', 'industry', 'services'], women: ['women'], galaxy: ['income', 'life'] };
const label = k => ({ people: () => iname('pop'), young: () => w('kids'), debt: () => iname('govdebt') }[k] || (() => iname(k)))();
const WB = ['World Bank, World Development Indicators', 'https://databank.worldbank.org/source/world-development-indicators'], GM = ['Gapminder: income, life expectancy and child deaths from 1940', 'https://www.gapminder.org/data/'], MF = ['IMF, World Economic Outlook, October 2026', 'https://www.imf.org/external/datamapper/profile/LKA'], CR = ['IMF Country Report 26/111, May 2026', 'https://www.imf.org/en/publications/cr/issues/2026/05/27/sri-lanka-fifth-and-sixth-reviews-under-the-extended-arrangement-under-the-extended-fund-576370'], CE = ['Census of Population and Housing 2024', 'https://www.statistics.gov.lk/Resource/en/Population/CPH_2024/CPH2024_Final_Eng.pdf'], PB = ['Department of Census and Statistics, Pocket Book 2026', 'https://www.statistics.gov.lk/Publication/PocketBook2026'], PR = ['Department of Census and Statistics, poor households by district', 'https://www.statistics.gov.lk/abstract2024/CHAP4/4.7.pdf'], PG = ['Central Bank of Sri Lanka, Provincial GDP 2024', 'https://www.cbsl.gov.lk/en/news/provincial-gross-domestic-product-2024'], PV = ['World Bank poverty estimates, reported by Daily FT', 'https://www.ft.lk/front-page/Poverty-declining-but-still-above-pre-crisis-levels-World-Bank/44-798344'], MD = ['Maddison Project 2020, population before 1960', 'https://www.rug.nl/ggdc/historicaldevelopment/maddison/'], GD = ['IMF, Global Debt Database', 'https://www.imf.org/external/datamapper/datasets/GDD'], MP = ['District outlines: lk_admin_regions', 'https://github.com/nuuuwan/lk_admin_regions'];
const SRC = { home: [WB, MF, CR, CE], crowd: [MD, WB], babies: [GM], mountain: [GM], race: [GM], pulse: [GM, MD, WB], galaxy: [GM, WB], note: [WB, MF], fire: [WB, MF, ['Daily FT, national inflation, November 2026', 'https://www.ft.lk/front-page/NCPI-inflation-hits-three-and-a-half-year-high-of-9-8-in-Nov/44-801843']], basket: [WB, MF], taxin: [CR], taxout: [CR], jobs: [WB], women: [WB], ages: [WB], crates: [WB], dollar: [WB], share: [MF], debt: [GD, MF], interest: [MF, CR], dollars: [CR], abroad: [WB, MP], tank: [WB, CR], poor: [WB, PV], money: [PG, CE, MP], district: [CE, PB, PR, MP], ranks: [WB, MF, GM], explore: [WB, MF, GM], ahead: [MF], you: [CE], storm: [['IMF Country Report 22/91, March 2022', 'https://www.imf.org/en/publications/cr/issues/2022/03/25/sri-lanka-2021-article-iv-consultation-press-release-staff-report-and-statement-by-the-515737'], WB] };
function explain() {
  const s = scene(), T = text(), u = t('ui'), keys = s.id === 'explore' ? [st().k] : TABLE[s.id]; let nums = '';
  if (s.id === 'district') nums = `<table><tr><td></td><th>${esc(dname(st().d))}</th></tr>${Object.keys(L.d).map(k => `<tr><th>${esc(t('dm')[k][0])}</th><td>${fmt('d_' + k, L.d[k][st().d])}</td></tr>`).join('')}</table>`;
  else if (keys) { const S = keys.map(k => new Map(series(k, 'lka'))), ys = [...new Set(S.flatMap(m => [...m.keys()]))].sort((a, b) => b - a); nums = `<table><tr><th>${esc(u.year)}</th>${keys.map(k => `<th>${esc(label(k))}</th>`).join('')}</tr>${ys.map(y => `<tr><td>${y}</td>${S.map((m, i) => `<td>${m.has(y) ? fmt(keys[i], m.get(y)) : '–'}</td>`).join('')}</tr>`).join('')}</table>`; }
  sheet.innerHTML = `<div><h2>${esc(T.name)}</h2><p class="say">${esc(T.plain)}</p>${nums ? `<details><summary>${esc(u.nums)}</summary><div class="nums">${nums}</div></details>` : ''}<h3>${esc(u.source)}</h3><ul>${(SRC[s.id] || [WB]).map(([n, a]) => `<li><a href="${a}" target="_blank" rel="noopener">${esc(n)}</a></li>`).join('')}</ul><button type="button" class="btn go" data-shut>${esc(u.close)}</button></div>`; sheet.showModal();
}
sheet.addEventListener('click', e => { if (e.target === sheet || e.target.closest('[data-shut]')) sheet.close(); });

/* ---- language and start ---- */
function speak(l, keep) { setLang(l); document.documentElement.lang = getLang(); if (keep) store.set('lk-lang', getLang()); $('#langs').innerHTML = LANGS.map(([k, s, n]) => `<button type="button" lang="${k}" aria-label="${n}" aria-pressed="${k === getLang()}" data-l="${k}">${s}</button>`).join(''); }
$('#langs').onclick = e => { const l = e.target.closest('button')?.dataset.l; if (!l) return; quiet(); stopYears(); shut(); speak(l, true); controls(); words(); chrome(); draw('live'); history.replaceState(null, '', `#${l}/${scene().id}`); };
let size = ''; new ResizeObserver(() => { const n = `${stage.clientWidth}x${stage.clientHeight}`; if (n === size) return; const first = !size; size = n; if (!first && stage.firstChild) later(); map.wires(); }).observe(stage);
const where = () => { const [a, b] = decodeURIComponent(location.hash.slice(1)).split('/'), l = LANGS.some(x => x[0] === a) ? a : null; let id = b || (l ? '' : a); if (id === 'island') id = 'home'; return [l, id]; };
addEventListener('popstate', () => { const [l, id] = where(); if (l && l !== getLang()) speak(l); sheet.close(); if (id === 'map') return map.show(); quiet(); go(Math.max(0, idx(id)), { push: false }); });
{
  const [l, id] = where(), n = (navigator.language || 'en').slice(0, 2); speak(l || store.get('lk-lang') || (['si', 'ta'].includes(n) ? n : 'en'));
  Promise.race([document.fonts?.load(`700 20px "Anek ${{ en: 'Latin', si: 'Sinhala', ta: 'Tamil' }[getLang()]}"`), new Promise(r => setTimeout(r, 1200))]).catch(() => {}).then(() => { go(Math.max(0, idx(id)), { push: false }); if (id === 'map') map.show(); document.fonts?.ready.then(() => draw('live')); });
}
