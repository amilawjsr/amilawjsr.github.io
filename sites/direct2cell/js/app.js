import { Engine, HEX } from './engine.js';
import { SCENES, mapScene } from './scenes.js';
import { CHAPTERS as CH, STAGES as ST, SOURCES, AS_OF } from './content.js';
import { Ride } from './ride.js';
import { Big } from './big.js';
import { SEE } from './basics.js';
import { LIBRARY, READ_ORDER, DOCS, FOUND, docsFor } from './library.js';

const $ = s => document.querySelector(s), esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]), root = document.documentElement;
const stageOf = {}, topicOf = {}; ST.forEach(s => { stageOf[s.id] = s; s.topics.forEach(t => { topicOf[t.id] = t; stageOf[t.id] ??= s; }); });
const chap = id => CH.find(c => c.id === id), arrow = '<svg viewBox="0 0 24 24"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>', cross = '<svg viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></svg>';
const seen = new Set(JSON.parse(localStorage.d2c || '[]')), saw = id => { seen.add(id); try { localStorage.d2c = JSON.stringify([...seen]); } catch {} };
const card = $('#card'), sheet = $('#sheet'), LEVELS = [['p', 'Idea'], ['h', 'How it works'], ['d', 'Deep']];
let cur = { mode: '', key: '' }, stage = ST[0], topic = null, level = 0, vals = {}, playing = 0, steps = 0, from = 'start', last = 'ride';

let eng; try { eng = new Engine($('#sky'), $('#labels'), id => id ? tap(id) : topic && close()); }
catch (e) { document.body.classList.add('flat'); $('#head').innerHTML = '<h1>This device can’t draw 3D here</h1><p>You can still read everything with the search button.</p>'; }

const go = h => { if (location.hash !== '#/' + h) { steps++; location.hash = '/' + h; } }, back = h => { if (steps > 0) { steps -= 2; history.back(); } else location.replace('#/' + h); };
const ride = eng && new Ride(eng, $('#ride'), (h, then) => { go(h); then?.(); }), big = eng && new Big(eng, $('#big'), go);
const base = () => cur.mode === 'map' ? 'map/' + stage.id : stage.id;
function tap(id) { stop(); if (cur.mode === 'map' && !topicOf[id]) return go(id === 'home' ? 'map' : 'map/' + id); go(base() + '/' + id); }
const close = () => go(base());

