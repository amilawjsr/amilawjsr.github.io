// Draw replay: every lottery of a night, one at a time, like a story
import { GAMES, DRAWS, JACKPOTS, EXTRA } from './data.js';
import { $, $$, calm, money, nice, parts, pal, logo, gname, base, balls, byJackpot, plate } from './util.js';
const box = $('#replay'), order = byJackpot(GAMES, JACKPOTS), HOLD = 5200; let at = 0, d, timer, t0, left, paused, list;
const ico = (p) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg>`;
function open(day, only) {
  d = day; list = only ? [only] : order; at = 0; paused = calm;
  box.innerHTML = `<div class="rbars">${list.map(() => '<i><b></b></i>').join('')}</div><header><p>${only ? '' : 'All nine draws, '}<b>${nice(d)}</b></p><button class="tool" data-a="pause">${ico('')}</button><button class="tool" data-a="close" aria-label="Close">${ico('M6 6l12 12M18 6L6 18')}</button></header><div class="rstage" aria-live="polite"></div><footer><button class="btn glass" data-a="prev">${ico('M19 12H5m6-6-6 6 6 6')} <span>Back</span></button><button class="btn gold" data-a="next"><span>Next</span> ${ico('M5 12h14m-6-6 6 6-6 6')}</button></footer>`;
  box.showModal(); document.documentElement.style.overflow = 'hidden'; show(); $('[data-a=next]', box).focus();
}
function show() {
  clearTimeout(timer); const end = at >= list.length, st = $('.rstage', box);
  $$('.rbars i', box).forEach((b, i) => { b.className = i < at ? 'done' : i === at ? 'now' : ''; });
  $('[data-a=prev]', box).disabled = !at; $('[data-a=next] span', box).textContent = end ? 'Watch again' : at === list.length - 1 ? 'See all' : 'Next'; $('[data-a=pause]', box).hidden = end;
  if (end) { box.style.cssText = '--c1:#8b1424;--c2:#3d060d;--cg:#eba91c'; st.className = 'rstage all'; st.innerHTML = `<h2>${list.length > 1 ? 'That was the night' : gname(list[0])}</h2><ul>${list.map((g) => { const x = DRAWS[g.id].find((q) => q.d === d); return `<li>${plate(g)}<span><b>${gname(g)}</b><small>Draw ${x.n}</small></span>${balls(x)}</li>`; }).join('')}</ul><a class="btn gold" href="${base}check/">Check my ticket</a>`; return; }
  const g = list[at], x = DRAWS[g.id].find((q) => q.d === d), e = EXTRA[g.id]?.d === d ? EXTRA[g.id] : null; box.style.cssText = pal(g); st.className = 'rstage';
  st.innerHTML = `<div class="rlogo">${logo(g, true)}</div><h2>${gname(g)} <small>draw ${x.n}</small></h2><div class="rballs">${parts(x).map(([c, v], i) => `<b class="ball ${c}" style="--i:${i}">${v}</b>`).join('')}</div>${e ? `<div class="rx" style="--i:${parts(x).length}"><span>${e.name}, for ${money(e.prize)}</span><b>${[...e.digits].map((c) => `<i>${c}</i>`).join('')}</b></div>` : ''}${d === DRAWS.kapruka[0].d ? `<p class="rnext">Next jackpot <strong>${money(JACKPOTS[g.id])}</strong></p>` : ''}`;
  left = HOLD; run();
}
function run() { clearTimeout(timer); box.classList.toggle('paused', paused); const b = $('[data-a=pause]', box); b.setAttribute('aria-label', paused ? 'Play' : 'Pause'); $('path', b).setAttribute('d', paused ? 'M7 4.5v15l12-7.5z' : 'M8 5v14M16 5v14'); if (paused || at >= list.length) return; t0 = performance.now(); timer = setTimeout(() => go(1), left); }
function go(k) { if (at >= list.length && k > 0) at = 0; else at = Math.max(0, Math.min(list.length, at + k)); show(); }
const pause = () => { if (at >= list.length) return; if (!paused) left -= performance.now() - t0; paused = !paused; run(); };
box.onclick = (e) => { const a = e.target.closest('[data-a]')?.dataset.a; if (a === 'next') go(1); else if (a === 'prev') go(-1); else if (a === 'pause') pause(); else if (a === 'close') box.close(); };
box.onkeydown = (e) => { if (e.key === 'ArrowRight') { if (at < list.length) go(1); } else if (e.key === 'ArrowLeft') go(-1); };
box.onclose = () => { clearTimeout(timer); document.documentElement.style.overflow = ''; box.replaceChildren(); };
document.addEventListener('click', (e) => { const b = e.target.closest('[data-replay]'); if (!b) return; const v = b.dataset.replay; open(v === 'night' ? document.body.dataset.night : DRAWS.kapruka[0].d, GAMES.find((g) => g.id === v)); });
