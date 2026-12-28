// The big picture: six floors of light, from the world's agreement at the top to your phone at the bottom, and every line between them.
import { SEE } from './basics.js';
import { T, C, phone, satellite, dish, racks } from './engine.js';
import { U, V, pts, quads, mix, clamp } from './worlds.js';
import { FLOORS, NODES, LINKS, ROADS } from './standards.js';
import { DOCS } from './library.js';
const { sin, cos, PI, abs, min, max, exp, tan, hypot, floor } = Math, TAU = PI * 2, GAP = 1.02, SP = 1.36, rgbOf = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const node = Object.fromEntries(NODES.map(n => [n.id, n])), level = Object.fromEntries(FLOORS.map((f, i) => [f.id, i])), road = Object.fromEntries(ROADS.map(r => [r.id, r])), near = id => new Set([id, ...LINKS.flatMap(([a, b]) => a === id ? [b] : b === id ? [a] : [])]);
const I = { play: '<svg viewBox="0 0 24 24" class="f" aria-hidden="true"><path d="M8 5.500v13l10-6.500z"/></svg>', stop: svg('M8 7v10h8V7z'), x: svg('m6 6 12 12M18 6 6 18'), up: svg('M12 19V5m-6 6 6-6 6 6'), down: svg('M12 5v14m-6-6 6 6 6-6'), all: svg('M4 6h16M4 12h16M4 18h16') };

