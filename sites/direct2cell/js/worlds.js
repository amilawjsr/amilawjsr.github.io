// The places the ride flies through. Every room is a path plus the light around it; nothing here knows about buttons or text.
import { handset } from './handset.js';
import { T, C, LAND, LANDN, phone, tower, satellite, dish, cone } from './engine.js';
const { sin, cos, PI, abs, min, max, floor, sqrt, pow, hypot } = Math, TAU = PI * 2;
export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), mix = (a, b, u) => a + (b - a) * u, clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
export const step = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
export const rng = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const UP = V(0, 1, 0), WHITE = [1, .96, .9];
/** Shared by every material: time, pixels per unit, distance at which things near the lens melt away */
export const U = { t: { value: 0 }, px: { value: 1 }, near: { value: .5 }, dpr: { value: 1 } };

/* ---------- Path: positions with a steady sideways direction, so nothing flips ---------- */
export class Path {
  constructor(pts, n = 480) {
    const c = new T.CatmullRomCurve3(pts, false, 'centripetal'); this.n = n; this.L = c.getLength(); this.p = c.getSpacedPoints(n); this.t = []; this.s = []; this.u = [];
    for (let i = 0; i <= n; i++) this.t.push(this.p[min(n, i + 1)].clone().sub(this.p[max(0, i - 1)]).normalize());
    let s = V().crossVectors(this.t[0], abs(this.t[0].y) > .9 ? V(0, 0, 1) : UP).normalize();
    for (let i = 0; i <= n; i++) { s = s.clone().addScaledVector(this.t[i], -s.dot(this.t[i])).normalize(); this.s.push(s); this.u.push(V().crossVectors(s, this.t[i])); }
  }
  /** Position, forward, side and up at u; carries on straight beyond both ends */
  at(u, o) { const x = clamp(u) * this.n, i = min(this.n - 1, floor(x)), f = x - i; o.p.lerpVectors(this.p[i], this.p[i + 1], f); o.t.lerpVectors(this.t[i], this.t[i + 1], f); o.s.lerpVectors(this.s[i], this.s[i + 1], f); o.u.lerpVectors(this.u[i], this.u[i + 1], f); const over = u < 0 ? u : u > 1 ? u - 1 : 0; if (over) o.p.addScaledVector(o.t, over * this.L); return o; }
}
export const frame = () => ({ p: V(), t: V(), s: V(), u: V() });

