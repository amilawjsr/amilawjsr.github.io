/* The interface: a few words, a map, and names on the things you can enter. */
import { startWorld, calm } from './world.js';
import { startMusic } from './music.js';

const $ = (s) => document.querySelector(s), NAME = 'Amila Wijesooriya';
const { stations, items, moved } = JSON.parse($('#scenes').textContent), N = stations.length;
const home = Object.fromEntries(stations.flatMap((s, i) => (s.items ?? []).map((id) => [id, i])));

/* The address decides where to begin. Links from earlier versions of the site still work */
const OLD = ['work', 'projects', 'path', 'contact-old', 'governance', 'platform', 'network'];
const old = () => location.pathname === '/' && OLD.includes(location.hash.slice(1)) && (location.replace(`/read/${location.hash}`), true);
const named = (h) => { h = h.replace(/^(how|grew|can)-/, ''); h = moved[h] ?? h; const s = stations.findIndex((p) => p.id === h); return s >= 0 ? { s, item: null } : items[h] ? { s: home[h], item: h } : null; };
const here = () => named(location.hash.slice(1)) ?? { s: 0, item: null };
const address = (v) => (v.item ? `/#${v.item}` : v.s ? `/#${stations[v.s].id}` : '/');
old();

const track = startMusic($('#sound'));
const text = $('#text'), word = $('#word'), line = $('#line'), acts = $('#acts'), nodes = $('#nodes'), back = $('#back'), enter = $('#enter'), map = $('#places ol'), all = $('#all'), places = $('#places'), body = document.body;
let now = here(), world = null; const intro = now.s === 0 && !now.item && !calm.matches;
try { world = startWorld($('#space'), { stations, items, first: now, intro, follow }); } catch (e) { console.warn(e); }

const make = (tag, attrs, inner = '') => { const e = Object.assign(document.createElement(tag), attrs); if (inner) e.textContent = inner; return e; };
const out = (href, label, key) => make('a', { href, target: '_blank', rel: 'noopener', className: key ? 'key' : '' }, label);