/* ---------- Routes: every view has an address, so the browser's own back button works too ---------- */
function route() {
  const [a, b, c] = decodeURIComponent(location.hash.slice(2)).split('/');
  if (a === 'find' || a === 'sources' || a === 'library') return openSheet(a, b); if (sheet.open) sheet.close(); last = location.hash.slice(2) || 'ride';
  const tab = eng && (!a || a === 'ride') ? 'ride' : eng && a === 'basics' ? 'basics' : eng && a === 'big' ? 'big' : 'learn'; document.querySelectorAll('#tabs a').forEach(t => t.dataset.tab === tab ? t.setAttribute('aria-current', 'page') : t.removeAttribute('aria-current')); $('#tabs [data-tab=learn]').hash = '/' + from;
  if (tab !== 'learn') { stop(); cur = { mode: tab, key: '' }; topic = null; document.body.classList.remove('reading'); card.hidden = true; document.title = ({ ride: 'Ride the signal', basics: 'Basics' }[tab] || 'The big picture') + ' | Direct to Cell'; root.style.setProperty('--c', { ride: '#ff8a4a', basics: '#4debb8' }[tab] || '#ffc74d'); }
  if (tab === 'ride') { big.close(); return ride.open(b || '', c); } if (tab === 'basics') { big.close(); return ride.basics(b); } ride?.close(); if (tab === 'big') return big.open(b || ''); big?.close();
  if (a === 'map') { const f = chap(b) || (stageOf[b] && stageOf[b].id === b ? stageOf[b] : null); showMap(f, topicOf[c] && f && stageOf[c] === f ? topicOf[c] : null); return; }
  const s = stageOf[a] && stageOf[a].id === a ? stageOf[a] : ST[0]; showStage(s, topicOf[b] && stageOf[b] === s ? topicOf[b] : null);
}
function frame(c, where, head, i) {
  root.style.setProperty('--c', c.c); $('#where').innerHTML = where; $('#head').innerHTML = head;
  $('#track').innerHTML = CH.map(k => { const m = ST.filter(s => s.ch === k.id), f = ST.indexOf(m[0]), done = Math.max(0, Math.min(1, (i - f + 1) / m.length)); return `<i style="flex:${m.length};--k:${k.c};--p:${done * 100}%"></i>`; }).join('');
}
const title = t => esc(t).replace(/\*(.+?)\*/g, '<em>$1</em>');
function showStage(s, t) {
  const same = cur.mode === 'stage' && stage === s; stage = s; from = s.id; const i = ST.indexOf(s), c = chap(s.ch), mine = ST.filter(x => x.ch === s.ch), nx = ST[i + 1];
  if (!same) {
    cur = { mode: 'stage' }; vals = Object.fromEntries((s.ctl || []).map(x => [x.id, x.val]));
    frame(c, `<i>${CH.indexOf(c) + 1}</i>${c.n}<span>${mine.indexOf(s) + 1} of ${mine.length}</span>`, `<h1>${title(s.t)}</h1><p>${esc(s.s)}</p>` + (i ? i === ST.length - 1 ? '<div class="acts"><a href="#/library">Read the originals</a><a href="#/sources">Sources</a><a href="#/map">See it all as a map</a></div>' : '' : '<div class="acts"><button class="go" data-play><svg viewBox="0 0 12 12"><path d="M2 1v10l9-5z"/></svg>Play the story</button><a href="#/library">Library</a></div>') + (i && SEE[s.id] ? `<div class="acts see1"><a href="#/basics/${SEE[s.id]}">See it from first principles</a></div>` : ''), i);
    document.title = `${s.n} | Direct to Cell`; tools(); $('#prev').disabled = !i;
    $('#next small').textContent = nx ? nx.ch !== s.ch ? 'Chapter ' + (CH.indexOf(chap(nx.ch)) + 1) + ' begins' : 'Next' : 'The end'; $('#next b').textContent = nx ? nx.n : 'Start again';
  }
  setTopic(t); if (!same) draw(); eng?.setFocus(t?.id || null, level);
}
function draw() { layout(true); eng?.show(SCENES[stage.id], vals, stage.topics.map(t => ({ id: t.id, n: t.n, color: HEX[t.c], cls: seen.has(t.id) ? 'seen' : '' })), tap); }
function showMap(f, t) {
  const key = f?.id || '', same = cur.mode === 'map' && cur.key === key, c = f ? f.t ? chap(f.ch) : f : CH[5], isS = !!f?.t; if (isS) stage = f;
  if (!same) {
    cur = { mode: 'map', key }; vals = {}; const crumb = ['<a href="#/map">All</a>', isS && `<a href="#/map/${c.id}">${c.n}</a>`].filter(Boolean);
    frame(c, `<i>${f ? CH.indexOf(c) + 1 : '∞'}</i>Mind map`, `<h1>${f ? isS ? title(f.t) : esc(f.n) : 'Everything, *and how it connects*'.replace(/\*(.+)\*/, '<em>$1</em>')}</h1><p>${f ? isS ? 'Moving lines show which other ideas each part depends on.' : esc(f.s) : 'Six chapters, ' + ST.length + ' stages, ' + Object.keys(topicOf).length + ' parts. Touch one to move in. Drag to turn it.'}</p>` + (f ? `<div class="acts">${isS ? `<a class="go" href="#/${f.id}">Open stage</a>` : ''}${crumb.join('')}</div>` : ''), f ? ST.findLastIndex(s => s === f || s.ch === f.id) : -1);
    document.title = 'Mind map | Direct to Cell'; $('#tools').innerHTML = ''; $('#prev').disabled = false; $('#next small').textContent = 'Close map'; $('#next b').textContent = isS ? f.n : stageOf[from].n;
  }
  setTopic(t); if (!same) {
    const L = isS ? [{ id: f.id, n: f.n, color: c.c, cls: 'big', dy: 1 }, ...f.topics.map(x => ({ id: x.id, n: x.n, color: HEX[x.c], cls: seen.has(x.id) ? 'seen' : '' }))] : f ? [{ id: f.id, n: f.n, color: f.c, cls: 'big', dy: 1 }, ...ST.filter(s => s.ch === f.id).map(s => ({ id: s.id, n: s.n, color: f.c }))] : [{ id: 'home', n: 'Direct to cell', cls: 'root', dy: 1 }, ...CH.map(k => ({ id: k.id, n: k.n, color: k.c, cls: 'big' }))];
    layout(true); eng?.show(mapScene(CH, ST, f?.id), vals, L, id => { if (id === f?.id) isS && go(f.id); else tap(id); }, true);
  } eng?.setFocus(t?.id || null, level);
}

