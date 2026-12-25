/* The page in words. The same particles live behind it and change with each section. */
import { startSpace } from './engine.js';
import { startMusic } from './music.js';

const track = startMusic(document.getElementById('sound'));
const sections = [...document.querySelectorAll('[data-world]')];
let space = null, want = sections[0].dataset.world;
try { space = startSpace(document.getElementById('space'), { track, first: want, quiet: 0.8 }); } catch (e) { console.warn(e); }
if (space) {
  document.body.classList.add('ready'); space.begin();
  addEventListener('pointermove', space.point, { passive: true });
  const look = new IntersectionObserver((list) => list.forEach((e) => { if (e.isIntersecting) want = e.target.dataset.world; }), { rootMargin: '-45% 0px -45% 0px' });
  sections.forEach((s) => look.observe(s));
  setInterval(() => { if (want !== space.at && !document.hidden) space.travel(want); }, 300);
  // Resting on a piece of work shows its artwork
  let rest;
  document.querySelectorAll('[data-art]').forEach((a) => {
    const on = () => { clearTimeout(rest); rest = setTimeout(() => { want = a.dataset.art; }, 260); };
    a.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && on()); a.addEventListener('focus', on);
  });
}
