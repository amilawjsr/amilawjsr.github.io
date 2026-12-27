/* The interface: a few words, a map, and names on the things you can enter. */
import { startWorld, calm } from './world.js';
import { startMusic } from './music.js';

const $ = (s) => document.querySelector(s), NAME = 'Amila Wijesooriya';
const { stations, items, moved } = JSON.parse($('#scenes').textContent), N = stations.length;
const home = Object.fromEntries(stations.flatMap((s, i) => (s.items ?? []).map((id) => [id, i])));

/* The address decides where to begin. Links from earlier versions of the site still work */
const OLD = ['work', 'projects', 'path', 'contact-old', 'governance', 'agents', 'context', 'platform', 'network'];
const old = () => location.pathname === '/' && OLD.includes(location.hash.slice(1)) && (location.replace(`/read/${location.hash}`), true);
const named = (h) => { h = h.replace(/^(how|grew|can)-/, ''); h = moved[h] ?? h; const s = stations.findIndex((p) => p.id === h); return s >= 0 ? { s, item: null } : items[h] ? { s: home[h], item: h } : null; };
const here = () => named(location.hash.slice(1)) ?? named(location.pathname.match(/^\/work\/([^/]+)/)?.[1] ?? '') ?? { s: 0, item: null };
const address = (v) => (v.item ? items[v.item].page ?? `/#${v.item}` : v.s ? `/#${stations[v.s].id}` : '/');
old();

const track = startMusic($('#sound'));
const text = $('#text'), word = $('#word'), line = $('#line'), acts = $('#acts'), more = $('#more'), nodes = $('#nodes'), back = $('#back'), enter = $('#enter'), map = $('#map ol'), body = document.body;
let now = here(), world = null; const intro = now.s === 0 && !now.item && !calm.matches;
try { world = startWorld($('#space'), { stations, items, first: now, intro, follow }); } catch (e) { console.warn(e); }

const make = (tag, attrs, inner = '') => { const e = Object.assign(document.createElement(tag), attrs); if (inner) e.textContent = inner; return e; };
const out = (href, label, key) => make('a', { href, target: '_blank', rel: 'noopener', className: key ? 'key' : '' }, label);

/* ---------- Words ---------- */
function tell() {
  document.documentElement.style.setProperty('--star', world.ink);
  const s = stations[now.s], it = items[now.item], list = [];
  word.textContent = it?.word ?? s.word; line.textContent = it ? it.line : s.line; back.hidden = !it; if (it) back.textContent = s.menu; more.hidden = true;
  if (it?.live) list.push(out(it.live, 'Try it', true));
  if (it) { const b = make('button', { type: 'button', ariaExpanded: 'false' }, 'Details'); b.onclick = () => { more.hidden = !more.hidden; b.ariaExpanded = String(!more.hidden); }; list.push(b); more.replaceChildren(make('p', {}, it.more), ...(it.meta ? [make('small', {}, it.meta)] : [])); }
  if (it?.source) list.push(out(it.source, 'Source'));
  if (s.start && !it) { const b = make('button', { type: 'button', className: 'key' }, s.start); b.onclick = next; list.push(b); }
  if (!it) (s.links ?? []).forEach(([n, href], i) => list.push(make('a', { href, className: i ? '' : 'key' }, n)));
  acts.replaceChildren(...list);
  const things = it ? (it.flow ?? []).flat().map((n) => make('div', {})).map((e, i) => { e.append(make('span', {}, it.flow.flat()[i].word)); return e; }) : (s.items ?? []).map((id) => { const e = make('button', { type: 'button' }); e.append(make('span', {}, items[id].word)); e.onclick = () => travel({ s: now.s, item: id }); return e; });
  things.forEach((e, i) => { e.onpointerenter = e.onfocus = () => world.hover(i); e.onpointerleave = e.onblur = () => world.hover(-1); }); nodes.replaceChildren(...things);
  void text.offsetWidth; text.classList.add('in');
}
/* Called for every frame with the place of each tile on the screen */
function follow(list, still) {
  nodes?.classList.toggle('on', still && nodes.children.length > 0 && text.classList.contains('in'));
  if (nodes?.children.length === list.length) for (const v of list) { const d = v.r * 2, e = nodes.children[v.i]; e.style.cssText = `width:${d.toFixed(1)}px;height:${d.toFixed(1)}px;transform:translate(${(v.x - v.r).toFixed(1)}px,${(v.y - v.r).toFixed(1)}px)`; }
}

