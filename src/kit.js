/* The workshop: materials that glow, and a builder that turns simple shapes into solid, edge-lit machines. */
import * as T from './three.js';
import { strokes } from './glyphs.js';

export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
export const TAU = Math.PI * 2;
export const CYAN = '#3fd2ff', ICE = '#c4f1ff', AMBER = '#ff9a3c', GOLD = '#ffd08a', CORAL = '#ff5f4c', MINT = '#4df0b4', VIOLET = '#9a86ff', WHITE = '#ffffff';
export const clock = { value: 0 }; // shared by every shader

/* ---------- Materials ---------- */
const std = (o) => new T.MeshStandardMaterial(o);
export const MAT = {
  hull: std({ color: '#131c2c', metalness: 0.9, roughness: 0.34 }),
  dark: std({ color: '#070b14', metalness: 0.7, roughness: 0.16 }),
  plate: std({ color: '#7f90a8', metalness: 0.95, roughness: 0.36 }),
  gold: std({ color: '#c98a4a', metalness: 1, roughness: 0.28 }),
  glow: new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }),
};
const shader = (o) => new T.ShaderMaterial({ side: T.DoubleSide, ...o, uniforms: { uTime: clock, ...o.uniforms } });
const light = { transparent: true, depthWrite: false, blending: T.AdditiveBlending };
/* Glass made of light: bright at grazing angles, with fine scan lines */
export const holo = (alpha = 1) => shader({ ...light, uniforms: { uA: { value: alpha } },
  vertexShader: 'attribute vec3 color; varying vec3 c,n,v; varying float y; void main(){ c=color; n=normalMatrix*normal; vec4 p=modelViewMatrix*vec4(position,1.); v=-p.xyz; y=(modelMatrix*vec4(position,1.)).y+position.y; gl_Position=projectionMatrix*p; }',
  fragmentShader: 'uniform float uA,uTime; varying vec3 c,n,v; varying float y; void main(){ float f=1.-abs(dot(normalize(n),normalize(v))); gl_FragColor=vec4(c*(.07+1.1*f*f*f)*(.82+.18*sin(position_y(y)))*uA,1.); }'.replace('position_y(y)', 'y*9.-uTime*2.') });
/* Light running through a pipe */
const flow = shader({
  vertexShader: 'attribute vec3 color; attribute vec2 run; varying vec3 c,n,v; varying vec2 r; varying float u; void main(){ c=color; r=run; u=uv.x; n=normalMatrix*normal; vec4 p=modelViewMatrix*vec4(position,1.); v=-p.xyz; gl_Position=projectionMatrix*p; }',
  fragmentShader: 'uniform float uTime; varying vec3 c,n,v; varying vec2 r; varying float u; void main(){ float k=fract(u*max(1.,floor(r.x/9.+.5))-uTime*r.y*.55), head=pow(k,9.)*step(k,.985), core=pow(abs(dot(normalize(n),normalize(v))),1.5); gl_FragColor=vec4(c*(.26+.5*core*.4)+mix(c,vec3(1.),.45)*head*3.4,1.); }' });
/* A field made visible: `axis` is the direction it swings in, `end` is 0 on the line of travel and 1 at the tip */
const wave = shader({ ...light,
  vertexShader: 'attribute vec3 color,axis; attribute vec2 fe; varying vec3 c; uniform float uTime; void main(){ float env=smoothstep(0.,.12,fe.x)*(1.-smoothstep(.8,1.,fe.x)*.6), s=sin(fe.x*34.-uTime*3.2); c=color*(.45+.75*abs(s))*(1.-.45*fe.x); gl_Position=projectionMatrix*modelViewMatrix*vec4(position+axis*s*env*fe.y,1.); }',
  fragmentShader: 'varying vec3 c; void main(){ gl_FragColor=vec4(c,1.); }' });
