// Charts and explorers. Each block runs only on the page that has its element.
import { GAMES, DRAWS, DISTRICTS, EXTRA } from './data.js';
import { matchTicket } from './match.js';
import { $, $$, calm, money, nice, dow, tone, parts, balls, gname, plate, extra } from './util.js';
const game = (id) => GAMES.find((g) => g.id === id), params = new URLSearchParams(location.search);

/* one tooltip for every chart */
const tip = $('#tip'); let owner;
const showTip = (e, x, y) => { const [a, b] = e.dataset.tip.split('|'); tip.replaceChildren(Object.assign(document.createElement('b'), { textContent: a }), b); tip.hidden = false; owner = e; const r = tip.getBoundingClientRect(); tip.style.translate = `${Math.max(8, Math.min(innerWidth - r.width - 8, x - r.width / 2))}px ${y - r.height - 16 < 8 ? y + 22 : y - r.height - 16}px`; }, hide = () => { tip.hidden = true; owner = null; };
document.addEventListener('pointermove', (e) => { const t = e.target.closest?.('[data-tip]'); if (t) showTip(t, e.clientX, e.clientY); else if (owner && owner !== document.activeElement) hide(); }, { passive: true });
document.addEventListener('focusin', (e) => { const t = e.target.closest('[data-tip]'); if (t?.matches(':focus-visible')) { const r = t.getBoundingClientRect(); showTip(t, r.left + r.width / 2, r.top + 8); } else hide(); }); addEventListener('scroll', hide, { passive: true });

/* coins fall when they come into view */
const coins = $('#coins');
if (coins && !calm && coins.getBoundingClientRect().top > innerHeight * .8) { coins.classList.add('wait'); const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { coins.classList.replace('wait', 'go'); io.disconnect(); } }, { threshold: .3 }); io.observe(coins); }

/* results: a calendar that wears the ticket colours */
const cal = $('#cal');
if (cal) {
  const days = DRAWS.kapruka.map((x) => x.d).sort(), last = days.at(-1); let g = game(params.get('game')), d = days.includes(params.get('date')) ? params.get('date') : last;
  const order = $$('.gamebar [data-f]').map((b) => game(b.dataset.f)).filter(Boolean);
  const draw = (push) => {
    for (const b of $$('.gamebar button')) b.setAttribute('aria-pressed', b.dataset.f === (g?.id || ''));
    const lead = dow('2026-12-01'); cal.innerHTML = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((x) => `<b>${x}</b>`).join('') + Array.from({ length: 31 }, (_, i) => { const iso = `2026-12-${String(i + 1).padStart(2, '0')}`, pos = i ? '' : `grid-column:${lead + 1};`; if (!days.includes(iso)) return `<span style="${pos}">${i + 1}</span>`; return `<button data-d="${iso}" aria-pressed="${iso === d}" aria-label="${nice(iso)}" class="${g ? 'one' : ''}" style="${pos}${g ? tone(g, iso) : ''}">${i + 1}${g ? '' : `<u>${order.map((o) => `<i style="${tone(o, iso)}"></i>`).join('')}</u>`}</button>`; }).join('');
    $('#cal-note').textContent = g ? `Each day is the colour of that night’s ${g.name} ticket.` : 'The nine marks are the nine ticket colours of that night.';
    document.body.dataset.night = d; $('.playnight').hidden = !!g; $('#night').textContent = g ? gname(g) : nice(d); $('#prev').hidden = $('#next').hidden = !!g; $('#prev').disabled = d === days[0]; $('#next').disabled = d === last;
    const rows = g ? DRAWS[g.id].map((x) => ({ g, x })) : order.map((o) => ({ g: o, x: DRAWS[o.id].find((x) => x.d === d) }));
    $('#list').innerHTML = rows.map(({ g: o, x }, i) => `<div class="drawrow two${g && x.d === d ? ' sel' : ''}" style="${tone(o, x.d)}--i:${Math.min(i, 12)}">${g ? '' : plate(o)}<span>${g ? `<b>${nice(x.d)}</b>` : `<b><a href="../games/${o.id}/">${gname(o)}</a></b>`}<small>Draw ${x.n}</small></span><div>${balls(x)}${EXTRA[o.id]?.d === x.d ? extra(EXTRA[o.id]) : ''}</div></div>`).join('');
    if (push) { const u = new URLSearchParams(); if (g) u.set('game', g.id); if (d !== last) u.set('date', d); history.replaceState(null, '', location.pathname + (String(u) ? '?' + u : '')); }
    if (g && (push === 'day' || (!push && params.get('date')))) $('.drawrow.sel')?.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); };
  $('.gamebar').onclick = (e) => { const b = e.target.closest('button'); if (b) { g = game(b.dataset.f); draw('game'); } };
  cal.onclick = (e) => { const b = e.target.closest('[data-d]'); if (b) { d = b.dataset.d; draw('day'); $(`[data-d="${d}"]`).focus({ preventScroll: true }); } };
  const move = (k) => { d = days[days.indexOf(d) + k] || d; draw('night'); }; $('#prev').onclick = () => move(-1); $('#next').onclick = () => move(1);
  const no = $('#f-no'); no.oninput = () => no.setCustomValidity(''); $('#jump-no').onsubmit = (e) => { e.preventDefault(); const n = +no.value, pool = (g ? [g] : order).flatMap((o) => DRAWS[o.id].filter((x) => x.n === n).map((x) => ({ o, x }))); const f = pool[0] || order.flatMap((o) => DRAWS[o.id].filter((x) => x.n === n).map((x) => ({ o, x })))[0]; if (f) { g = f.o; d = f.x.d; draw('day'); } else { no.setCustomValidity('No draw from 2 to 26 December has this number.'); no.reportValidity(); } };
  draw(); addEventListener('langchange', () => draw('lang'));
}

