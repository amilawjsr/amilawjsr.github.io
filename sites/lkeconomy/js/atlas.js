/* The mind map: every scene, number, district and country as one sky you can fly through. */
import { SCENES, CHAPTERS, ALL, DIST, C } from './scenes.js';
import { t, cname, dname, iname } from './i18n.js';

const $ = s => document.querySelector(s), Z = 7;
const NUMS = { people: ['pop', 'life', 'child', 'births', 'old', 'urban', 'literacy', 'college', 'internet', 'power', 'poverty', 'gini'], income: ['income', 'gdppc', 'gdp', 'growth', 'invest'], prices: ['inflation', 'fx'], tax: ['revenue', 'govdebt', 'interest', 'defence'], world: ['exports', 'imports', 'ca', 'reserves', 'months', 'remit', 'remitgdp', 'fdi', 'extdebt', 'manuf', 'food', 'hitech'], work: ['agri', 'industry', 'services', 'agrijobs', 'unemp', 'youth', 'women'] };

/** Everything in a cluster: [label, scene id, state to open it with, kind] */
export function leaves(ch) {
  const out = SCENES.filter(s => s.ch === ch).map(s => [t('s')[s.id][0], s.id, {}, 'scene']);
  for (const k of NUMS[ch] || []) if (window.META[k]) out.push([iname(k), 'explore', { k }, 'num']);
  if (ch === 'crash') t('storm').forEach((s, k) => out.push([s[0].replace(/\*/g, ''), 'storm', { k }, 'num']));
  if (ch === 'places') { for (const k of Object.keys(window.LOCAL.d)) out.push([t('dm')[k][0], 'district', { k }, 'num']); for (const d of DIST) out.push([dname(d), 'district', { d }, 'spot']); }
  if (ch === 'peers') for (const c of ALL) if (c !== 'lka') out.push([cname(c), 'explore', { k: 'income', c }, 'spot']);
  if (ch === 'next') for (const k of ['f_growth', 'f_prices', 'f_debt']) out.push([t('fc')[k][0], 'ahead', { k }, 'num']);
  return out;
}

