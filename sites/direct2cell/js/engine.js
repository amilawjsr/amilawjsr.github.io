// One canvas, one crowd of particles. A scene says where each one belongs; the engine does the travelling.
import * as T from '../vendor/three.js';
import { N as LN, BITS } from './land.js';

export const C = {
  down: [1, .52, .24], up: [.3, .92, .72], sat: [1, .92, .78], blue: [.42, .62, 1], pink: [1, .45, .62],
  gold: [1, .78, .3], land: [.36, .78, .68], sea: [.12, .26, .38], mute: [.34, .4, .5], dim: [.13, .17, .24],
};
export const HEX = Object.fromEntries(Object.entries(C).map(([k, v]) => [k, '#' + v.map(x => Math.round(x * 255).toString(16).padStart(2, '0')).join('')]));

// Points on land, as unit vectors. Longitude 0 faces +z, north is +y.
export const LAND = (() => {
  const raw = atob(BITS), out = [], G = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < LN; i++) if (raw.charCodeAt(i >> 3) & (1 << (i & 7))) {
    const y = 1 - (2 * i + 1) / LN, r = Math.sqrt(1 - y * y), lon = i * G;
    out.push(Math.sin(lon) * r, y, Math.cos(lon) * r);
  }
  // Shuffled, so any slice of the list is an even sample of the whole
  const n = out.length / 3; let s = 7;
  for (let i = n - 1; i > 0; i--) { s = (s * 16807) % 2147483647; const j = s % (i + 1); for (let k = 0; k < 3; k++) [out[i * 3 + k], out[j * 3 + k]] = [out[j * 3 + k], out[i * 3 + k]]; }
  return new Float32Array(out);
})();
export const LANDN = LAND.length / 3;
export const ll = (lat, lon, R = 1) => { const a = lat * Math.PI / 180, o = lon * Math.PI / 180; return [Math.sin(o) * Math.cos(a) * R, Math.sin(a) * R, Math.cos(o) * Math.cos(a) * R]; };

const MAX = 16000, ease = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x), FOV = 34, TAN = Math.tan(FOV * Math.PI / 360);
export const RA = new Float32Array(MAX), RB = new Float32Array(MAX), RC = new Float32Array(MAX);
{ let s = 11; const r = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; for (let i = 0; i < MAX; i++) { RA[i] = r(); RB[i] = r(); RC[i] = r(); } }

const vert = `attribute vec4 col; attribute float size; uniform float px; varying vec4 vc;
void main(){ vec4 m=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*m; float s=size*px/max(.1,-m.z)*3.1; float c=clamp(s,2.4,90.); gl_PointSize=c; vc=vec4(col.rgb,min(1.,col.a)*min(1.,s/c+.35)); }`;
const frag = `varying vec4 vc; void main(){ float d=length(gl_PointCoord-.5)*2.; if(d>1.) discard; float core=smoothstep(.5,.3,d), glow=pow(1.-d,2.6)*.42; float a=vc.a*(core+glow); gl_FragColor=vec4((vc.rgb+vec3(core*.1))*a, a*.72); }`;

