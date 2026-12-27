import { GAMES, DRAWS, JACKPOTS, SIGNS, WORDS } from './data.js';
import { matchTicket } from './match.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const game = (id) => GAMES.find((g) => g.id === id);
const money = (n) => 'Rs. ' + Math.floor(n).toLocaleString('en-US');
const dow = (d) => (new Date(d + 'T00:00Z').getUTCDay() + 6) % 7;
const nice = (d) => new Date(d + 'T00:00Z').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
const tone = (g, d) => { const [t, i] = g.days[dow(d)]; return `--t:${t};--ti:${i}`; };
const save = (k, v) => { try { localStorage[k] = v; } catch {} };
const balls = (x) => `<span class="balls">${[x.sign && ['sign', x.sign], x.letter && ['letter', x.letter], ...x.nums.map((n) => ['', n]), x.special && ['super', x.special]].filter(Boolean).map(([c, v], i) => `<b class="ball ${c}" style="--i:${i}">${v}</b>`).join('')}</span>`;

/* language */
const lang = () => root.lang, word = (k, en) => WORDS[lang()]?.[k] || en, gname = (g) => g[lang()] || g.name;
function translate(l) {
  root.lang = l; save('dlbLang', l);
  for (const e of $$('[data-t]')) { e.dataset.en ??= e.textContent; e.textContent = word(e.dataset.t, e.dataset.en); }
  for (const e of $$('[data-g]')) e.textContent = gname(game(e.dataset.g));
  for (const b of $$('[data-lang]')) b.setAttribute('aria-pressed', b.dataset.lang === l);
}
for (const b of $$('[data-lang]')) b.onclick = () => translate(b.dataset.lang);

