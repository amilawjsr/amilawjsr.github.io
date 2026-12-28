// The first screen: a hill at dusk, a town and its tower below, and a satellite far above the clouds.
// One metre is one unit up to the tower. The satellite is drawn much nearer and larger than in life (it would be a moving dot), but it is behind and above everything else, and moves like it.
import { T, C, tower } from './engine.js';
import { handset } from './handset.js';
import { V, pts, traces, town, wings, clamp, step, mix, U, rng } from './worlds.js';
const { sin, cos, PI, floor, hypot, pow, sqrt } = Math, TAU = PI * 2, LOW = -15, SUN = V(-.42, 0, -1).normalize();
const MAST = V(-23, LOW, -84), HIGH = 30, TOP = V(MAST.x, LOW + HIGH * 1.12, MAST.z), FAR = 420, HAND = V(0, 1.98, 0);
const NOISE = `float hs(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5); } float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+1.),f.x),f.y); } float fb(vec2 p){ return ns(p)*.5+ns(p*2.03+7.)*.27+ns(p*4.1+3.)*.15+ns(p*8.3)*.08; }`;
const HAZE = `vec3 haze(vec3 d){ float s=pow(max(0.,dot(normalize(d.xz+1e-5),vec2(${SUN.x.toFixed(3)},${SUN.z.toFixed(3)}))),3.); return mix(vec3(.10,.085,.20),vec3(.86,.36,.20),s*.86); }`;
const sh = (R, o) => new T.ShaderMaterial({ ...o, uniforms: { ...U, fade: R.fade, ...o.uniforms } }), GLOW = { transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide };

