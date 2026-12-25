/* The journey. Click to travel, hold to bend space, go closer to enter a world and see what is inside. */
import { startSpace, calm } from './engine.js';
import { startMusic } from './music.js';

const $ = (s) => document.querySelector(s);
const WORLDS = JSON.parse($('#scenes').textContent);
const ALL = WORLDS.flatMap((w, i) => [{ ...w, w: i, c: -1 }, ...(w.inside ?? []).map((a, c) => ({ ...a, w: i, c }))]);
const find = (id) => ALL.find((p) => p.id === id);
const place = (w, c = -1) => { w = (w + WORLDS.length) % WORLDS.length; return find(c < 0 ? WORLDS[w].id : WORLDS[w].inside[c].id); };

/* The address decides where to begin. Links to the old page still work */
const OLD = ['work', 'projects', 'path', 'contact', 'governance', 'agents', 'context', 'platform', 'network'];
const old = () => location.pathname === '/' && OLD.includes(location.hash.slice(1)) && (location.replace(`/read/${location.hash}`), true);
const here = () => find(location.pathname.match(/^\/work\/([^/]+)/)?.[1] ?? location.hash.slice(1)) ?? ALL[0];
const address = (p) => (p.page ? p.page : p === ALL[0] ? '/' : `/#${p.id}`);
old();

const track = startMusic($('#sound'));
let now = here(), space = null;
try { space = startSpace($('#space'), { track, first: now.id, intro: now === ALL[0] }); } catch (e) { console.warn(e); }

/* ---------- Words, as few as possible ---------- */
const text = $('#text'), word = $('#word'), line = $('#line'), acts = $('#acts'), stars = $('#stars'), sheet = $('#sheet'), body = $('#sheet-body');
const make = (tag, attrs, inner = '') => { const e = Object.assign(document.createElement(tag), attrs); e.textContent = inner; return e; };
function tell() {
  const p = now;
  word.replaceChildren(...[...p.word].map((c, k) => { const e = make('span', {}, c === ' ' ? '\u00a0' : c); e.style.setProperty('--i', k); return e; }));
  word.setAttribute('aria-label', p.word); line.textContent = p.line ?? ''; line.classList.toggle('title', p.c >= 0);
  const list = [];
  if (p.inside) { const b = make('button', { type: 'button' }, 'Go closer'); b.onclick = () => travel(place(p.w, 0)); list.push(b); }
  if (p.live) list.push(make('a', { href: p.live, target: '_blank', rel: 'noopener' }, 'Try it'));
  if (p.source) list.push(make('a', { href: p.source, target: '_blank', rel: 'noopener', className: p.live ? 'plain' : '' }, 'Source'));
  if (p.sheet) { const b = make('button', { type: 'button' }, 'In words'); b.onclick = () => open(p); list.push(b); }
  (p.links ?? []).forEach(([n, href]) => list.push(make('a', { href }, n)));
  acts.replaceChildren(...list);
  void text.offsetWidth; text.classList.add('in');
}
const ARROW = { next: 'M5 12h14M13 6l6 6-6 6', out: 'M12 19V5M6 11l6-6 6 6' };
function chart() { // the dots: nine worlds, or what is inside the one you entered
  const deep = now.c >= 0, list = deep ? WORLDS[now.w].inside.map((_, c) => place(now.w, c)) : WORLDS.map((_, w) => place(w));
  const arrow = (kind, label, to) => { const b = make('button', { type: 'button', ariaLabel: label, title: label }); b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ARROW[kind]}"/></svg>`; b.onclick = to; return b; };
  stars.replaceChildren(...(deep ? [arrow('out', `Back out to ${WORLDS[now.w].word}`, out)] : []), ...list.map((p) => {
    const a = make('a', { href: address(p), title: p.word, ariaLabel: p.line && deep ? `${p.word}: ${p.line}` : p.word }); if (p === now) a.setAttribute('aria-current', 'step');
    a.onclick = (e) => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); travel(p); }; return a;
  }), arrow('next', 'Travel on', next));
  stars.classList.toggle('deep', deep);
}
const after = (p, d = 1) => { const inside = WORLDS[p.w].inside; if (p.c < 0) return place(p.w + d); const c = p.c + d; return c < 0 ? place(p.w) : c >= inside.length ? place(p.w + 1) : place(p.w, c); };
const next = () => travel(after(now)), back = () => travel(after(now, -1)), out = () => now.c >= 0 && travel(place(now.w));
async function travel(p, push = true) {
  if (p === now || !(await space.travel(p.id, tell, p.w === now.w ? 1 : p.w - now.w))) return;
  now = p; text.classList.remove('in'); chart();
  if (push) try { history.pushState(null, '', address(p)); } catch { /* inside a preview frame */ }
  document.title = p.c < 0 ? (p.w ? `${p.word} | Amila Wijesooriya` : 'Amila Wijesooriya') : `${p.word}, ${p.line} | Amila Wijesooriya`;
  setTimeout(() => { if (p === now) { space.load(after(p).id); if (p.inside) setTimeout(() => p === now && space.load(place(p.w, 0).id), 900); } }, calm.matches ? 1500 : 3600);
}

