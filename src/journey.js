/* The journey. Click to travel, hold to bend space, go closer to see inside, and touch the glowing heart to see everything at once. */
import { startSpace, calm } from './engine.js';
import { startMusic } from './music.js';

const $ = (s) => document.querySelector(s);
const ALL = JSON.parse($('#scenes').textContent), find = (id) => ALL.find((p) => p.id === id);

/* The address decides where to begin. Links to the old page still work */
const OLD = ['work', 'projects', 'path', 'contact', 'governance', 'agents', 'context', 'platform', 'network'];
const old = () => location.pathname === '/' && OLD.includes(location.hash.slice(1)) && (location.replace(`/read/${location.hash}`), true);
const here = () => find(location.hash.slice(1)) ?? find(location.pathname.match(/^\/work\/([^/]+)/)?.[1]) ?? ALL[0];
const address = (p) => (p.page ? p.page : p === ALL[0] ? '/' : `/#${p.id}`);
old();

const track = startMusic($('#sound'));
let heart = null; const locate = () => { const b = $('#orb').getBoundingClientRect(); heart = b.width ? { x: b.x + b.width / 2, y: b.y + b.height / 2, r: b.width / 2 } : null; };
locate(); addEventListener('resize', locate); addEventListener('load', locate);
let now = here(), space = null, came = null, left = ALL[0]; // came: the picture a visitor stepped through. left: where they were before the heart
try { space = startSpace($('#space'), { track, first: now.id, intro: now === ALL[0], graphs: Object.fromEntries(ALL.filter((p) => p.graph).map((p) => [p.id, p.graph])), each: follow, orb: () => heart }); } catch (e) { console.warn(e); }

/* ---------- Words, as few as possible ---------- */
const text = $('#text'), word = $('#word'), line = $('#line'), acts = $('#acts'), stars = $('#stars'), nodes = $('#nodes'), orb = $('#orb');
const make = (tag, attrs, inner = '') => { const e = Object.assign(document.createElement(tag), attrs); e.textContent = inner; return e; };
function tell() {
  const p = now; let k = 0;
  word.replaceChildren(...p.word.split(' ').flatMap((w, i) => { const b = make('b', {}); b.append(...[...w].map((c) => { const e = make('span', {}, c); e.style.setProperty('--i', k++); return e; })); return i ? [' ', b] : [b]; }));
  word.setAttribute('aria-label', p.word); line.textContent = p.line ?? '';
  const list = [];
  if (p.live) list.push(make('a', { href: p.live, target: '_blank', rel: 'noopener' }, 'Try it'));
  if (p.more) { const b = make('button', { type: 'button' }, p.more[0]); b.onclick = () => travel(find(p.more[1])); list.push(b); }
  if (p.source) list.push(make('a', { href: p.source, target: '_blank', rel: 'noopener', className: p.live ? 'plain' : '' }, 'Source'));
  (p.links ?? []).forEach(([n, href]) => list.push(make('a', { href }, n)));
  acts.replaceChildren(...list); signs();
  void text.offsetWidth; text.classList.add('in');
}

/* ---------- The signs inside a picture ---------- */
let hover = -1, begun = 0;
function signs() {
  const g = now.graph; hover = -1; begun = 0; nodes.classList.toggle('walk', g?.kind === 'flow' && !calm.matches);
  nodes.replaceChildren(...(g?.nodes ?? []).map((v, i) => {
    const e = make(v.to ? 'button' : 'div', v.to ? { type: 'button' } : {}); if (v.word) e.append(make('span', {}, v.word));
    if (v.to) { const p = find(v.to); if (!v.word) e.ariaLabel = p.word; e.onclick = () => { came = [p.id, now]; travel(p); }; }
    e.onpointerenter = e.onfocus = () => { hover = i; }; e.onpointerleave = e.onblur = () => { hover = -1; }; return e;
  }));
}
/* Called for every frame: keeps the names beside their signs, and walks the light through a flow */
function follow(at, go, t) {
  const g = now.graph, ok = at && g && nodes.children.length === at.length && space?.at === now.id;
  nodes?.classList.toggle('on', !!ok && go > 0.6); if (!ok || go < 0.5) return [];
  begun ||= t; let on = hover < 0 ? [] : [hover];
  if (g.kind === 'flow' && hover < 0) { const last = Math.max(...g.nodes.map((v) => v.s)), s = Math.floor((t - begun) / 1.7) % (last + 1); on = g.nodes.flatMap((v, i) => (v.s === s ? [i] : [])); }
  at.forEach((v, i) => { const e = nodes.children[i], d = Math.max(44, v.r * 3); e.style.cssText = `width:${d}px;height:${d}px;transform:translate(${(v.x - d / 2).toFixed(1)}px,${(v.y - d / 2).toFixed(1)}px)`; e.classList.toggle('lit', on.includes(i)); });
  return on;
}

