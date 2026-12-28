// Be the signal. This runs the ride: where you are on the path, how the wave folds around you, where the camera looks, and the few controls.
import { T, C } from './engine.js';
import { ROOMS, U, V, Path, frame, mix, clamp, step, pts, quads } from './worlds.js';
import { Lab } from './lab.js';
import { home } from './home.js';
import { Sound, DONE, wayLine, stopLines } from './voice.js';
import { COURSE, LESSONS } from './basics.js';
import { KINDS, INFO, NAMES, VIZ, legs, totals, time, dist } from './trips.js';
const { sin, cos, PI, abs, min, max, floor, exp, tan, atan } = Math, TAU = PI * 2, svg = (d, x = '') => `<svg viewBox="0 0 24 24" aria-hidden="true"${x}><path d="${d}"/></svg>`;
const I = { x: svg('m6 6 12 12M18 6 6 18'), play: svg('M8 5.5v13l10-6.5z', ' class="f"'), pause: svg('M9 6v12M15 6v12'), prev: svg('m15 6-6 6 6 6'), next: svg('m9 6 6 6-6 6'), wave: svg('M2 12c2.5-9 5-9 7.500 0s5 9 7.500 0 3.500-6 5-6'), side: svg('M4 18 20 6M15 6h5v5M4 9v9h9'), whole: svg('M4 19a11 11 0 0 1 16 0M7 9.500a7 7 0 0 1 10 0M12 4v.01'), snd: svg('M4 10v4h3l5 4V6L7 10zM16 9a4 4 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11'), note: svg('M9 18V6l10-2v12M9 18a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0ZM19 16a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0Z'), mute: svg('M4 10v4h3l5 4V6L7 10zM16 10l5 5M21 10l-5 5'), back: svg('M19 12H5m6-6-6 6 6 6'), info: svg('M12 11v6M12 7.500v.01M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18') };
const N = 340, E = [1, .5, .24], B = [.3, .95, .8], CODE = [1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 1, 0, 0, 1];

/* ---------- The wave you are: an electric field and a magnetic field, folded along the path ---------- */
class Wave {
  constructor(scene) {
    this.pos = new Float32Array(N * 4 * 2 * 3); this.col = new Float32Array(N * 4 * 2 * 4); const ix = [];
    for (let s = 0; s < 4; s++) for (let i = 0; i < N - 1; i++) { const a = (s * N + i) * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(this.pos, 3).setUsage(35048)); g.setAttribute('col', new T.BufferAttribute(this.col, 4).setUsage(35048)); g.setIndex(ix); this.g = g; this.fade = { value: 1 };
    this.m = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, uniforms: { fade: this.fade, near: U.near }, vertexShader: 'attribute vec4 col; uniform float near; varying vec4 v; void main(){ vec4 m=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*m; v=vec4(col.rgb,col.a*smoothstep(near*.25,near*1.3,-m.z)); }', fragmentShader: 'uniform float fade; varying vec4 v; void main(){ float a=v.a*fade; gl_FragColor=vec4(v.rgb*a,a*.45); }' })); this.m.frustumCulled = false; this.m.renderOrder = 8; scene.add(this.m); this.f = frame();
    const R = { g: scene, fade: this.fade }; this.you = pts(R, 90, (o, i) => { const h = n => { const v = sin((i + 1) * n) * 4375.5; return v - floor(v); }, a = h(12.98) * TAU, y = h(78.23) * 2 - 1, w = Math.sqrt(1 - y * y), e = .03 + .2 * h(37.7) ** 2.4; o.x = cos(a) * w * e; o.y = y * e; o.z = sin(a) * w * e; o.c = i % 4 ? [1, .93, .8] : i % 8 ? B : E; o.a = .8; o.s = .004 + .008 * h(5.1); }, { max: 16 }); this.you.renderOrder = 9;
    this.halo = pts(R, 1, o => { o.c = [1, .82, .58]; o.a = .95; o.s = .26; }, { max: 170, soft: 1 }); this.halo.renderOrder = 9;
  }
  /** One value of the field, s wavelengths from you */
  val(s, w) { const v = sin(s * TAU); if (w.light) { const q = s / 3 - floor(s / 3) - .5; return v * exp(-q * q * 42); } if (!w.bits) return v; const b = CODE[((floor(s * 2) % 14) + 14) % 14] ? 1 : -.55; return mix(v, b, w.bits); }
  update(path, u, k, w, slip) {
    const { pos, col, f } = this, ahead = 15 * k, behind = 5 * k, A = w.amp * k * .62, th = k * .016, lam = w.lam * k, sh = w.shift || 0; let p, c;
    for (let i = 0; i < N; i++) {
      const x = i / (N - 1), s = mix(-behind, ahead, x * (.55 + .45 * x)), uu = u + s / path.L; path.at(uu, f); const S = f.s, Q = f.u, P = f.p, r = w.roll * clamp((s / k + 5) / 6), cr = cos(r), sr = sin(r);
      const q = s / lam - slip, v = this.val(q, w) * A, b = w.light || w.bits > .5 ? 0 : this.val(q, w) * A * .85, env = Math.min(1, x * 7) * Math.min(1, (1 - x) * 3.2) * (uu < -.002 ? 0 : 1);
      const put = (strip, side, X, Y, rgb, a) => { p = ((strip * N + i) * 2 + side) * 3; c = ((strip * N + i) * 2 + side) * 4; pos[p] = P.x + S.x * X + Q.x * Y; pos[p + 1] = P.y + S.y * X + Q.y * Y; pos[p + 2] = P.z + S.z * X + Q.z * Y; col[c] = rgb[0]; col[c + 1] = rgb[1]; col[c + 2] = rgb[2]; col[c + 3] = a * env; };
      const e = [mix(E[0], 1, sh), mix(E[1], .36, sh), mix(E[2], .62, sh)], h = 1 + (x > .25 ? 0 : 0), t = th * h;
      put(0, 0, 0, 0, e, .05); put(0, 1, -sr * v, cr * v, e, .4); put(1, 0, -sr * (v - t), cr * (v - t), e, 1); put(1, 1, -sr * (v + t), cr * (v + t), e, 1);
      put(2, 0, 0, 0, B, .04); put(2, 1, cr * b, sr * b, B, b ? .32 : 0); put(3, 0, cr * (b - t), sr * (b - t), B, b ? 1 : 0); put(3, 1, cr * (b + t), sr * (b + t), B, b ? 1 : 0);
    }
    this.g.attributes.position.needsUpdate = this.g.attributes.col.needsUpdate = true; path.at(u, f); for (const m of [this.you, this.halo]) { m.position.copy(f.p); m.scale.setScalar(k); m.material.uniforms.sz.value = k; } this.you.rotation.y += .02;
  }
  show(v) { this.m.visible = this.you.visible = this.halo.visible = v; }
}

