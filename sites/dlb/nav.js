// Menus, search, phone sheet, section tracking
import { GAMES, DRAWS, JACKPOTS, PAGES, DISTRICTS } from './data.js';
import { $, $$, root, money, nice, balls, tone, gname, plate } from './util.js';

for (const m of $$('.mi.has')) { const b = $('button', m); const set = (on) => { m.classList.toggle('open', on); b.setAttribute('aria-expanded', on); };
  b.onclick = () => { const on = !m.classList.contains('open'); for (const o of $$('.mi.open')) { o.classList.remove('open'); $('button', o).setAttribute('aria-expanded', false); } set(on); };
  m.addEventListener('focusout', (e) => { if (!m.contains(e.relatedTarget)) set(false); }); m.addEventListener('keydown', (e) => { if (e.key === 'Escape') { set(false); b.focus(); } }); }
document.addEventListener('click', (e) => { if (!e.target.closest('.mi')) for (const o of $$('.mi.open')) { o.classList.remove('open'); $('button', o).setAttribute('aria-expanded', false); } });

const sheet = $('#sheet'); $('#menu').onclick = () => sheet.showModal(); sheet.onclick = (e) => { if (e.target === sheet || e.target.closest('a')) sheet.close(); };

/* section tracking */
const links = $$('.sub a[href^="#"]');
if (links.length) { const secs = links.map((a) => $(a.hash)); const mark = () => { let k = -1; secs.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * .38) k = i; }); if (scrollY + innerHeight > document.documentElement.scrollHeight - 80) k = secs.length - 1; links.forEach((a, i) => { const on = i === k; if (on && !a.classList.contains('on')) a.parentNode.scrollTo({ left: a.offsetLeft - 80, behavior: 'smooth' }); a.classList.toggle('on', on); }); }; let q = 0; addEventListener('scroll', () => { if (!q) q = requestAnimationFrame(() => { q = 0; mark(); }); }, { passive: true }); mark(); }
const here = $('.sub.games [aria-current]'); if (here) here.parentNode.scrollLeft = here.offsetLeft - here.parentNode.clientWidth / 2 + 60;

/* search */
const pal = $('#palette'), q = $('#q'), hits = $('#hits'), base = $('.brand').getAttribute('href');
const all = GAMES.flatMap((g) => DRAWS[g.id].map((x) => ({ g, x })));
const MON = /^(\d{1,2})(?:st|nd|rd|th)?(?:\s*(?:dec\w*|\/12|-12))?$/i, clean = (s) => s.toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}\p{M} ]/gu, '');
const row = (href, a, b, c = '', g) => { const l = document.createElement('li'); l.innerHTML = `<a href="${base}${href}" tabindex="-1" class="${g ? 'hasp' : ''}">${g ? plate(g) : ''}<b></b><small></small>${c}</a>`; $('b', l).textContent = a; $('small', l).textContent = b; return l; };
function search() {
  const raw = q.value.trim(), w = clean(raw), out = [];
  if (!w) { for (const g of GAMES.slice(0, 4)) out.push(row(`results/?game=${g.id}`, `${gname(g)} results`, nice(DRAWS[g.id][0].d), balls(DRAWS[g.id][0]), g)); for (const p of PAGES.slice(1, 5)) out.push(row(p[2], p[0], p[1])); } else {
    const words = w.split(/\s+/), num = words.find((x) => /^\d{2,4}$/.test(x)), games = GAMES.filter((g) => [g.name, g.si, g.ta, g.name.replace(/ /g, '')].some((n) => words.filter((x) => !/^\d|^dec|^result|^prize|^check|^jackpot/.test(x)).join(' ') && clean(n).includes(words.filter((x) => !/^\d|^dec|^result|^prize|^check|^jackpot/.test(x)).join(' ')))), dated = raw.match(/(\d{1,2})(?:st|nd|rd|th)?\s*(?:dec|\/12)/i) || (MON.test(raw) ? raw.match(/\d{1,2}/) : null);
    if (num) for (const { g, x } of all.filter((e) => String(e.x.n) === num && (!games.length || games.includes(e.g)))) out.push(row(`results/?game=${g.id}&date=${x.d}`, `${gname(g)} ${x.n}`, nice(x.d), balls(x), g));
    const day = dated && String(dated[1] ?? dated[0]).padStart(2, '0'), iso = day && `2026-12-${day}`;
    if (iso && all.some((e) => e.x.d === iso)) { if (!games.length) out.push(row(`results/?date=${iso}`, `Results, ${nice(iso)}`, 'All nine lotteries')); else for (const g of games) { const x = DRAWS[g.id].find((d) => d.d === iso); if (x) out.push(row(`results/?game=${g.id}&date=${iso}`, `${gname(g)} ${x.n}`, nice(iso), balls(x), g)); } }
    for (const g of games) { if (!dated && !num) out.push(row(`results/?game=${g.id}`, `${gname(g)} results`, nice(DRAWS[g.id][0].d), balls(DRAWS[g.id][0]), g)); out.push(row(`games/${g.id}/`, `${gname(g)} prizes`, `Next jackpot ${money(JACKPOTS[g.id])}`, '', g), row(`check/?game=${g.id}`, `Check a ${gname(g)} ticket`, 'See what your numbers win', '', g)); }
    for (const d in DISTRICTS) if (w.length > 2 && clean(d).startsWith(w)) out.push(row(`help/?district=${encodeURIComponent(d)}#agents`, `Distributors in ${d}`, `${DISTRICTS[d]} listed`));
    for (const p of PAGES) if (w.length > 1 && words.every((x) => clean(p[0] + ' ' + p[1]).includes(x))) out.push(row(p[2], p[0], p[1])); }
  if (!out.length) { const l = document.createElement('li'); l.className = 'none'; l.textContent = 'Nothing matches. Try a lottery name, or a draw number from December 2026.'; out.push(l); }
  hits.replaceChildren(...out.slice(0, 14)); $('a', hits)?.classList.add('on'); hits.scrollTop = 0;
}
const open = () => { if (pal.open) return; q.value = ''; search(); pal.showModal(); q.focus(); };
$('#find').onclick = open; $('#q-x').onclick = () => pal.close(); q.oninput = search; pal.onclick = (e) => { if (e.target === pal || e.target.closest('#hits a')) pal.close(); };
q.onkeydown = (e) => { if (e.key === 'Escape') { e.preventDefault(); pal.close(); return; } const a = $$('a', hits), i = a.findIndex((x) => x.classList.contains('on')); if (/^Arrow(Down|Up)$/.test(e.key) && a.length) { e.preventDefault(); a[i].classList.remove('on'); const n = a[(i + (e.key === 'ArrowDown' ? 1 : a.length - 1)) % a.length]; n.classList.add('on'); n.scrollIntoView({ block: 'nearest' }); } else if (e.key === 'Enter') { e.preventDefault(); a[i]?.click(); } };
addEventListener('keydown', (e) => { if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName))) { e.preventDefault(); open(); } });
