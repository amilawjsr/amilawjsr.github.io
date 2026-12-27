import { GAMES, DRAWS, JACKPOTS, SIGNS, WORDS } from './data.js';
import './nav.js';
import './viz.js';
import { matchTicket } from './match.js';
import { $, $$, root, calm, money, nice, dow, tone, balls, gname } from './util.js';
const game = (id) => GAMES.find((g) => g.id === id);
const save = (k, v) => { try { localStorage[k] = v; } catch {} };

/* language */
const lang = () => root.lang, word = (k, en) => WORDS[lang()]?.[k] || en;
function translate(l) {
  root.lang = l; save('dlbLang', l);
  for (const e of $$('[data-t]')) { e.dataset.en ??= e.textContent; e.textContent = word(e.dataset.t, e.dataset.en); }
  for (const e of $$('[data-g]')) e.textContent = gname(game(e.dataset.g));
  for (const b of $$('[data-lang]')) b.setAttribute('aria-pressed', b.dataset.lang === l);
}
for (const b of $$('[data-lang]')) b.onclick = () => { translate(b.dataset.lang); dispatchEvent(new Event('langchange')); };

/* header */
$('#theme').onclick = () => { const dark = (root.dataset.theme || (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light')) === 'dark'; root.dataset.theme = dark ? 'light' : 'dark'; save('dlbTheme', root.dataset.theme); };

/* time in Sri Lanka, whatever the visitor's own zone */
const LK = 5.5 * 36e5, day = 864e5, lkNow = () => Date.now() + LK;
const clock = $('#clock');
if (clock) { const tick = () => { let s = Math.floor(((21 * 36e5 - (lkNow() % day) + day) % day) / 1e3); clock.textContent = [s / 3600, s / 60 % 60, s % 60].map((v) => String(Math.floor(v)).padStart(2, '0')).join(':'); }; tick(); setInterval(tick, 1000); }
const when = $('#special-when');
if (when) { const left = Math.round((Date.UTC(2026, 11, 30) - Math.floor(lkNow() / day) * day) / day); when.textContent += left > 1 ? `, in ${left} days` : left === 1 ? ', tomorrow' : left === 0 ? ', tonight' : ' (this draw has taken place)'; }
const night = $$('.nights li')[(new Date(lkNow()).getUTCDay() + 6) % 7]; night?.classList.add('today');
$$('.wh b')[(new Date(lkNow()).getUTCDay() + 6) % 7]?.classList.add('tonight');

/* the drum: 3D where the device can, a flat one where it cannot */
let drum, shown = DRAWS.kapruka[0];
const cv = $('#drum');
if (cv) {
  const probe = document.createElement('canvas').getContext('webgl2');
  const flat = async () => { $('.machine').classList.add('flat'); const c = cv.cloneNode(); $('#drum').replaceWith(c); const { startFlat } = await import('./drum2d.js'); drum = startFlat(c, calm); };
  if (probe) { probe.getExtension('WEBGL_lose_context')?.loseContext(); import('./drum3d.js').then((m) => m.startDrum(cv, { calm, draw: shown })).then((d) => { drum = d.show; if (shown !== DRAWS.kapruka[0]) d.show(shown); cv.classList.add('ready'); }).catch(flat); } else flat();
}
let count = 0;
function roll(el, to) { const id = ++count, from = +el.dataset.v; el.dataset.v = to; if (calm || document.hidden) { el.textContent = money(to); return; } const t0 = performance.now(); const f = (t) => { if (id !== count) return; const p = Math.min(1, Math.max(0, (t - t0) / 900)), e = 1 - (1 - p) ** 4; el.textContent = money(from + (to - from) * e); if (p < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }
for (const b of $$('[data-pick]')) b.onclick = () => { const g = game(b.dataset.pick), x = DRAWS[g.id][0]; for (const o of $$('[data-pick]')) o.setAttribute('aria-pressed', o === b); $('#h-name').dataset.g = g.id; $('#h-name').textContent = gname(g); roll($('#h-amt'), Math.floor(JACKPOTS[g.id])); $('#h-draw').textContent = `${x.n}, ${nice(x.d)}${x.sign ? ', ' + x.sign : ''}`; const h = $('#h-balls'); h.className = 'drop'; h.innerHTML = balls(x); shown = x; drum?.(x); };
if ($('#h-balls')) { const h = $('#h-balls'); h.className = 'drop'; h.innerHTML = balls(DRAWS.kapruka[0]); }

/* ticket checker */
const form = $('#checker');
if (form) {
  const gs = $('#c-game'), ds = $('#c-draw'), fs = $('#c-fields'), out = $('#c-out');
  const box = (k, label, key, n, len) => `<fieldset class="${k}"><legend data-t="${key}">${label}</legend><div>${Array.from({ length: n }, (_, i) => `<input data-k="${k}" maxlength="${len}" ${k === 'L' ? 'autocapitalize="characters"' : 'inputmode="numeric"'} autocomplete="off" required aria-label="${label}${n > 1 ? ' ' + (i + 1) : ''}">`).join('')}</div></fieldset>`;
  const clear = () => { out.className = 'verdict'; out.textContent = ''; $$('.hit', fs).forEach((e) => e.classList.remove('hit')); };
  const build = () => { const g = game(gs.value); ds.innerHTML = DRAWS[g.id].map((x) => `<option value="${x.n}">${x.n}, ${nice(x.d).replace(/^(\w{3})\w*/, '$1').replace('December', 'Dec')}</option>`).join('');
    fs.innerHTML = (g.sign ? `<label><span data-t="sign">Sign</span><select data-k="Z">${SIGNS.map((s) => `<option>${s}</option>`).join('')}</select></label>` : '') + (g.letter ? box('L', 'Letter', 'letter', 1, 1) : '') + box('N', g.digits ? 'Digits' : 'Numbers', 'numbers', g.count, g.digits ? 1 : 2) + (g.special ? box('S', 'Super number', 'special', 1, 2) : ''); clear(); translate(lang()); };
  gs.onchange = build; ds.onchange = clear; const want = new URLSearchParams(location.search).get('game'); if (game(want)) gs.value = want; build();
  fs.oninput = (e) => { const i = e.target; clear(); if (i.tagName !== 'INPUT') return; i.setCustomValidity(''); i.value = i.dataset.k === 'L' ? i.value.replace(/[^a-z]/gi, '').toUpperCase() : i.value.replace(/\D/g, ''); if (i.value.length === i.maxLength) { const all = $$('input', fs); all[all.indexOf(i) + 1]?.focus(); } };
  fs.onkeydown = (e) => { if (e.key === 'Backspace' && e.target.value === '') { const all = $$('input', fs); all[all.indexOf(e.target) - 1]?.focus(); } };
  form.onsubmit = (e) => { e.preventDefault(); const g = game(gs.value), x = DRAWS[g.id].find((d) => d.n === +ds.value), get = (k) => $$(`[data-k=${k}]`, fs);
    if (!g.digits) { const v = get('N').map((i) => +i.value), dup = v.findIndex((n, i) => v.indexOf(n) !== i); if (dup > 0) { const i = get('N')[dup]; i.setCustomValidity('This number is entered twice.'); i.reportValidity(); return; } }
    const t = { nums: get('N').map((i) => i.value), letter: get('L')[0]?.value, special: get('S')[0]?.value, sign: get('Z')[0]?.value }, r = matchTicket(g, x, t);
    clear(); get('N').forEach((i, k) => { const same = g.digits ? +i.value === +x.nums[k] : x.nums.some((n) => +n === +i.value); if (same) i.classList.add('hit'); }); if (r.l) get('L')[0].classList.add('hit'); if (r.s) get('S')[0].classList.add('hit'); if (r.z) get('Z')[0].classList.add('hit');
    out.className = 'verdict' + (r.hit ? ' yes' : ''); out.innerHTML = r.hit ? `<strong>${r.top ? 'Top prize' : money(r.hit[1])}</strong><p>Your ticket matches ${r.hit[0].toLowerCase()} in draw ${x.n}.${r.top ? ` This tier pays ${money(r.hit[1])} or the jackpot for that draw.` : ''} Keep the original ticket and confirm with DLB on 011 482 4824.</p>${balls(x)}` : `<strong>No prize this time</strong><p>Draw ${x.n} was won with these numbers. Your ticket still helped someone in need.</p>${balls(x)}`;
    if (r.hit) party(r.top ? 160 : 70); };
}
function party(n) { if (calm) return; const c = Object.assign(document.createElement('canvas'), { className: 'confetti' }); document.body.append(c); c.width = innerWidth; c.height = innerHeight; const x = c.getContext('2d'), cols = GAMES[0].days.map((d) => d[0]); const f = form.getBoundingClientRect(); const ps = Array.from({ length: n }, (_, i) => ({ x: f.left + f.width / 2, y: Math.max(80, f.top + 60), vx: (Math.random() - .5) * 17, vy: -Math.random() * 15 - 3, a: Math.random() * 6, c: cols[i % 7] })); const t0 = performance.now();
  const go = (t) => { x.clearRect(0, 0, c.width, c.height); for (const p of ps) { p.vy += .4; p.vx *= .985; p.x += p.vx; p.y += p.vy; p.a += .13; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.scale(1, Math.cos(p.a * 2)); x.fillStyle = p.c; x.fillRect(-9, -5, 18, 10); x.restore(); } t - t0 < 2600 ? requestAnimationFrame(go) : c.remove(); }; requestAnimationFrame(go); }

translate(['si', 'ta'].includes(lang()) ? lang() : 'en');