/* ---------- The sheet: words, only when asked for ---------- */
const own = body.children.length ? [...body.children] : null, start = now;
function open(p) {
  const show = (nodes) => { body.replaceChildren(...nodes); if (!sheet.open) sheet.showModal(); sheet.scrollTop = 0; };
  if (own && p === start) return show(own);
  const t = document.getElementById(`for-${p.id}`);
  if (t) return show([t.content.cloneNode(true)]);
  fetch(p.page).then((r) => { if (!r.ok) throw r; return r.text(); }).then((h) => show([...new DOMParser().parseFromString(h, 'text/html').querySelector('#sheet-body').children])).catch(() => { location.href = p.page; });
}
$('#close').onclick = () => sheet.close();
sheet.addEventListener('click', (e) => e.target === sheet && sheet.close());

/* ---------- Hands ---------- */
function listen(canvas) {
  let down = null, held = false;
  canvas.addEventListener('pointermove', space.point);
  canvas.addEventListener('pointerdown', (e) => { if (e.button) return; space.point(e); if (e.pointerType !== 'mouse') space.jump(); down = { x: e.clientX, y: e.clientY }; held = false; canvas.setPointerCapture(e.pointerId); down.h = setTimeout(() => { held = true; space.hold(true); }, 260); });
  const lift = (e) => {
    if (!down) return; clearTimeout(down.h); space.hold(false);
    const dx = e.clientX - down.x, dy = e.clientY - down.y; down = null;
    if (e.type === 'pointercancel' || held) return;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 48) return next();
    if (Math.abs(dx) > Math.abs(dy)) return dx < 0 ? next() : back();
    if (dy < 0 && now.inside) travel(place(now.w, 0)); else if (dy > 0) out();
  };
  canvas.addEventListener('pointerup', lift); canvas.addEventListener('pointercancel', lift);
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
}
addEventListener('keydown', (e) => {
  if (!space || sheet.open || e.metaKey || e.ctrlKey || e.altKey) return;
  const control = e.target.closest?.('a, button'), k = e.key;
  if (k === 'ArrowRight' || (!control && (k === ' ' || k === 'Enter'))) { e.preventDefault(); next(); }
  if (k === 'ArrowLeft') back();
  if (k === 'ArrowDown' && now.inside) travel(place(now.w, 0));
  if (k === 'ArrowUp' || k === 'Escape') out();
});
$('.name').addEventListener('click', (e) => { e.preventDefault(); travel(ALL[0]); });
addEventListener('popstate', () => { if (old()) return; if (sheet.open) sheet.close(); space?.settle(); travel(here(), false); });

/* ---------- Begin ---------- */
if (space) {
  listen($('#space')); chart();
  document.body.classList.add('ready');
  space.begin(tell).then(() => setTimeout(() => space.load(after(now).id), 5000));
} else if (now.page) document.body.classList.add('plain'); // no WebGL: the words alone
else location.replace('/read/');