const ARROW = { next: 'M5 12h14M13 6l6 6-6 6', out: 'M12 19V5M6 11l6-6 6 6' };
const up = () => (came?.[0] === now.id ? came[1] : now.id === 'within' ? left : find(now.up));
function chart() { // the dots: the places beside this one
  const arrow = (kind, label, to) => { const b = make('button', { type: 'button', ariaLabel: label, title: label }); b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ARROW[kind]}"/></svg>`; b.onclick = to; return b; };
  stars.replaceChildren(...(up() ? [arrow('out', `Back out to ${up().word}`, out)] : []), ...(now.beside ?? []).map(find).map((p) => {
    const a = make('a', { href: address(p), title: p.word, ariaLabel: p.line && p.deep ? `${p.word}: ${p.line}` : p.word }); if (p === now) a.setAttribute('aria-current', 'step');
    a.onclick = (e) => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); travel(p); }; return a;
  }), arrow('next', 'Travel on', next));
  stars.classList.toggle('deep', !!now.deep); orb.setAttribute('aria-pressed', !!now.self);
}
const next = () => travel(find(now.next)), back = () => travel(find(now.prev)), out = () => up() && travel(up());
const order = (p) => ALL.indexOf(p);
async function travel(p, push = true) {
  if (p === now || !(await space.travel(p.id, tell, Math.sign(order(p) - order(now))))) return;
  if (p.self && !now.self) left = now; if (came && p.id !== came[0] && !p.id.startsWith('how-')) came = null;
  now = p; text.classList.remove('in'); nodes.classList.remove('on'); nodes.replaceChildren(); chart();
  if (push) try { history.pushState(null, '', address(p)); } catch { /* inside a preview frame */ }
  document.title = p === ALL[0] ? 'Amila Wijesooriya' : `${p.word}${p.deep && p.line ? `, ${p.line}` : ''} | Amila Wijesooriya`;
  setTimeout(() => { if (p === now) { space.load(p.next); if (p.down) setTimeout(() => p === now && space.load(p.down), 900); } }, calm.matches ? 1500 : 3600);
}
orb.onclick = () => { locate(); if (heart) space.burst(heart.x, heart.y); travel(now.id === 'within' ? left : find('within')); };

/* ---------- Hands ---------- */
function listen(canvas) {
  let down = null, held = false;
  addEventListener('pointermove', space.point, { passive: true });
  canvas.addEventListener('pointerdown', (e) => { if (e.button) return; space.point(e); if (e.pointerType !== 'mouse') space.jump(); down = { x: e.clientX, y: e.clientY }; held = false; canvas.setPointerCapture(e.pointerId); down.h = setTimeout(() => { held = true; space.hold(true); }, 260); });
  const lift = (e) => {
    if (!down) return; clearTimeout(down.h); space.hold(false);
    const dx = e.clientX - down.x, dy = e.clientY - down.y; down = null;
    if (e.type === 'pointercancel' || held) return;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 48) return next();
    if (Math.abs(dx) > Math.abs(dy)) return dx < 0 ? next() : back();
    if (dy < 0 && now.down) travel(find(now.down)); else if (dy > 0) out();
  };
  canvas.addEventListener('pointerup', lift); canvas.addEventListener('pointercancel', lift);
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
}
addEventListener('keydown', (e) => {
  if (!space || e.metaKey || e.ctrlKey || e.altKey || e.target.closest?.('#words')) return;
  const control = e.target.closest?.('a, button'), k = e.key;
  if (k === 'ArrowRight' || (!control && (k === ' ' || k === 'Enter'))) { e.preventDefault(); next(); }
  if (k === 'ArrowLeft') back();
  if (k === 'ArrowDown' && now.down) travel(find(now.down));
  if (k === 'ArrowUp' || k === 'Escape') out();
});
$('.name').addEventListener('click', (e) => { e.preventDefault(); travel(ALL[0]); });
addEventListener('popstate', () => { if (old() || location.hash === '#words') return; space?.settle(); travel(here(), false); });

/* ---------- Begin ---------- */
if (space) {
  listen($('#space')); chart();
  document.body.classList.add('ready');
  if (now === ALL[0] && !calm.matches) track.held.then((held) => { // one touch begins the music and the universe together
    if (!held || text.classList.contains('in')) return;
    space.dark(true); line.textContent = now.line; document.body.classList.add('dark'); text.classList.add('in');
    const EVENTS = ['pointerup', 'keydown'], start = () => { EVENTS.forEach((n) => removeEventListener(n, start, true)); clearTimeout(late); document.body.classList.remove('dark'); text.classList.remove('in'); space.dark(false); }, late = setTimeout(start, 12000);
    EVENTS.forEach((n) => addEventListener(n, start, true));
  });
  space.begin(tell).then(() => setTimeout(() => space.load(now.next), 5000));
} else if ($('#words')) document.body.classList.add('plain'); // no WebGL: the words alone
else location.replace('/read/');
