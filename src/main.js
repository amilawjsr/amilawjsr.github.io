import { startStack } from './stack.js';

/* Colour themes, named after gemstones found in Sri Lanka */
const GEMS = ['sapphire', 'padparadscha', 'moonstone'];
const root = document.documentElement, button = document.getElementById('gem');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const meta = document.querySelector('meta[name=theme-color]');
function paint() {
  const gem = root.dataset.gem;
  meta.content = getComputedStyle(root).getPropertyValue('--sea').trim();
  button.title = `Colour theme: ${gem}`;
  button.setAttribute('aria-label', `Colour theme: ${gem}. Change it`);
  dispatchEvent(new Event('gem'));
}
button.addEventListener('click', () => {
  const next = GEMS[(GEMS.indexOf(root.dataset.gem) + 1) % GEMS.length];
  try { localStorage.setItem('gem', next); } catch { /* private mode */ }
  const swap = () => { root.dataset.gem = next; paint(); };
  if (!document.startViewTransition || calm.matches) return swap();
  const b = button.getBoundingClientRect(), x = b.x + b.width / 2, y = b.y + b.height / 2;
  root.classList.add('swapping');
  const vt = document.startViewTransition(swap);
  vt.ready.then(() => root.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${Math.hypot(innerWidth, innerHeight)}px at ${x}px ${y}px)`] }, { duration: 700, easing: 'cubic-bezier(.7,0,.2,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
  vt.finished.finally(() => root.classList.remove('swapping'));
});
paint();

const stage = document.getElementById('stage');
if (stage && !startStack(stage, document.getElementById('stack'), stage.querySelector('.tags'))) stage.classList.add('flat');

/* Diagrams only animate while they are on screen */
const watch = new IntersectionObserver((list) => list.forEach((e) => e.target.classList.toggle('on', e.isIntersecting)));
document.querySelectorAll('.flow').forEach((f) => watch.observe(f));

/* Background music: off until asked for, then remembered. Nothing downloads before the first play. */
const sound = document.getElementById('sound'), track = new Audio();
const recall = (store, key) => { try { return store.getItem(key); } catch { return null; } };
const keep = (store, key, value) => { try { store.setItem(key, value); } catch { /* private mode */ } };
let wanted = recall(localStorage, 'music') === 'on', begun = false;
track.preload = 'none'; track.loop = true; track.volume = 0.55; track.src = sound.dataset.src;
const show = () => {
  const on = !track.paused;
  sound.setAttribute('aria-pressed', on);
  sound.setAttribute('aria-label', `Background music: ${sound.dataset.title}`);
  sound.title = `${on ? 'Pause' : 'Play'} music: ${sound.dataset.title}`;
};
function play() {
  if (!begun) { // carry on from where the previous page stopped
    begun = true;
    const at = Number(recall(sessionStorage, 'music-at')) || 0;
    if (at) track.addEventListener('loadedmetadata', () => { track.currentTime = at; }, { once: true });
  }
  return track.play();
}
const GESTURES = ['click', 'keydown'];
const resume = (e) => { if (sound.contains(e.target)) return; disarm(); if (wanted) play().catch(arm); };
const arm = () => GESTURES.forEach((g) => addEventListener(g, resume));
const disarm = () => GESTURES.forEach((g) => removeEventListener(g, resume));
sound.addEventListener('click', () => {
  disarm();
  wanted = track.paused;
  keep(localStorage, 'music', wanted ? 'on' : 'off');
  if (wanted) play().catch(show); else track.pause();
});
['play', 'pause', 'error'].forEach((n) => track.addEventListener(n, show));
addEventListener('pagehide', () => { if (begun) keep(sessionStorage, 'music-at', track.currentTime); });
document.addEventListener('visibilitychange', () => {
  if (document.hidden) track.pause(); else if (wanted) play().catch(arm);
});
show(); sound.hidden = false;
if (wanted) play().catch(arm); // browsers may insist on a tap first