/* ---------- The map ---------- */
map.replaceChildren(...stations.map((s, i) => { const li = make('li', {}), a = make('a', { href: i ? `/#${s.id}` : '/', title: s.menu }, s.menu); a.onclick = (e) => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); travel({ s: i, item: null }); }; li.append(a); return li; }));
const chart = () => [...map.children].forEach((li, i) => { if (i === now.s) li.firstChild.setAttribute('aria-current', 'location'); else li.firstChild.removeAttribute('aria-current'); });
const beside = (d) => { const list = stations[now.s].items; if (!now.item) return { s: (now.s + d + N) % N, item: null }; const k = list.indexOf(now.item) + d; return { s: now.s, item: list[(k + list.length) % list.length] }; };
const next = () => travel(beside(1)), prev = () => travel(beside(-1)), leave = () => now.item && travel({ s: now.s, item: null });
$('#next').onclick = next; $('#prev').onclick = prev; back.onclick = leave;
let trip = 0;
async function travel(to, push = true) {
  if (!world || (to.s === now.s && to.item === now.item) || body.classList.contains('arriving')) return;
  const mine = ++trip; now = to; text.classList.remove('in'); nodes.classList.remove('on'); chart(); world.hover(-1);
  if (push) try { history.pushState(null, '', address(to)); } catch { /* inside a preview frame */ }
  const it = items[to.item]; document.title = it ? `${it.word} | ${NAME}` : to.s ? `${stations[to.s].word} | ${NAME}` : NAME;
  const there = world.go(to); setTimeout(() => { if (!text.classList.contains('in')) nodes.replaceChildren(); }, 320);
  await Promise.race([there, new Promise((r) => setTimeout(r, calm.matches ? 0 : 60000))]); if (mine === trip) tell();
}

/* ---------- Hands ---------- */
function listen(canvas) {
  let last = null; addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') world.point(e); if (last && e.pointerId === last.id) { world.drag(e.clientX - last.x, e.clientY - last.y); last.x = e.clientX; last.y = e.clientY; } }, { passive: true });
  canvas.addEventListener('pointerdown', (e) => { if (e.button) return; last = { x: e.clientX, y: e.clientY, id: e.pointerId }; canvas.setPointerCapture(e.pointerId); });
  for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, () => { last = null; });
  let calmUntil = 0; canvas.addEventListener('wheel', (e) => { e.preventDefault(); const t = performance.now(); if (t < calmUntil || Math.abs(e.deltaY) < 12 || world.moving) { calmUntil = Math.max(calmUntil, t + 160); return; } calmUntil = t + 1200; (e.deltaY > 0 ? next : prev)(); }, { passive: false });
}
addEventListener('keydown', (e) => {
  if (!world || e.metaKey || e.ctrlKey || e.altKey || e.target.closest?.('#words')) return;
  if (e.key === 'ArrowRight') next(); if (e.key === 'ArrowLeft') prev(); if (e.key === 'ArrowUp' || e.key === 'Escape') leave(); if (e.key === 'ArrowDown' && !now.item && stations[now.s].items) travel({ s: now.s, item: stations[now.s].items[0] });
});
$('.name').addEventListener('click', (e) => { e.preventDefault(); travel({ s: 0, item: null }); });
addEventListener('popstate', () => { if (old() || location.hash === '#words') return; travel(here(), false); });

/* ---------- Begin ---------- */
if (world) {
  window.universe = world; world.hear(track); listen($('#space')); chart(); body.classList.add('ready');
  if (!intro) setTimeout(tell, 400);
  else { // before the beginning there is one point of light. The press that sets it off lets the music begin
    body.classList.add('arriving'); word.textContent = NAME; text.classList.add('in'); enter.hidden = false;
    let gone = false; const go = async () => { if (gone) return; gone = true; clearTimeout(late); removeEventListener('keydown', key); enter.hidden = true; text.classList.remove('in'); await world.enter(); body.classList.remove('arriving'); tell(); }, key = (e) => { if (['Enter', ' ', 'ArrowRight'].includes(e.key)) { e.preventDefault(); go(); } }, late = setTimeout(go, 9000);
    enter.onclick = go; $('#space').addEventListener('pointerup', go, { once: true }); addEventListener('keydown', key);
  }
} else if ($('#words')) body.classList.add('plain'); // no WebGL: the words alone
else location.replace('/read/');