export class Engine {
  constructor(canvas, layer, onTap) {
    this.canvas = canvas; this.layer = layer; this.onTap = onTap;
    this.r = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.r.setClearColor(0, 0);
    this.scene = new T.Scene(); this.cam = new T.PerspectiveCamera(FOV, 1, .05, 400);
    const key = new T.DirectionalLight(0xffe2c4, 2.6); key.position.set(4, 5, 6);
    const rim = new T.DirectionalLight(0x6f9bff, 1.6); rim.position.set(-6, -2, -3);
    this.scene.add(key, rim, new T.AmbientLight(0x8899bb, .9));
    const small = Math.min(innerWidth, innerHeight) < 600 || (navigator.hardwareConcurrency || 8) < 6;
    this.n = small ? 8500 : 15000; this.dpr = Math.min(small ? 1.75 : 2, devicePixelRatio || 1);
    const g = this.geo = new T.BufferGeometry();
    this.pos = new Float32Array(this.n * 3); this.col = new Float32Array(this.n * 4); this.siz = new Float32Array(this.n);
    this.p0 = new Float32Array(this.n * 3); this.c0 = new Float32Array(this.n * 4); this.s0 = new Float32Array(this.n);
    for (let i = 0; i < this.n; i++) { const a = RA[i] * 6.283, b = Math.acos(2 * RB[i] - 1), R = 5 + RC[i] * 9; this.pos.set([Math.sin(b) * Math.cos(a) * R, Math.cos(b) * R, Math.sin(b) * Math.sin(a) * R], i * 3); this.col.set([.5, .6, .8, 0], i * 4); this.siz[i] = .01; }
    g.setAttribute('position', new T.BufferAttribute(this.pos, 3).setUsage(35048));
    g.setAttribute('col', new T.BufferAttribute(this.col, 4).setUsage(35048));
    g.setAttribute('size', new T.BufferAttribute(this.siz, 1).setUsage(35048));
    this.mat = new T.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms: { px: { value: 1 } }, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendEquation: T.AddEquation });
    this.points = new T.Points(g, this.mat); this.points.frustumCulled = false; this.points.renderOrder = 5; this.scene.add(this.points);
    this.svg = layer.querySelector('path'); this.labels = []; this.old = []; this.v = {};
    this.yaw = this.dyaw = 0; this.pitch = this.dpitch = 0; this.zoom = 1; this.tgt = new T.Vector3(); this.rect = null; this.focus = null; this.depth = 0;
    this.still = matchMedia('(prefers-reduced-motion: reduce)').matches; this.t = 0; this.slow = 0;
    this.#drag(); this.last = performance.now(); this.loop = this.loop.bind(this); requestAnimationFrame(this.loop);
    addEventListener('resize', () => this.size()); this.size();
  }
  size() {
    const w = innerWidth, h = innerHeight; this.W = w; this.H = h; this.r.setPixelRatio(this.dpr); this.r.setSize(w, h, false);
    this.cam.aspect = w / h; this.mat.uniforms.px.value = h * this.dpr / (2 * TAN);
  }
  setRect(r) { this.rectTo = { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height, l: r.left, t: r.top, r: r.right, b: r.bottom }; if (!this.rect) this.rect = { ...this.rectTo }; }

  /** Swap in a scene. `make` gets the live values and says where everything belongs */
  show(make, values, hots, onHot, fast) {
    this.v = values; this.port = this.rectTo ? this.rectTo.w < this.rectTo.h * 1.05 : true;
    const g = new T.Group(), mats = [], s = make({ v: values, port: this.port, g, T, n: this.n });
    g.traverse(o => { if (o.material) { const m = o.material; m.transparent = true; const base = m.uniforms?.o ? m.uniforms.o.value : m.opacity; mats.push([m, base]); } });
    if (this.cur) this.old.push({ g: this.cur.g, mats: this.cur.mats, a: this.cur.a });
    this.p0.set(this.pos); this.c0.set(this.col); this.s0.set(this.siz);
    this.cur = { ...s, g, mats, a: 0 }; this.scene.add(g);
    let i = 0; const total = s.parts.reduce((a, p) => a + p[0], 0);
    this.cur.runs = s.parts.map(([share, fn], k) => { const n = k === s.parts.length - 1 ? this.n - i : Math.floor(this.n * share / total); const run = { i, n, fn }; i += n; return run; });
    this.m0 = this.t; this.dur = fast || this.still ? .5 : 1.5; this.focus = null; this.depth = 0; this.zoom = 1;
    this.dyaw = this.dpitch = 0; this.yaw0 = s.view?.[0] ?? 0; this.pitch0 = s.view?.[1] ?? 0;
    this.labels.forEach(l => { l.el.classList.add('gone'); setTimeout(() => l.el.remove(), 260); }); this.labels = [];
    const add = (html, at, o) => {
      const el = document.createElement(o.id ? 'button' : 'span'); el.className = o.id ? 'hot' : 'tag'; if (o.cls) el.className += ' ' + o.cls; el.innerHTML = html; el.style.opacity = 0;
      if (o.id) { el.type = 'button'; el.onclick = () => onHot(o.id); if (o.color) el.style.setProperty('--c', o.color); }
      this.layer.append(el); this.labels.push({ el, at, off: o.id && s.off?.[o.id], ...o, w: 0, h: 0, x: null, y: null, dx: 0, dy: 0, k: this.labels.length });
    };
    for (const h of hots) { const at = s.hot?.[h.id]; if (at) add(`<i></i><b>${h.n}</b>`, at, { id: h.id, color: h.color, cls: h.cls, dy: h.dy }); }
    for (const [text, at, cls] of s.tags || []) add(typeof text === 'function' ? '' : text, at, { fn: typeof text === 'function' ? text : null, cls });
  }
  setFocus(id, depth = 0) { this.focus = id; this.depth = depth; for (const l of this.labels) if (l.id) { l.el.classList.toggle('on', l.id === id); l.el.classList.toggle('off', !!id && l.id !== id); } }
  at(a) { return typeof a === 'function' ? a(this.t) : a; }

  loop(now) {
    requestAnimationFrame(this.loop);
    const raw = (now - this.last) / 1000, dt = Math.min(.05, raw); this.last = now; if (document.hidden) return; if (this.guest) return this.guest.frame(dt); if (!this.cur || !this.rect) return;
    this.t += dt; const t = this.t, st = this.still ? this.m0 : t, cur = this.cur, k = 1 - Math.exp(-dt * 5.5);
    // Drop detail if this device can't keep up
    if (t > 3 && t - this.m0 > 1.6) { this.slow = this.slow * .97 + raw * .03; if (this.slow > .03 && this.dpr > 1 && t - (this.cut || 0) > 2) { this.dpr = Math.max(1, this.dpr - .35); this.cut = t; this.size(); } }
    const mt = (t - this.m0) / this.dur, done = mt > 1.5, o = { x: 0, y: 0, z: 0, r: 0, g: 0, b: 0, a: 0, s: .02 }, { pos, col, siz, p0, c0, s0 } = this;
    const dim = this.focus ? .72 : 1, pt = cur.pt || 1; cur.tick?.(st, dt, this.v);
    for (const run of cur.runs) for (let j = 0, i = run.i; j < run.n; j++, i++) {
      o.a = 1; o.s = .02; o.z = 0; run.fn(o, j, run.n, st, i);
      const p = i * 3, q = i * 4;
      if (done) { pos[p] = o.x; pos[p + 1] = o.y; pos[p + 2] = o.z; col[q] = o.r; col[q + 1] = o.g; col[q + 2] = o.b; col[q + 3] = o.a * dim; siz[i] = o.s * pt; continue; }
      const e = ease(mt * 1.5 - RA[i] * .5), f = 1 - e, arc = this.still ? 0 : Math.sin(e * 3.1416) * .55;
      pos[p] = p0[p] * f + o.x * e + arc * (RB[i] - .5); pos[p + 1] = p0[p + 1] * f + o.y * e + arc * (RC[i] - .5); pos[p + 2] = p0[p + 2] * f + o.z * e + arc * RA[i];
      col[q] = c0[q] * f + o.r * e; col[q + 1] = c0[q + 1] * f + o.g * e; col[q + 2] = c0[q + 2] * f + o.b * e; col[q + 3] = c0[q + 3] * f + o.a * dim * e; siz[i] = s0[i] * f + o.s * pt * e;
    }
    this.geo.attributes.position.needsUpdate = this.geo.attributes.col.needsUpdate = this.geo.attributes.size.needsUpdate = true;
    const fade = (x, a) => { for (const [m, base] of x.mats) { const v = base * a; if (m.uniforms?.o) m.uniforms.o.value = v; else m.opacity = v; } x.g.visible = a > .01; };
    cur.a = Math.min(1, cur.a + dt * 1.3); fade(cur, ease(cur.a * 1.4 - .4));
    this.old = this.old.filter(x => { x.a -= dt * 3; if (x.a > 0) { fade(x, x.a); return true; } this.scene.remove(x.g); x.g.traverse(m => { m.geometry?.dispose(); m.material?.dispose(); }); return false; });
    // Camera
    for (const key in this.rectTo) this.rect[key] += (this.rectTo[key] - this.rect[key]) * k;
    const R = this.rect, [hw, hh] = this.port ? cur.size : cur.wide || cur.size;
    let ppu = Math.min(R.w / 2 / hw, R.h / 2 / hh), tx = cur.look?.[0] || 0, ty = cur.look?.[1] || 0, tz = cur.look?.[2] || 0;
    const fa = this.focus && cur.hot?.[this.focus]; if (fa) { const a = this.at(fa), w = cur.near ?? .8; tx += (a[0] - tx) * w; ty += (a[1] - ty) * w; tz += (a[2] - tz) * w; ppu *= (cur.push ?? 1.5) * (1 + this.depth * .22); }
    ppu *= this.zoom; const dist = this.H / 2 / (TAN * ppu); if (!this.dist) this.dist = dist * 2.2;
    this.dist += (dist - this.dist) * k; this.tgt.x += (tx - this.tgt.x) * k; this.tgt.y += (ty - this.tgt.y) * k; this.tgt.z += (tz - this.tgt.z) * k;
    if (!cur.free && !this.held) { this.dyaw *= 1 - k * .35; this.dpitch *= 1 - k * .35; }
    const sway = this.still ? 0 : Math.sin(t * .35) * (cur.sway ?? .05), y1 = this.yaw0 + this.dyaw + sway, p1 = Math.max(-1.45, Math.min(1.45, this.pitch0 + this.dpitch));
    this.yaw += (y1 - this.yaw) * k * 1.4; this.pitch += (p1 - this.pitch) * k * 1.4;
    const cp = Math.cos(this.pitch), c = this.cam; c.position.set(this.tgt.x + Math.sin(this.yaw) * cp * this.dist, this.tgt.y + Math.sin(this.pitch) * this.dist, this.tgt.z + Math.cos(this.yaw) * cp * this.dist); c.lookAt(this.tgt);
    c.near = Math.max(.02, this.dist * .02); c.far = this.dist * 6 + 60; c.setViewOffset(this.W, this.H, this.W / 2 - R.x, this.H / 2 - R.y, this.W, this.H);
    this.r.render(this.scene, c); this.#place(R, k);
  }
  #place(R, k) {
    const v = this.tmp ||= new T.Vector3(), L = this.labels, W = this.W, H = this.H; let d = '';
    for (const l of L) {
      if (!l.w) { l.w = l.el.offsetWidth; l.h = l.el.offsetHeight; }
      if (l.fn) { const s = l.fn(this.v); if (s !== l.txt) { l.el.innerHTML = l.txt = s; l.w = l.el.offsetWidth; } }
      const a = this.at(l.at); v.set(a[0], a[1], a[2] || 0).project(this.cam); l.ax = (v.x + 1) / 2 * W; l.ay = (1 - v.y) / 2 * H; l.hid = v.z > 1 || a[3] === 0;
      if (l.id) { const f = l.off || [0, l.dy || 26]; l.tx = Math.max(R.l + l.w / 2, Math.min(R.r - l.w / 2, l.ax + f[0])); l.ty = l.ay + f[1]; } else { l.tx = l.ax; l.ty = l.ay; }
    }
    const H1 = L.filter(l => l.id && !l.hid && (!this.focus || l.id === this.focus));
    for (let it = 0; it < 24; it++) {
      let moved = false;
      for (let i = 0; i < H1.length; i++) for (let j = i + 1; j < H1.length; j++) {
        const a = H1[i], b = H1[j], ox = (a.w + b.w) / 2 + 6 - Math.abs(a.tx - b.tx), oy = (a.h + b.h) / 2 + 5 - Math.abs(a.ty - b.ty);
        if (ox <= 0 || oy <= 0) continue; moved = true;
        const X = ox < oy || (it > 12 && it % 2), k = X ? 'tx' : 'ty', s = (a[k] === b[k] ? i < j : a[k] < b[k]) ? 1 : -1, d = (X ? ox : oy) / 2; a[k] -= s * d; b[k] += s * d;
      }
      for (const l of H1) { l.tx = Math.max(R.l + l.w / 2, Math.min(R.r - l.w / 2, l.tx)); l.ty = Math.max(R.t + l.h / 2, Math.min(R.b - l.h / 2, l.ty)); }
      if (!moved) break;
    }
    for (const l of L) {
      if (l.x === null) { l.x = l.tx; l.y = l.ty; } else if (l.id) { const q = Math.min(1, k * 1.8); l.x += (l.tx - l.x) * q; l.y += (l.ty - l.y) * q; } else { l.x = l.tx; l.y = l.ty; }
      const age = Math.max(0, Math.min(1, (this.t - this.m0 - .55 - l.k * .06) * 3));
      const show = l.hid ? 0 : this.focus && !l.id ? age * .5 : this.focus && l.id !== this.focus ? 0 : age;
      if (show !== l.op) { l.el.style.opacity = l.op = show; l.el.style.pointerEvents = show > .2 && l.id ? 'auto' : 'none'; }
      l.el.style.transform = `translate(${(l.x - l.w / 2).toFixed(1)}px,${(l.y - l.h / 2).toFixed(1)}px)`;
      if (l.id && show > .5) { const s = l.y > l.ay ? -1 : 1, ey = l.y + s * l.h / 2; if (Math.abs(ey - l.ay) > 5 || Math.abs(l.x - l.ax) > l.w / 2) d += `M${l.ax.toFixed(1)} ${l.ay.toFixed(1)}L${Math.max(l.x - l.w / 2 + 12, Math.min(l.x + l.w / 2 - 12, l.ax)).toFixed(1)} ${ey.toFixed(1)}`; }
    }
    this.svg.setAttribute('d', d);
    // A small tag gives way to a label that lands on it
    for (const l of L) if (!l.id && l.op) { const hit = H1.some(h => Math.abs(h.x - l.x) < (h.w + l.w) / 2 && Math.abs(h.y - l.y) < (h.h + l.h) / 2 - 4); l.el.style.visibility = hit ? 'hidden' : ''; }
  }
  #drag() {
    const c = this.canvas, P = new Map(); let sx, sy, moved, pd;
    c.addEventListener('pointerdown', e => { P.set(e.pointerId, [e.clientX, e.clientY]); c.setPointerCapture(e.pointerId); if (P.size === 1) { sx = e.clientX; sy = e.clientY; moved = 0; } this.held = true; });
    c.addEventListener('pointermove', e => {
      const p = P.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; p[0] = e.clientX; p[1] = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
      if (P.size === 2) { const [a, b] = [...P.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pd) this.zoom = Math.max(.5, Math.min(4, this.zoom * d / pd)); pd = d; return; }
      const f = this.cur?.free ? 1 : .45; this.dyaw -= dx * .007 * f; this.dpitch = Math.max(-1.4 - this.pitch0, Math.min(1.4 - this.pitch0, this.dpitch + dy * .006 * f));
      if (!this.cur?.free) { this.dyaw = Math.max(-.9, Math.min(.9, this.dyaw)); }
    });
    const up = e => {
      if (!P.delete(e.pointerId)) return; pd = 0; if (!P.size) this.held = false;
      if (e.type === 'pointerup' && moved < 9) { let best = null, bd = 64; for (const l of this.labels) if (l.id && !l.hid) { const d = Math.hypot(l.ax - sx, l.ay - sy); if (d < bd) { bd = d; best = l; } } this.onTap(best?.id || null); }
    };
    c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
    c.addEventListener('wheel', e => { e.preventDefault(); this.zoom = Math.max(.5, Math.min(4, this.zoom * Math.exp(-e.deltaY * .0012))); }, { passive: false });
  }
}