/* ---------- Sliders and live numbers ---------- */
function tools() {
  const s = stage, box = $('#tools'); if (!s.ctl) { box.innerHTML = ''; return; }
  box.innerHTML = '<div class="outs"></div>' + s.ctl.map(c => c.options ? `<div class="seg" role="group" aria-label="${c.label}">${c.options.map(([v, n]) => `<button type="button" data-seg="${c.id}" data-v="${v}">${n}</button>`).join('')}</div>` : `<div class="ctl"><label for="c-${c.id}">${c.label}</label><output></output><input id="c-${c.id}" type="range" min="0" max="1000" data-id="${c.id}"></div>`).join('');
  const outs = () => { box.querySelector('.outs').innerHTML = s.out(vals).map(([a, b]) => `<div><b>${b}</b><span>${a}</span></div>`).join(''); };
  const pct = c => s.log?.includes(c.id) ? Math.log(vals[c.id] / c.min) / Math.log(c.max / c.min) : (vals[c.id] - c.min) / (c.max - c.min);
  const paint = c => { if (c.options) { box.querySelectorAll(`[data-seg=${c.id}]`).forEach(b => b.setAttribute('aria-pressed', +b.dataset.v === vals[c.id])); return; } const e = box.querySelector('#c-' + c.id), p = pct(c), txt = String(c.fmt(vals[c.id])); e.style.setProperty('--at', `calc(${p * 100}% + ${14 - p * 28}px)`); e.closest('.ctl').querySelector('output').textContent = txt; e.setAttribute('aria-valuetext', txt); };
  for (const c of s.ctl) {
    if (!c.options) { const e = box.querySelector('#c-' + c.id); e.value = pct(c) * 1000; e.step = s.log?.includes(c.id) ? 1 : 1000 * c.step / (c.max - c.min); e.value = pct(c) * 1000; e.oninput = () => { stop(); const p = e.value / 1000, v = s.log?.includes(c.id) ? c.min * (c.max / c.min) ** p : c.min + p * (c.max - c.min); vals[c.id] = Math.min(c.max, +(Math.round(v / c.step) * c.step).toFixed(4)); paint(c); outs(); }; }
    else box.querySelectorAll(`[data-seg=${c.id}]`).forEach(b => b.onclick = () => { stop(); vals[c.id] = +b.dataset.v; paint(c); outs(); });
    paint(c);
  } outs();
}

