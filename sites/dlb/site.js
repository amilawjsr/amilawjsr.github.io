import { GAMES, DRAWS, JACKPOTS, SIGNS, WORDS, PARTS } from './data.js';
import './nav.js';
import './viz.js';
import './replay.js';
import './fx.js';
import { matchTicket } from './match.js';
import { $, $$, root, calm, money, nice, dow, tone, balls, gname, base, pal, byJackpot } from './util.js';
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
if (clock) { const cells = $$('i', clock), tick = () => { let s = Math.floor(((21 * 36e5 - (lkNow() % day) + day) % day) / 1e3); [s / 3600, s / 60 % 60, s % 60].forEach((v, i) => { const x = String(Math.floor(v)).padStart(2, '0'), c = cells[i]; if (c.textContent !== x) { c.textContent = x; if (!calm) c.animate([{ transform: 'translateY(-35%)', opacity: 0 }, {}], { duration: 260, easing: 'ease-out' }); } }); }; tick(); setInterval(tick, 1000); }
const when = $('#special-when');
if (when) { const left = Math.round((Date.UTC(2026, 11, 30) - Math.floor(lkNow() / day) * day) / day); when.textContent += left > 1 ? `, in ${left} days` : left === 1 ? ', tomorrow' : left === 0 ? ', tonight' : ' (this draw has taken place)'; }
const count = $('#special-count');
if (count) { const end = Date.UTC(2026, 11, 30, 15, 30), tick = () => { const s = Math.max(0, Math.floor((end - Date.now()) / 1e3)); if (!s) { count.hidden = true; return; } count.innerHTML = [[s / 86400, 'days'], [s / 3600 % 24, 'hours'], [s / 60 % 60, 'minutes'], [s % 60, 'seconds']].map(([v, l]) => `<span><b>${String(Math.floor(v)).padStart(2, '0')}</b>${l}</span>`).join(''); }; tick(); setInterval(tick, 1000); }
const night = $$('.nights li')[(new Date(lkNow()).getUTCDay() + 6) % 7]; night?.classList.add('today');
$$('.wh b')[(new Date(lkNow()).getUTCDay() + 6) % 7]?.classList.add('tonight');