/* ---------- Words ---------- */
function tell() {
  document.documentElement.style.setProperty('--star', world.ink);
  const s = stations[now.s], it = items[now.item], list = [];
  word.textContent = it?.word ?? s.word; line.textContent = (it ? it.line : s.line) ?? '';
  if (it?.live) list.push(out(it.live, 'Try it', true));
  if (it?.source) list.push(out(it.source, 'Source'));
  if (s.start && !it) { const b = make('button', { type: 'button', className: 'key' }, s.start); b.onclick = next; list.push(b); }
  if (!it) (s.links ?? []).forEach(([n, href], i) => list.push(make('a', { href, className: i ? '' : 'key' }, n)));
  acts.replaceChildren(...list);
  const star = (name) => { const e = make('div', { className: 'star' }); e.append(make('i', {}), make('span', {}, name)); return e; };
  const things = s.stars && !it ? s.stars.flatMap((f) => f.stars).map(([name, id]) => { const e = make('button', { type: 'button', className: 'star', tabIndex: -1 }); e.append(make('i', {}), make('span', {}, name)); e.onclick = () => travel(named(id)); return e; }) : it ? (it.flow ?? []).flat().map((n) => make('div', {})).map((e, i) => { e.append(make('span', {}, it.flow.flat()[i].word)); return e; }).concat((it.tech ?? []).map(star)) : (s.items ?? []).map((id) => { const e = make('button', { type: 'button' }); e.append(make('span', {}, items[id].word)); e.onclick = () => travel({ s: now.s, item: id }); if (!items[id].live) return e;
    const box = make('div', { className: 'pick' }), go = out(items[id].live, '', false); go.className = 'quick'; go.title = go.ariaLabel = `Open ${items[id].word}`; go.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 16L17 7M9.5 7H17v7.5"/></svg>'; box.append(e, go); return box; });
  things.forEach((e, i) => { e.onpointerenter = e.onfocus = () => world.hover(i); e.onpointerleave = e.onblur = () => world.hover(-1); }); nodes.replaceChildren(...things);
  void text.offsetWidth; text.classList.add('in');
}
/* Called for every frame with the place of each small world on the screen */
let spots = [];
function follow(list, still, lit, say) {
  if (say && text.classList.contains('in') && line.textContent !== say) line.textContent = say;
  spots = list; const close = world?.closeness ?? 0; text.classList.toggle('faint', close > 0.3);
  nodes?.classList.toggle('on', still && nodes.children.length > 0 && text.classList.contains('in'));
  if (nodes?.children.length === list.length) for (const v of list) { const d = v.r * 2, e = nodes.children[v.i]; if (v.side) { e.classList.toggle('lit', v.on); e.classList.toggle('l', v.side === 'l'); } else if (now.item) e.classList.toggle('lit', v.i <= lit); e.style.cssText = `width:${d.toFixed(1)}px;height:${d.toFixed(1)}px;transform:translate(${(v.x - v.r).toFixed(1)}px,${(v.y - v.r).toFixed(1)}px)`; }
}

/* ---------- The map ---------- */
map.replaceChildren(...stations.map((s, i) => { const li = make('li', {}), a = make('a', { href: i ? `/#${s.id}` : '/', title: s.menu }, s.menu); a.onclick = (e) => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); travel({ s: i, item: null }); }; li.append(a); return li; }));
const chart = () => [...map.children].forEach((li, i) => { if (i === now.s) li.firstChild.setAttribute('aria-current', 'location'); else li.firstChild.removeAttribute('aria-current'); });
/* One line runs through everything: a place, then the next. Inside a place: its projects, then the next place */
function beside(d) {
  if (now.item) { const list = stations[now.s].items, k = list.indexOf(now.item) + d; return k < 0 ? { s: now.s, item: null } : k < list.length ? { s: now.s, item: list[k] } : { s: (now.s + 1) % N, item: null }; }
  return { s: (now.s + d + N) % N, item: null };
}
const called = (v) => (v.item ? items[v.item].word : stations[v.s].menu), up = () => (now.item ? { s: now.s, item: null } : now.s ? { s: 0, item: null } : null);
const next = () => travel(beside(1)), prev = () => (now.s || now.item) && travel(beside(-1)), leave = () => { const v = up(); if (v) travel(v); };
$('#next').onclick = next; $('#prev').onclick = prev; back.onclick = leave;
function signs() { // every button says where it leads
  const v = up(); back.hidden = !v; if (v) back.textContent = called(v);
  for (const [id, d] of [['#prev', -1], ['#next', 1]]) { const b = $(id), name = called(beside(d)); b.lastElementChild.tagName === 'SPAN' ? (b.lastElementChild.textContent = name) : (b.firstElementChild.textContent = name); b.ariaLabel = `${d < 0 ? 'Previous' : 'Next'}: ${name}`; }
  $('#prev').classList.toggle('none', !v);
}
const list = (open) => { places.hidden = !open; all.ariaExpanded = String(open); }; all.onclick = () => list(places.hidden);
let trip = 0;
async function travel(to, push = true) {
  if (!world || (to.s === now.s && to.item === now.item) || body.classList.contains('arriving')) return;
  const mine = ++trip; now = to; text.classList.remove('in'); nodes.classList.remove('on'); chart(); signs(); list(false); world.hover(-1);
  if (push) try { history[push === 'tour' ? 'replaceState' : 'pushState'](null, '', address(to)); } catch { /* inside a preview frame */ }
  const it = items[to.item]; document.title = it ? `${it.word} | ${NAME}` : to.s ? `${stations[to.s].word} | ${NAME}` : NAME;
  const there = world.go(to); setTimeout(() => { if (!text.classList.contains('in')) nodes.replaceChildren(); }, 320);
  await Promise.race([there, new Promise((r) => setTimeout(r, calm.matches ? 0 : 60000))]); if (mine === trip) tell();
}