/* ---------- The card: one part at up to three depths ---------- */
function setTopic(t) {
  topic = t; document.body.classList.toggle('reading', !!t); if (!t) { card.hidden = true; layout(); return; }
  const fresh = card.hidden; saw(t.id); $('#labels').querySelectorAll('.hot').forEach(e => { if (e.textContent === t.n) e.classList.add('seen'); });
  const has = LEVELS.filter(([k]) => t[k]), L = Math.min(level, has.length - 1), all = stage.topics, i = all.indexOf(t), nt = all[i + 1], k = has[L][0], deeper = has[L + 1];
  card.style.setProperty('--c', HEX[t.c]);
  card.innerHTML = `<div class="grip"></div><div class="ctop"><span>${esc(stage.n)}, part ${i + 1} of ${all.length}</span>${steps > 0 ? `<button type="button" data-back aria-label="Go back"><svg viewBox="0 0 24 24"><path d="M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3"/></svg></button>` : ''}<button type="button" data-close aria-label="Close">${cross}</button></div>
  <div class="cbody"><h2>${esc(t.n)}</h2><div class="fig">${esc(t.big)}</div>${has.length > 1 ? `<div class="seg" role="group" aria-label="Depth">${has.map(([, n], j) => `<button type="button" data-lv="${j}" aria-pressed="${j === L}">${n}</button>`).join('')}</div>` : ''}<p class="txt ${k === 'd' ? 'deep' : ''}">${esc(t[k])}</p>
  <div class="rel"><span>Connects to</span>${t.rel.map(r => { const s = stageOf[r], x = topicOf[r] || s; return `<button type="button" data-rel="${r}" style="--k:${chap(s.ch).c}"><i></i>${esc(x.n)}</button>`; }).join('')}</div>${k === 'd' ? originals(t.id) : ''}</div>
  <div class="cfoot">${deeper ? `<button type="button" class="more" data-lv="${L + 1}">Go deeper<svg viewBox="0 0 24 24"><path d="M12 5v14m-6-6 6 6 6-6"/></svg></button>` : `<button type="button" data-nt="${nt?.id || ''}">${nt ? 'Next part: ' + esc(nt.n) : 'Done, back to the picture'}${nt ? arrow : ''}</button>`}</div>`;
  if (fresh) { card.hidden = false; card.style.animation = 'none'; card.offsetWidth; card.style.animation = ''; } layout();
}
const host = u => new URL(u).hostname.replace('www.', ''), out = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 16 17 7M9 7h8v8"/></svg>';
function originals(id) { const l = docsFor(id); return l.length ? `<div class="orig"><span>Read the originals</span>${l.slice(0, 3).map(d => `<a href="${d.url}" target="_blank" rel="noopener" style="--k:${d.g.c}"><b>${esc(d.n)}</b><small>${esc(d.kind)}</small>${out}</a>`).join('')}</div>` : ''; }
function setLevel(n) { level = n; setTopic(topic); eng?.setFocus(topic.id, level); }
card.onclick = e => {
  const b = e.target.closest('button'); if (!b) return; stop(); const d = b.dataset;
  if ('close' in d) close(); else if ('back' in d) back(base()); else if (d.lv) setLevel(+d.lv);
  else if ('nt' in d) { level = 0; d.nt ? go(base() + '/' + d.nt) : close(); }
  else if (d.rel) { level = 0; const s = stageOf[d.rel], pre = cur.mode === 'map' ? 'map/' : ''; go(pre + (topicOf[d.rel] ? s.id + '/' + d.rel : d.rel)); }
};
{ let y0 = null; card.addEventListener('pointerdown', e => { y0 = e.target.closest('.cbody') && card.querySelector('.cbody').scrollTop > 0 ? null : e.clientY; }); card.addEventListener('pointerup', e => { if (y0 !== null && e.clientY - y0 > 70 && innerWidth < 1000) close(); y0 = null; }); card.addEventListener('pointercancel', () => y0 = null); }

/* ---------- Layout: tell the engine which part of the screen is free ---------- */
function layout(now) {
  if (!card.hidden && innerWidth < 1000) root.style.setProperty('--ch', card.offsetHeight + 'px');
  const r = $('#stage').getBoundingClientRect(); root.style.setProperty('--hh', r.top + 'px'); if (r.height > 40) eng?.setRect(r);
}
new ResizeObserver(() => layout()).observe($('#stage')); new ResizeObserver(() => layout()).observe(card);