export class Ride {
  constructor(eng, box, go) {
    Object.assign(this, { eng, box, go, scene: new T.Scene(), cam: new T.PerspectiveCamera(70, 1, .05, 3000), t: 0, mode: 'wave', yaw: 0, pitch: 0, dy: 0, dp: 0, zoom: 1, slip: 0, play: true, flash: 0, air: new Sound(), wait: 0, state: '', dir: V(0, 0, -1), up: V(0, 1, 0), pos: V(), f: frame(), calm: matchMedia('(prefers-reduced-motion: reduce)').matches });
    const key = new T.DirectionalLight(0xffe2c4, 2.4), rim = new T.DirectionalLight(0x6f9bff, 2); key.position.set(3, 4, 6); rim.position.set(-6, 2, -4); this.scene.add(key, rim, new T.AmbientLight(0x8899bb, 1)); this.wave = new Wave(this.scene);
    box.innerHTML = '<div class="touch"></div><svg class="pins" aria-hidden="true"><path/></svg><div class="names"></div><div class="ltags"></div><div class="flash"></div><div class="ui"></div>'; this.lab = new Lab(box.querySelector('.ltags')); this.$ = s => box.querySelector(s); this.input(); this.keys = this.keys.bind(this);
  }
  /* ---- Open and close ---- */
  open(kind, leg) {
    this.wake();
    document.body.classList.toggle('flying', !!KINDS[kind]); this.card(null);
    if (KINDS[kind]) { const n = clamp((leg | 0) - 1, 0, legs(kind).length - 1); if (this.state === 'fly' && this.kind === kind) { if (n !== this.i) this.jump(n); return; } this.start(kind, n); }
    else this.home(kind === 'tower' || kind === 'satellite' ? kind : kind === 'pick' ? 'pick' : '');
  }
  close() { if (!this.live) return; this.live = false; this.eng.guest = null; this.box.hidden = true; document.body.classList.remove('riding', 'flying'); removeEventListener('keydown', this.keys); this.air.travel(false); this.leave(true); this.lab.v = 0; this.lab.clear(); this.drop(); this.eng.r.setClearColor(0, 0); }
  drop() { for (const R of [this.room, this.map]) if (R) { this.scene.remove(R.g); R.g.traverse(m => { m.geometry?.dispose(); m.material?.dispose?.(); }); } this.room = this.map = null; this.roomKey = ''; }
  enter(name, kind) { const key = name + kind; if (this.roomKey === key) return; if (this.room) { this.scene.remove(this.room.g); this.room.g.traverse(m => { m.geometry?.dispose(); m.material?.dispose?.(); }); } this.room = name === 'home' ? home() : ROOMS[name](kind); this.roomKey = key; this.scene.add(this.room.g); this.cut = true; }
  /* ---- First screen: a phone, and two ways to go ---- */
  home(step) {
    this.leave(true);
    if (this.map) { this.scene.remove(this.map.g); this.map.g.traverse(m => { m.geometry?.dispose(); m.material?.dispose?.(); }); this.map = null; } if (this.mode === 'whole') { this.mode = 'wave'; this.box.classList.remove('all'); }
    const was = this.state; this.state = 'home'; this.stepName = step; this.enter('home', ''); this.room.fade.value = was === 'home' ? 1 : 0; this.wave.show(false); this.pins([]); this.homeT = this.t; this.dy = this.dp = 0; this.zoom = 1; this.air.travel(false);
    const pick = (id, a, b, c, cls = '') => `<button type="button" class="pick ${cls}" data-pick="${id}" style="--k:${c}"><b>${a}</b><span>${b}</span></button>`;
    this.$('.ui').innerHTML = !step ? `<div class="hi"><h1>Touch the phone</h1><p>Then leave it, as a wave.</p></div><button type="button" class="tapme" data-pick="pick" aria-label="Touch the phone"><i></i></button>`
      : `<div class="hi"><h1>${step === 'pick' ? 'Where to?' : step === 'tower' ? 'Which tower?' : 'Which way up?'}</h1></div><div class="picks">${step === 'pick' ? pick('satellite', 'Satellite', 'Hundreds of km up', '#ff8a4a') + pick('tower', 'Cell tower', 'Across the town', '#ffc74d') : step === 'tower' ? pick('tower-4g', '4G', 'One wide beam', '#ffc74d') + pick('tower-5g', '5G', 'A beam that follows you', '#ff739e') : pick('sat-4g', 'Any 4G phone', 'The satellite is a tower', '#ff8a4a') + pick('sat-5g', '5G NTN phone', 'The satellite is a mirror', '#ff739e')}</div><button type="button" class="undo" data-pick="${step === 'pick' ? '' : 'pick'}">${I.back}Back</button>`;
  }
  /* ---- Voice and music ---- */
  face(k) { return (k === 'voice' ? this.air.voice ? I.snd : I.mute : I.note) + (k === 'music' && !this.air.music ? '<i></i>' : ''); }
  ears() { return `<div class="ears">${['music', 'voice'].map(k => `<button type="button" data-do="${k}" aria-label="${k === 'voice' ? 'Voice' : 'Music'}" aria-pressed="${this.air[k]}">${this.face(k)}</button>`).join('')}</div>`; }
  /** Say what belongs to this moment. `part` leaves out the title when only the network changed */
  speak(part) {
    this.wait = 0; if (this.over) return this.air.say([DONE]); if (this.stopped) { const b = this.lab, [h, p] = b.text(), L = stopLines(h, p, b.d.seg?.includes(b.i) ? b.k : ''); this.air.say(part ? L.slice(-1) : L); }
    else if (this.state === 'fly') { const l = this.L[this.i], n = this.L[this.i + 1]; this.air.say([wayLine(l, this.kind)]); if (n && !l.stop) this.air.ahead([wayLine(n, this.kind)]); }
  }
  /** With the voice on, the ride carries itself: when an explanation has been read out, it moves on. Touching the picture, going back or comparing networks stops that. */
  lead(dt) {
    const A = this.air, on = this.state === 'fly' && this.stopped && this.auto && !this.calm && A.state === 'done' && A.ready && A.voice; this.wait = on && !this.grab ? this.wait + dt : 0; const b = this.$('.lbar button.on'); if (b) b.style.setProperty('--w', clamp(this.wait / 1.8));
    if (this.wait > 1.8) { const L = this.lab, all = L.d.only, n = L.id === 'gens' && L.d.seg.includes(L.i) ? all[all.indexOf(L.k) + 1] : 0; if (n) { L.k = n; this.tell(true); } else { if (L.id === 'gens') L.k = all[0]; this.more(1); } }
  }
  /* ---- Fly ---- */
  start(kind, n) {
    this.state = 'fly'; this.kind = kind; this.L = legs(kind); this.tot = this.L.reduce((a, l) => a + l.s, 0); this.play = !this.calm; this.dy = this.dp = 0; this.zoom = 1; if (this.map) { this.scene.remove(this.map.g); this.map = null; }
    const K = KINDS[kind]; this.box.style.setProperty('--k', K.c);
    this.$('.ui').innerHTML = `<div class="rtop"><button type="button" data-do="exit" aria-label="Leave the ride">${I.x}</button><b>${K.n}</b>${this.ears()}</div><div class="say"></div>
      <div class="lbar"></div><div class="rbot"><div class="nums"><div><b class="km"></b><span>From your phone</span></div><div><b class="ms"></b><span>Since you left</span></div><div><b class="mm"></b><span class="ml"></span></div></div>
      <div class="line" role="slider" tabindex="0" aria-label="Where you are on the trip" aria-valuemin="1" aria-valuemax="${this.L.length}">${this.L.map(l => `<i class="${l.stop ? 'st' : ''}" style="flex:${l.s}"><u></u></i>`).join('')}</div>
      <div class="ctrl"><button type="button" data-do="prev" aria-label="Back one step">${I.prev}</button><button type="button" class="pp" data-do="play" aria-label="Pause">${I.pause}</button><button type="button" data-do="next" aria-label="Next step">${I.next}</button><div class="seg" role="group" aria-label="View">${[['wave', 'Be it', I.wave], ['side', 'Follow', I.side], ['whole', 'Whole trip', I.whole]].map(([m, n, s]) => `<button type="button" data-mode="${m}" aria-pressed="${m === this.mode}">${s}<span>${n}</span></button>`).join('')}</div></div></div>`;
    this.fill = [...this.box.querySelectorAll('.line u')]; this.el = { km: this.$('.km'), ms: this.$('.ms'), mm: this.$('.mm'), ml: this.$('.ml') }; this.auto = true; this.air.travel(true); this.jump(n, true);
  }
  /* ---- Stop: the ride waits here until you say go ---- */
  halt() { const l = this.L[this.i]; if (this.stopped) return; this.stopped = true; this.card(null); this.box.classList.add('stopped'); this.pins([]); this.si = 0; this.auto = true; this.lab.open(l.stop[0], this.kind); this.tell(); }
  tell(part) {
    const b = this.lab, [h, p] = b.text(), n = b.d.steps.length, seg = b.d.seg?.includes(b.i), names = { '4g': '4G', '5g': '5G', sat: b.d.only?.length > 4 ? 'Space' : 'Satellite', '2g': '2G', '3g': '3G', ...b.d.names }, course = this.state === 'basics', here = LESSONS.findIndex(l => l.id === b.id), end = b.i >= n - 1, last = course ? here === LESSONS.length - 1 : this.si >= this.L[this.i].stop.length - 1; this.$('.say').innerHTML = `<div><h2>${h}</h2><p>${p}</p></div>`;
    this.$('.lbar').innerHTML = `${seg ? `<div class="seg" role="group" aria-label="Compare">${(b.d.only || ['4g', '5g', 'sat']).map(k => `<button type="button" data-net="${k}" aria-pressed="${k === b.k}">${names[k]}</button>`).join('')}</div>` : ''}<div><button type="button" data-do="less" aria-label="Back">${I.prev}</button><span class="dots" aria-hidden="true">${b.d.steps.map((_, i) => `<i${i <= b.i ? ' class="on"' : ''}></i>`).join('')}</span>${course || end && last ? '' : '<button type="button" class="skip" data-do="skip">Skip</button>'}<button type="button" class="on" data-do="more">${!end ? 'Next' : course ? last ? 'Done' : 'Next idea' : last ? 'Fly on' : 'Next'}${I.next}</button></div>`; this.speak(part);
  }
  more(d) {
    const b = this.lab, i = b.i + d, n = b.d.steps.length; if (i >= 0 && i < n) { b.go(i); return this.tell(); }
    if (this.state === 'basics') { const l = LESSONS[LESSONS.findIndex(l => l.id === b.id) + d]; return this.go(l ? 'basics/' + l.id : 'basics'); }
    const S = this.L[this.i].stop, s = this.si + d; if (S[s]) { this.si = s; b.open(S[s], this.kind); if (d < 0) { b.i = b.ph = b.d.steps.length - 1; } return this.tell(); }
    if (d > 0) return this.leave(); this.leave(true); this.x = 0; this.arrive(); this.toggle(!this.eng.still);
  }
  /* ---- Basics: the same stops, one after another, without the flight ---- */
  basics(id) {
    this.wake(); this.card(null); const l = LESSONS.find(l => l.id === id); document.body.classList.toggle('flying', !!l); if (this.state !== 'home' && this.state !== 'basics' || !this.room) this.home('pick'); this.state = this.stepName = 'basics'; this.over = false; this.P = [];
    if (!l) { this.leave(true); this.air.travel(false); this.$('.ui').innerHTML = `<div class="blist"><div><h1>Basics</h1><p>From a voice to the next phone, one small idea at a time. No background needed.</p><a class="go" href="#/basics/${LESSONS[0].id}">Start at the beginning</a>${COURSE.map(([n, c, L]) => `<section style="--k:${c}"><h2>${n}</h2>${L.map(([id, n, q]) => `<a href="#/basics/${id}"><i>${LESSONS.findIndex(l => l.id === id) + 1}</i><b>${n}</b><span>${q}</span></a>`).join('')}</section>`).join('')}</div></div>`; return; }
    this.box.style.setProperty('--k', l.c); this.kind = l.k; this.stopped = true; this.box.classList.add('stopped'); this.$('.ui').innerHTML = `<div class="rtop"><button type="button" data-do="exit" aria-label="All basics">${I.x}</button><b>${LESSONS.indexOf(l) + 1} of ${LESSONS.length}: ${l.n}</b>${this.ears()}</div><div class="say"></div><div class="lbar"></div>`; this.lab.open(l.id, l.k); this.air.travel(true); this.tell();
  }
  wake() { if (!this.live) { this.live = true; this.eng.guest = this; this.box.hidden = false; document.body.classList.add('riding'); addEventListener('keydown', this.keys); } }
  /** Carry on along the path, or just put the stop away */
  leave(quiet) { if (!this.stopped) return; this.stopped = false; this.lab.close(); this.box.classList.remove('stopped'); if (quiet) return; if (this.i === this.L.length - 1) { this.x = 1; return this.end(); } this.jump(this.i + 1); if (!this.over) this.toggle(!this.eng.still); }
  jump(n, first) { this.leave(true); if (n < 0) n = 0; if (n >= this.L.length) return this.end(); const same = !first && this.L[n].r + this.kind === this.roomKey; this.i = n; this.x = 0; if (!same) this.flash = 1; this.slow = 0; this.arrive(); }
  arrive() {
    const l = this.L[this.i]; this.over = false; this.enter(l.r, this.kind); this.room.fade.value = 1; this.say(l); this.names(); this.dy = this.dp = 0;
    const h = `#/ride/${this.kind}${this.i ? '/' + (this.i + 1) : ''}`; if (location.hash !== h) history.replaceState(null, '', h); this.$('.line').setAttribute('aria-valuenow', this.i + 1); this.$('.line').setAttribute('aria-valuetext', l.h); this.speak();
  }
  say(l) { this.$('.say').innerHTML = `<button type="button" data-info="${l.info}"><h2>${l.h}</h2><p>${l.sub}${I.info}</p></button>`; }
  names() { if (this.mode === 'whole') { const n = this.L.filter((l, i) => !i || l.w[0] !== this.L[i - 1].w[0]), at = []; const sat = this.kind.startsWith('sat'), las = this.kind === 'sat-4g', find = r => this.L.findIndex(r) + 1; const P = [['Your phone', 1], ...(sat ? [[las ? 'Tower in orbit' : 'Mirror', find(l => l.h === 'The catch')]] : [['Tower', find(l => l.h === 'Caught')]]), ...(las ? [['Next satellite', find(l => l.info === 'laser')]] : []), ...(sat ? [['Gateway', find(l => l.info === 'dish')]] : [['Glass', find(l => l.info === 'glass')]]), ['Core', find(l => l.info === 'core')], ['A friend', this.L.length]]; this.pins(P.map(([n, leg], i) => ({ n, leg, at: () => this.map.stops[i] }))); } else this.pins(this.L[this.i].spots.map(id => ({ id, n: NAMES[id] || INFO[id][0], at: () => this.room.spots[id] }))); }
  pins(list) { const b = this.$('.names'); b.innerHTML = ''; this.P = list.map(p => { const el = document.createElement('button'); el.type = 'button'; el.className = 'hot'; el.innerHTML = `<i></i><b>${p.n}</b>`; el.onclick = () => p.id ? this.card(p.id) : this.go(`ride/${this.kind}/${p.leg}`, () => { this.view(this.old || 'wave'); }); b.append(el); return { ...p, el, w: el.offsetWidth, h: 34, op: 0 }; }); }
  view(m) { if (this.mode !== 'whole') this.old = this.mode; this.mode = m; this.box.classList.toggle('all', m === 'whole'); this.box.querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === m)); if (m === 'whole' && !this.map) { this.map = ROOMS.whole(this.kind); this.map.fade.value = 0; this.scene.add(this.map.g); } this.dy = this.dp = 0; this.zoom = 1; this.names(); this.cut = true; }
  toggle(v = !this.play) { if (this.over) return; this.play = v; if (!this.stopped) this.air.hold(!v); const b = this.$('.pp'); if (b) { b.innerHTML = v ? I.pause : I.play; b.setAttribute('aria-label', v ? 'Pause' : 'Play'); } }
  end() {
    this.toggle(false); this.over = true; this.leave(true); this.speak(); const all = totals(), top = Math.log10(all.at(-1).ms * 1000), low = 2.4; this.card(null);
    const d = document.createElement('div'); d.className = 'done'; d.innerHTML = `<h2>You made it</h2><p>${time(this.L.at(-1).ms[1])} in flight, ${dist(this.L.at(-1).km[1])}</p><div class="bars">${all.map(x => `<${x.k ? `button type="button" data-ride="${x.k}"` : 'div'} class="bar${x.k === this.kind ? ' me' : ''}" style="--k:${x.c};--w:${(Math.log10(x.ms * 1000) - low) / (top - low) * 100}%"><b>${x.n}</b><i></i><span>${time(x.ms)}</span></${x.k ? 'button' : 'div'}>`).join('')}</div><small>Time in flight only. Each step along a bar is ten times longer.</small><div class="acts"><a class="go" href="#/big">See the big picture</a><button type="button" data-do="again">Ride again</button></div>`; this.$('.done')?.remove(); this.$('.ui').append(d);
  }
  /* ---- A card: one moving picture, two or three short sentences ---- */
  card(id) {
    this.$('.rcard')?.remove(); this.open1 = null; if (!id) { if (this.held) { this.held = false; this.toggle(true); } return; } const [n, v, p, more] = INFO[id]; if (this.play && !this.over) { this.held = true; this.toggle(false); }
    const d = document.createElement('aside'); d.className = 'rcard'; d.innerHTML = `<div class="rh"><h3>${n}</h3><button type="button" data-do="shut" aria-label="Close">${I.x}</button></div><canvas></canvas><p>${p}</p><a href="#/${more}">Go deeper in Learn</a>`; this.box.append(d); const c = d.querySelector('canvas'), r = c.getBoundingClientRect(), q = min(2, devicePixelRatio || 1); c.width = r.width * q; c.height = r.height * q; const x = c.getContext('2d'); x.scale(q, q); x.lineCap = 'round'; this.open1 = { x, w: r.width, h: r.height, f: VIZ[v], t: 0 };
  }
  /* ---- Hands ---- */
  input() {
    const el = this.$('.touch'), P = new Map(); let sx, sy, mv, pd;
    el.onpointerdown = e => { P.set(e.pointerId, [e.clientX, e.clientY]); el.setPointerCapture(e.pointerId); if (P.size === 1) { sx = e.clientX; sy = e.clientY; mv = 0; } this.grab = true; };
    el.onpointermove = e => { const p = P.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY; mv += abs(dx) + abs(dy); if (P.size === 2) { const [a, b] = [...P.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); const o = this.stopped ? this.lab : this; if (pd) o.zoom = clamp(o.zoom * pd / d, .5, this.stopped ? 1.6 : 5); pd = d; return; } if (this.stopped) { this.lab.dy += dx * .008; this.lab.dp = clamp(this.lab.dp + dy * .006, -1.2, 1.2); return; } const s = this.state === 'home' ? .0016 : .0052; this.dy += dx * s; this.dp = clamp(this.dp + dy * s * .8, -1.2, 1.2); if (this.state === 'home') this.dy = clamp(this.dy, -.35, .35); };
    el.onpointerup = el.onpointercancel = e => { P.delete(e.pointerId); pd = 0; if (!P.size) this.grab = false; if (e.type === 'pointerup' && mv < 9) this.tap(sx, sy); };
    this.box.addEventListener('wheel', e => { if (e.target.closest('.rcard, .done, .blist')) return; e.preventDefault(); if (this.state === 'fly' && this.mode !== 'whole' && !this.over && !this.stopped) this.move(e.deltaY * .0016); }, { passive: false });
    this.box.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
      if ('pick' in d) this.pick(d.pick); else if (d.net) { this.lab.k = d.net; this.auto = false; this.tell(true); } else if (d.do === 'more') { this.auto = true; this.more(1); } else if (d.do === 'less') { this.auto = false; this.more(-1); } else if (d.mode) this.view(d.mode); else if (d.info) this.open1 ? this.card(null) : this.card(d.info); else if (d.ride) { this.state = ''; this.go('ride/' + d.ride); if (d.ride === this.kind) this.start(d.ride, 0); }
      else if (d.do === 'skip') this.leave(); else if (d.do === 'exit') this.go(this.state === 'basics' ? 'basics' : 'ride'); else if (d.do === 'shut') this.card(null); else if (d.do === 'play') this.over ? this.again() : this.toggle(); else if (d.do === 'again') this.again(); else if (d.do === 'next') this.step(1); else if (d.do === 'prev') this.step(-1);
      else if (d.do === 'voice' || d.do === 'music') { const A = this.air, v = !A[d.do]; if (d.do === 'voice') { A.setVoice(v); this.auto = true; if (v) this.speak(); } else A.setMusic(v); b.innerHTML = this.face(d.do); b.setAttribute('aria-pressed', v); }
    });
    let line = null; const seek = e => { const r = line.getBoundingClientRect(); let s = clamp((e.clientX - r.left) / r.width, 0, .9999) * this.tot, i = 0; while (s > this.L[i].s) s -= this.L[i++].s; this.$('.done')?.remove(); if (i !== this.i || this.over) this.jump(i); this.x = s / this.L[i].s; };
    this.box.addEventListener('pointerdown', e => { line = e.target.closest('.line'); if (line) { line.setPointerCapture(e.pointerId); this.card(null); seek(e); } }); this.box.addEventListener('pointermove', e => line && seek(e)); this.box.addEventListener('pointerup', () => line = null); this.box.addEventListener('pointercancel', () => line = null);
  }
  tap(x, y) { if (this.state === 'home') { if (!this.stepName) this.pick('pick'); return; } if (this.air.asleep) return; if (this.stopped) { this.auto = !this.auto; if (this.state === 'fly') this.air.hold(!this.auto); return; } if (this.over) return; if (this.open1) return this.card(null); let b = null, bd = 60; for (const p of this.P) if (p.op > .4) { const d = Math.hypot(p.ax - x, p.ay - y); if (d < bd) { bd = d; b = p; } } if (b) b.el.click(); else if (this.mode !== 'whole') this.toggle(); }
  pick(id) { if (KINDS[id]) { this.dive = { id, t: 0 }; this.$('.ui').innerHTML = ''; } else this.go(id ? 'ride/' + id : 'ride'); }
  step(d) { if (this.stopped) return this.more(d); this.card(null); this.$('.done')?.remove(); if (this.over && d < 0) { this.jump(this.L.length - 1); return this.toggle(true); } if (d < 0 && this.x > .3) { this.x = 0; return; } if (d > 0 && !this.over && this.L[this.i].stop && this.mode !== 'whole') { this.x = .999; this.cut = true; return this.halt(); } this.jump(this.i + d); if (!this.over && !this.calm) this.toggle(true); }
  again() { this.$('.done')?.remove(); this.over = false; this.jump(0); this.toggle(true); }
  move(v) { this.x += v; if (this.x < 0) { if (this.i) { const r = this.L[this.i - 1].r; this.i--; this.x = .999; if (r !== this.L[this.i + 1].r) this.flash = 1; this.arrive(); } else this.x = 0; } else if (this.x >= 1) { if (this.L[this.i].stop && this.mode !== 'whole') { this.x = .999; return this.halt(); } if (this.i + 1 < this.L.length) { const same = this.L[this.i + 1].r === this.L[this.i].r; this.i++; this.x = 0; const a = this.dy, b = this.dp; if (!same) this.flash = 1; this.arrive(); if (same) { this.dy = a; this.dp = b; } } else { this.x = 1; this.end(); } } }
  keys(e) { if (this.state === 'basics') { if (this.stopped && !document.querySelector('dialog[open]')) { if (e.key === 'Escape') this.go('basics'); else if (e.key === 'ArrowRight') this.more(1); else if (e.key === 'ArrowLeft') this.more(-1); } return; } if (e.target.matches('input') || this.state !== 'fly') { if (e.key === 'Escape' && this.state === 'home' && this.stepName) this.pick(this.stepName === 'pick' ? '' : 'pick'); return; } const k = e.key; if (k === 'Escape') this.stopped ? this.leave() : this.open1 ? this.card(null) : this.mode === 'whole' ? this.view('wave') : this.go('ride'); else if (k === 'ArrowRight') this.step(1); else if (k === 'ArrowLeft') this.step(-1); else if (k === ' ' && !e.target.closest('button')) { e.preventDefault(); this.over ? this.again() : this.toggle(); } }

  /* ---- Every frame ---- */
  frame(dt) {
    const e = this.eng, c = this.cam, W = e.W, H = e.H; this.t += dt; const t = this.t, k5 = 1 - exp(-dt * 5), R0 = this.room; if (!R0) return;
    c.aspect = W / H; c.fov = W < H ? 74 : 60; U.t.value = t; U.dpr.value = e.dpr; const TAN = tan(c.fov * PI / 360); U.px.value = H * e.dpr / (2 * TAN);
    this.yaw += (this.dy - this.yaw) * k5 * 1.6; this.pitch += (this.dp - this.pitch) * k5 * 1.6;
    if (this.state === 'home' || this.state === 'basics') this.homeFrame(dt, t, c, W, H, TAN, k5); else if (this.state === 'fly') this.flyFrame(dt, t, c, W, H, TAN, k5);
    this.flash = max(0, this.flash - dt * .9); const fl = this.$f ||= this.$('.flash'), v = max(this.flash, this.pre || 0); if (v !== this.fv) fl.style.opacity = this.fv = v;
    if (this.open1) { const o = this.open1; o.t += dt; o.x.clearRect(0, 0, o.w, o.h); o.f(o.x, o.w, o.h, o.t); }
    const bg = (this.mode === 'whole' && this.map && this.state === 'fly' ? this.map : this.room).bg; e.r.setClearColor((bg[0] * 255 << 16) | (bg[1] * 255 << 8) | bg[2] * 255 | 0, 1); if (this.lab.v < .999 || !this.stopped) e.r.render(this.scene, c); else e.r.clear(); this.place(c, W, H, k5);
    if (this.stopped || this.lab.v) { const s = this.$('.say'), b = this.$('.lbar'), low = H < 520, r = { left: low ? W * .4 : 12, right: W - 12, top: low ? 56 : (s ? s.offsetTop + s.offsetHeight : 150) + 12, bot: H - (b?.offsetHeight || 60) - 26 }; if (this.lab.frame(dt, W, H, e.dpr, r) && this.lab.d) { U.px.value = H * e.dpr / (2 * tan(this.lab.cam.fov * PI / 360)); U.near.value = .01; e.r.autoClear = false; e.r.clearDepth(); e.r.render(this.lab.scene, this.lab.cam); e.r.autoClear = true; } }
    this.lag = (this.lag || .016) * .97 + dt * .03; if (t > 4 && this.lag > .032 && e.dpr > 1 && t - (this.trim || 0) > 2.500) { e.dpr = max(1, e.dpr - .35); this.trim = t; e.size(); }
  }
  homeFrame(dt, t, c, W, H, TAN, k) {
    const R = this.room; R.fade.value = min(1, R.fade.value + dt * 1.2); let z = this.stepName ? 4.3 : 3.2; const s = this.calm || this.stepName ? 0 : sin(t * .4) * .05; if (W > H) z *= 1.12; let px = .1 + s, py = 1.45, look = V(0, this.stepName ? 2.3 : 1.98, 0), near = .04;
    if (this.dive) { const d = this.dive; d.t += dt * (this.calm ? 4 : .75); const q = d.t * d.t * (3 - 2 * min(1, d.t)); z = mix(4.3, .12, min(1, q)); look = V(0, 2.3, 0).lerp(V(0, 1.09, 0), min(1, d.t * 1.7)); px *= 1 - min(1, q); py = mix(1.45, 1.09, min(1, q)); this.pre = step(.7, 1, d.t); if (d.t >= 1) { this.dive = null; this.pre = 0; this.flash = 1; this.state = ''; this.go('ride/' + d.id); return; } }
    const goal = V(px + sin(this.yaw) * z, py + this.pitch * 1.2, cos(this.yaw) * z); if (this.cut || this.dive) { this.pos.copy(goal); this.dir.copy(look); this.cut = false; } else { this.pos.lerp(goal, k * .7); this.dir.lerp(look, k * .7); } c.position.copy(this.pos); c.up.set(0, 1, 0); c.lookAt(this.dir); c.near = near; c.far = 2600; c.clearViewOffset(); c.updateProjectionMatrix(); U.near.value = .05; R.tick(t, 0, c.position, W / H); R.phone.rotation.y = sin(t * .5) * .12;
    c.updateMatrixWorld(); const el = this.$('.tapme'); if (el) { const v = V(0, 1.09, .05).project(c); el.style.transform = `translate(${(v.x + 1) / 2 * W}px,${(1 - v.y) / 2 * H}px)`; }
    if (this.stepName === 'pick' && !this.dive) { let up; for (const [id, p] of [['satellite', R.bird.position.clone()], ['tower', R.tower.clone()]]) { const b = this.$(`[data-pick=${id}]`), v = p.project(c), w = b.offsetWidth, x = clamp((v.x + 1) / 2 * W, w / 2 + 12, id === 'tower' ? Math.max(w / 2 + 12, V(-.52, 1.1, 0).project(c).x * W / 2 + W / 2 - w / 2 - 6) : W - w / 2 - 12), h = b.offsetHeight; let y = clamp((1 - v.y) / 2 * H, 120, H - 200); if (up && x + w / 2 + 6 > up[0]) y = Math.max(y, up[1] + 8 - 46); up = [x - w / 2, y + 46 + h]; b.style.transform = `translate(${Math.round(x - w / 2)}px,${Math.round(y + 46)}px)`; } }
  }
  flyFrame(dt, t, c, W, H, TAN, k) {
    this.lead(dt);
    if (this.play && !this.over && !this.stopped) { this.slow = min(1, (this.slow || 0) + dt * .7); const l = this.L[this.i], out = (1 - this.x) * l.s; const v = dt / l.s * this.slow * (l.stop ? clamp(.12 + out * .6) : 1); this.move(this.air.busy ? min(v, (1 - this.x) / (this.air.left + .25) * dt) : v); } const l = this.L[this.i], last = this.i === this.L.length - 1, R = this.room, x = this.x, u = mix(l.a, l.b, x), nextRoom = !last && this.L[this.i + 1].r !== l.r; this.pre = nextRoom && !l.stop && this.mode !== 'whole' ? step(.93, 1, x) : 0;
    const all = this.mode === 'whole' && this.map; this.fold = clamp((this.fold || 0) + (all ? dt : -dt) * 3); const w = R.wave(u); if (!this.calm) this.slip += dt * (this.play ? .16 : .3) * (w.light ? 2 : 1); R.g.visible = !all; this.wave.show(!all);
    if (this.map) { this.map.g.visible = !!all; this.map.fade.value = min(1, this.map.fade.value + dt * 2); }
    const q = this.f; R.path.at(u, q); const ku = R.k(u);
    if (all) { const M = this.map, top = 150, bot = 250, ph = max(.3, (H - top - bot) / H), A = W / H, z = max(M.view.h / (TAN * ph), M.view.w / (TAN * A) * (W > 999 ? 1.3 : 1.06)) * this.zoom; c.position.set(sin(this.yaw) * z, M.view.c.y + this.pitch * z * .5, cos(this.yaw) * z); c.up.set(0, 1, 0); c.lookAt(M.view.c); c.near = .1; c.far = 120; c.setViewOffset(W, H, 0, (bot - top) / 2, W, H); U.near.value = .01; const s = mix(l.w[0], l.w[1], x), i = min(M.stops.length - 2, floor(s)); M.dot.position.lerpVectors(M.stops[i], M.stops[i + 1], clamp(s - i)); M.dot.scale.setScalar(1 + sin(t * 5) * .15); this.cut = true; }
    else {
      this.wave.update(R.path, u, ku, w, this.slip); const gz = R.gaze?.(u), side = this.mode === 'side', D = V().copy(q.t); let up = V().copy(q.u); if (gz) { D.lerp(gz.d, gz.w).normalize(); up.lerp(V(0, 1, 0), clamp(gz.w * 1.3)); } up.lerp(V(0, 1, 0), .92 * (1 - step(.55, .9, abs(D.y)))); up.addScaledVector(D, -up.dot(D)).normalize();
      const S = V().crossVectors(D, up).normalize(); D.applyAxisAngle(up, this.yaw).applyAxisAngle(S, this.pitch); up.applyAxisAngle(S, this.pitch); S.crossVectors(D, up);
      const g = gz?.w || 0, back = (side ? 4.6 : mix(1.25, 2.7, g)) * this.zoom, h = side ? 1.5 : mix(.42, .5, g), sd = side ? -1.6 : mix(-.5, -.35, g) * (W < H ? .55 : 1), goal = V().copy(q.p).addScaledVector(D, -back * ku).addScaledVector(up, h * ku).addScaledVector(S, sd * ku);
      if (this.cut) { this.dir.copy(D); this.up.copy(up); this.off = goal.clone().sub(q.p); this.cut = false; } else { this.dir.lerp(D, k * .9).normalize(); this.up.lerp(up, k * .9).normalize(); this.off.lerp(goal.sub(q.p), k * 1.2); }
      c.position.copy(q.p).add(this.off); if (R.sky && c.position.y < .35) c.position.y = .35; c.up.copy(this.up); const at = V().copy(q.p).addScaledVector(this.dir, 5 * ku).addScaledVector(this.up, side ? .2 * ku : 0); c.lookAt(at); c.near = max(.015, ku * .06); c.far = R.sky ? 2600 : 200; c.setViewOffset(W, H, 0, H * (W < H ? .035 : .03), W, H); U.near.value = ku * .45; R.tick?.(t, u, c.position);
    }
    c.updateProjectionMatrix(); const E = this.el; if (E) { const put = (e, s) => { if (e._ !== s) e.innerHTML = e._ = s; }; put(E.km, dist(mix(l.km[0], l.km[1], x))); put(E.ms, time(mix(l.ms[0], l.ms[1], x))); const [a, b] = l.m(x); put(E.ml, a); put(E.mm, b); this.fill.forEach((f, i) => { const v = i < this.i ? 1 : i > this.i ? 0 : x; if (f._ !== v) f.style.transform = `scaleX(${f._ = v})`; }); }
  }
  place(c, W, H, k) {
    let d = ''; const all = this.mode === 'whole', used = []; for (const p of this.P || []) {
      const a = p.at(); if (!a) { p.el.style.opacity = 0; continue; } const v = V().copy(a).project(c), z = a.distanceTo(c.position), near = this.room.k?.(this.L ? mix(this.L[this.i].a, this.L[this.i].b, this.x) : 0) || 1; p.ax = (v.x + 1) / 2 * W; p.ay = (1 - v.y) / 2 * H;
      const ok = v.z < 1 && p.ax > -30 && p.ax < W + 30 && p.ay > 40 && p.ay < H - 150 && (all || z > near * 1.2) && !this.over && !this.stopped && !(this.open1 && W < 1000); p.op += ((ok ? 1 : 0) - p.op) * min(1, k * 1.5); if (!p.w) p.w = p.el.offsetWidth;
      const lx = clamp(p.ax, p.w / 2 + 10, W - p.w / 2 - 10); let ly = clamp(p.ay + (all ? 34 : -44), W < 1000 ? 158 : 196, H - 232); for (let n = 0; n < 4; n++) for (const [ux, uy, uw] of used) if (abs(ux - lx) < (uw + p.w) / 2 + 6 && abs(uy - ly) < 40) ly = uy + (ly >= uy ? 41 : -41); if (ok) used.push([lx, ly, p.w]);
      p.el.style.opacity = p.op; p.el.style.pointerEvents = p.op > .4 ? 'auto' : 'none'; p.el.style.transform = `translate(${(lx - p.w / 2).toFixed(1)}px,${(ly - 17).toFixed(1)}px)`; if (p.op > .5) d += `M${p.ax.toFixed(1)} ${p.ay.toFixed(1)}L${clamp(p.ax, lx - p.w / 2 + 12, lx + p.w / 2 - 12).toFixed(1)} ${(ly + (ly > p.ay ? -17 : 17)).toFixed(1)}`;
    } (this.$p ||= this.$('.pins path')).setAttribute('d', d);
  }
}