/* ---------- Light ---------- */
const BLEND = { transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendEquation: T.AddEquation };
/** Points. fn(o, i) sets x y z, r g b a, s (size), and optionally vx vy vz ph to make a point travel and repeat */
export function pts(R, n, fn, { rate = 0, max: mx = 34, at, soft = 0 } = {}) {
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 4), siz = new Float32Array(n), mv = new Float32Array(n * 4), o = {};
  for (let i = 0; i < n; i++) { Object.assign(o, { x: 0, y: 0, z: 0, c: C.sat, a: .8, s: .02, vx: 0, vy: 0, vz: 0, ph: 0 }); fn(o, i); pos.set([o.x, o.y, o.z], i * 3); col.set([...o.c, o.a], i * 4); siz[i] = o.s; mv.set([o.vx, o.vy, o.vz, o.ph], i * 4); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('col', new T.BufferAttribute(col, 4)); g.setAttribute('size', new T.BufferAttribute(siz, 1)); g.setAttribute('mv', new T.BufferAttribute(mv, 4));
  const m = new T.Points(g, new T.ShaderMaterial({ ...BLEND, uniforms: { ...U, fade: R.fade, rate: { value: rate }, sz: { value: 1 }, op: { value: 1 }, mx: { value: mx }, soft: { value: soft } },
    vertexShader: `attribute vec4 col,mv; attribute float size; uniform float t,px,rate,near,dpr,sz,mx,op,fade; varying vec4 vc;
    void main(){ vec3 p=position; float a=1.; if(dot(mv.xyz,mv.xyz)>0.){ float h=fract(mv.w+t*rate); p+=mv.xyz*h; a=smoothstep(0.,.07,h)*smoothstep(1.,.93,h); }
    vec4 m=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*m; float d=max(.0001,-m.z), s=size*sz*px/d*2.4, c=clamp(s,1.7*dpr,mx*dpr); gl_PointSize=c; vc=vec4(col.rgb,col.a*a*op*fade*min(1.,s/c+.28)*smoothstep(near*.5,near*2.,d)); }`,
    fragmentShader: `uniform float soft; varying vec4 vc; void main(){ float d=length(gl_PointCoord-.5)*2.; if(d>1.||vc.a<.004) discard; float a=vc.a*mix(smoothstep(.5,.25,d)+pow(1.-d,2.5)*.45, pow(1.-d,1.6), soft); gl_FragColor=vec4(vc.rgb*a,a*mix(.6,.25,soft)); }` }));
  m.frustumCulled = false; m.renderOrder = 5; if (at) m.position.copy(at); R.g.add(m); return m;
}
/** Clean threads of light with pulses running from a to b: [a, b, colour, alpha]. w is half the width, n the pulses on each thread */
export function traces(R, list, { rate = .3, w = .02, n = 1, base = .2 } = {}) {
  const A = [], B = [], K = [], Q = [], S = [[-1, 0], [1, 0], [1, 1], [-1, 0], [1, 1], [-1, 1]]; list.forEach(([a, b, c, al = .9], i) => { for (const [x, u] of S) { A.push(a.x, a.y, a.z); B.push(b.x, b.y, b.z); K.push(...c, al); Q.push(x, u, (i * .618) % 1); } });
  const g = new T.BufferGeometry(); for (const [k, v, m] of [['position', A, 3], ['b', B, 3], ['col', K, 4], ['q', Q, 3]]) g.setAttribute(k, new T.Float32BufferAttribute(v, m));
  const m = new T.Mesh(g, new T.ShaderMaterial({ ...BLEND, side: T.DoubleSide, uniforms: { ...U, fade: R.fade, w: { value: w }, rate: { value: rate }, k: { value: n }, base: { value: base } },
    vertexShader: `attribute vec3 b,q; attribute vec4 col; uniform float w,near,px; varying vec4 c; varying vec3 v; void main(){ vec4 A=modelViewMatrix*vec4(position,1.), B=modelViewMatrix*vec4(b,1.), p=mix(A,B,q.y); vec3 s=normalize(cross(B.xyz-A.xyz,p.xyz)+vec3(1e-6)); float d=max(.001,-p.z), h=max(w,1.1*d/px); p.xyz+=s*q.x*h; v=q; c=vec4(col.rgb,col.a*min(1.,w/h+.35)*smoothstep(near*.4,near*2.,d)); gl_Position=projectionMatrix*p; }`,
    fragmentShader: `uniform float fade,t,rate,k,base; varying vec4 c; varying vec3 v; void main(){ float h=fract(v.y*k-t*rate*k-v.z), p=smoothstep(.45,.97,h)*smoothstep(1.,.985,h), e=1.-v.x*v.x; float a=c.a*fade*e*(base+p*.95); gl_FragColor=vec4(mix(c.rgb,vec3(1.),p*.45*e)*a,a*.6); }` }));
  m.frustumCulled = false; m.renderOrder = 5; R.g.add(m); return m;
}
/** Glowing flat shapes. Each is [centre, halfWidth, halfHeight, colour, alpha, phase]; phase makes it breathe */
export function quads(R, list, { order = 4, g = R.g, depth = true } = {}) {
  const n = list.length, pos = new Float32Array(n * 18), col = new Float32Array(n * 24), uv = new Float32Array(n * 18), S = [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]];
  list.forEach(([c, a, b, k, al = .5, w = -1], i) => S.forEach(([x, y], j) => { const q = i * 6 + j; pos.set([c[0] + a[0] * x + b[0] * y, c[1] + a[1] * x + b[1] * y, c[2] + a[2] * x + b[2] * y], q * 3); col.set([...k, al], q * 4); uv.set([x, y, w], q * 3); }));
  const G = new T.BufferGeometry(); G.setAttribute('position', new T.BufferAttribute(pos, 3)); G.setAttribute('col', new T.BufferAttribute(col, 4)); G.setAttribute('q', new T.BufferAttribute(uv, 3));
  const m = new T.Mesh(G, new T.ShaderMaterial({ ...BLEND, side: T.DoubleSide, depthTest: depth, uniforms: { ...U, fade: R.fade, op: { value: 1 } },
    vertexShader: `attribute vec4 col; attribute vec3 q; uniform float t,near; varying vec4 vc; varying vec2 vq; void main(){ vec4 m=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*m; vq=q.xy; float w=q.z<0.?1.:.55+.45*sin(t*2.2+q.z*6.283); vc=vec4(col.rgb,col.a*w*smoothstep(near*.3,near*2.,-m.z)); }`,
    fragmentShader: `uniform float fade,op; varying vec4 vc; varying vec2 vq; void main(){ vec2 e=abs(vq); float edge=smoothstep(.8,1.,max(e.x,e.y)); float a=vc.a*fade*op*(.5+edge*.9); gl_FragColor=vec4(vc.rgb*a,a*.55); }` }));
  m.frustumCulled = false; m.renderOrder = order; g.add(m); return m;
}
/** A closed loop of light around the path */
const hoop = (path, u, r, n, fn) => { const f = path.at(u, frame()), out = []; for (let i = 0; i < n; i++) { const a = i / n * TAU; out.push(f.p.clone().addScaledVector(f.s, cos(a) * r).addScaledVector(f.u, sin(a) * r)); } return fn ? out.map(fn) : out; };
/** Light streaming from a to b */
const streams = (R, list, per, rate, s = .05, spread = .05) => traces(R, list, { rate, w: max(s * .42, spread * .16), n: 2 });
/** Dark solids that hide the light behind them */
function solids(R, list, color = 0x070b14) { const g = new T.Group(), m = new T.MeshBasicMaterial({ color }); for (const [x, y, z, w, h, d] of list) { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z); g.add(b); } R.g.add(g); return g; }
/** A town at dusk: every building one block, its lit windows drawn by the shader */
export function town(R, list, { haze = 'vec3 haze(vec3 d){ return vec3(0.); }', unit = 1 } = {}) {
  const P = [], Q = [], F = [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, 1, 0]], S = [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]];
  list.forEach(([x, y, z, w, h, d], i) => F.forEach((f, k) => { const top = k === 4, W = k < 2 ? d : w, H = top ? d : h; S.forEach(([a, b]) => { P.push(x + (f[0] ? f[0] * w : a * w) / 2, y + (top ? h : b * h) / 2, z + (f[2] ? f[2] * d : top ? b * d : f[0] ? a * d : 0) / 2); Q.push((a + 1) / 2 * W, (b + 1) / 2 * H, W, top ? -H : H, i + k * .13); }); }));
  const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('q', new T.Float32BufferAttribute(Q.filter((_, i) => i % 5 < 4), 4)); G.setAttribute('id', new T.Float32BufferAttribute(Q.filter((_, i) => i % 5 === 4), 1));
  const m = new T.Mesh(G, new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { ...U, fade: R.fade }, vertexShader: 'attribute vec4 q; attribute float id; varying vec4 v; varying vec3 w; varying float n,z; void main(){ v=q; n=id; w=(modelMatrix*vec4(position,1.)).xyz; vec4 m=modelViewMatrix*vec4(position,1.); z=-m.z; gl_Position=projectionMatrix*m; }',
    fragmentShader: `uniform float t,fade; varying vec4 v; varying vec3 w; varying float n,z; ${haze} float h(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1))+n*17.7)*4375.5); }
    void main(){ vec3 c=mix(vec3(.02,.03,.055),vec3(.05,.045,.075),clamp(v.y/14.,0.,1.)); vec2 e=min(v.xy,abs(v.zw)-v.xy); float ed=min(e.x,e.y); c+=vec3(.2,.42,.7)*(exp(-ed*${unit > 1 ? '3.' : '28.'})*${unit > 1 ? '.13' : '.5'}+exp(-ed*5.)*.07);
    if(v.w>0.){ vec2 g=vec2(v.x/${(.38 * unit).toFixed(3)},v.y/${(.46 * unit).toFixed(3)}), k=floor(g), f=fract(g); float r=h(k), on=step(.5,r), b=.55+.45*sin(t*.5+r*40.)*step(.93,r); vec2 a=smoothstep(vec2(.18,.2),vec2(.28,.3),f)*smoothstep(vec2(.82,.8),vec2(.72,.7),f); float o=mix(a.x*a.y,.33,smoothstep(${(30 * unit).toFixed(1)},${(75 * unit).toFixed(1)},z)); vec3 l=r>.93?vec3(.45,.65,1.):r>.8?vec3(1.,.55,.3):vec3(1.,.78,.42); c+=l*on*o*b*.95*step(.3,ed)*(.35+.65*h(k+7.)); }
    ${unit > 1 ? 'vec3 d=w-cameraPosition; float f=1.-exp(-length(d)*.0036); c=mix(c*1.25,haze(d)*.55,f*f*.95);' : ''} gl_FragColor=vec4(c*fade,1.); }` })); m.frustumCulled = false; R.g.add(m);
}
/** Lights along the edges and faces of a box */
const boxDots = (r, o, [x, y, z, w, h, d], edge = .4) => { const f = floor(r() * 4), a = r() - .5, b = r() - .5; if (r() < edge) { const k = floor(r() * 12), s = [k & 1 ? .5 : -.5, k & 2 ? .5 : -.5], e = r() - .5, q = k % 3 === 0 ? [e, ...s] : k % 3 === 1 ? [s[0], e, s[1]] : [...s, e]; o.x = x + q[0] * w; o.y = y + q[1] * h; o.z = z + q[2] * d; return 1; } o.x = x + (f < 2 ? (f ? .505 : -.505) : a) * w; o.y = y + b * h; o.z = z + (f < 2 ? a : f === 2 ? .505 : -.505) * d; return 0; };
const room = () => ({ g: new T.Group(), fade: { value: 0 }, spots: {}, bg: [.018, .026, .046] });