/* ---------- The tour: everything, one after the other, with the music, and then again from the start ---------- */
/* A hand on the screen pauses it. Left alone for a while, it goes on from wherever the visitor is. The button turns it on and off */
const play = $('#play'), order = stations.flatMap((s, i) => [{ s: i, item: null }, ...(s.items ?? []).map((id) => ({ s: i, item: id }))]), tour = { on: false, hold: 0, ready: 0, lock: null };
const hold = (ms) => { tour.hold = Math.max(tour.hold, performance.now() + ms); tour.ready = 0; }, seat = () => order.findIndex((o) => o.s === now.s && o.item === now.item);
async function awake() { try { if (tour.on && !document.hidden) tour.lock ??= await navigator.wakeLock?.request('screen'); else { await tour.lock?.release(); tour.lock = null; } tour.lock?.addEventListener('release', () => { tour.lock = null; }, { once: true }); } catch { /* the screen may sleep */ } }
function roll(on) {
  tour.on = on; tour.hold = performance.now() + 500; tour.ready = 0; play.setAttribute('aria-pressed', on); play.title = play.ariaLabel = on ? 'Pause the journey' : 'Play the whole journey'; text.ariaLive = on ? 'off' : 'polite'; body.classList.toggle('touring', on); if (!on) body.classList.remove('alone'); awake();
}
play.onclick = () => { roll(!tour.on); try { sessionStorage.setItem('tour', tour.on ? 'on' : 'off'); } catch { /* private mode */ } };
for (const [n, ms] of [['pointerdown', 25000], ['wheel', 25000], ['keydown', 25000], ['popstate', 25000], ['pointermove', 5000]]) addEventListener(n, (e) => { if (n === 'keydown' || !(e.target instanceof Node && play.contains(e.target))) hold(e.pointerType === 'touch' ? 25000 : ms); }, { capture: true, passive: true });
document.addEventListener('visibilitychange', awake);
setInterval(() => {
  if (!world) return; const t = performance.now(), alone = tour.on && t > tour.hold; world.tour(alone); body.classList.toggle('alone', alone); play.style.setProperty('--p', `${((seat() + 1) / order.length * 100).toFixed(1)}%`);
  if (!alone || document.hidden || world.moving || body.classList.contains('arriving') || !places.hidden || !text.classList.contains('in') || $('#acts > :hover, #acts > :focus-visible, .quick:hover')) return;
  if (!world.over) { tour.ready = 0; return; } tour.ready ||= t; // the next flight begins when the music swells
  if (world.swell || t - tour.ready > 1800) { tour.ready = 0; travel(order[(seat() + 1) % order.length], 'tour'); }
}, 150);