export function makeAtlas(field, calm, open) {
  const root = $('#atlas'), nodes = $('#nodes'), find = $('#find'), hits = $('#hits');
  const cam = field.cam; let goal = null, pos = [], kids = [], active = -1, on = false, W, H, top, low;

  function layout() {
    W = innerWidth; H = innerHeight; top = $('#atlasTop').offsetHeight + (innerWidth < 760 ? 14 : 8); low = H - 78;
    const port = W < 760, mx = W / 2, my = (top + low) / 2, h = low - top;
    pos = CHAPTERS.map((_, i) => {
      if (port) { const row = i % 5, side = i < 5 ? -1 : 1; return [mx + side * W * (.27 - .035 * Math.abs(row - 2) + (row % 2) * .015), top + h * (.07 + row * .183) + (side > 0 ? h * .04 : 0)]; }
      const g = -Math.PI / 2 + (i + .5) / 10 * 6.283; return [mx + Math.cos(g) * W * .37, my + Math.sin(g) * h * .38];
    });
    kids = CHAPTERS.map(([ch], i) => {
      const L = leaves(ch), cols = Math.max(1, Math.min(L.length, port ? 3 : Math.floor(W / 190))), rows = Math.ceil(L.length / cols), cw = (W - 12) / cols, rh = Math.min((low - top - 60) / rows, port ? 76 : 92);
      return L.map((l, j) => { const r = Math.floor(j / cols), inRow = r === rows - 1 ? L.length - r * cols : cols, c = j - r * cols; const sx = (c - (inRow - 1) / 2) * cw, sy = (r - (rows - 1) / 2) * rh + 22 + (c % 2 ? rh * .12 : -rh * .12); return { l, x: pos[i][0] + sx / Z, y: pos[i][1] + sy / Z, cw }; });
    });
  }
  function dots(pen) {
    const mx = W / 2, my = (top + low) / 2;
    CHAPTERS.forEach(([, col], i) => {
      const [x, y] = pos[i], c = C[col], soft = i === active ? .22 : 1;
      for (let j = 0; j < 260; j++) { const q = pen.rnd(j, i); pen.dot(mx + (pen.rnd(j) - .5) * 8, my + (pen.rnd(j, 2) - .5) * 8, .7, c, .5, [x, y, .05 + .06 * q]); }
      for (let j = 0; j < 900; j++) { const u = Math.sqrt(pen.rnd(j, i + 3)), g = (j % 3) * 2.094 + u * 3 + (pen.rnd(j, 5) - .5) * .8, r = 27 * u; pen.dot(x + r * Math.cos(g), y + r * Math.sin(g), 1.1 - u * .5, u < .22 ? C.white : c, (.95 - .55 * u) * soft, [x, y, -.12]); }
      if (i === active) for (const k of kids[i]) {
        const n = k.l[3] === 'scene' ? 70 : 26, R = (k.l[3] === 'scene' ? 11 : 6) / Z;
        for (let j = 0; j < n; j++) { const r = R * Math.sqrt((j + .5) / n), g = j * 2.4; pen.dot(k.x + r * Math.cos(g), k.y - 14 / Z + r * Math.sin(g), .42, k.l[3] === 'scene' ? C.white : c, .9); }
        for (let j = 0; j < 14; j++) { const q = (j + .5) / 14; pen.dot(x + (k.x - x) * q, y + (k.y - 14 / Z - y) * q, .28, c, .35); }
      }
    });
    for (let j = 0; j < 700; j++) { const r = 16 * Math.sqrt((j + .5) / 700), g = j * 2.4; pen.dot(mx + r * Math.cos(g) * 1, my + r * Math.sin(g), 1, j < 90 ? C.white : C.sun, .9, [mx, my, -.05]); }
  }
  const at = (x, y) => [(x - W / 2) * cam[2] + W / 2 + cam[0], (y - H / 2) * cam[2] + H / 2 + cam[1]];
  const flyTo = (x, y, z, sy = (top + low) / 2) => { goal = [-(x - W / 2) * z, (sy - H / 2) - (y - H / 2) * z, z]; if (calm()) { cam[0] = goal[0]; cam[1] = goal[1]; cam[2] = goal[2]; } };
  const home = () => { active = -1; goal = [0, 0, 1]; build(); };
  function enter(i) { active = i; build(); flyTo(...pos[i], Z); }

  function build() {
    nodes.textContent = ''; root.classList.toggle('in', active >= 0);
    const add = (cls, x, y, html, act, width) => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.innerHTML = html; if (width) b.style.maxWidth = width + 'px'; b.onclick = act; b._p = [x, y]; nodes.append(b); };
    if (active < 0) CHAPTERS.forEach(([ch, col], i) => pos[i] && add('chap', ...pos[i], `<b style="color:var(--${col})">${t('ch')[ch]}</b><span>${t('chs')[ch]}</span>`, () => enter(i)));
    else for (const k of kids[active] || []) add('leaf ' + k.l[3], k.x, k.y, k.l[0], () => { close(); open(k.l[1], k.l[2]); }, k.cw - 6);
    $('#atlasTop h2').textContent = active < 0 ? t('ui').all : t('ch')[CHAPTERS[active][0]];
    $('#atlasTop p').textContent = active < 0 ? t('ui').hint : t('chs')[CHAPTERS[active][0]];
    root.classList.toggle('dense', active >= 0 && kids[active].length > 24); $('#outBtn').hidden = active < 0; place(); if (pos.length) field.paint(dots, { ms: 700, dust: .2, live: .35 });
  }
  function place() { for (const b of nodes.children) { const [x, y] = at(...b._p); b.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,${active < 0 ? '26px' : '0'})`; } }
  function tick() {
    if (goal) { const k = calm() ? 1 : .11; for (let i = 0; i < 3; i++) cam[i] += (goal[i] - cam[i]) * k; if (Math.abs(goal[2] - cam[2]) < .004 && Math.abs(goal[0] - cam[0]) + Math.abs(goal[1] - cam[1]) < .4) { goal.forEach((v, i) => cam[i] = v); goal = null; } }
    if (on) {
      place();
      if (!goal && active >= 0 && cam[2] < 3) { active = -1; build(); }
      if (!goal && active < 0 && cam[2] > 3) { let best = 0, d = 1e9; pos.forEach((p, i) => { const [x, y] = at(...p), q = Math.hypot(x - W / 2, y - H / 2); if (q < d) { d = q; best = i; } }); active = best; build(); }
      root.style.setProperty('--show', active < 0 ? 1 : Math.min(1, Math.max(0, (cam[2] - 3.4) / 2.6)));
    }
    if (on || goal) requestAnimationFrame(tick);
  }

  function show(ch) {
    on = true; root.hidden = false; document.body.classList.add('mapped'); find.value = ''; hits.textContent = ''; find.placeholder = t('ui').find; find.setAttribute('aria-label', t('ui').find);
    $('#outBtn').textContent = t('ui').out; $('#closeMap').textContent = t('ui').close; active = -1;
    build(); layout(); build(); goal = null; requestAnimationFrame(tick);
    if (ch != null) enter(ch);
  }
  function close() { on = false; root.hidden = true; document.body.classList.remove('mapped'); goal = [0, 0, 1]; requestAnimationFrame(tick); }

  /* moving around */
  const fingers = new Map(); let gap = 0;
  const zoomAt = (x, y, f) => { goal = null; const z = Math.min(14, Math.max(.8, cam[2] * f)), r = z / cam[2]; cam[0] = (x - W / 2) * (1 - r) + cam[0] * r; cam[1] = (y - H / 2) * (1 - r) + cam[1] * r; cam[2] = z; };
  root.addEventListener('pointerdown', e => { if (e.target.closest('input,ul,#atlasEnd')) return; fingers.set(e.pointerId, [e.clientX, e.clientY]); gap = 0; });
  addEventListener('pointermove', e => { const f = fingers.get(e.pointerId); if (!on || !f) return; if (fingers.size === 1) { goal = null; cam[0] += e.clientX - f[0]; cam[1] += e.clientY - f[1]; } fingers.set(e.pointerId, [e.clientX, e.clientY]); if (fingers.size === 2) { const [a, b] = [...fingers.values()], g = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap) zoomAt((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, g / gap); gap = g; } });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { fingers.delete(e.pointerId); gap = 0; });
  root.addEventListener('wheel', e => { if (e.target.closest('ul')) return; e.preventDefault(); zoomAt(e.clientX, e.clientY, Math.exp(-e.deltaY * .0022)); }, { passive: false });
  find.addEventListener('input', () => {
    const q = find.value.trim().toLowerCase(); hits.textContent = ''; if (!q) return;
    const all = CHAPTERS.flatMap(([ch]) => leaves(ch).map(l => [...l, ch])).filter(l => l[0].toLowerCase().includes(q) || t('ch')[l[4]].toLowerCase().includes(q)).slice(0, 12);
    if (!all.length) { const li = document.createElement('li'); li.textContent = t('ui').none; hits.append(li); }
    for (const l of all) { const li = document.createElement('li'), b = document.createElement('button'); b.type = 'button'; b.textContent = l[0]; const s = document.createElement('span'); s.textContent = t('ch')[l[4]]; b.append(s); b.onclick = () => { close(); open(l[1], l[2]); }; li.append(b); hits.append(li); }
  });
  $('#outBtn').onclick = home;
  return { show, close, home, get on() { return on; }, get deep() { return active >= 0; }, resize() { if (on) { cam[0] = cam[1] = 0; cam[2] = 1; show(active >= 0 ? active : undefined); } } };
}