/* prize explorer */
const ex = $('#explore');
if (ex) {
  const g = game(ex.dataset.game), x = DRAWS[g.id][0], ps = parts(x), line = $('.line3', ex), pay = $('.pay', ex), li = $$('.ladder li', ex), at = x.sign || x.letter ? 1 : 0; let on = ps.map(() => true);
  line.innerHTML = ps.map(([c, v], i) => `<button aria-pressed="true" data-i="${i}" aria-label="${c || 'number'} ${v}"><b class="ball ${c}">${v}</b></button>`).join('');
  const show = () => { $$('button', line).forEach((b, i) => b.setAttribute('aria-pressed', on[i])); const lit = (c) => { const i = ps.findIndex((p) => p[0] === c); return i >= 0 && on[i]; };
    const r = matchTicket(g, x, { nums: x.nums.map((n, i) => (on[at + i] ? n : 'x' + i)), letter: lit('letter') ? x.letter : '-', special: lit('super') ? x.special : '', sign: lit('sign') ? x.sign : '' }), k = g.tiers.indexOf(r.hit); li.forEach((e, i) => e.classList.toggle('on', i === k));
    pay.innerHTML = r.hit ? `<strong>${money(r.hit[1])}</strong>${r.top ? 'Top prize, or the jackpot when it is higher.' : r.hit[0] + '.'}` : `<strong>No prize</strong>${g.digits && on.some(Boolean) ? 'These digits have to match in order from the front or the back.' : 'Light up a ball to begin.'}`; };
  line.onclick = (e) => { const b = e.target.closest('button'); if (b) { on[b.dataset.i] = !on[b.dataset.i]; show(); } };
  $('.ladder', ex).onclick = (e) => { const b = e.target.closest('button'); if (!b) return; const t = g.tiers[b.dataset.tier][2], n = x.nums.length; on = ps.map(([c], i) => { const k = i - at; if (c === 'letter') return !!t.l; if (c === 'super') return !!t.s; if (c === 'sign') return !!t.z; return !!(t.all || t.any || (t.n && k < t.n) || (t.first && k < t.first) || (t.last && k >= n - t.last)); });
    if (t.any) { $$('button', line).forEach((q, i) => q.setAttribute('aria-pressed', !!i)); li.forEach((q) => q.classList.toggle('on', q.contains(b))); pay.innerHTML = `<strong>${money(500)}</strong>All six digits, in a different order.`; } else show(); };
  show();
}