/* A wall of light left behind something that moves. `uHead` runs from 0 to 1 along it */
export const trail = (color, length = 0.5) => shader({ ...light, uniforms: { uHead: { value: 0 }, uLen: { value: length }, uDir: { value: 1 }, uA: { value: 1 }, uC: { value: new T.Color(color) } },
  vertexShader: 'varying vec2 w; void main(){ w=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: 'uniform float uHead,uLen,uDir,uA; uniform vec3 uC; varying vec2 w; void main(){ float b=fract((uHead-w.x)*uDir); if(b>uLen) discard; float k=1.-b/uLen, e=smoothstep(.86,1.,w.y)+smoothstep(.08,0.,w.y); gl_FragColor=vec4(uC*(k*k*.34+e*k*2.2)*uA,1.); }' });

const wide = {};
const lineMat = (w) => (wide[w] ??= Object.assign(new T.LineMaterial({ vertexColors: true, linewidth: w, fog: true }), { side: T.DoubleSide }));
export const lineSize = (w, h, k) => Object.entries(wide).forEach(([n, m]) => { m.resolution.set(w, h); m.linewidth = n * k; });

/* ---------- Shapes ---------- */
export const box = (w, h, d) => new T.BoxGeometry(w, h, d);
export const cyl = (a, b, h, n = 24, open = false) => new T.CylinderGeometry(a, b, h, n, 1, open);
export const torus = (r, t, n = 64, arc = TAU, m = 8) => new T.TorusGeometry(r, t, m, n, arc);
export const ball = (r, n = 24) => new T.SphereGeometry(r, n, n / 2);
export const gem = (r, d = 0) => new T.OctahedronGeometry(r, d);
export const extrude = (points, depth, bevel = 0.12) => { const g = new T.ExtrudeGeometry(new T.Shape(points.map(([x, y]) => new T.Vector2(x, y))), { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 1, curveSegments: 1 }); return g.translate(0, 0, -depth / 2); };
export const slab = (w, h, d = 0.6, cut = 0.9, bevel = 0.1) => { const a = w / 2, b = h / 2; return extrude([[-a + cut, -b], [a, -b], [a, b - cut], [a - cut, b], [-a, b], [-a, -b + cut]], d, bevel); };
export const hoop = (r, w, h, n = 72, from = 0, to = TAU) => { const s = new T.Shape(); s.absarc(0, 0, r, from, to, false); if (to - from > TAU - 0.001) { const p = new T.Path(); p.absarc(0, 0, r - w, 0, TAU, true); s.holes.push(p); } else s.absarc(0, 0, r - w, to, from, true); return new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: n }).translate(0, 0, -h / 2); };
export const curve = (points) => new T.CatmullRomCurve3(points.map((p) => (Array.isArray(p) ? V(...p) : p)));
export const arcTo = (a, b, up) => { const m = V(...a).lerp(V(...b), 0.5); m.y += up; return new T.CatmullRomCurve3([V(...a), V(...a).lerp(m, 0.55).add(V(0, up * 0.22, 0)), m, V(...b).lerp(m, 0.55).add(V(0, up * 0.22, 0)), V(...b)]); };