export class Big {
  constructor(eng, box, go) {
    Object.assign(this, { eng, box, go, t: 0, scene: new T.Scene(), cam: new T.PerspectiveCamera(38, 1, .1, 200), yaw: 0, dy: 0, pitch: .3, dp: 0, zoom: 1, at: V(0, 0, 0), dist: 14, foot: 0, calm: matchMedia('(prefers-reduced-motion: reduce)').matches });
    box.innerHTML = '<div class="touch"></div><svg class="pins" aria-hidden="true"><path/></svg><div class="names"></div><div class="bhead" aria-live="polite"></div><div class="bfoot"></div>'; this.$ = s => box.querySelector(s); this.hands(); this.keys = this.keys.bind(this);
  }
  build() {
    const g = new T.Group(), key = new T.DirectionalLight(0xffe2c4, 2.4); key.position.set(3, 5, 6); this.scene.add(g, key, new T.AmbientLight(0x99aacc, 1.2)); this.fade = { value: 1 }; const R = { g, fade: this.fade }; this.P = {}; this.N = {}; this.F = [];
    FLOORS.forEach((f, i) => {
      const y = (2.5 - i) * GAP, c = rgbOf(f.c), mine = NODES.filter(n => n.f === f.id), G = new T.Group(), fr = { value: 1 }; g.add(G); const RR = { g: G, fade: fr }; f.y = y;
      // The floor: rings of light
      pts(RR, 1100, (o, k) => { const q = SP * (k % 3 === 0 ? 1.32 : k % 3 === 1 ? 1.26 * Math.sqrt((k * .618) % 1) : 1.32 + ((k * .381) % 1) * .05), a = k * 2.39996; o.x = cos(a) * q; o.z = sin(a) * q; o.y = y - .16; o.c = c; o.a = k % 3 === 1 ? .16 : .75; o.s = k % 3 === 1 ? .012 : .014; }, { max: 9 }); this.F.push(fr);
      mine.forEach((n, k) => { let p; if (f.id === 'recipe') { if (!k) p = V(0, y + .02, 0); else { const a = PI * 1.06 - (k - 1) / 6 * PI * 1.12; p = V(cos(a) * 1.08, y, sin(a) * .98); } } else if (f.id === 'link') p = V(-1.05 + k * .7, y + (k === 1 ? .16 : 0), [.55, .1, .1, .45][k]); else { const a = PI * .5 + (k + (mine.length % 2 ? 0 : .5)) / mine.length * TAU, q = mine.length > 6 ? 1.02 : .88; p = V(cos(a) * q, y, sin(a) * q); } p.x *= SP; p.z *= SP; this.P[n.id] = p; this.N[n.id] = this.body(g, n, p, c); });
    });
    pts(R, 900, o => { const a = Math.random() * TAU, q = 7 + Math.random() * 14; o.x = cos(a) * q; o.y = (Math.random() - .5) * 26; o.z = sin(a) * q; o.c = Math.random() < .3 ? C.gold : C.blue; o.a = .5; o.s = .035; }, { max: 5 });
    // The connections: a thread, and light running along it in the direction the influence flows
    this.E = LINKS.map(([a, b]) => {
      const A = this.P[a], B = this.P[b], m = A.clone().lerp(B, .5), out = V(m.x, 0, m.z), same = abs(A.y - B.y) < .3; if (out.length() < .05) out.set(0, 0, 1); out.normalize(); m.addScaledVector(out, same ? .12 : .34 * abs(A.y - B.y)); if (same) m.y += .22; const c = new T.QuadraticBezierCurve3(A, m, B), n = 14, p = c.getSpacedPoints(n), ca = rgbOf(FLOORS[level[node[a].f]].c), cb = rgbOf(FLOORS[level[node[b].f]].c), f = { value: 1 }, per = 3;
      const G = new T.BufferGeometry().setFromPoints(c.getPoints(24)), l = new T.Line(G, new T.LineBasicMaterial({ color: new T.Color(...ca), transparent: true, depthWrite: false })); g.add(l);
      const s = pts({ g, fade: f }, n * per, (o, i) => { const k = floor(i / per), q = p[k], w = p[k + 1]; o.x = q.x; o.y = q.y; o.z = q.z; o.vx = (w.x - q.x) * 1.02; o.vy = (w.y - q.y) * 1.02; o.vz = (w.z - q.z) * 1.02; o.ph = (k * .37 + (i % per) * .33) % 1; o.c = ca.map((v, j) => mix(v, cb[j], k / n)); o.a = .95; o.s = .021; }, { rate: .9, max: 12 }); return { a, b, l, s, f, v: .3 };
    });
  }
  /** Every kind of thing has its own shape */
  body(g, n, p, c) {
    const G = new T.Group(), f = { value: 1 }, R = { g: G, fade: f }, L = []; G.position.copy(p); g.add(G); const box = (x, y, z, w, h, d, col) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshStandardMaterial({ color: new T.Color(...col), roughness: .6, transparent: true })); m.position.set(x, y, z); G.add(m); return m; };
    const cloud = (k, r, s = .02) => pts(R, k, (o, i) => { const a = i * 2.39996, y = 1 - 2 * (i + .5) / k, w = Math.sqrt(1 - y * y); o.x = cos(a) * w * r; o.y = y * r; o.z = sin(a) * w * r; o.c = c; o.a = .9; o.s = s; }, { max: 9 });
    if (n.f === 'world') { cloud(320, .15, .013); for (const t of [0, 1]) pts(R, 90, (o, i) => { const a = i / 90 * TAU; o.x = cos(a) * .21; o.y = sin(a) * (t ? .07 : -.07); o.z = sin(a) * .2; o.c = C.sat; o.a = .8; o.s = .01; }, { max: 6 }); }
    else if (n.f === 'recipe') { const k = NODES.filter(x => x.f === 'recipe').indexOf(n); if (!k) { cloud(420, .19, .015); } else for (let j = 0; j < k; j++) L.push([[0, -.1 + j * .042, 0], [.13, 0, 0], [0, 0, .13], n.id === 'r17n' ? C.down : c, .6]); }
    else if (n.f === 'books') { box(0, 0, 0, .17, .25, .055, c.map(v => v * .8)); box(.006, 0, 0, .168, .235, .042, [1, .97, .9]); L.push([[0, .05, .03], [.05, 0, 0], [0, .012, 0], C.sat, .9], [[0, .01, .03], [.035, 0, 0], [0, .006, 0], C.sat, .7]); }
    else if (n.f === 'yes') { pts(R, 220, (o, i) => { const a = i / 220 * TAU, q = i % 2 ? .16 : .12 + .012 * sin(a * 14); o.x = cos(a) * q; o.y = sin(a) * q; o.c = c; o.a = .9; o.s = .014; }, { max: 7 }); L.push([[-.032, -.022, 0], [.03, -.03, 0], [.012, .012, 0], C.sat, .95], [[.032, .012, 0], [.05, .062, 0], [-.013, .011, 0], C.sat, .95]); }
    else if (n.f === 'sky') { const s = satellite(G, n.id === 'ast' ? .3 : .22, n.id === 'ast'); s.rotation.set(.4, .3, 0); }
    else if (n.id === 'phone') phone(G, .22).rotation.set(-.1, .3, 0); else if (n.id === 'satn') satellite(G, .26).rotation.set(.45, .3, 0); else if (n.id === 'gway') dish(G, .3).position.y = -.14; else { box(0, 0, 0, .16, .28, .16, [.25, .4, .55]); for (let j = 0; j < 5; j++) L.push([[0, -.1 + j * .05, .083], [.06, 0, 0], [0, .012, 0], j % 2 ? C.up : C.blue, .9]); }
    if (L.length) quads(R, L, { g: G }); const mats = []; G.traverse(m => { const a = m.material; if (a && !a.uniforms?.fade) { a.transparent = true; mats.push(a); } }); return { G, f, mats, v: 1 };
  }

  /* ---- Where we are ---- */
  open(id) {
    if (!this.live) { this.live = true; this.eng.guest = this; this.box.hidden = false; document.body.classList.add('riding'); addEventListener('keydown', this.keys); if (!this.E) this.build(); this.foot = 0; this.dist = 17; }
    if (id && !(id in node) && !(id in level) && !road[id]) id = ''; if (this.id === id && this.shown) return; this.id = id; this.shown = true; this.dy = id in level ? 0 : this.dy * .3; this.dp = 0; this.zoom = 1; if (this.tour === undefined || this.TOUR[this.tour] !== id) this.halt();
    const n = node[id], r = road[id], f = FLOORS[level[n ? n.f : id]]; this.on = n ? near(id) : r ? new Set(r.on) : id in level ? new Set(NODES.filter(x => x.f === id).map(x => x.id)) : null; this.box.style.setProperty('--k', r?.c || f?.c || '#ffc74d'); this.box.classList.toggle('carded', !!n);
    this.$('.bhead').innerHTML = n ? '' : `<h1>${r ? r.t : f ? f.n : 'The big picture'}</h1><p>${r ? r.s : f ? f.s : 'From a world agreement down to your hand'}</p>`; this.footer(id, f, r); this.labels(id, n, r); this.$('.bcard')?.remove(); if (n) this.card(n);
  }
  close() { if (!this.live) return; this.live = this.shown = false; this.halt(); this.eng.guest = null; this.box.hidden = true; document.body.classList.remove('riding'); removeEventListener('keydown', this.keys); this.eng.r.setClearColor(0, 0); }
  footer(id, f, r) {
    const i = f ? level[f.id] : -1, touring = this.tour !== undefined; this.$('.bfoot').innerHTML = node[id] ? '' : `${touring ? `<div class="dots">${this.TOUR.map((x, j) => `<i${j <= this.tour ? ' class="on"' : ''}></i>`).join('')}</div>` : ''}<div class="brow">${id && !touring ? `<button type="button" data-to="">${I.all}All</button>` : ''}${touring ? `<button type="button" class="go" data-do="halt">${I.stop}Stop</button>` : id ? '' : `<button type="button" class="go" data-do="tour">${I.play}Show me</button>`}${f && !touring ? `<button type="button" data-to="${FLOORS[i - 1]?.id || ''}" ${i ? '' : 'disabled'} aria-label="Floor above">${I.up}</button><button type="button" data-to="${FLOORS[i + 1]?.id || ''}" ${i < 5 ? '' : 'disabled'} aria-label="Floor below">${I.down}</button>` : ''}${r?.ride ? `<a class="go" href="#/ride/${r.ride}">${I.play}Ride this road</a>` : ''}</div>${touring || (f && !r) ? '' : `<div class="roads"><span>Four roads to your phone</span><div>${ROADS.map(x => `<button type="button" data-to="${x.id === id ? '' : x.id}" aria-pressed="${x.id === id}" style="--r:${x.c}">${x.n}</button>`).join('')}</div></div>`}`;
  }
  labels(id, n, r) {
    const b = this.$('.names'); b.innerHTML = ''; const list = n || r || id in level ? [...this.on].map(k => ({ id: k, n: node[k].n, c: FLOORS[level[node[k].f]].c, at: this.P[k], me: k === id })) : FLOORS.map(f => ({ id: f.id, n: f.n, c: f.c, at: V(0, f.y - .2, 1.32 * SP), floor: 1 }));
    this.L = list.map(p => { const el = document.createElement('button'); el.type = 'button'; el.className = 'hot' + (p.me ? ' on' : '') + (p.floor ? ' big' : ''); el.style.setProperty('--c', p.c); el.innerHTML = `<i></i><b>${p.n}</b>`; el.onclick = () => { this.halt(); this.go(p.me ? 'big/' + node[id].f : 'big/' + p.id); }; b.append(el); return { ...p, el, w: el.offsetWidth, h: el.offsetHeight }; });
  }
  /* The card draws who feeds this thing on the left, and what it feeds on the right */
  card(n) {
    const row = (o, v, k) => `<button type="button" data-to="${o}" data-side="${k}" style="--r:${FLOORS[level[node[o].f]].c}"><small>${v}</small><b>${node[o].n}</b></button>`, ins = LINKS.filter(l => l[1] === n.id), outs = LINKS.filter(l => l[0] === n.id), d = DOCS.find(x => x.n === n.doc), el = document.createElement('aside');
    el.className = 'rcard bcard'; el.innerHTML = `<div class="rh"><h3>${n.n}</h3><button type="button" data-to="${n.f}" aria-label="Close">${I.x}</button></div><div class="fig">${n.big}</div><p>${n.p}</p><div class="web${max(ins.length, outs.length) > 4 ? ' tall' : ''}"><svg aria-hidden="true"></svg><div>${ins.map(l => row(l[0], l[2], 'in')).join('')}</div><strong>${n.n}</strong><div>${outs.map(l => row(l[1], l[2], 'out')).join('')}</div></div><div class="acts"><a href="#/${n.learn}">See it move</a>${SEE[n.learn.split('/')[0]] ? `<a href="#/basics/${SEE[n.learn.split('/')[0]]}">First principles</a>` : ''}${d ? `<a href="${d.url}" target="_blank" rel="noopener">Open the original</a>` : ''}</div>`; this.box.append(el);
    const w = el.querySelector('.web'), s = w.querySelector('svg'), q = w.getBoundingClientRect(), m = w.querySelector('strong').getBoundingClientRect(); s.setAttribute('viewBox', `0 0 ${q.width} ${q.height}`); s.innerHTML = [...w.querySelectorAll('button')].map(b => { const r = b.getBoundingClientRect(), y = r.top + r.height / 2 - q.top, my = m.top + m.height / 2 - q.top, I = b.dataset.side === 'in', x = (I ? r.right : m.right) - q.left, X = (I ? m.left : r.left) - q.left, a = I ? y : my, z = I ? my : y, h = (x + X) / 2; return `<path style="stroke:${b.style.getPropertyValue('--r')}" d="M${x} ${a}C${h} ${a} ${h} ${z} ${X} ${z}"/>`; }).join('');
  }
  /* ---- The guided walk down the tower ---- */
  TOUR = [...FLOORS.map(f => f.id), 'lte', 'nr', 'own', ''];
  walk() { this.tour = -1; const next = () => { this.tour++; if (this.tour >= this.TOUR.length) return this.halt(); const id = this.TOUR[this.tour]; location.replace('#/big' + (id && '/' + id)); this.open(id); this.timer = setTimeout(next, this.tour < 6 ? 5200 : 5600); }; next(); }
  halt() { if (this.tour === undefined) return; clearTimeout(this.timer); this.tour = undefined; if (this.shown) { const id = this.id, n = node[id], f = FLOORS[level[n ? n.f : id]]; this.footer(id, f, road[id]); } }
  hands() {
    const el = this.$('.touch'), Q = new Map(); let mv = 0, sx, sy, pd; el.onpointerdown = e => { Q.set(e.pointerId, [e.clientX, e.clientY]); el.setPointerCapture(e.pointerId); mv = Q.size > 1 ? 99 : 0; sx = e.clientX; sy = e.clientY; };
    el.onpointermove = e => { const p = Q.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY; mv += abs(dx) + abs(dy); if (Q.size === 2) { const [a, b] = [...Q.values()], d = hypot(a[0] - b[0], a[1] - b[1]); if (pd) this.zoom = clamp(this.zoom * pd / d, .35, 1.6); pd = d; return; } this.dy += dx * .007; this.dp = clamp(this.dp + dy * .004, -.6, .9); };
    el.onpointerup = el.onpointercancel = e => { Q.delete(e.pointerId); pd = 0; if (e.type !== 'pointerup' || mv > 9) return; let b, bd = 54; const L = this.id && !node[this.id] ? this.on : node[this.id] ? this.on : null; if (L) for (const k of L) { const v = this.P[k].clone().project(this.cam), d = hypot((v.x + 1) / 2 * innerWidth - sx, (1 - v.y) / 2 * innerHeight - sy); if (d < bd) { bd = d; b = k; } } else { const v = FLOORS.map(f => abs((1 - V(0, f.y, 0).project(this.cam).y) / 2 * innerHeight - sy)), m = min(...v); if (m < 60) b = FLOORS[v.indexOf(m)].id; } this.halt(); if (b && b !== this.id) this.go('big/' + b); else if (this.id) this.go(node[this.id] ? 'big/' + node[this.id].f : 'big'); };
    el.onwheel = e => { e.preventDefault(); this.zoom = clamp(this.zoom * exp(e.deltaY * .001), .35, 1.6); };
    this.box.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.closest('.names')) return; if (b.dataset.do === 'tour') this.walk(); else if (b.dataset.do === 'halt') this.halt(); else if ('to' in b.dataset) { this.halt(); this.go('big' + (b.dataset.to && '/' + b.dataset.to)); } });
  }
  keys(e) { if (e.target.matches('input') || document.querySelector('dialog[open]')) return; const i = level[this.id]; if (e.key === 'Escape' && this.id) { this.halt(); this.go(node[this.id] ? 'big/' + node[this.id].f : 'big'); } else if (i !== undefined && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { const f = FLOORS[i + (e.key === 'ArrowDown' ? 1 : -1)]; if (f) this.go('big/' + f.id); } }

  /* ---- Every frame ---- */
  frame(dt) {
    const e = this.eng, c = this.cam, W = e.W, H = e.H, wide = W >= 1000, k = 1 - exp(-dt * (this.calm ? 30 : 3.6)), n = node[this.id], fl = level[this.id]; this.t += dt; const t = this.t; U.t.value = this.calm ? 1 : t; U.dpr.value = e.dpr; U.near.value = .02;
    // The free part of the screen, then a camera that fits what matters into it
    const card = n && this.$('.bcard'), low = H < 520, top = n || low ? 62 : (wide ? 170 : 150), bot = H - (n && !wide && !low ? (card?.offsetHeight || H * .5) : low ? (n ? 16 : 70) : fl !== undefined || n ? 96 : 172), left = 10, right = W - (n && wide ? 470 : n && low ? W * .55 + 10 : 10), rw = right - left, rh = max(120, bot - top), TAN = tan(c.fov * PI / 360);
    let cy = 0, hw = 2.1, hh = 3.1, cx = 0, cz = 0, pitch = .3; if (fl !== undefined) { cy = FLOORS[fl].y; hw = 1.98; hh = 1.1; pitch = .66; } else if (n) { const ys = [...this.on].map(i => this.P[i].y), lo = min(...ys), hi = max(...ys); cy = mix((lo + hi) / 2, this.P[this.id].y, .12); hh = max(.75, (hi - lo) / 2 + .5); hw = 1.7; pitch = .34; cx = this.P[this.id].x * .3; }
    const fit = max(hh / (TAN * rh / H), hw / (TAN * rw / H)) * (n && !wide ? .92 : 1) * this.zoom + (fl !== undefined ? .5 : 1.1); this.dist += (fit - this.dist) * k; this.at.lerp(V(cx, cy, cz), k); this.yaw += (this.dy + (this.calm ? 0 : sin(t * .22) * .16) - this.yaw) * k; this.pitch += (clamp(pitch + this.dp, -.1, 1.35) - this.pitch) * k; const ox = (left + right) / 2 - W / 2, oy = (top + bot) / 2 - H / 2; this.ox = mix(this.ox ?? ox, ox, k); this.oy = mix(this.oy ?? oy, oy, k);
    c.aspect = W / H; c.position.set(this.at.x + sin(this.yaw) * cos(this.pitch) * this.dist, this.at.y + sin(this.pitch) * this.dist, this.at.z + cos(this.yaw) * cos(this.pitch) * this.dist); c.lookAt(this.at); c.setViewOffset(W, H, -this.ox, -this.oy, W, H); c.updateProjectionMatrix(); U.px.value = H * e.dpr / (2 * TAN);
    // Light what belongs together, dim the rest
    const on = this.on; for (const i in this.N) { const b = this.N[i], a = !on || on.has(i) ? 1 : .1; b.v += (a - b.v) * k; b.f.value = b.v; for (const m of b.mats) m.opacity = b.v; b.G.scale.setScalar(mix(.9, i === this.id ? 1.65 + sin(t * 3) * .05 : on ? 1.35 : 1.25, b.v)); b.G.rotation.y = node[i].f === 'books' || node[i].f === 'yes' ? this.yaw * .9 : node[i].f === 'world' ? t * .3 : 0; }
    this.F.forEach((f, i) => { const a = !on ? 1 : fl === i ? 1 : n || road[this.id] ? .4 : .12; f.value += (a - f.value) * k; });
    for (const E of this.E) { const hit = !on ? .34 : n ? (E.a === this.id || E.b === this.id ? 1 : 0) : fl !== undefined ? (on.has(E.a) && on.has(E.b) ? 1 : on.has(E.a) || on.has(E.b) ? .24 : 0) : on.has(E.a) && on.has(E.b) ? 1 : 0; E.v += (hit - E.v) * k; E.f.value = E.v; E.l.material.opacity = E.v * .42; E.l.visible = E.s.visible = E.v > .01; }
    e.r.setClearColor(0x070a12, 1); e.r.render(this.scene, c); this.place(c, W, H, { left, right, top, bot }, dt);
  }
  place(c, W, H, r, dt) {
    const L = this.L || [], k = 1 - exp(-dt * 9); for (const p of L) { if (!p.w) { p.w = p.el.offsetWidth; p.h = p.el.offsetHeight; } const v = p.at.clone().project(c); p.ax = (v.x + 1) / 2 * W; p.ay = (1 - v.y) / 2 * H; p.tx = p.floor ? p.ax : clamp(p.ax, r.left + p.w / 2, r.right - p.w / 2); p.ty = p.ay + (p.floor ? 7 : 34); }
    for (let n = 0; n < 24; n++) for (let i = 0; i < L.length; i++) { const a = L[i]; for (let j = i + 1; j < L.length; j++) { const b = L[j], ox = (a.w + b.w) / 2 + 6 - abs(a.tx - b.tx), oy = (a.h + b.h) / 2 + 4 - abs(a.ty - b.ty); if (ox > 0 && oy > 0) { if (ox < oy * 1.2) { const s = (a.tx < b.tx ? -1 : 1) * ox / 2; a.tx += s; b.tx -= s; } else { const s = (a.ty < b.ty ? -1 : 1) * oy / 2; a.ty += s; b.ty -= s; } } } a.tx = clamp(a.tx, r.left + a.w / 2, r.right - a.w / 2); a.ty = clamp(a.ty, r.top + 14, r.bot - 14); }
    let d = ''; for (const p of L) { p.x = p.x === undefined ? p.tx : mix(p.x, p.tx, k); p.y = p.y === undefined ? p.ty : mix(p.y, p.ty, k); p.el.style.transform = `translate(${(p.x - p.w / 2).toFixed(1)}px,${(p.y - p.h / 2).toFixed(1)}px)`; if (!p.floor && abs(p.y - p.ay) > p.h / 2 + 4) d += `M${p.ax.toFixed(1)} ${p.ay.toFixed(1)}L${clamp(p.ax, p.x - p.w / 2 + 12, p.x + p.w / 2 - 12).toFixed(1)} ${(p.y + (p.y > p.ay ? -p.h / 2 : p.h / 2)).toFixed(1)}`; } (this.$p ||= this.$('.pins path')).setAttribute('d', d);
  }
}