/* ---------- Things scenes are built from ---------- */
export const rgb = (o, c, a = 1) => { o.r = c[0]; o.g = c[1]; o.b = c[2]; o.a = a; };
const std = (color, extra) => new T.MeshStandardMaterial({ color, roughness: .55, metalness: .25, ...extra });
export const basic = (c, opacity = 1, extra) => new T.MeshBasicMaterial({ color: new T.Color(...c), opacity, transparent: true, ...extra });
export function line(g, pts, c, opacity = .5, seg) { const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(pts.flat(), 3)); const l = new (seg ? T.LineSegments : T.Line)(b, new T.LineBasicMaterial({ color: new T.Color(...c), opacity, transparent: true, depthWrite: false })); g.add(l); return l; }
export function globe(g, R, at = [0, 0, 0], tint = [.3, .6, 1]) {
  const m = new T.Mesh(new T.SphereGeometry(R * .993, 64, 48), new T.ShaderMaterial({ transparent: true, uniforms: { o: { value: 1 }, c: { value: new T.Color(...tint) } },
    vertexShader: 'varying vec3 n,v; void main(){ vec4 p=modelViewMatrix*vec4(position,1.); n=normalize(normalMatrix*normal); v=normalize(-p.xyz); gl_Position=projectionMatrix*p; }',
    fragmentShader: 'uniform float o; uniform vec3 c; varying vec3 n,v; void main(){ float f=pow(1.-max(0.,dot(n,v)),2.6), l=max(0.,dot(n,normalize(vec3(.5,.6,.6)))); gl_FragColor=vec4(vec3(.012,.03,.055)+vec3(.02,.05,.08)*l+c*f*.75, o); }' }));
  const h = new T.Mesh(new T.SphereGeometry(R * 1.13, 64, 48), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.BackSide, blending: T.AdditiveBlending, uniforms: { o: { value: 1 }, c: { value: new T.Color(...tint) } },
    vertexShader: 'varying vec3 n,v; void main(){ vec4 p=modelViewMatrix*vec4(position,1.); n=normalize(normalMatrix*normal); v=normalize(-p.xyz); gl_Position=projectionMatrix*p; }',
    fragmentShader: 'uniform float o; uniform vec3 c; varying vec3 n,v; void main(){ float f=pow(max(0.,-dot(n,v))*1.9,3.2); gl_FragColor=vec4(c*f*.55*o, f*o); }' }));
  m.position.set(...at); h.position.set(...at); g.add(m, h); return m;
}
/** Land dots on a globe turned by `spin(t)` */
export const landPart = (R, spin, at = [0, 0, 0], c = C.land, size = .011, a = .8) => (o, j, n, t) => {
  const k = (j % LANDN) * 3, w = spin(t), s = Math.sin(w), q = Math.cos(w), x = LAND[k], y = LAND[k + 1], z = LAND[k + 2], X = x * q + z * s, Z = z * q - x * s;
  o.x = at[0] + X * R; o.y = at[1] + y * R; o.z = at[2] + Z * R; const l = .35 + .75 * Math.max(0, X * .45 + y * .5 + Z * .7); o.r = c[0] * l; o.g = c[1] * l; o.b = c[2] * l; o.a = a * l; o.s = size * R;
};
export const stars = (R = 22) => (o, j, n, t, i) => { const a = RA[i] * 6.283, b = Math.acos(2 * RB[i] - 1), r = R * (.7 + RC[i] * .5); o.x = Math.sin(b) * Math.cos(a) * r; o.y = Math.cos(b) * r; o.z = Math.sin(b) * Math.sin(a) * r; const w = .28 + .22 * Math.sin(t * (1 + RC[i] * 2) + i); o.r = .75; o.g = .82; o.b = 1; o.a = w; o.s = .012 + RC[i] * .022; };
export function satellite(g, s = 1, big) {
  const q = new T.Group(), gold = std(0xd9a441, { metalness: .7, roughness: .35 }), cell = std(0x24407e, { metalness: .4, roughness: .3, emissive: 0x0b1c44 }), pale = std(0xe9e2d2);
  const add = (geo, m, x, y, z) => { const e = new T.Mesh(geo, m); e.position.set(x, y, z); q.add(e); return e; };
  if (big) { add(new T.BoxGeometry(1.7, .05, 1.7), cell, 0, 0, 0); add(new T.BoxGeometry(.4, .2, .4), gold, 0, .12, 0); const p = []; for (let i = -4; i <= 4; i++) p.push([i * .19, -.03, -.85], [i * .19, -.03, .85], [-.85, -.03, i * .19], [.85, -.03, i * .19]); line(q, p, C.gold, .5, true); }
  else { add(new T.BoxGeometry(.62, .1, .36), pale, 0, 0, 0); add(new T.BoxGeometry(.5, .05, .42), gold, 0, -.08, 0); for (const x of [-.86, .86]) { add(new T.BoxGeometry(.92, .015, .36), cell, x, .03, 0); const p = []; for (let i = -4; i <= 4; i++) p.push([x + i * .1, .042, -.18], [x + i * .1, .042, .18]); p.push([x - .46, .042, 0], [x + .46, .042, 0]); line(q, p, C.blue, .55, true); } }
  q.scale.setScalar(s); g.add(q); return q;
}
export function phone(g, s = 1, glow = 0x2f7f6b) {
  const q = new T.Group(), w = .36, h = .76, r = .08, sh = (w, h, r) => { const p = new T.Shape(); p.moveTo(-w + r, -h); p.lineTo(w - r, -h); p.quadraticCurveTo(w, -h, w, -h + r); p.lineTo(w, h - r); p.quadraticCurveTo(w, h, w - r, h); p.lineTo(-w + r, h); p.quadraticCurveTo(-w, h, -w, h - r); p.lineTo(-w, -h + r); p.quadraticCurveTo(-w, -h, -w + r, -h); return p; };
  const body = new T.Mesh(new T.ExtrudeGeometry(sh(w, h, r), { depth: .06, bevelSize: .015, bevelThickness: .015, bevelSegments: 3 }), std(0x2a3340, { metalness: .8, roughness: .3 }));
  const scr = new T.Mesh(new T.ExtrudeGeometry(sh(w - .03, h - .03, r - .02), { depth: .004, bevelEnabled: false }), std(0x0d2024, { emissive: glow, emissiveIntensity: .55 })); scr.position.z = .076;
  q.add(body, scr); for (let i = 0; i < 4; i++) { const b = new T.Mesh(new T.BoxGeometry(.06, .07 + i * .06, .01), basic(C.up, .95)); b.position.set(-.13 + i * .09, -.06 + i * .03, .09); q.add(b); }
  q.scale.setScalar(s); g.add(q); return q;
}
export function dish(g, s = 1) {
  const q = new T.Group(), pts = []; for (let i = 0; i <= 10; i++) pts.push(new T.Vector2(i / 10 * .5, (i / 10) ** 2 * .2)); const b = new T.Mesh(new T.LatheGeometry(pts, 36), std(0xe9e2d2, { side: T.DoubleSide })); b.rotation.set(-.15, 0, -.5); b.position.y = .32; q.add(b);
  const m = new T.Mesh(new T.ConeGeometry(.16, .42, 20), std(0x8390a5)); m.position.y = .12; q.add(m); q.scale.setScalar(s); g.add(q); return q;
}
export function racks(g, s = 1) { const q = new T.Group(); for (let i = 0; i < 3; i++) { const b = new T.Mesh(new T.BoxGeometry(.26, .7, .4), std(0x2d3850, { metalness: .5 })); b.position.set((i - 1) * .3, .35, 0); q.add(b); for (let j = 0; j < 6; j++) { const l = new T.Mesh(new T.BoxGeometry(.18, .02, .01), basic(j % 3 ? C.blue : C.up, .9)); l.position.set((i - 1) * .3, .1 + j * .1, .206); q.add(l); } } q.scale.setScalar(s); g.add(q); return q; }
export function tower(g, s = 1) { const q = new T.Group(), p = [], a = .16; for (let i = 0; i < 6; i++) { const y = i * .2, w = a * (1 - i / 7), y2 = y + .2, w2 = a * (1 - (i + 1) / 7); for (const [x, z] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) p.push([x * w, y, z * w], [x * w2, y2, z * w2], [x * w, y, z * w], [-z * w2, y2, x * w2]); } line(q, p, C.sat, .8, true); for (let i = 0; i < 3; i++) { const b = new T.Mesh(new T.BoxGeometry(.07, .24, .03), std(0xf2ead9)); const w = i * 2.094; b.position.set(Math.sin(w) * .09, 1.12, Math.cos(w) * .09); b.rotation.y = w; q.add(b); } q.scale.setScalar(s); g.add(q); return q; }
export function box(g, x0, y0, x1, y1, c, a = .5, z = 0, fill = 0) { line(g, [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], [x0, y0, z]], c, a); if (fill) { const m = new T.Mesh(new T.PlaneGeometry(x1 - x0, y1 - y0), basic(c, fill, { depthWrite: false, side: T.DoubleSide })); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, z - .01); g.add(m); } }
/** A beam from a to a disc of radius r around b */
export function cone(g, a, b, r, c, op = .13) { const A = new T.Vector3(...a), B = new T.Vector3(...b), h = A.distanceTo(B), m = new T.Mesh(new T.CylinderGeometry(.02, r, h, 48, 1, true), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { o: { value: op }, c: { value: new T.Color(...c) } }, vertexShader: 'varying float y; void main(){ y=uv.y; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform float o; uniform vec3 c; varying float y; void main(){ gl_FragColor=vec4(c,1.)*o*(.35+y*1.2); }' })); m.position.copy(A).lerp(B, .5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), A.clone().sub(B).normalize()); g.add(m); m.userData = { A, B, h }; return m; }
export function aim(m, a, b) { const A = new T.Vector3(...a), B = new T.Vector3(...b); m.scale.y = A.distanceTo(B) / m.userData.h; m.position.copy(A).lerp(B, .5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), A.sub(B).normalize()); }
export { T };