/* ---------- The builder: many shapes, a handful of draw calls ---------- */
export class Build {
  constructor() { this.g = new T.Group(); this.parts = {}; this.lines = {}; this.ticks = []; }
  put(geo, { p = [0, 0, 0], r = [0, 0, 0], s = 1, mat = 'hull', c = CYAN, k = 1, edge, ek = 1.15, turn = 24, w = 1.5, run } = {}) {
    const m = new T.Matrix4().compose(V(...p), new T.Quaternion().setFromEuler(new T.Euler(...r)), Array.isArray(s) ? V(...s) : V(s, s, s));
    if (edge) { const e = new T.EdgesGeometry(geo, turn).applyMatrix4(m), a = e.attributes.position.array; this.stroke(a, edge, ek, w); }
    if (mat) {
      let g = geo.index ? geo.toNonIndexed() : geo.clone(); g.applyMatrix4(m); const n = g.attributes.position.count, own = {};
      if (mat === 'glow' || mat === 'holo' || mat === 'flow') { const v = new T.Color(c).multiplyScalar(k); own.color = [3, () => [v.r, v.g, v.b]]; }
      if (mat === 'flow') own.run = [2, () => run]; else if (mat !== 'holo') g.deleteAttribute('uv');
      for (const [name, [size, f]] of Object.entries(own)) { const a = new Float32Array(n * size), v = f(); for (let i = 0; i < n; i++) a.set(v, i * size); g.setAttribute(name, new T.BufferAttribute(a, size)); }
      (this.parts[mat] ??= []).push(g);
    }
    return this;
  }
  stroke(a, color, k = 1, w = 1.5) { const v = new T.Color(color).multiplyScalar(k), l = (this.lines[w] ??= { p: [], c: [] }); for (const x of a) l.p.push(x); for (let i = 0; i < a.length; i += 3) l.c.push(v.r, v.g, v.b); return this; }
  glow(geo, c, k, o) { return this.put(geo, { ...o, mat: 'glow', c, k }); }
  /* A pipe with light running through it. speed 0 keeps it still */
  pipe(path, c, { r = 0.13, speed = 1, k = 1 } = {}) { const l = path.getLength(); return this.put(new T.TubeGeometry(path, Math.max(8, Math.min(90, Math.ceil(l * 1.3))), r, 6), { mat: 'flow', c, k, run: [l, speed] }); }
  /* The electric and the magnetic part of a radio wave, at right angles */
  field(a, b, up, c, size) {
    const A = V(...a), B = V(...b), pos = [], fe = [], n = 260, thick = 0.07, side = V().subVectors(B, A).normalize().cross(up).normalize().multiplyScalar(thick), P = V(), Q = V(), lift = up.clone().multiplyScalar(thick);
    const at = (v, f, d, e) => { v.lerpVectors(A, B, f).addScaledVector(d, e); return v; };
    for (let i = 0; i < n; i++) for (const d of [side, lift]) { const f = i / n, g = (i + 1) / n, q = [[f, 1], [g, 1], [g, -1], [f, 1], [g, -1], [f, -1]]; for (const [x, e] of q) { at(P, x, d, e); pos.push(P.x, P.y, P.z); fe.push(x, 1); } }
    for (let i = 1; i < 64; i++) { const f = i / 64, h = 0.0011; for (const [x, e] of [[f - h, 0], [f + h, 0], [f + h, 1], [f - h, 0], [f + h, 1], [f - h, 1]]) { at(Q, x, side, 0); pos.push(Q.x, Q.y, Q.z); fe.push(f, e); } }
    const g = new T.BufferGeometry(), N = fe.length / 2, v = new T.Color(c), axis = up.clone().multiplyScalar(size), fill = (x) => { const o = new Float32Array(N * 3); for (let i = 0; i < N; i++) o.set(x, i * 3); return new T.BufferAttribute(o, 3); };
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('fe', new T.Float32BufferAttribute(fe, 2)); g.setAttribute('color', fill([v.r, v.g, v.b])); g.setAttribute('axis', fill([axis.x, axis.y, axis.z]));
    (this.parts.wave ??= []).push(g); return this;
  }
  /* An engraved symbol */
  sign(name, { p = [0, 0, 0], s = 1, c = WHITE, k = 1.6, w = 2.4, r } = {}) { const a = strokes(name).flatMap(([x, y, u, v]) => [x * s, y * s, 0, u * s, v * s, 0]), m = new T.Matrix4().compose(V(...p), new T.Quaternion().setFromEuler(new T.Euler(...(r ?? [0, 0, 0]))), V(1, 1, 1)), v = V(); for (let i = 0; i < a.length; i += 3) { v.set(a[i], a[i + 1], a[i + 2]).applyMatrix4(m); v.toArray(a, i); } return this.stroke(a, c, k, w); }
  /* A part that moves on its own */
  part(make, tick, { p = [0, 0, 0], r = [0, 0, 0] } = {}) { const b = new Build(); make(b); b.done(); const hold = new T.Group(); hold.position.set(...p); hold.rotation.set(...r); hold.add(b.g); this.g.add(hold); this.ticks.push(...b.ticks); if (tick) this.ticks.push((t, d) => tick(b.g, t, d)); return b; }
  /* Many copies of one shape. `each(i, dummy)` sets the place of copy i, once or for every frame */
  many(geo, n, mat, each, { c, k = 1, live } = {}) {
    const g = geo.index ? geo.toNonIndexed() : geo; if (c) { const v = new T.Color(c).multiplyScalar(k), a = new Float32Array(g.attributes.position.count * 3); for (let i = 0; i < a.length; i += 3) a.set([v.r, v.g, v.b], i); g.setAttribute('color', new T.BufferAttribute(a, 3)); }
    const m = new T.InstancedMesh(g, MAT[mat], n), o = new T.Object3D(), all = (t) => { for (let i = 0; i < n; i++) { o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.scale.setScalar(1); each(i, o, t); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.instanceMatrix.needsUpdate = true; };
    all(0); m.frustumCulled = false; this.g.add(m); if (live) this.ticks.push(all); return m;
  }
  done(holoMat) {
    for (const [mat, list] of Object.entries(this.parts)) { const g = T.mergeGeometries(list.map((x) => { if (mat === 'flow') return x; for (const n of Object.keys(x.attributes)) if (!['position', 'normal', 'color', 'fe', 'axis'].includes(n)) x.deleteAttribute(n); return x; })); const m = new T.Mesh(g, mat === 'holo' ? (this.holo = holoMat ?? holo()) : mat === 'flow' ? flow : mat === 'wave' ? wave : MAT[mat]); if (mat === 'wave') m.frustumCulled = false; if (mat === 'holo' || mat === 'wave') m.renderOrder = 3; this.g.add(m); }
    for (const [w, l] of Object.entries(this.lines)) { const g = new T.LineSegmentsGeometry(); g.setPositions(l.p); g.setColors(l.c); const m = new T.LineSegments2(g, lineMat(w)); m.frustumCulled = false; m.userData.line = true; this.g.add(m); }
    this.parts = {}; this.lines = {}; return this;
  }
}
/* A tile that stands for one piece of work */
export function tile(glyph, c, size = 5.4) {
  const b = new Build(), s = size;
  b.put(slab(s, s, 0.5, s * 0.17, 0.12), { mat: 'dark', edge: c, ek: 1.1, w: 1.8 });
  b.put(slab(s * 0.84, s * 0.84, 0.05, s * 0.13, 0), { mat: null, edge: c, ek: 0.35, p: [0, 0, 0.42], w: 1 });
  b.sign(glyph, { s: s * 0.27, p: [0, 0, 0.46], c: ICE, k: 1.9 });
  return b.done();
}