/* ---------- Find and sources ---------- */
function openSheet(kind, group) {
  if (kind === 'library') { library(group); if (!sheet.open) sheet.showModal(); sheet.querySelector('.chips [aria-current]').scrollIntoView({ inline: 'center', block: 'nearest' }); sheet.querySelector('.list').scrollTop = 0; return; }
  const foot = `<div class="foot acts"><a href="#/${kind === 'find' ? 'sources' : 'find'}">${kind === 'find' ? 'Sources and notes' : 'All parts'}</a><a href="#/library">Reading library</a></div>`;
  if (kind === 'sources') sheet.innerHTML = `<div class="stop"><h2>Sources and notes</h2><button type="button" data-x aria-label="Close">${cross}</button></div><div class="list"><p>News and company figures are as of ${AS_OF}. They were collected from web search extracts of the pages below, not from full readings of each page, so check the original before you rely on a number. The “Found” notes in the reading library, and the study results on the cards, come from the documents themselves. Many of those are preprints or simulations. Speeds and dates for future satellites are company targets.</p><p style="margin-top:10px">Orbits, distances, delays, Doppler, path loss and coverage are calculated live in your browser. The delays match 3GPP TR 38.821. The link budget is our own worked example with round assumptions. Pictures are not to scale unless they say so.</p>${SOURCES.map(([h, l]) => `<h3>${h}</h3>` + l.map(([n, u]) => `<a class="row" href="${u}" target="_blank" rel="noopener"><b>${n}</b><span>${new URL(u).hostname.replace('www.', '')}</span></a>`).join('')).join('')}<h3>Made with</h3><p>three.js, Natural Earth map data, and the Bricolage Grotesque and Instrument Sans typefaces.</p>${foot}</div>`;
  else {
    sheet.innerHTML = `<div class="stop"><input type="search" placeholder="Find anything: Doppler, HARQ, n256…" aria-label="Find anything"><button type="button" data-x aria-label="Close">${cross}</button></div><div class="list"></div>`;
    const list = sheet.querySelector('.list'), inp = sheet.querySelector('input'), row = (h, a, b) => `<a class="row" href="#/${h}"><b>${esc(a)}</b><span>${esc(b)}</span></a>`;
    const fill = () => { const q = inp.value.trim().toLowerCase();
      if (!q) { list.innerHTML = CH.map(c => `<h3 style="--k:${c.c}">${c.n}</h3>` + ST.filter(s => s.ch === c.id).map(s => row(s.id, s.n, s.topics.map(t => t.n).join(', '))).join('')).join('') + foot; return; }
      const hit = []; for (const s of ST) { if ((s.n + s.t + s.s).toLowerCase().includes(q)) hit.push([s.n.toLowerCase().includes(q) ? 0 : 3, row(s.id, s.n, s.t.replace(/\*/g, ''))]); for (const t of s.topics) { const n = (t.n + ' ' + t.big).toLowerCase().includes(q), txt = [t.p, t.h, t.d].find(x => x.toLowerCase().includes(q)); if (n || txt) hit.push([n ? 1 : 2, row(s.id + '/' + t.id, t.n, txt || t.p)]); } }
      for (const d of DOCS) if ((d.n + ' ' + d.kind + ' ' + d.learn + ' ' + (FOUND[d.n] || '')).toLowerCase().includes(q)) hit.push([d.n.toLowerCase().includes(q) ? 1.5 : 4, `<a class="row" href="${d.url}" target="_blank" rel="noopener"><b>${esc(d.n)}</b><span>Opens ${host(d.url)}. ${esc(d.learn)}</span></a>`]);
      list.innerHTML = hit.sort((a, b) => a[0] - b[0]).map(h => h[1]).join('') || '<p class="none">Nothing found. Try a shorter word, such as “beam” or “orbit”.</p>'; list.scrollTop = 0; };
    inp.oninput = fill; fill();
  }
  if (!sheet.open) sheet.showModal(); sheet.querySelector('.list').scrollTop = 0;
}
/* The library: documents on one side, the parts of this site that explain them on the other */
function library(group) {
  const g = LIBRARY.find(x => x.id === group), chip = (id, n, c, on) => `<a href="#/library${id && '/' + id}" style="--k:${c}" ${on ? 'aria-current="true"' : ''}>${n}</a>`;
  const doc = d => `<div class="doc" style="--k:${d.g.c}"><a href="${d.url}" target="_blank" rel="noopener"><b>${esc(d.n)}</b><small>${esc(d.kind)}</small><span>${esc(d.learn)}</span>${out}</a>${FOUND[d.n] ? `<p class="found"><b>Found</b>${esc(FOUND[d.n])}</p>` : ''}<div class="see"><span>See it here</span>${d.parts.map(p => `<a href="#/${stageOf[p].id}/${p}" style="--k:${chap(stageOf[p].ch).c}"><i></i>${esc(topicOf[p].n)}</a>`).join('')}</div></div>`;
  sheet.innerHTML = `<div class="stop"><h2>Reading library</h2><button type="button" data-x aria-label="Close">${cross}</button></div><nav class="chips" aria-label="Kinds of document">${chip('', 'Start here', '#fff', !g)}${LIBRARY.map(x => chip(x.id, `${x.n} <small>${x.docs.length}</small>`, x.c, x === g)).join('')}</nav><div class="list">${g ? `<p>${g.s}</p>${DOCS.filter(d => d.g === g).map(doc).join('')}` : `<p>${DOCS.length} original documents. New to this? Read these ${READ_ORDER.length} in order. Touch a name to open the document, or a part below it to see the idea move.</p><div class="path">${READ_ORDER.map(n => doc(DOCS.find(d => d.n === n))).join('')}</div>`}</div>`;
}
const shut = () => back(last); sheet.addEventListener('cancel', e => { e.preventDefault(); shut(); }); sheet.onclick = e => { const g = e.target.closest('.chips a'); if (g) { e.preventDefault(); location.replace(g.hash); } else if (e.target.closest('[data-x]')) shut(); else if (e.target.closest('a[href^="#/"]')) { steps++; level = 0; } };