/* ---------- Hands ---------- */
/* Coming close enough to something opens it. Stepping back far enough leaves it */
let goal = null; // what the visitor was pointing at when they began to come closer
function zoom(by, x, y, button) {
  if (world.moving || body.classList.contains('arriving')) return false;
  const px = (x + 1) / 2 * innerWidth, py = (1 - y) / 2 * innerHeight, before = world.closeness, its = stations[now.s].items;
  if (before < 0.05 || by < 0) { const v = !now.item && its && x !== undefined && spots.map((o) => [Math.hypot(o.x - px, o.y - py) / o.r, o]).sort((a, b) => a[0] - b[0])[0]; goal = v && v[0] < 2.4 ? v[1].i : null; }
  const z = world.zoom(by, x, y);
  if (by < 0 && z <= -0.55 && up()) { leave(); return true; }
  if (by > 0 && !now.item) {
    if (its && x !== undefined && goal !== null && z > 0.3) { travel({ s: now.s, item: its[goal] }); return true; }
    if (!now.s && z > 0.7) { next(); return true; }
    if (button && its && before > 0.7) { travel({ s: now.s, item: its[0] }); return true; }
  }
  return false;
}
$('#in').onclick = () => zoom(0.4, undefined, undefined, true); $('#out').onclick = () => zoom(world.closeness > 0.1 ? -Math.min(0.5, world.closeness) : -0.6);
/* A click on open space goes on. During a flight it arrives sooner */
function tap() {
  if (!places.hidden) return list(false);
  if (world.moving) return world.hurry(); if (!body.classList.contains('arriving')) next();
}
function listen(canvas) {
  const down = new Map(); let start = null, wide = 0, turned = false; const at = (x, y) => [x / innerWidth * 2 - 1, 1 - y / innerHeight * 2], gap = () => { const [a, b] = [...down.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
  addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse') world.point(e); const p = down.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    if (down.size === 2) { const g = gap(), [a, b] = [...down.values()]; if (!turned && wide) turned = zoom(Math.log(g / wide) * 1.3, ...at((a.x + b.x) / 2, (a.y + b.y) / 2)); wide = g; return; }
    if (Math.hypot(p.x - start.x, p.y - start.y) > 8) start.moved = true; if (start.moved && !start.two) { world.drag(dx, dy, (e.timeStamp - (start.last ?? start.t)) / 1000); start.last = e.timeStamp; }
  }, { passive: true });
  addEventListener('pointerdown', (e) => { const on = nodes.contains(e.target); if (e.button || (e.target !== canvas && !on)) return; if (!down.size) { start = { x: e.clientX, y: e.clientY, t: e.timeStamp, on }; turned = false; } down.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (down.size === 2) { start.two = true; wide = gap(); } if (!on) try { canvas.setPointerCapture(e.pointerId); } catch { /* already gone */ } });
  addEventListener('pointerup', (e) => {
    if (!down.delete(e.pointerId) || down.size || start.two) return; const x = e.clientX - start.x, y = e.clientY - start.y, quick = e.timeStamp - start.t < 500;
    if (!start.moved) { if (!start.on) tap(); } else if (e.pointerType === 'touch' && quick && !(stations[now.s].stars && !now.item) && Math.abs(x) > 50 && Math.abs(x) > Math.abs(y) * 1.6 && !body.classList.contains('arriving')) (x < 0 ? next : prev)();
  });
  addEventListener('pointercancel', (e) => down.delete(e.pointerId));
  nodes.addEventListener('click', (e) => { if (e.detail && (start?.moved || start?.two)) { e.preventDefault(); e.stopPropagation(); } }, true); // a drag or a pinch that began on a name is not a choice
  let heard = 0, rest = false; addEventListener('wheel', (e) => { // one gesture opens one thing: what is left of the spin is ignored
    if (e.target.closest?.('#words, #places')) return; e.preventDefault(); const t = performance.now(); if (t - heard > 160) rest = false; heard = t; if (rest || world.moving) { rest = true; return; }
    const by = -Math.max(-120, Math.min(120, e.deltaY * (e.deltaMode ? 30 : 1))) * (e.ctrlKey ? 0.012 : 0.0028); rest = zoom(by, ...at(e.clientX, e.clientY));
  }, { passive: false });
}
/* A phone is a window: tilt it and the universe moves behind the glass. Only where that needs no permission */
if (matchMedia('(pointer: coarse)').matches && typeof DeviceOrientationEvent !== 'undefined' && !DeviceOrientationEvent.requestPermission && !calm.matches) { let g0 = null, b0 = 0; const hold = (v) => Math.max(-1, Math.min(1, v)); addEventListener('deviceorientation', (e) => { if (e.gamma === null || !world) return; if (g0 === null || Math.abs(e.gamma - g0) > 60) { g0 = e.gamma; b0 = e.beta; } g0 += (e.gamma - g0) * 0.01; b0 += (e.beta - b0) * 0.01; world.tilt(hold((e.gamma - g0) / 16) * 2, hold((e.beta - b0) / 16) * 2); }); }
addEventListener('keydown', (e) => {
  if (!world || e.metaKey || e.ctrlKey || e.altKey || e.target.closest?.('#words')) return;
  if (e.key === 'ArrowRight') next(); if (e.key === 'ArrowLeft') prev(); if (e.key === 'Escape' && !places.hidden) return list(false); if (['ArrowUp', 'Escape', 'Backspace'].includes(e.key)) leave(); if (e.key === '+' || e.key === '=') zoom(0.4, undefined, undefined, true); if (e.key === '-') $('#out').click(); if (e.key === 'ArrowDown' && !now.item && stations[now.s].items) travel({ s: now.s, item: stations[now.s].items[0] });
});
$('.name').addEventListener('click', (e) => { e.preventDefault(); travel({ s: 0, item: null }); });
addEventListener('popstate', () => { if (old() || location.hash === '#words') return; travel(here(), false); });

/* ---------- Begin ---------- */
if (world) {
  window.universe = world; world.hear(track); listen($('#space')); chart(); signs(); body.classList.add('ready');
  if (!intro) setTimeout(tell, 400);
  else { // before the beginning there is one point of light. The press that sets it off lets the music begin
    body.classList.add('arriving'); word.textContent = NAME; text.classList.add('in'); enter.hidden = false;
    let gone = false; const go = async () => { if (gone) return; gone = true; clearTimeout(late); removeEventListener('keydown', key); enter.hidden = true; text.classList.remove('in'); await world.enter(); body.classList.remove('arriving'); tell(); let off; try { off = sessionStorage.getItem('tour') === 'off'; } catch { /* private mode */ } if (!off) { roll(true); hold(4000); } }, key = (e) => { if (['Enter', ' ', 'ArrowRight'].includes(e.key)) { e.preventDefault(); go(); } }, late = setTimeout(go, 9000);
    enter.onclick = go; $('#space').addEventListener('pointerup', go, { once: true }); addEventListener('keydown', key);
  }
} else if ($('#words')) body.classList.add('plain'); // no WebGL: the words alone
else location.replace('/read/');