/* header */
$('.menu').onclick = (e) => e.currentTarget.setAttribute('aria-expanded', $('#nav').classList.toggle('open'));
$('#theme').onclick = () => { const dark = (root.dataset.theme || (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light')) === 'dark'; root.dataset.theme = dark ? 'light' : 'dark'; save('dlbTheme', root.dataset.theme); };

/* time in Sri Lanka, whatever the visitor's own zone */
const LK = 5.5 * 36e5, day = 864e5, lkNow = () => Date.now() + LK;
const clock = $('#clock');
if (clock) { const tick = () => { let s = Math.floor(((21 * 36e5 - (lkNow() % day) + day) % day) / 1e3); clock.textContent = [s / 3600, s / 60 % 60, s % 60].map((v) => String(Math.floor(v)).padStart(2, '0')).join(':'); }; tick(); setInterval(tick, 1000); }
const when = $('#special-when');
if (when) { const left = Math.round((Date.UTC(2026, 11, 30) - Math.floor(lkNow() / day) * day) / day); when.textContent += left > 1 ? `, in ${left} days` : left === 1 ? ', tomorrow' : left === 0 ? ', tonight' : ' (this draw has taken place)'; }
const night = $$('.nights li')[(new Date(lkNow()).getUTCDay() + 6) % 7]; night?.classList.add('today');

/* the drum */
let drum;
const cv = $('#drum');
if (cv) {
  const ctx = cv.getContext('2d'), N = innerWidth < 600 ? 22 : 30; let W, H, R, cx, cy, r, bs = [], sprites = [], raf = 0, stir = 0, seen = true;
  const COLS = ['#d3202c', '#eba91c', '#ffffff', '#1f5fc4', '#2f9a4c', '#e2559a', '#ec7d22', '#7b3fa8'];
  const sprite = (c, n) => { const s = document.createElement('canvas'), q = Math.ceil(r * 2 * dpr); s.width = s.height = q; const x = s.getContext('2d'), h = q / 2; const base = x.createRadialGradient(h * .8, h * .7, h * .1, h, h, h); base.addColorStop(0, c); base.addColorStop(.6, c); base.addColorStop(1, '#2a0308'); x.fillStyle = c; x.beginPath(); x.arc(h, h, h - 1, 0, 7); x.fill(); x.globalAlpha = .6; x.fillStyle = base; x.fill(); x.globalAlpha = 1; x.fillStyle = '#fff'; x.beginPath(); x.arc(h, h, h * .56, 0, 7); x.fill(); x.fillStyle = '#2b1a1d'; x.font = `700 ${h * .74}px "Anek Latin",sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(n, h, h * 1.06); return s; };
  let dpr = 1; const gloss = () => { const s = document.createElement('canvas'), q = Math.ceil(r * 2 * dpr); s.width = s.height = q; const x = s.getContext('2d'), h = q / 2, g = x.createRadialGradient(h * .62, h * .5, 0, h * .62, h * .5, h * .5); g.addColorStop(0, '#ffffffd9'); g.addColorStop(1, '#fff0'); x.fillStyle = g; x.fillRect(0, 0, q, q); return s; };
  let shine;
  const size = () => { dpr = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; R = W * .43; cx = W / 2; cy = R + W * .03; r = R * .142; shine = gloss();
    const nums = Array.from({ length: N }, (_, i) => String((i * 37) % 80 + 1).padStart(2, '0')); sprites = nums.map((n, i) => sprite(COLS[i % COLS.length], n));
    if (!bs.length) bs = nums.map((_, i) => { const a = i * 2.4, d = R * .75 * Math.sqrt(i / N); return { x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d, vx: 0, vy: 0, a: i, w: 0 }; }); else bs.forEach((b) => { b.x = cx; b.y = cy; }); };
  const step = (t) => { const power = .5 + .3 * Math.sin(t / 2600) + stir; stir *= .985;
    for (const b of bs) { b.vy += .2; const dx = (b.x - cx) / R, low = (b.y - cy) / R; if (low > .1) b.vy -= power * (1.05 - Math.abs(dx)) * .95 * Math.random() * 1.6; b.vx += (-dx * .05 - low * .05) * (1 + stir) + (Math.random() - .5) * .22 * (1 + stir); b.vx *= .992; b.vy *= .992; b.x += b.vx; b.y += b.vy; b.a += b.w; b.w = b.w * .97 + b.vx * .0025;
      const ox = b.x - cx, oy = b.y - cy, d = Math.hypot(ox, oy), m = R - r - 5; if (d > m) { const nx = ox / d, ny = oy / d, v = b.vx * nx + b.vy * ny; b.x = cx + nx * m; b.y = cy + ny * m; if (v > 0) { b.vx -= 1.7 * v * nx; b.vy -= 1.7 * v * ny; } } }
    for (let k = 0; k < 2; k++) for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) { const p = bs[i], q = bs[j], x = q.x - p.x, y = q.y - p.y, d2 = x * x + y * y; if (d2 < 4 * r * r) { const d = Math.sqrt(d2) || .01, nx = x / d, ny = y / d, o = (2 * r - d) / 2; p.x -= nx * o; p.y -= ny * o; q.x += nx * o; q.y += ny * o; const v = (p.vx - q.vx) * nx + (p.vy - q.vy) * ny; if (v > 0) { p.vx -= v * .9 * nx; p.vy -= v * .9 * ny; q.vx += v * .9 * nx; q.vy += v * .9 * ny; } } } };
  const draw = () => { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#36050b'; ctx.beginPath(); ctx.moveTo(cx - R * .5, cy + R * .8); ctx.lineTo(cx + R * .5, cy + R * .8); ctx.lineTo(cx + R * .66, H); ctx.lineTo(cx - R * .66, H); ctx.fill();
    let g = ctx.createRadialGradient(cx - R * .3, cy - R * .4, R * .1, cx, cy, R); g.addColorStop(0, '#c5475640'); g.addColorStop(.75, '#5c0a1480'); g.addColorStop(1, '#2a0308d0'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill();
    bs.forEach((b, i) => { ctx.save(); ctx.translate(b.x, b.y); ctx.save(); ctx.rotate(b.a); ctx.drawImage(sprites[i], -r, -r, 2 * r, 2 * r); ctx.restore(); ctx.drawImage(shine, -r, -r, 2 * r, 2 * r); ctx.restore(); });
    ctx.lineWidth = R * .035; g = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R); g.addColorStop(0, '#ffe3a1'); g.addColorStop(.5, '#d6920f'); g.addColorStop(1, '#8a5a04'); ctx.strokeStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();
    ctx.lineCap = 'round'; ctx.strokeStyle = '#ffffff70'; ctx.lineWidth = R * .05; ctx.beginPath(); ctx.arc(cx, cy, R * .87, 3.5, 4.35); ctx.stroke(); ctx.beginPath(); ctx.arc(cx, cy, R * .87, 4.5, 4.6); ctx.stroke(); };
  let last = 0, acc = 0; const loop = (t) => { acc += Math.min(50, t - last); last = t; while (acc >= 16) { step(t); acc -= 16; } draw(); raf = requestAnimationFrame(loop); };
  const run = () => { cancelAnimationFrame(raf); raf = 0; if (!calm && seen && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  const boot = () => { size(); for (let i = 0; i < (calm ? 900 : 60); i++) { if (calm) stir = -.75; step(0); } stir = 0; draw(); run(); };
  boot(); document.fonts.ready.then(() => { size(); if (calm) boot(); draw(); });
  let w0 = cv.clientWidth; const ro = new ResizeObserver(() => { if (cv.clientWidth !== w0) { w0 = cv.clientWidth; boot(); } }); ro.observe(cv);
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }); io.observe(cv); document.addEventListener('visibilitychange', run);
  drum = () => { stir = 1.1; }; cv.addEventListener('pointerdown', drum);
}
let count = 0;
function roll(el, to) { const id = ++count, from = +el.dataset.v; el.dataset.v = to; if (calm || document.hidden) { el.textContent = money(to); return; } const t0 = performance.now(); const f = (t) => { if (id !== count) return; const p = Math.min(1, Math.max(0, (t - t0) / 900)), e = 1 - (1 - p) ** 4; el.textContent = money(from + (to - from) * e); if (p < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }
for (const b of $$('[data-pick]')) b.onclick = () => { const g = game(b.dataset.pick), x = DRAWS[g.id][0]; for (const o of $$('[data-pick]')) o.setAttribute('aria-pressed', o === b); $('#h-name').dataset.g = g.id; $('#h-name').textContent = gname(g); roll($('#h-amt'), Math.floor(JACKPOTS[g.id])); $('#h-draw').textContent = `${x.n}, ${nice(x.d)}`; const h = $('#h-balls'); h.className = 'drop'; h.innerHTML = balls(x); drum?.(); };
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

/* results archive */
const list = $('#list');
if (list) {
  const gs = $('#f-game'), dt = $('#f-date'), no = $('#f-no'), btn = $('#f-more'); let n = 27; const want = new URLSearchParams(location.search).get('game'); if (game(want)) gs.value = want;
  const all = GAMES.flatMap((g) => DRAWS[g.id].map((x) => ({ g, x }))).sort((a, b) => b.x.d.localeCompare(a.x.d));
  const show = () => { const hits = all.filter(({ g, x }) => (!gs.value || g.id === gs.value) && (!dt.value || x.d === dt.value) && (!no.value.trim() || x.n === +no.value)); $('#f-count').textContent = hits.length ? `${hits.length} draw${hits.length > 1 ? 's' : ''}` : 'No draw matches. This page holds 2 to 26 December 2026.'; list.innerHTML = hits.slice(0, n).map(({ g, x }) => `<div class="drawrow" style="${tone(g, x.d)}"><span><b data-g="${g.id}">${gname(g)}</b><small>Draw ${x.n}</small></span><span>${nice(x.d)}</span>${balls(x)}</div>`).join(''); btn.hidden = hits.length <= n; };
  $('#filters').oninput = () => { n = 27; show(); }; $('#filters').onsubmit = (e) => e.preventDefault(); $('#filters').onreset = () => setTimeout(() => { n = 27; show(); }); btn.onclick = () => { n += 45; show(); }; show();
}
translate(['si', 'ta'].includes(lang()) ? lang() : 'en');