/* ---------- The Earth we leave: a real curve, with a sky that thins as you climb ---------- */
export const ER = 1000;
const drop = r => -r * r / (2 * ER);
function earth(R, { seed = 3, sun = V(-.5, 0, -1) } = {}) {
  const r = rng(seed), alt = { value: 0 }, sn = { value: sun.normalize() };
  const dome = new T.Mesh(new T.SphereGeometry(1, 40, 28), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, depthTest: false, uniforms: { fade: R.fade, alt, sun: sn },
    vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform float fade,alt; uniform vec3 sun; varying vec3 d; void main(){ vec3 n=normalize(d); float dip=-acos(${ER}./(${ER}.+max(.01,alt))), h=asin(clamp(n.y,-1.,1.))-dip, th=mix(.34,.055,smoothstep(0.,40.,alt)); vec2 q=normalize(n.xz+1e-5);
    float s=pow(max(0.,dot(q,normalize(sun.xz))),2.5); vec3 tint=mix(vec3(.10,.27,.62),vec3(1.,.44,.2),s*.85); vec3 c=vec3(.010,.016,.034)+tint*(exp(-abs(h)/th)*.75+exp(-abs(h)/(th*.22))*.35)*step(-.05,h+.05); gl_FragColor=vec4(c*fade,fade); }` })); dome.renderOrder = -10; dome.frustumCulled = false; R.g.add(dome);
  const st = pts(R, 1500, o => { const a = r() * TAU, y = r() * 2 - 1, q = sqrt(1 - y * y); o.x = cos(a) * q; o.y = y; o.z = sin(a) * q; o.s = .0018 + pow(r(), 4) * .004; o.a = .35 + r() * .6; o.c = r() < .2 ? C.gold : r() < .4 ? C.blue : WHITE; }, { max: 6 }); st.renderOrder = -9; st.material.depthTest = false; st.material.transparent = false; // drawn first, with the solid things, so everything else covers it
  st.material.uniforms.near = { value: 0 };
  const ball = new T.Mesh(new T.SphereGeometry(ER, 160, 160), new T.ShaderMaterial({ uniforms: { fade: R.fade, sun: sn, alt },
    vertexShader: 'varying vec3 w; varying float z; void main(){ vec4 p=modelMatrix*vec4(position,1.); w=p.xyz; vec4 m=viewMatrix*p; z=-m.z; gl_Position=projectionMatrix*m; }',
    fragmentShader: `uniform float fade,alt; uniform vec3 sun; varying vec3 w; varying float z; void main(){ vec3 v=w-cameraPosition; float hz=sqrt(max(1.,2.*${ER}.*max(.4,alt))), f=pow(clamp(length(v)/hz,0.,1.),mix(1.6,5.,smoothstep(0.,30.,alt))); float s=pow(max(0.,dot(normalize(v.xz+1e-5),normalize(sun.xz))),2.5); vec3 tint=mix(vec3(.08,.22,.5),vec3(.85,.36,.17),s*.85);
    gl_FragColor=vec4(mix(vec3(.010,.022,.038),tint*.7,f*.85)*fade,fade); }` })); ball.position.y = -ER; ball.renderOrder = -8; R.g.add(ball);
  // Coastline, towns and roads of light
  const land = (x, z) => sin(x * .021 + 1.3) + sin(z * .027 - x * .009) * .9 + sin(x * .06 + z * .05) * .35 + (hypot(x, z) < 60 ? 1.4 - hypot(x, z) * .012 : 0), towns = Array.from({ length: 26 }, () => { const a = r() * TAU, q = 60 + r() * 260; return [cos(a) * q, sin(a) * q, 4 + r() * 11]; }).filter(q => land(q[0], q[1]) > .1);
  pts(R, 13000, (o, i) => {
    let x, z, w = 0; if (i % 5 === 0 && towns.length) { const q = towns[i / 5 % towns.length | 0], a = r() * TAU, e = q[2] * pow(r(), 1.7); x = q[0] + cos(a) * e; z = q[1] + sin(a) * e; w = 1; } else { const a = r() * TAU, e = 2 + 400 * pow(r(), 1.9); x = cos(a) * e; z = sin(a) * e; }
    const d = hypot(x, z), l = land(x, z); o.x = x; o.z = z; o.y = drop(d) + .03 + d * .0012; o.s = .014 + d * .0016; if (w) { o.c = r() < .75 ? C.gold : C.sat; o.a = 1; o.s *= 1.25; } else if (l > 0) { o.c = l < .12 ? [.5, .95, .85] : [.2, .52, .46]; o.a = l < .12 ? .95 : .6; } else { o.c = [.12, .3, .56]; o.a = .42; }
  }, { max: 9 });
  const cl = pts(R, 230, o => { const a = r() * TAU, q = 7 + 130 * pow(r(), 1.3); o.x = cos(a) * q; o.z = sin(a) * q; o.y = 13.5 + r() * 3 + drop(q); o.s = 1.6 + r() * 2.8; o.c = [.62, .72, .92]; o.a = .05 + r() * .07; }, { max: 210, soft: 1 }); cl.renderOrder = 6;
  R.sky = cam => { alt.value = max(.05, cam.y); dome.position.copy(cam); dome.scale.setScalar(900); st.position.copy(cam); st.scale.setScalar(800); st.material.uniforms.sz.value = 800; st.material.uniforms.op.value = mix(.3, 1, step(2, 34, cam.y)); };
}

/** Two solar wings, with cells that catch the light */
export function wings(R, g, k = 1, z = 0) {
  const m = new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { ...U, fade: R.fade }, vertexShader: 'varying vec2 u; varying vec3 p; void main(){ u=uv; vec4 m=modelViewMatrix*vec4(position,1.); p=m.xyz; gl_Position=projectionMatrix*m; }', fragmentShader: `uniform float t,fade; varying vec2 u; varying vec3 p; void main(){ vec2 g=u*vec2(${k === 1 ? '3.,3.' : '8.,5.'}), f=abs(fract(g)-.5); float a=smoothstep(.49,.44,max(f.x,f.y)), e=step(.022,min(min(u.x,1.-u.x),min(u.y,1.-u.y)*1.4)), s=fract(t*.07)*3.-1., q=exp(-pow((u.x*.5+u.y*.6-s)*4.,2.)); vec3 c=mix(vec3(.30,.42,.66),mix(vec3(.05,.11,.34),vec3(.12,.27,.66),u.y),a)+vec3(.5,.66,1.)*q*.5*a; gl_FragColor=vec4(mix(vec3(.72,.76,.84),c,e)*fade,1.); }` });
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const q = new T.Mesh(new T.PlaneGeometry(1.12 * k, 1.5 * k), m); q.position.set(s * (2.25 + i * 1.18) * k, k === 1 ? .42 : 0, z); q.rotation.x = k === 1 ? -1.05 : 0; g.add(q); } return g;
}

/* ---------- A satellite: a wall of small antennas, wings of blue cells, a halo of energy ---------- */
function bird(R, n, s, tint) {
  const g = new T.Group(), r = rng(9), L = []; const e = 1 / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) L.push([[((i + .5) * 2 * e - 1), ((j + .5) * 2 * e - 1), 0], [e * .8, 0, 0], [0, e * .8, 0], (i + j) % 5 ? tint : C.gold, .78, hypot(i - n / 2, j - n / 2) / n]);
  wings(R, g, .82, -.12); for (const x of [-1, 1]) { const m = new T.Mesh(new T.BoxGeometry(.5, .07, .07), new T.MeshStandardMaterial({ color: 0xd8dce6 })); m.position.set(x * 1.2, 0, -.12); g.add(m); }
  quads(R, L, { g }); const back = new T.Mesh(new T.BoxGeometry(2.02, 2.02, .06), new T.MeshBasicMaterial({ color: 0x0a1120 })); back.position.z = -.06; g.add(back);
  const p = pts({ ...R, g }, 120, o => { const a = r() * TAU, q = 1.05 + pow(r(), 3) * 1.3; o.x = cos(a) * q * 1.5; o.y = sin(a) * q; o.z = (r() - .5) * .7; o.c = r() < .5 ? tint : C.gold; o.a = .5; o.s = .012; }); p.material.uniforms.sz.value = s; g.scale.setScalar(s); R.g.add(g); return g;
}

/* ---------- Outside: phone, town, tower, sky, space ---------- */
export const PHONE_TOP = V(0, 1.98, 0), TOWER = V(-24, 16.2, -58), BIRD = V(26, 54, -19);
export function outside(kind) { // tower-4g | tower-5g | sat-4g | sat-5g
  const R = room(), g5 = kind.endsWith('5g'), sat = kind.startsWith('sat'), r = rng(21); earth(R, { sun: sat ? V(-1, 0, -.6) : V(-.1, 0, -1) });
  const ph = handset(R.g); ph.position.set(0, 1.18, -.04); R.phone = ph;
  // Grass and trees of light around the person
  pts(R, 1700, o => { const a = r() * TAU, q = .7 + 13 * pow(r(), 1.5), h = r(); o.x = cos(a) * q; o.z = sin(a) * q; o.y = h * h * .3; o.c = h > .7 ? [.5, 1, .7] : [.15, .5, .4]; o.a = .3 + h * .5; o.s = .012; });
  const trees = Array.from({ length: 34 }, () => { const a = r() * TAU, q = 7 + r() * 26; return [cos(a) * q, sin(a) * q, 1.3 + r() * 2]; }).filter(([x, z]) => z > -4 || abs(x + 24 * (-z / 58)) > 4);
  pts(R, trees.length * 80, (o, i) => { const [x, z, h] = trees[i % trees.length], y = r(), q = (1 - y) * h * .34 * sqrt(r()), a = r() * TAU; o.x = x + cos(a) * q; o.y = .2 + y * h; o.z = z + sin(a) * q; o.c = y > .6 ? [.35, .85, .62] : [.12, .42, .38]; o.a = .55; o.s = .026; });
  if (!sat) { // The town between you and the tower
    const B = []; for (let i = 0; i < 74; i++) { const u = .16 + r() * 1.05, side = r() < .5 ? -1 : 1, off = 3.2 + pow(r(), 1.5) * 24, w = 1.6 + r() * 2.6, h = 3 + pow(r(), 2) * 15 * (off < 7 ? .85 : 1); B.push([-24 * u + side * off * .92, h / 2 - .3, -58 * u - side * off * .38, w, h, 1.6 + r() * 2.6]); }
    town(R, B);
    pts(R, 900, o => { const u = r(), w = (r() - .5) * 2.2; o.x = -24 * u + w; o.z = -58 * u + w * .4; o.y = .12; const d = w > 0 ? 1 : -1; o.vx = -24 * .1 * d; o.vz = -58 * .1 * d; o.ph = r(); o.c = d > 0 ? C.pink : C.sat; o.a = .8; o.s = .035; }, { rate: .22 });
    R.bounce = B.filter(b => b[4] > 7 && hypot(b[0] + 24 * (-b[2] / 58), 0) < 11).slice(0, 5).map(b => V(b[0] + (b[0] > -24 * (-b[2] / 58) ? -b[3] / 2 : b[3] / 2), min(b[4] * .8, 9), b[2]));
  }
  if (!sat) {
    const tw = tower(R.g, 14); tw.position.set(-24, 0, -59.4); tw.traverse(m => { if (m.isMesh) m.visible = false; }); pts(R, 1500, o => { const y = r(), w = .16 * 14 * (1 - y / 1.17), k = floor(r() * 4), c = [[1, 1], [-1, 1], [-1, -1], [1, -1]]; const e = r() < .5 ? 0 : r(), a = c[k], b = c[(k + 1) % 4]; o.x = -24 + mix(a[0], b[0], e) * w; o.z = -59.4 + mix(a[1], b[1], e) * w; o.y = (e ? floor(y * 6) / 6 : y) * 16.8; o.c = C.sat; o.a = .75; o.s = .045; });
    const nx = g5 ? 8 : 1, ny = 8, W = g5 ? 1.5 : .3, H = g5 ? 1.5 : 1.9, d = V(24, -11, 58).normalize(), s = V().crossVectors(UP, d).normalize(), u = V().crossVectors(d, s), L = [];
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const p = TOWER.clone().addScaledVector(s, ((i + .5) / nx * 2 - 1) * W).addScaledVector(u, ((j + .5) / ny * 2 - 1) * H); L.push([p.toArray(), s.clone().multiplyScalar(W / nx * .8).toArray(), u.clone().multiplyScalar(H / ny * .8).toArray(), g5 ? C.pink : C.gold, .85, (i + j) / 12]); } quads(R, L); const back = new T.Mesh(new T.BoxGeometry(W * 2.12, H * 2.12, .3), new T.MeshStandardMaterial({ color: 0x39435a, roughness: .5 })); back.position.copy(TOWER).addScaledVector(d, -.22); back.lookAt(back.position.clone().add(d)); R.g.add(back);
    { const to = (x, y, z, q, c, op) => cone(R.g, TOWER.toArray(), [x, y, z], q, c, op); if (g5) { R.beams = [-26, -13, 13, 26].map(x => to(x, 1, 0, 2, C.blue, .2)); to(0, 1.6, 0, 1.6, C.pink, .34); } else to(0, -4, 0, 19, C.gold, .2); }
  }
  // Satellite: far above for the ride, close enough to see on the first screen
  const b = bird(R, g5 ? 12 : 14, 5, g5 ? C.pink : C.down); b.position.copy(BIRD); b.lookAt(V(0, 1, 0)); R.bird = b; b.visible = sat;
  // Wavefronts: thousands of others who left the phone at the same instant
  R.shells = [0, 1, 2].map(k => { const m = new T.Mesh(new T.SphereGeometry(1, 64, 40, 0, TAU, 0, PI / 2), new T.ShaderMaterial({ ...BLEND, side: T.DoubleSide, uniforms: { fade: R.fade, op: { value: 1 }, k: { value: k ? .5 : 1 } }, vertexShader: 'varying vec3 n,v; void main(){ vec4 p=modelViewMatrix*vec4(position,1.); n=normalize(normalMatrix*normal); v=normalize(-p.xyz); gl_Position=projectionMatrix*p; }', fragmentShader: 'uniform float fade,op,k; varying vec3 n,v; void main(){ float f=pow(1.-abs(dot(normalize(n),normalize(v))),3.); float a=(f*.55+.025)*fade*op*k; gl_FragColor=vec4(vec3(.35,1.,.78)*a,a*.3); }' })); m.position.copy(PHONE_TOP); m.renderOrder = 3; m.frustumCulled = false; R.g.add(m); return m; });
  const path = R.path = new Path(sat ? [PHONE_TOP, V(.12, 2.5, -.02), V(.9, 5.5, -.7), V(4.5, 14, -3.6), V(13.5, 31, -10), V(21.5, 45.5, -15.8), BIRD] : [PHONE_TOP, V(-.1, 2.4, -.15), V(-1.2, 4.2, -2.6), V(-6, 8.6, -14), V(-13, 11.4, -31), V(-20, 14.4, -48), TOWER]);
  // Gates: each one is the same slice of time
  { const f = frame(), n = sat ? 13 : 6, G = []; for (let i = 1; i <= n; i++) { const u = i / (n + .4); path.at(u, f); const q = sat ? mix(1.6, 5, u) : mix(1.4, 2.6, u); for (let k = 0; k < 90; k++) { const a = k / 90 * TAU; G.push([f.p.x + (f.s.x * cos(a) + f.u.x * sin(a)) * q, f.p.y + (f.s.y * cos(a) + f.u.y * sin(a)) * q, f.p.z + (f.s.z * cos(a) + f.u.z * sin(a)) * q, k % 15 ? .5 : 1, q]); } } pts(R, G.length, (o, i) => { const q = G[i]; o.x = q[0]; o.y = q[1]; o.z = q[2]; o.c = C.gold; o.a = .7 * q[3]; o.s = .008 * q[4] * (q[3] === 1 ? 2.4 : 1); }, { max: 10 }); R.spots[sat ? 'gates' : 'ring'] = path.at(sat ? 7 / 13.4 : 3 / 6.4, frame()).p.clone().add(V(sat ? -2.4 : 0, sat ? 0 : 2, 0)); }
  // Speed: still dust that rushes past only because you move
  { const f = frame(); pts(R, 420, o => { const u = r(); path.at(u, f); const a = r() * TAU, q = mix(.7, sat ? 9 : 4, u) * (.5 + r() * 1.6); o.x = f.p.x + (f.s.x * cos(a) + f.u.x * sin(a)) * q; o.y = max(.1, f.p.y + (f.s.y * cos(a) + f.u.y * sin(a)) * q); o.z = f.p.z + (f.s.z * cos(a) + f.u.z * sin(a)) * q; o.c = r() < .5 ? C.blue : WHITE; o.a = .5; o.s = .006 + .02 * u; }, { max: 7 }); }
  if (sat) { // Thin glowing gas, high up, that slowly turns the wave
    pts(R, 3600, (o, i) => { const k = i % 6, a = r() * 2.2 + k, q = 26 + k * 9 + sin(a * 5 + k) * 5, h = pow(r(), 1.6); o.x = 12 + cos(a) * q; o.z = -8 + sin(a) * q; o.y = 27 + h * 15; o.vy = .8; o.ph = r(); o.c = h < .4 ? [.3, 1, .7] : h < .7 ? [.4, .7, 1] : [.8, .45, 1]; o.a = .42 * (1 - h * .7); o.s = .17; }, { rate: .12, max: 22, soft: .6 });
    if (g5) { const G = [V(-46, 92, -50), V(-14, 104, -80), V(60, 98, -70)]; streams(R, G.map(q => [q, PHONE_TOP, C.blue, .7]), 60, .1, .14, .3); pts(R, 270, (o, i) => { const q = G[i % 3]; o.x = q.x + (r() - .5) * 3; o.y = q.y + (r() - .5) * 1.4; o.z = q.z + (r() - .5) * 3; o.c = C.blue; o.s = .1; }); R.spots.gnss = V(-14, 60, -48); }
  }
  R.k = sat ? u => mix(.42, 3.4, pow(clamp(u * 1.15), 1.15)) : u => mix(.42, 1.5, pow(clamp(u * 1.5), .9));
  const side = V(-.72, -.28, -.66).normalize(); R.gaze = sat ? u => ({ d: side, w: step(.05, .2, u) * (1 - step(.7, .9, u)) * .82 }) : u => ({ d: V(-.38, -.1, -.92), w: .25 * step(.05, .2, u) * (1 - step(.7, .9, u)) });
  R.wave = u => sat ? { lam: 1.25 * (1 - .28 * step(.78, .97, u)), amp: mix(1, .42, u), roll: step(.42, .72, u) * 1.5, shift: step(.78, .97, u) } : { lam: g5 ? .62 : 1.25, amp: mix(1, .62, u), roll: 0 };
  if (!sat) { const L = R.bounce.flatMap(b => [[PHONE_TOP, b, C.blue, .8], [b, TOWER, C.blue, .8]]); streams(R, L, 90, .28, .05, .16); if (R.bounce[1]) R.spots.bounce = R.bounce[1]; R.spots.beam = V(-14.5, 10, -34); }
  if (sat) R.spots.air = V(5, 34, -20);
  R.tick = (t, u, cam) => { R.sky(cam); const f = path.at(u, frame()), q = f.p.distanceTo(PHONE_TOP); R.shells.forEach((s, k) => { const e = q - k * R.k(u) * .62 * (sat ? 1.25 : 1); s.visible = e > .02; s.scale.setScalar(max(.01, e)); s.material.uniforms.op.value = mix(1, .55, u); });
    if (sat) { b.position.copy(BIRD).addScaledVector(V(-.86, .02, .5), (1 - step(0, 1, u)) * 46); b.lookAt(0, 1, 0); }
    R.beams?.forEach((m, i) => { m.visible = floor(t * 3) % 4 === i; }); };
  return R;
}

/* ---------- Inside the phone: bits, the bend, the grid ---------- */
export function chip(kind) {
  const R = room(), g5 = kind === 'tower-5g', r = rng(31); R.bg = [.012, .03, .04];
  const path = R.path = new Path([V(0, .2, 4), V(0, .1, -2), V(1.2, 0, -10), V(-1, .3, -20), V(0, .6, -29), V(0, .6, -46), V(0, 1.4, -56), V(0, 6, -61)]), f = frame();
  // A city of circuits under and over you
  const tr = []; for (let i = 0; i < 260; i++) { let x = (r() - .5) * 20, z = 6 - r() * 36, y = r() < .72 ? -1.5 : 2.6; for (let k = 0; k < 3; k++) { const a = V(x, y, z); if (k % 2) x += (r() - .5) * 5; else z -= 2 + r() * 6; tr.push([a, V(x, y, z)]); } }
  const pos = tr.flatMap(([a, b]) => [...a.toArray(), ...b.toArray()]), G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); R.g.add(R.lines = new T.LineSegments(G, new T.LineBasicMaterial({ color: 0x1c6e66, transparent: true, opacity: .5 })));
  streams(R, tr.filter((_, i) => i % 2 === 0).map(([a, b]) => [a, b, r() < .6 ? C.up : C.gold, .9]), 5, .5, .035, .02);
  const chips = []; for (let i = 0; i < 26; i++) { const s = r() < .5 ? -1 : 1, w = 1 + r() * 2.2, h = .5 + r() * 2.2; chips.push([s * (3 + r() * 6), -1.5 + h / 2, 3 - r() * 30, w, h, 1 + r() * 2.4]); } solids(R, chips, 0x06121a); pts(R, 4200, (o, i) => { const e = boxDots(r, o, chips[i % chips.length], .75); o.c = e ? C.up : C.blue; o.a = e ? .8 : .35; o.s = .022; });
  // The gate where bits start to bend a wave
  const gate = path.at(.4, frame()); for (let k = 0; k < 4; k++) { const m = new T.Mesh(new T.TorusGeometry(1.5 + k * .22, .035, 12, 96), new T.MeshBasicMaterial({ color: k % 2 ? 0xff8a4a : 0xffc74d })); m.position.copy(gate.p).addScaledVector(gate.t, (k - 1.5) * .3); m.quaternion.setFromUnitVectors(V(0, 0, 1), gate.t); R.g.add(m); }
  // The radio grid as a tunnel: lanes of frequency around you, slices of time ahead of you. One lane is yours
  const lanes = g5 ? 24 : 14, len = g5 ? .5 : 1, q0 = 2, Q = [], a0 = .56, a1 = .9, n = floor((a1 - a0) * path.L / len);
  for (let j = 0; j < n; j++) { path.at(a0 + (j + .5) * len / path.L, f); for (let i = 0; i < lanes; i++) { const a = (i / lanes) * TAU - PI / 2, me = i < (g5 ? 3 : 2), ctrl = j % 14 < (g5 ? 2 : 3), sync = !me && j % 28 > 4 && j % 28 < 9 && i > lanes * .4 && i < lanes * .62, on = me || ctrl || sync || r() < .4; if (!on) continue; const s = V().copy(f.s).multiplyScalar(cos(a)).addScaledVector(f.u, sin(a)), w = V().copy(f.s).multiplyScalar(-sin(a)).addScaledVector(f.u, cos(a)), c = f.p.clone().addScaledVector(s, q0);
      Q.push([c.toArray(), w.multiplyScalar(PI * q0 / lanes * .84).toArray(), f.t.clone().multiplyScalar(len * .42).toArray(), me ? C.up : sync ? C.gold : ctrl ? C.pink : C.blue, me ? .85 : sync || ctrl ? .5 : .2, me ? j / 14 : -1]); } } quads(R, Q);
  // The antenna: everything gathers and lets go
  streams(R, Array.from({ length: 40 }, (_, i) => { const a = i / 40 * TAU; return [V(cos(a) * 5, 5, -61 + sin(a) * 5), V(0, 7.5, -61), i % 2 ? C.up : C.gold, .8]; }), 1, .6, .06);
  R.spots = { gate: gate.p.clone().addScaledVector(gate.u, 1.7), sync: path.at(.72, frame()).p.clone().add(V(0, 2.1, 0)), seat: path.at(.8, frame()).p.clone().add(V(0, -1.4, 0)) };
  R.k = () => .62; R.wave = u => ({ lam: mix(2.6, g5 ? .8 : 1.5, step(.36, .5, u)), amp: .8, roll: 0, bits: 1 - step(.38, .46, u) }); return R;
}

/* ---------- Inside the antenna: many small catches become one, then a mirror or a brain ---------- */
export function array(kind) {
  const R = room(), g5 = kind.endsWith('5g'), sat = kind.startsWith('sat'), r = rng(41), nx = sat ? 13 : g5 ? 8 : 2, ny = sat ? 13 : 8, gap = sat ? .62 : .85, mirror = kind === 'sat-5g'; R.bg = mirror ? [.045, .016, .035] : [.05, .03, .02];
  const path = R.path = new Path([V(0, 0, 7), V(0, 0, 0), V(0, .1, -9), V(0, 0, -19), V(0, 0, -30), V(0, 0, -44)]), focus = V(0, 0, -19), S = [], Q = [], tint = sat ? (g5 ? C.pink : C.down) : g5 ? C.pink : C.gold;
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const x = (i - (nx - 1) / 2) * gap, y = (j - (ny - 1) / 2) * gap; if (abs(x) < .5 && abs(y) < .5 && nx > 2) continue; Q.push([[x, y, -2], [gap * .4, 0, 0], [0, gap * .4, 0], tint, .7, hypot(x, y) / 5]); S.push([V(x, y, -2), focus, tint, .8], [V(x * 1.0, y, 9), V(x, y, -2), C.up, .6]); }
  quads(R, Q); streams(R, S, nx > 4 ? 14 : 70, .42, .04, .04);
  const G = V(0, 0, -30); // the machine in the middle
  if (mirror) { // it only shifts the pitch and makes it louder
    const L = []; for (let k = 0; k < 7; k++) { const q = 1.3 + k * .34; for (let i = 0; i < 18; i++) { const a = i / 18 * TAU + k * .12; L.push([[cos(a) * q, sin(a) * q, -30 + k * .16], [-sin(a) * q * .15, cos(a) * q * .15, 0], [0, 0, .28], k % 2 ? C.gold : C.pink, .6, i / 18 + k / 7]); } } quads(R, L); streams(R, Array.from({ length: 48 }, (_, i) => { const a = i / 48 * TAU, q = 1.3 + (i % 4) * .6; return [V(cos(a) * q, sin(a) * q, -30), V(cos(a) * q, sin(a) * q, -43), C.gold, .8]; }), 1, .5, .05);
  } else { // it reads every bit
    const L = []; for (let k = 0; k < 11; k++) for (let i = 0; i < 16; i++) { if (r() < .25) continue; const a = i / 16 * TAU, q = 2.1; L.push([[cos(a) * q, sin(a) * q, -24 - k * 1.1], [-sin(a) * q * .16, cos(a) * q * .16, 0], [0, 0, .42], r() < .5 ? C.up : C.blue, .65, r()]); } quads(R, L); streams(R, Array.from({ length: 72 }, (_, i) => { const a = floor(i / 3) / 24 * TAU, q = 1.5 + (i % 3) * .5; return [V(cos(a) * q, sin(a) * q, -22), V(cos(a) * q, sin(a) * q, -40), C.up, .8]; }), 1, .35, .045);
  }
  streams(R, Array.from({ length: 70 }, () => { const a = r() * TAU, q = 5 + r() * 7; return [V(cos(a) * q, sin(a) * q, 8), V(cos(a) * q, sin(a) * q, -46), r() < .5 ? tint : C.blue, .3]; }), 1, .12, .03);
  R.spots = { add: V(0, 1.6, -13), [mirror ? 'mirror' : 'brain']: V(0, 2.6, -28) }; R.k = () => .7;
  R.wave = u => mirror ? { lam: mix(1.3, .42, step(.68, .78, u)), amp: mix(.5, 1.15, step(.3, .8, u)), roll: 0, shift: step(.68, .78, u) } : { lam: g5 && !sat ? .8 : 1.4, amp: mix(.45, .95, step(.25, .5, u)), roll: 0, bits: step(.6, .7, u) }; return R;
}

/* ---------- Between satellites by laser, then down to a dish ---------- */
export function down(kind) {
  const R = room(), laser = kind === 'sat-4g', r = rng(51), g5 = !laser; earth(R, { seed: 8, sun: V(1, 0, -.35) });
  const S2 = V(-20, 56, 16), S1 = V(-168, 46, -36), D = V(0, 3.4, 0), tint = g5 ? C.pink : C.down;
  const b2 = bird(R, 12, 4.4, tint); b2.position.copy(S2); b2.lookAt(D); if (laser) { const b1 = bird(R, 12, 4.4, tint); b1.position.copy(S1); b1.lookAt(-150, 0, 10); }
  const mid = V(-12, 34, 9.5); R.path = new Path(laser ? [S1, V(-120, 51, -18), V(-66, 55.4, .5), V(-34, 57.4, 11), S2.clone().add(V(1.5, -.8, -.4)), V(-15, 45, 12), mid, V(-5, 15, 4), D] : [S2, V(-17.6, 49, 14.2), mid, V(-5, 15, 4), D]);
  for (const [x, z, s] of [[0, 0, 2.7], [10, -6, 2.1], [-9, -9, 2.1]]) { // Dishes: bowls of light that look at the satellite
    const c = V(x, 2.5, z), n = S2.clone().sub(c).normalize(), a = V().crossVectors(UP, n).normalize(), b = V().crossVectors(n, a), at = (q, w) => c.clone().addScaledVector(a, cos(w) * q * s).addScaledVector(b, sin(w) * q * s).addScaledVector(n, (q * q * .42 - .42) * s), L = [];
    for (let i = 0; i < 5; i++) for (let j = 0; j < 20; j++) { const q = (i + .5) / 5, w = (j + .5) / 20 * TAU, p = at(q, w), e = at(q + .09, w).sub(at(q - .09, w)).multiplyScalar(.46), f = at(q, w + PI / 20).sub(at(q, w - PI / 20)).multiplyScalar(.45); L.push([p.toArray(), f.toArray(), e.toArray(), C.gold, .62, q]); } quads(R, L);
    pts(R, 420, (o, i) => { const e = i < 260 ? at(1, i / 260 * TAU) : c.clone().addScaledVector(n, (r() * 1.0 - .4) * s).lerp(at(.95, floor(r() * 3) / 3 * TAU), i < 380 ? r() : 0); if (i >= 380) e.set(x + (r() - .5) * .3, r() * 2, z + (r() - .5) * .3); o.x = e.x; o.y = e.y; o.z = e.z; o.c = i < 260 ? C.gold : C.sat; o.a = .9; o.s = .04; }); }
  pts(R, 1400, o => { const a = r() * TAU, q = 2 + 26 * r(); o.x = cos(a) * q; o.z = sin(a) * q; o.y = .1; o.c = [.2, .55, .5]; o.a = .5; o.s = .03; });
  if (laser) { const far = [V(-120, 60, -90), V(-40, 62, -80), V(-90, 58, 50), V(40, 60, -40)]; streams(R, [[S1, S2, C.up, 1], [S1, S2, WHITE, 1], [far[0], S1, C.blue, .6], [far[0], far[1], C.blue, .6], [far[1], S2, C.blue, .6], [S2, far[3], C.blue, .6], [S1, far[2], C.blue, .6]], 170, .16, .16, .35); pts(R, 480, (o, i) => { const q = far[i % 4]; o.x = q.x + (r() - .5) * 5; o.y = q.y + (r() - .5); o.z = q.z + (r() - .5) * 2; o.c = C.sat; o.s = .13; }); R.spots.laser = V(-84, 60, -6); }
  const f = frame(); pts(R, 420, o => { const u = r(); R.path.at(u, f); const a = r() * TAU, q = (2 + r() * 9) * mix(1, .4, u); o.x = f.p.x + (f.s.x * cos(a) + f.u.x * sin(a)) * q; o.y = max(.2, f.p.y + (f.s.y * cos(a) + f.u.y * sin(a)) * q); o.z = f.p.z + (f.s.z * cos(a) + f.u.z * sin(a)) * q; o.c = r() < .5 ? C.blue : WHITE; o.a = .5; o.s = .03; }, { max: 7 });
  streams(R, [[S2, D, C.gold, .9]], 420, .2, .1, 1.1); R.spots.dish = V(.6, 7.4, 0);
  const s = laser ? .62 : 0; R.split = s; R.k = u => u < s ? mix(3, 2.4, u / s) : mix(2.4, .8, pow(clamp((u - s) / (1 - s)), .8));
  R.gaze = u => { const a = laser ? step(.02, .1, u) * (1 - step(.5, .6, u)) : 0, b = step(s + .03, s + .14, u) * (1 - step(.88, .98, u)); return a > b ? { d: V(.78, -.24, -.58).normalize(), w: .5 * a } : { d: V(.7, -.5, -.6).normalize(), w: .45 * b }; };
  R.wave = u => u < s ? { lam: .5, amp: .5, roll: 0, light: 1 } : { lam: .42, amp: .6, roll: 0, shift: 1 }; R.tick = (t, u, cam) => R.sky(cam); return R;
}

/* ---------- A thread of glass: a clear core you travel in, a slightly different glass around it, and flashes of light in step ---------- */
export function fibre() {
  const R = room(), P = []; for (let i = 0; i < 12; i++) P.push(V(sin(i * 1.1) * 4, cos(i * .8) * 2.2, -i * 11)); const path = R.path = new Path(P, 700), f = frame(); R.bg = [.012, .02, .05];
  const tube = (r, seg, fs, order, u = {}) => { const n = 260, pos = [], nor = [], q = [], ix = []; for (let j = 0; j <= n; j++) { path.at(-.02 + j / n * 1.04, f); for (let i = 0; i <= seg; i++) { const a = i / seg * TAU, x = V().copy(f.s).multiplyScalar(cos(a)).addScaledVector(f.u, sin(a)); nor.push(x.x, x.y, x.z); pos.push(f.p.x + x.x * r, f.p.y + x.y * r, f.p.z + x.z * r); q.push(i / seg, j / n * path.L); if (j < n && i < seg) { const k = j * (seg + 1) + i; ix.push(k, k + 1, k + seg + 1, k + 1, k + seg + 2, k + seg + 1); } } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('q', new T.Float32BufferAttribute(q, 2)); g.setIndex(ix); const m = new T.Mesh(g, new T.ShaderMaterial({ ...BLEND, side: T.DoubleSide, uniforms: { ...U, fade: R.fade, ...u }, vertexShader: 'attribute vec2 q; varying vec2 k; varying vec3 n,v; varying float z; void main(){ k=q; vec4 p=modelViewMatrix*vec4(position,1.); z=-p.z; n=normalize(normalMatrix*normal); v=normalize(-p.xyz); gl_Position=projectionMatrix*p; }', fragmentShader: 'uniform float fade,t; varying vec2 k; varying vec3 n,v; varying float z; void main(){ float d=abs(dot(normalize(n),normalize(v))), fog=exp(-z*.022); ' + fs + ' }' })); m.frustumCulled = false; m.renderOrder = order; R.g.add(m); return m; };
  // Light glides along the wall: the wall mirrors each flash as it passes
  const wall = 'float s=k.y*.16-t*.75, b=step(.42,fract(sin(floor(s)*91.7)*4375.5)), h=fract(s)-.5, flash=b*exp(-h*h*26.); ';
  tube(3.6, 48, 'float r=pow(1.-d,2.); vec3 c=vec3(.25,.45,.95)*(.1+r*.5)+vec3(.6,.8,1.)*pow(1.-d,9.)*.5; float a=fade*fog; gl_FragColor=vec4(c*a,a*.12);', 2);
  tube(1.55, 64, wall + 'float r=pow(1.-d,1.7), sheen=smoothstep(.982,1.,sin(k.x*6.283*3.+k.y*.05)); vec3 c=vec3(.3,.45,.9)*(.05+r*.42)+vec3(1.,.42,.62)*flash*(.16+r*.75)+vec3(.8,.9,1.)*sheen*.22; float a=fade*fog; gl_FragColor=vec4(c*a,a*(.12+r*.2));', 3);
  R.flash = Array.from({ length: 9 }, () => { const m = new T.Mesh(new T.SphereGeometry(1, 28, 18), new T.ShaderMaterial({ ...BLEND, uniforms: { ...U, fade: R.fade, a: { value: 1 } }, vertexShader: 'varying vec3 n,v; varying float z; void main(){ vec4 p=modelViewMatrix*vec4(position,1.); z=-p.z; n=normalize(normalMatrix*normal); v=normalize(-p.xyz); gl_Position=projectionMatrix*p; }', fragmentShader: 'uniform float fade,a; varying vec3 n,v; varying float z; void main(){ float f=pow(abs(dot(normalize(n),normalize(v))),2.4)*a*fade*smoothstep(1.,4.,z)*exp(-z*.02); gl_FragColor=vec4(mix(vec3(1.,.42,.62),vec3(1.,.93,.9),f)*f*.8,f*.3); }' })); m.scale.set(1.05, 1.05, 1.7); m.renderOrder = 6; m.frustumCulled = false; R.g.add(m); return m; }); const pf = frame();
  R.tick = (t, u) => { const S = u * path.L * .16 - t * .75, k0 = Math.ceil(S); R.flash.forEach((m, i) => { const s = k0 + i, on = (v => v - floor(v))(sin(s * 91.7) * 4375.5) >= .42, y = (s + .5 + t * .75) / .16; m.visible = on && y < path.L; if (!m.visible) return; path.at(y / path.L, pf); m.position.copy(pf.p); m.quaternion.setFromUnitVectors(V(0, 0, 1), pf.t); }); };
  R.spots.glass = path.at(.45, frame()).p.clone().add(V(0, 1.7, 0)); R.k = () => .55; R.wave = () => ({ lam: .5, amp: .001, roll: 0, light: 1 }); return R;
}

/* ---------- The core: halls of light where the network decides, then the other phone ---------- */
export function core(kind) {
  const R = room(), g5 = kind.endsWith('5g'), r = rng(71), path = R.path = new Path([V(0, 0, 8), V(0, 0, 0), V(1, .2, -12), V(-.6, 0, -24), V(0, .3, -38), V(0, .8, -52)]); R.bg = [.014, .022, .055];
  const names = g5 ? ['amf', 'smf', 'udm', 'upf'] : ['mme', 'hss', 'sgw', 'pgw'], at = [V(-4.2, 1.3, -9), V(4.4, 1.6, -15), V(-4.4, 1.5, -21), V(0, 0, -29)], tint = [C.gold, C.pink, C.blue, C.up], L = [];
  at.forEach((p, k) => { const gate = k === 3, q = gate ? 2 : 1; if (gate) for (const z of [-.9, 0, .9]) { const m = new T.Mesh(new T.TorusGeometry(q, .06, 12, 80), new T.MeshBasicMaterial({ color: 0x4debb8 })); m.position.set(p.x, p.y, p.z + z); R.g.add(m); } else { const X = [[p.x, p.y, p.z, 1.7, 2.1, 1.5]]; solids(R, X, 0x111b30); quads(R, [...Array.from({ length: 24 }, (_, i) => [[p.x + (i % 4 - 1.5) * .36, p.y - .8 + floor(i / 4) * .32, p.z + .77], [.14, 0, 0], [0, .1, 0], tint[k], .85, r() < .5 ? r() : -1]), ...[-1, 1].map(s => [[p.x + s * .87, p.y, p.z], [0, 0, .75], [0, 1.05, 0], tint[k], .28])]); } if (!gate) L.push([V(-.3, 0, p.z + 4), p, tint[k], .9], [p, V(.2, 0, p.z - 4), tint[k], .9]); });
  L.push([at[0], at[1], C.sat, .7], [at[1], at[2], C.sat, .7], [at[1], at[3], C.sat, .7]); streams(R, L, 70, .5, .035, .08);
  const node = []; for (let i = 0; i < 90; i++) { const a = r() * TAU, q = 6 + r() * 16; node.push(V(cos(a) * q, sin(a) * q * .7, 4 - r() * 62)); } const W = []; node.forEach((p, i) => { const o = node.map((q, j) => [q.distanceTo(p), j]).filter(q => q[1] > i).sort((a, b) => a[0] - b[0]).slice(0, 2); o.forEach(([, j]) => W.push([p, node[j], r() < .5 ? C.blue : C.pink, .45])); }); streams(R, W, 16, .25, .04, .03); pts(R, 540, (o, i) => { const p = node[i % 90], e = .12 * Math.cbrt(r()), a = r() * TAU, y = r() * 2 - 1; o.x = p.x + cos(a) * e; o.y = p.y + y * e; o.z = p.z + sin(a) * e; o.c = i % 90 % 3 ? C.blue : C.sat; o.a = .7; o.s = .03; });
  const ph = handset(R.g, true); ph.scale.setScalar(3.4); ph.position.set(0, .8, -56); R.phone = ph; streams(R, Array.from({ length: 56 }, (_, i) => { const a = i / 56 * TAU; return [V(cos(a) * 1.9, .8 + sin(a) * 3.2, -56.4), V(cos(a) * 3.4, .8 + sin(a) * 5, -56.4), i % 3 ? C.up : C.gold, .8]; }), 1, .5, .05);
  names.forEach((n, i) => { R.spots[n] = at[i].clone().add(V(0, i === 3 ? 2.4 : 1.5, 0)); }); R.k = () => .72; R.wave = u => ({ lam: 1.6, amp: .6, roll: 0, bits: 1 }); return R;
}

/* ---------- The whole trip on one small planet ---------- */
export function whole(kind) {
  const R = room(), sat = kind.startsWith('sat'), g5 = kind.endsWith('5g'), r = rng(81), RR = 5, O = V(0, -6.6, 0), on = (a, h = 0) => V(sin(a) * (RR + h), O.y + cos(a) * (RR + h), 0); R.bg = [.014, .022, .046];
  const A = on(-.42), Z = on(.44), N = sat ? (g5 ? { up: on(-.06, 4.1), gw: on(.16) } : { up: on(-.24, 3.6), up2: on(.24, 3.6), gw: on(.14) }) : { up: on(-.16, .85), gw: on(-.02, .02) }, coreAt = on(.3, .16);
  const m = new T.Mesh(new T.SphereGeometry(RR * .99, 64, 48), new T.ShaderMaterial({ uniforms: { fade: R.fade }, vertexShader: 'varying vec3 n,v; void main(){ vec4 p=modelViewMatrix*vec4(position,1.); n=normalize(normalMatrix*normal); v=normalize(-p.xyz); gl_Position=projectionMatrix*p; }', fragmentShader: 'uniform float fade; varying vec3 n,v; void main(){ float f=pow(1.-max(0.,dot(n,v)),2.4); gl_FragColor=vec4((vec3(.012,.03,.055)+vec3(.25,.5,1.)*f*.8)*fade,fade); }' })); m.position.copy(O); R.g.add(m);
  pts(R, LANDN, (o, i) => { const a = 1.2, x = LAND[i * 3], y = LAND[i * 3 + 1], z = LAND[i * 3 + 2]; o.x = O.x + (x * cos(a) + z * sin(a)) * RR; o.y = O.y + y * RR; o.z = (z * cos(a) - x * sin(a)) * RR; o.c = C.land; o.a = .6; o.s = .02; });
  pts(R, 700, o => { o.x = (r() - .5) * 60; o.y = (r() - .5) * 60; o.z = -14 - r() * 12; o.c = WHITE; o.a = r() * .7; o.s = .03; });
  const p = phone(R.g, .34); p.position.copy(A).add(V(0, .3, 0)); const q = phone(R.g, .34, 0x3fae8c); q.position.copy(Z).add(V(0, .3, 0));
  const stops = [A.clone().add(V(0, .56, 0))]; if (sat) { for (const k of ['up', 'up2']) if (N[k]) { const b = satellite(R.g, .62); b.position.copy(N[k]); b.rotation.x = .5; stops.push(N[k].clone().add(V(0, -.12, 0))); } const d = dish(R.g, .8); d.position.copy(N.gw); stops.push(N.gw.clone().add(V(0, .4, 0))); } else { const w = tower(R.g, .75); w.position.copy(on(-.16)); stops.push(on(-.16, .85)); stops.push(N.gw.clone().add(V(0, .1, 0))); }
  stops.push(coreAt, Z.clone().add(V(0, .5, 0))); pts(R, 700, o => { const a = r() * TAU, y = r() * 2 - 1, w = sqrt(1 - y * y), e = .19 * pow(r(), .3); o.x = coreAt.x + cos(a) * w * e; o.y = coreAt.y + y * e; o.z = sin(a) * w * e; o.c = C.pink; o.s = .016; });
  const col = sat ? [C.up, ...(g5 ? [] : [C.gold]), C.down, C.pink, C.blue] : [C.up, C.pink, C.pink, C.blue]; streams(R, stops.slice(1).map((b, i) => [stops[i], b, col[i] || C.sat, .9]), 130, .35, .022, .03);
  R.stops = stops; R.dot = pts(R, 260, o => { const a = r() * TAU, y = r() * 2 - 1, w = sqrt(1 - y * y), e = .16 * pow(r(), .8); o.x = cos(a) * w * e; o.y = y * e; o.z = sin(a) * w * e; o.c = WHITE; o.a = .9; o.s = .03; }); R.dot.material.depthTest = false; R.view = { c: V(0, sat ? .35 : -.75, 0), w: 2.7, h: sat ? 3.5 : 2.1 }; return R;
}
export const ROOMS = { outside, chip, array, down, fibre, core, whole };