function sky(R) {
  const m = new T.Mesh(new T.SphereGeometry(1, 48, 32), sh(R, { side: T.BackSide, depthWrite: false, depthTest: false, vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform float fade,t; varying vec3 d; ${NOISE} ${HAZE} void main(){ vec3 n=normalize(d); float h=asin(clamp(n.y,-1.,1.)); vec3 hz=haze(n), c=mix(vec3(.008,.012,.034),vec3(.05,.045,.15),exp(-max(h,0.)*3.6)); c+=hz*(exp(-abs(h)*9.)*.8+exp(-abs(h)*3.4)*.2);
    float b=dot(n,normalize(vec3(.62,.42,.42))), w=exp(-b*b*26.)*smoothstep(.22,.62,h); vec2 q=vec2(atan(n.x,-n.z),h)*5.; float f=fb(q*1.3+3.); c+=mix(vec3(.16,.2,.42),vec3(.46,.33,.42),f)*w*f*f*1.25;
    float k=smoothstep(.02,.07,h)*smoothstep(.46,.16,h); vec2 e=n.xz/(n.y+.16)*vec2(.75,1.5)+vec2(t*.006,0.); float g=smoothstep(.5,.78,fb(e*1.5)); c=mix(c,hz*.62+vec3(.03,.03,.07),g*k*.62);
    gl_FragColor=vec4(c*fade,1.); }` })); m.renderOrder = -10; m.frustumCulled = false; R.g.add(m);
  const r = rng(5), s = pts(R, 1300, o => { const a = r() * TAU, y = .1 + r() * .9, q = sqrt(1 - y * y); o.x = cos(a) * q; o.y = y; o.z = sin(a) * q; const big = pow(r(), 7); o.s = .0011 + big * .0042; o.a = clamp((y - .1) * 2.6) * (.3 + r() * .5 + big * .3); o.c = r() < .18 ? [1, .82, .6] : r() < .45 ? [.62, .78, 1] : [1, .97, .92]; }, { max: 7 }); s.renderOrder = -9; s.material.depthTest = false; s.material.transparent = false; s.material.uniforms.near = { value: 0 };
  return cam => { m.position.copy(cam); m.scale.setScalar(900); s.position.copy(cam); s.scale.setScalar(800); s.material.uniforms.sz.value = 800; };
}

/** The plain, its roads and lights, and the hill you stand on */
function ground(R) {
  const r = rng(12), g = new T.Mesh(new T.CircleGeometry(1500, 64), sh(R, { vertexShader: 'varying vec3 w; void main(){ vec4 p=modelMatrix*vec4(position,1.); w=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }', fragmentShader: `uniform float fade; varying vec3 w; ${HAZE} void main(){ vec3 v=w-cameraPosition; float f=1.-exp(-length(v)*.0042); gl_FragColor=vec4(mix(vec3(.012,.018,.034),haze(v)*.8,f*f)*fade,1.); }` })); g.rotation.x = -PI / 2; g.position.y = LOW; R.g.add(g);
  const hill = new T.Mesh(new T.SphereGeometry(62, 90, 40, 0, TAU, 0, .62), sh(R, { vertexShader: 'varying vec3 w,n; void main(){ vec4 p=modelMatrix*vec4(position,1.); w=p.xyz; n=normal; gl_Position=projectionMatrix*viewMatrix*p; }', fragmentShader: `uniform float fade; varying vec3 w,n; ${NOISE} void main(){ float d=length(w.xz), e=pow(1.-max(0.,dot(normalize(cameraPosition-w),normalize(n))),5.); vec3 c=vec3(.010,.020,.026)*(.6+ns(w.xz*3.)*.8); c+=vec3(.10,.55,.42)*exp(-d*d*1.1)*.34; c+=vec3(.30,.16,.24)*e*.2; gl_FragColor=vec4(c*fade,1.); }` })); hill.position.y = -62; R.g.add(hill);
  const on = (x, z) => sqrt(62 * 62 - x * x - z * z) - 62;
  pts(R, 1900, o => { const a = r() * TAU, q = .3 + 13 * pow(r(), 1.35), h = r(), x = cos(a) * q, z = sin(a) * q; o.x = x; o.z = z; o.y = on(x, z) + h * h * .22; const near = Math.exp(-q * q * .16); o.c = [mix(.2, .4, h), mix(.45, 1, near), mix(.42, .75, near)]; o.a = .16 + near * .55 + h * .12; o.s = .007 + r() * .005; }, { max: 9 });
  const L = []; for (let i = 0; i < 15; i++) { const a = -PI / 2 + (r() - .5) * 2.5, q = 60 + r() * 330, b = r() * PI, l = 40 + r() * 170; L.push([cos(a) * q, sin(a) * q, cos(b) * l, sin(b) * l]); }
  pts(R, 2600, (o, i) => { const [x, z, dx, dz] = L[i % 15], u = r() - .5, s = i & 1 ? 1 : -1; o.x = x + dx * u + dz * s * .006; o.z = z + dz * u - dx * s * .006; o.y = LOW + .5; o.vx = dx * .06 * s; o.vz = dz * .06 * s; o.ph = r(); o.c = s > 0 ? [1, .82, .55] : [1, .32, .26]; o.a = .85; o.s = .16; }, { rate: .16, max: 5 });
  pts(R, 5200, o => { const a = -PI / 2 + (r() - .5) * 3.4, q = 58 + 620 * pow(r(), 1.5); o.x = cos(a) * q; o.z = sin(a) * q; o.y = LOW + .4 + r() * 1.4; o.c = r() < .74 ? [1, .74, .42] : r() < .7 ? [.72, .84, 1] : [1, .45, .3]; o.a = .75 * Math.exp(-q * .0022); o.s = .13 + q * .0006; }, { max: 4 });
}

function city(R) {
  const r = rng(33), B = [], M = []; const add = (x, z, h, w) => { if (hypot(x - MAST.x, z - MAST.z) < 9 || (Math.abs(x / -z - MAST.x / -MAST.z) < .075 && z > MAST.z)) return; const d = w * (.7 + r() * .6); B.push([x, LOW + h / 2, z, w, h, d]); if (h > 24) M.push([x, LOW + h + .5, z]); };
  for (let i = 0; i < 150; i++) { const a = (r() - .5) * 2.3, q = 72 + 250 * pow(r(), 1.1); add(sin(a) * q, -cos(a) * q, 3 + 9 * pow(r(), 1.6) + q * .018, 4 + r() * 6); }
  for (let i = 0; i < 46; i++) { const u = (r() + r() + r()) / 1.5 - 1, a = .33 + u * .34, q = 170 + r() * 110; add(sin(a) * q, -cos(a) * q, 14 + 34 * pow(1 - Math.abs(u), 1.3) * (.5 + r() * .7), 7 + r() * 6); }
  for (let i = 0; i < 22; i++) { const a = -.95 + r() * .4, q = 190 + r() * 90; add(sin(a) * q, -cos(a) * q, 12 + r() * 20, 7 + r() * 6); }
  town(R, B, { haze: HAZE, unit: 3 }); const m = pts(R, M.length, (o, i) => { [o.x, o.y, o.z] = M[i]; o.c = [1, .22, .18]; o.a = 1; o.s = .7; }, { max: 12, soft: .5 }); return m;
}

/** A satellite you can recognise: a flat wall of antennas facing down, a gold body, two long wings */
function craft(R) {
  const g = new T.Group(), std = (c, o) => new T.MeshStandardMaterial({ color: c, ...o }), box = (w, h, d, m, x = 0, y = 0, z = 0) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z); g.add(b); return b; };
  const gold = std(0xf0b552, { metalness: .55, roughness: .36, emissive: 0x4a2a08 }), pale = std(0xf3efe6, { roughness: .6, emissive: 0x30333c }), dark = std(0x2a3346, { roughness: .5 });
  box(1.5, .62, 1.0, gold, 0, .42, 0); box(1.54, .08, 1.04, pale, 0, .75, 0); box(2.1, .1, 1.7, dark, 0, .04, 0); wings(R, g);
  for (const s of [-1, 1]) box(1.0, .07, .07, pale, s * 1.2, .42, 0); const d = new T.Mesh(new T.SphereGeometry(.34, 24, 10, 0, TAU, 0, 1.1), pale); d.material.side = T.DoubleSide; d.rotation.x = PI * .9; d.position.set(.5, 1.12, .2); g.add(d); box(.05, .4, .05, dark, .5, .95, .2);
  const face = new T.Mesh(new T.PlaneGeometry(2.04, 1.64), sh(R, { side: T.DoubleSide, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform float t; varying vec2 u; void main(){ vec2 g=u*vec2(12.,10.), f=abs(fract(g)-.5), k=floor(g); float a=smoothstep(.44,.36,max(f.x,f.y)), w=.6+.4*sin(t*2.6-length(k-vec2(5.5,4.5))*.9); gl_FragColor=vec4(mix(vec3(.05,.09,.13),mix(vec3(.16,.62,.55),vec3(.55,1.,.86),w),a),1.); }' })); face.rotation.x = PI / 2; face.position.y = -.015; g.add(face);
  R.g.add(g); return g;
}

export function home() {
  const R = { g: new T.Group(), fade: { value: 0 }, spots: {}, bg: [.02, .02, .05] }, above = sky(R); ground(R); const lamps = city(R); R.phone = handset(R.g); R.phone.position.set(0, 1.18, -.04);
  const tw = tower(R.g, HIGH); tw.position.copy(MAST); pts(R, 9, (o, i) => { const k = i % 3; o.x = MAST.x + (k - 1) * .2; o.z = MAST.z; o.y = LOW + HIGH * [.4, .8, 1.25][floor(i / 3)]; o.c = [1, .25, .2]; o.a = .9; o.s = .55; }, { max: 14, soft: .4 });
  // The tower's reach: rings that widen over the town
  const rings = [0, 1, 2].map(k => { const m = new T.Mesh(new T.RingGeometry(.93, 1, 96), sh(R, { ...GLOW, uniforms: { op: { value: 0 } }, vertexShader: 'varying float a; void main(){ a=length(position.xy); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform float op,fade; varying float a; void main(){ gl_FragColor=vec4(vec3(1.,.76,.32)*op*fade*smoothstep(.93,1.,a),1.); }' })); m.rotation.x = -PI / 2; m.position.copy(TOP); R.g.add(m); return m; });
  // The satellite's reach: a beam that starts narrow, passes the clouds, and lands wide
  const b = R.bird = craft(R), S = 9.5; b.scale.setScalar(S); const beam = new T.Mesh(new T.CylinderGeometry(.35, 1, 1, 64, 1, true).translate(0, -.5, 0), sh(R, { ...GLOW, depthTest: true, vertexShader: 'varying float y; varying vec3 n,v; void main(){ y=uv.y; vec4 p=modelViewMatrix*vec4(position,1.); n=normalize(normalMatrix*normal); v=normalize(-p.xyz); gl_Position=projectionMatrix*p; }',
    fragmentShader: 'uniform float t,fade; varying float y; varying vec3 n,v; void main(){ float e=pow(abs(dot(normalize(n),normalize(v))),1.6), w=smoothstep(.55,1.,sin(log(max(.004,1.02-y))*7.+t*2.6)), a=(.10+w*.16)*e*smoothstep(0.,.02,y)*(.55+y*.5); gl_FragColor=vec4(vec3(.32,1.,.8)*a*fade,1.); }' })); beam.renderOrder = 4; beam.frustumCulled = false; R.g.add(beam);
  const line = traces(R, [[HAND, V(0, 1, 0), C.up, 1]], { rate: .32, w: .018, n: 5, base: .34 }), gold = traces(R, [[HAND, TOP, C.gold, 1]], { rate: .4, w: .016, n: 3, base: .32 }), dot = pts(R, 1, o => { o.c = [.75, 1, .92]; o.a = .5; o.s = 9; }, { max: 90, soft: 1 }); dot.renderOrder = 3;
  // Others on the same road, and the road itself
  const at = (a, e, d = FAR) => V(sin(a) * cos(e) * d, sin(e) * d, -cos(a) * cos(e) * d); let az = .27, el = .56;
  const orbit = pts(R, 150, o => { o.s = .5; }, { max: 3 }), fleet = pts(R, 7, o => { o.c = [1, 1, 1]; o.a = .95; o.s = 1.7; }, { max: 7 }), put = (m, i, p) => m.geometry.attributes.position.setXYZ(i, p.x, p.y, p.z); { const c = orbit.geometry.attributes.col; for (let i = 0; i < 150; i++) c.setXYZW(i, .55, .75, 1, .34 * sin(i / 149 * PI)); }
  let wide = 0; const road = (a, s) => el + (a - az - s) * -.34 - pow(a - az - s, 2) * .3;
  R.tick = (t, u, cam, aspect = 1) => {
    above(cam); lamps.material.uniforms.op.value = .45 + .55 * step(.2, .8, .5 + .5 * sin(t * 1.7)); if (aspect !== wide) { wide = aspect; const q = clamp((aspect - .55) / 1.1); az = mix(.19, .5, q); el = mix(.475, .47, q); if (aspect > .53 && aspect < .64) el = .43; for (let i = 0; i < 150; i++) { const a = az + (i / 149 - .5) * 2.5; put(orbit, i, at(a, road(a, 0), FAR + 8)); } orbit.geometry.attributes.position.needsUpdate = true; }
    const s = sin(t * .16) * .03, a = az + s; b.position.copy(at(a, road(a, 0))); b.lookAt(cam.x, cam.y, cam.z); b.rotateX(-.62); b.rotateY(.5 + s * 3); b.rotateZ(-.16);
    for (let i = 0; i < 7; i++) { const w = az + ((i / 7 + t * .006) % 1 - .5) * 2.6; put(fleet, i, at(w, Math.abs(w - a) < .13 ? -1 : road(w, 0), FAR + 8)); } fleet.geometry.attributes.position.needsUpdate = true;
    const p = b.position, B = line.geometry.attributes.b; for (let i = 0; i < B.count; i++) B.setXYZ(i, p.x, p.y, p.z); B.needsUpdate = true; dot.position.copy(p); beam.position.copy(p); const d = V(0, 1.5, 0).sub(p), l = d.length(); beam.quaternion.setFromUnitVectors(V(0, -1, 0), d.normalize()); beam.scale.set(.74, l, .74);
    rings.forEach((m, k) => { const f = (t * .16 + k / 3) % 1; m.scale.setScalar(2 + f * 46); m.position.y = TOP.y - f * 14; m.material.uniforms.op.value = .5 * (1 - f) * step(0, .12, f); });
    R.phone.position.y = 1.18 + sin(t * .9) * .012;
  };
  R.tower = TOP; R.path = null; return R;
}