/* where the numbers landed */
const field = $('#field');
if (field) {
  const ds = DRAWS[game(field.dataset.game).id], top = Math.ceil(Math.max(...ds.flatMap((x) => x.nums.map(Number))) / 10) * 10;
  const plot = () => { const W = field.clientWidth, L = 62, row = 21, T = 30, X = (n) => L + (n - .5) / top * (W - L - 14), rad = Math.min(8, (W - L) / top * .62 + 2); field.innerHTML = `<svg viewBox="0 0 ${W} ${T + ds.length * row + 6}" height="${T + ds.length * row + 6}" role="img" aria-label="Numbers drawn over ${ds.length} nights">${Array.from({ length: top / 10 + 1 }, (_, i) => i * 10 || 1).map((n) => `<line x1="${X(n)}" x2="${X(n)}" y1="${T - 6}" y2="${T + ds.length * row}"/><text x="${X(n)}" y="14" text-anchor="middle">${n}</text>`).join('')}${ds.map((x, i) => { const y = T + i * row + 9; return `${i % 3 ? '' : `<text x="0" y="${y + 5}">${+x.d.slice(8)} Dec</text>`}${x.nums.map((n) => `<circle class="n${i ? '' : ' new'}" cx="${X(+n)}" cy="${y}" r="${rad}" data-tip="${+n}|Draw ${x.n}, ${nice(x.d)}"/>`).join('')}`; }).join('')}</svg>`; };
  plot(); let w = field.clientWidth; const ro = new ResizeObserver(() => { if (field.clientWidth !== w) { w = field.clientWidth; plot(); } }); ro.observe(field);
}

/* district map */
const map = $('#map');
if (map) { const sel = $('#d-pick'), out = $('#d-out'); const pick = (n) => { sel.value = n; $$('path', map).forEach((p) => { const on = p.dataset.d === n; p.classList.toggle('on', on); p.setAttribute('aria-pressed', on); if (on) map.append(p); }); const c = n ? DISTRICTS[n] : 84; out.replaceChildren(Object.assign(document.createElement('strong'), { textContent: c }), n ? `distributor${c === 1 ? '' : 's'} listed in ${n}` : 'distributors listed across the island'); };
  sel.onchange = () => pick(sel.value); map.onclick = (e) => { const p = e.target.closest('path'); if (p) pick(p.dataset.d); }; map.onkeydown = (e) => { const p = e.target.closest('path'); if (p && /^(Enter| )$/.test(e.key)) { e.preventDefault(); pick(p.dataset.d); p.focus(); } }; const w = params.get('district'); if (w in DISTRICTS) pick(w); }

/* read your ticket: a line in the list lights the same place on the picture */
const key = $('.parts');
if (key) { const map = $('#read .tmap'), set = (i) => { $$('.rg', map).forEach((r) => r.classList.toggle('on', r.dataset.i === i)); $$('li', key).forEach((l) => l.classList.toggle('on', l.dataset.i === i)); map.classList.toggle('focus', i != null); };
  for (const e of [...$$('li', key), ...$$('.rg', map)]) { e.addEventListener('pointerenter', () => set(e.dataset.i)); e.addEventListener('click', () => set(e.dataset.i)); e.addEventListener('focus', () => set(e.dataset.i)); } $('#read .wrap').addEventListener('pointerleave', () => set(null)); }