/* ---------- Moving between stages ---------- */
const move = d => { const i = ST.indexOf(stageOf[from]) + d; if (i < 0) return; go(ST[i >= ST.length ? 0 : i].id); };
$('#prev').onclick = () => { stop(); cur.mode === 'map' ? back(from) : move(-1); };
$('#next').onclick = () => { stop(); cur.mode === 'map' ? go(cur.key && stageOf[cur.key] ? cur.key : from) : move(1); };
$('#map').onclick = () => { stop(); go(cur.mode === 'map' ? 'map' : 'map/' + stage.id); }; $('#where').onclick = () => { stop(); go(cur.mode === 'map' ? 'map' : 'map/' + stage.ch); }; $('#find').onclick = () => { stop(); go('find'); };
$('#tabs').onclick = e => { if (e.target.closest('a') && !e.target.closest('[aria-current]')) steps++; }; $('#head').onclick = e => { if (e.target.closest('[data-play]')) play(); else if (e.target.closest('a')) steps++; };
function play() { document.body.classList.add('playing'); clearInterval(playing); move(1); playing = setInterval(() => { const i = ST.indexOf(stage); if (i === ST.length - 1) return stop(); const b = document.body; b.classList.remove('playing'); b.offsetWidth; b.classList.add('playing'); move(1); }, 9000); }
function stop() { if (playing) { clearInterval(playing); playing = 0; document.body.classList.remove('playing'); } }
$('#sky').addEventListener('pointerdown', stop);
addEventListener('keydown', e => { if (e.target.matches('input') || sheet.open || eng?.guest) return; if (e.key === 'Escape') { stop(); topic ? close() : cur.mode === 'map' && go(from); } const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { stop(); if (topic) { const n = stage.topics[stage.topics.indexOf(topic) + d]; if (n) go(base() + '/' + n.id); } else if (cur.mode === 'stage') move(d); } });
{ let x0, y0; const h = $('#app'); h.addEventListener('touchstart', e => { if (e.target.matches('input')) return x0 = null; x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true }); h.addEventListener('touchend', e => { if (x0 == null || cur.mode !== 'stage' || topic) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 60 && Math.abs(dx) > 1.6 * Math.abs(e.changedTouches[0].clientY - y0)) { stop(); move(dx < 0 ? 1 : -1); } }); }
addEventListener('hashchange', route); addEventListener('popstate', () => { if (steps < 0) steps = 0; });
if (location.hash.match(/^#\/(find|sources|library)/)) { last = 'start'; showStage(ST[0], null); } route(); document.body.classList.add('ready');
export { eng };
if (location.search.includes('dev')) Object.assign(window, { eng, ride, big });
