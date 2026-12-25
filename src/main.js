import { startStack } from './stack.js';
import { startMusic } from './music.js';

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

startMusic(document.getElementById('sound'));