/* the stage: real tickets round a 3D draw machine, or a flat picture where 3D is missing */
const stage = $('#stage');
if (stage) {
  const cv = $('#drum'), order = byJackpot(GAMES, JACKPOTS), h = $('#h-balls'); let drum, at = 0, n = 0;
  const flat = () => stage.classList.add('flat'), poster = Object.assign(document.createElement('img'), { className: 'poster', alt: '' }); poster.src = `${base}img/kapruka-ticket.webp`; cv.after(poster);
  const probe = document.createElement('canvas').getContext('webgl2');
  if (probe) { probe.getExtension('WEBGL_lose_context')?.loseContext(); const go = () => import('./drum3d.js').then((m) => m.startDrum(cv, { calm, draw: DRAWS[order[at].id][0], id: order[at].id, tickets: order.map((g) => ({ id: g.id, src: `${base}img/${g.id}-ticket.webp`, w: g.T[0], h: g.T[1] })), onpick: (id) => choose(order.findIndex((g) => g.id === id), true) })).then((d) => { drum = d.show; stage.classList.add('ready'); drum(DRAWS[order[at].id][0], order[at].id); }).catch(flat); document.readyState === 'complete' ? go() : addEventListener('load', go); } else flat();
  const roll = (el, to) => { const id = ++n, from = +el.dataset.v; el.dataset.v = to; if (calm || document.hidden) { el.textContent = money(to); return; } const t0 = performance.now(), f = (t) => { if (id !== n) return; const p = Math.min(1, Math.max(0, (t - t0) / 900)), e = 1 - (1 - p) ** 4; el.textContent = money(from + (to - from) * e); if (p < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); };
  function choose(k, byHand) { at = (k + order.length) % order.length; const g = order[at], x = DRAWS[g.id][0]; if (byHand) tour(false);
    stage.style.cssText = pal(g); for (const o of $$('[data-pick]')) { const on = o.dataset.pick === g.id; o.setAttribute('aria-pressed', on); if (on) { const r = o.parentNode; r.scrollTo({ left: o.offsetLeft - r.clientWidth / 2 + o.offsetWidth / 2, behavior: calm ? 'auto' : 'smooth' }); } }
    const l = $('#h-logo'); l.src = `${base}img/${g.id}-logo.webp`; [l.width, l.height] = g.L; if (!calm) l.animate([{ transform: 'scale(.7) rotate(-6deg)', opacity: 0 }, { transform: 'scale(1.06)', opacity: 1, offset: .6 }, {}], { duration: 620, easing: 'cubic-bezier(.2,.8,.2,1)' });
    $('#h-name').dataset.g = g.id; $('#h-name').textContent = gname(g); roll($('#h-amt'), Math.floor(JACKPOTS[g.id])); $('#h-draw').textContent = `${x.n}, ${nice(x.d)}${x.sign ? ', ' + x.sign : ''}`; $('#h-more').href = `${base}games/${g.id}/`; h.className = 'drop'; h.innerHTML = balls(x); poster.src = `${base}img/${g.id}-ticket.webp`; drum?.(x, g.id); }
  for (const b of $$('[data-pick]')) b.onclick = () => choose(order.findIndex((g) => g.id === b.dataset.pick), true);
  const tb = $('#tour'); let timer, seen = true; const beat = () => { clearInterval(timer); if (tb.dataset.on === '1' && seen && !document.hidden) timer = setInterval(() => choose(at + 1), 7500); };
  function tour(on) { tb.dataset.on = on ? '1' : '0'; tb.setAttribute('aria-label', on ? 'Pause the tour' : 'Play the tour'); $('path', tb).setAttribute('d', on ? 'M8 5v14M16 5v14' : 'M7 4.5v15l12-7.5z'); stage.classList.toggle('touring', on); beat(); }
  tb.onclick = () => tour(tb.dataset.on !== '1'); new IntersectionObserver(([e]) => { seen = e.isIntersecting; beat(); }, { threshold: .4 }).observe(stage); document.addEventListener('visibilitychange', beat); tour(!calm);
}

/* ticket checker */
const form = $('#checker');
if (form) {
  const gs = $('#c-game'), ds = $('#c-draw'), fs = $('#c-fields'), out = $('#c-out');
  const box = (k, label, key, n, len) => `<fieldset class="${k}"><legend data-t="${key}">${label}</legend><div>${Array.from({ length: n }, (_, i) => `<input data-k="${k}" maxlength="${len}" ${k === 'L' ? 'autocapitalize="characters"' : 'inputmode="numeric"'} autocomplete="off" required aria-label="${label}${n > 1 ? ' ' + (i + 1) : ''}">`).join('')}</div></fieldset>`;
  const clear = () => { out.className = 'verdict'; out.textContent = ''; $$('.hit', fs).forEach((e) => e.classList.remove('hit')); };
  const build = () => { const g = game(gs.value); ds.innerHTML = DRAWS[g.id].map((x) => `<option value="${x.n}">${x.n}, ${nice(x.d).replace(/^(\w{3})\w*/, '$1').replace('December', 'Dec')}</option>`).join('');
    fs.innerHTML = (g.sign ? `<label><span data-t="sign">Sign</span><select data-k="Z">${SIGNS.map((s) => `<option>${s}</option>`).join('')}</select></label>` : '') + (g.letter ? box('L', 'Letter', 'letter', 1, 1) : '') + box('N', g.digits ? 'Digits' : 'Numbers', 'numbers', g.count, g.digits ? 1 : 2) + (g.special ? box('S', 'Super number', 'special', 1, 2) : ''); clear(); showMap(g); translate(lang()); };
  const holder = $('#c-map'); let mapped; const lit = (k) => { for (const r of $$('.rg', holder)) r.classList.toggle('on', r.dataset.k === k); };
  function showMap(g) { if (!holder) return; form.closest('.checkband').style.cssText = pal(g); if (mapped !== g.id) { const first = !mapped; mapped = g.id; if (!first || g.id !== 'kapruka') { const f = $('.tmap', holder); f.classList.toggle('wide', g.T[0] > g.T[1]); f.innerHTML = `<img src="${base}img/${g.id}-ticket.webp" width="${g.T[0]}" height="${g.T[1]}" alt="A sample ${g.name} ticket">${PARTS[g.id].map(([k, , , [x, y, a, b]]) => `<i class="rg" data-k="${k}" style="left:${x}%;top:${y}%;width:${a}%;height:${b}%"></i>`).join('')}`; if (!calm) f.animate([{ transform: 'perspective(900px) rotateY(-80deg)', opacity: 0 }, {}], { duration: 600, easing: 'cubic-bezier(.2,.8,.2,1)' }); } } lit('N'); }
  form.addEventListener('focusin', (e) => { const k = e.target.dataset.k; if (k) lit(k); });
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
