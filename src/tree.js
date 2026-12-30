/* The tree of life. One tree of strings stands behind the whole universe and stays there while everything else goes by.
   Roots and a trunk at the start, one more bough for every place, and the full crown at the end. Light climbs it with the music. */
import { Group, LineSegments, Points, BufferGeometry, BufferAttribute, ShaderMaterial, AdditiveBlending } from './three.js';
import { phone } from './cloud.js';
const { sin, cos, PI, floor, max, min, abs, exp } = Math;
const HEAD = `attribute vec4 a; attribute vec3 ink; attribute float w; uniform float t,on,grow,life; uniform vec3 beat; varying vec3 k3;
float awake(out float tip,out float now){ float k=a.y<.5?life:clamp(grow-a.y+1.,0.,1.); tip=exp(-abs(k*1.06-a.x)*26.)*step(k,.995)*step(.005,k); now=a.y<.5?0.:1.-clamp(abs(grow-a.y),0.,1.); return smoothstep(a.x-.02,a.x+.05,k*1.08); }
vec3 sway(vec3 p,float s){ float q=max(0.,s); p.x+=.05*q*sin(t*.23+p.y*.35+p.z*.5); p.y+=.03*q*sin(t*.19+p.x*.4); return p; }
float light(){ float f=fract(a.w*.13-t*.085+a.z*.07); return exp(-f*9.)+exp(-(1.-f)*40.); }`;

/* `colours` holds one colour for every place after the first */
export function makeTree(shared, colours) {
  let seed = 7; const R = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, G = () => R() + R() + R() - 1.5;
  const P = [], A = [], C = [], W = [], leaves = [], wood = [], strands = phone ? 2 : 3, WARM = [1, 0.78, 0.5], PALE = [1, 0.95, 0.86];
  // a bundle of strings that follows one curve. `b0` to `b1` is when it grows, `s` how far the light has come from the root
  function limb({ p, ang, dip, len, curl, n, b0, b1, bough, s, ink, w, wide, more = 0, down = 1 }) {
    const line = [[...p]], d = len / n; let a = ang; const q = [...p];
    for (let i = 0; i < n; i++) { a += curl / n * (0.5 + i / n) + G() * 0.025; q[0] += sin(a) * d; q[1] += cos(a) * d * down; q[2] += dip * d; line.push([...q]); }
    for (let k = 0; k < strands + more; k++) { const ph = R() * 6.3, turns = 2 + R() * 3;
      const at = (i) => { const f = i / n, r = wide * (1 - 0.75 * f) * (k ? 1 : 0.2), o = ph + f * turns * PI; return [line[i][0] + cos(o) * r, line[i][1] + sin(o * 0.7) * r * 0.5, line[i][2] + sin(o) * r]; };
      for (let i = 0; i < n; i++) for (const j of [i, i + 1]) { P.push(...at(j)); A.push(b0 + (b1 - b0) * j / n, bough, ph, s + len * j / n); C.push(...ink); W.push(w * (1 - 0.35 * j / n)); } }
    const glow = floor(len * w * (phone ? 26 : 60)); for (let g = 0; g < glow; g++) { const x = R() * n, i = floor(x), f = x - i, r = wide * (1.1 - 0.7 * x / n); wood.push({ p: [0, 1, 2].map((c) => line[i][c] + (line[i + 1][c] - line[i][c]) * f + G() * r * 0.75), b: b0 + (b1 - b0) * x / n, bough, s: s + len * x / n, ink }); }
    return { at: (f) => line[floor(f * n)], a: (f) => ang + curl * f * f * 0.8, end: q };
  }
  function branch(o, level) {
    const l = limb(o); if (!level) { leaves.push({ p: l.end, b: o.b1, bough: o.bough, s: o.s + o.len, ink: o.ink }); return; }
    const kids = 3; for (let i = 0; i < kids; i++) {
      const f = 0.42 + 0.57 * (i + R() * 0.6) / kids, side = (i % 2 ? 1 : -1) * (o.curl > 0 ? 1 : -1), b = o.b0 + (o.b1 - o.b0) * f;
      branch({ ...o, p: l.at(min(0.999, f)), ang: l.a(f) + side * (0.32 + R() * 0.26), dip: o.dip * 0.6 + G() * 0.35, len: o.len * (0.52 + R() * 0.16) * (1.12 - 0.3 * f), curl: -side * (0.15 + R() * 0.5), n: max(7, floor(o.n * 0.66)), b0: b, b1: min(1, b + (1 - b) * (level > 1 ? 0.6 : 1)), s: o.s + o.len * f, w: o.w * 0.72, wide: o.wide * 0.5, more: 0 }, level - 1);
    }
  }
  // the trunk: many strings that become one body
  for (let k = 0; k < (phone ? 9 : 16); k++) limb({ p: [G() * 0.34, -1.5, G() * 0.3], ang: G() * 0.1, dip: 0, len: 2.1 + R() * 0.9, curl: G() * 0.3, n: 22, b0: 0.3, b1: 0.95, bough: 0, s: 3, ink: WARM.map((v, i) => v + (PALE[i] - v) * R()), w: 0.5, wide: 0.2, more: -strands + 1 });
  for (let k = 0; k < 9; k++) { const f = k / 8 * 2 - 1; branch({ p: [f * 0.25, -1.4, G() * 0.2], ang: f * 1.5, dip: G() * 0.3, len: 2.5 + abs(f) * 0.9, curl: f * -0.75, n: 18, b0: 0.2, b1: 0.5, bough: 0, s: 3, ink: WARM, w: 0.5, wide: 0.13, down: -1 }, 2); }
  // the boughs: low ones first, left and right in turn, and the last one straight up
  const N = colours.length;
  colours.forEach((ink, i) => { const h = i / (N - 1), side = i === N - 1 ? 0.04 : i % 2 ? 1 : -1, tall = 1.25 + h * 1.3, n = 12 + floor(h * 8);
    // its strings begin at the roots, so the trunk grows with every place
    const stem = limb({ p: [side * (0.3 - h * 0.16), -1.5, G() * 0.24], ang: -side * 0.16, dip: 0, len: tall, curl: side * 0.4, n, b0: 0, b1: 0.24, bough: i + 1, s: 3, ink: ink.map((v, c) => v * 0.6 + PALE[c] * 0.4), w: 0.6, wide: 0.2, more: 1 });
    branch({ p: stem.end, ang: side * (1.3 - h * 1.02), dip: G() * 0.3, len: 4.1 - h * 1.1, curl: i === N - 1 ? 0.12 : -side * (0.62 - h * 0.4), n: 26, b0: 0.24, b1: 0.72, bough: i + 1, s: 3 + tall, ink, w: 0.62, wide: 0.16, more: 2 }, 3); });

  const uniforms = { ...shared, on: { value: 0 }, grow: { value: 0 }, life: { value: 0 }, dots: { value: 1 } }, look = { blending: AdditiveBlending, depthTest: false, depthWrite: false, transparent: true, uniforms };
  const pack = (g, set) => { for (const [n, v, k] of set) g.setAttribute(n, new BufferAttribute(new Float32Array(v), k)); return g; };
  const strings = new LineSegments(pack(new BufferGeometry(), [['position', P, 3], ['a', A, 4], ['ink', C, 3], ['w', W, 1]]), new ShaderMaterial({ ...look, vertexShader: `${HEAD}
void main(){ float tip,now,k=awake(tip,now); vec3 p=sway(position,a.w-3.); float v=.012+.03*beat.x*now; p+=v*vec3(sin(a.w*7.+t*3.1+a.z),cos(a.w*6.+t*2.7+a.z*2.),0.);
  vec4 z=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*z; k3=mix(ink,vec3(1.,.96,.9),.55*tip+.3*light())*on*w*(k*(.3+.35*now+(.9+.7*beat.y)*light())+tip*1.6); }`, fragmentShader: 'varying vec3 k3; void main(){ gl_FragColor=vec4(k3,1.); }' }));
  // leaves of light. Some stay, some let go and drift
  const lp = [], la = [], lc = [], lw = [], each = phone ? 3 : 7; for (const l of leaves) for (let i = 0; i < each; i++) { const r = i ? 0.2 : 0; lp.push(l.p[0] + G() * r, l.p[1] + G() * r, l.p[2] + G() * r); la.push(l.b, l.bough, R(), l.s); lc.push(...l.ink); lw.push(l.bough ? 0.4 + R() * 0.6 : 0.25); }
  for (const l of wood) { lp.push(...l.p); la.push(l.b, l.bough, R() * 0.5, l.s); lc.push(...l.ink); lw.push(-0.14 - R() * 0.4 * R()); }
  const crown = new Points(pack(new BufferGeometry(), [['position', lp, 3], ['a', la, 4], ['ink', lc, 3], ['w', lw, 1]]), new ShaderMaterial({ ...look, vertexShader: `uniform float dots; ${HEAD}
void main(){ float tip,now,k=awake(tip,now); vec3 p=sway(position,a.w-3.); float u=fract(t*.03*(.6+a.z)+a.z*17.),free=step(.55,a.z)*step(.5,a.y)*step(0.,w); p+=free*u*vec3(.7*sin(t*.3+a.z*40.)+.4,1.3*(a.z-.62)*3.,.5*cos(a.z*50.));
  vec4 z=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*z; gl_PointSize=dots*(w<0.?.03+.09*-w:.045+.075*w)*(1.+.5*now)/-z.z; float blink=.55+.45*sin(t*(1.+a.z*2.)+a.z*60.);
  if(w<0.) k3=(mix(ink,vec3(1.,.95,.86),.25+.5*light())*-w*k*(.75+.9*now+(1.6+1.2*beat.y)*light())+tip*.5)*on*2.1; else k3=mix(ink,vec3(1.),.35)*on*w*k*blink*(1.+now+.8*beat.z)*mix(1.,sin(u*3.1416),free)*1.5; }`, fragmentShader: 'varying vec3 k3; void main(){ float r=length(gl_PointCoord-.5)*2.; gl_FragColor=vec4(k3*exp(-r*r*4.)*step(r,1.),1.); }' }));
  strings.frustumCulled = crown.frustumCulled = false; strings.renderOrder = crown.renderOrder = -3; const tree = new Group(), body = new Group(); body.add(strings, crown); tree.add(body);
  let turned = false;
  return { tree,
    size(w, h) { const tall = w < h, k = tall ? 0.62 + 0.5 * w / h : 0.92; body.scale.set(k, tall ? k * 1.25 : k, k); body.position.set(0, tall ? 0.1 : -0.1, -11); uniforms.dots.value = h * 1.1; },
    /* `place` is how far the visitor has come. The tree turns after the eye a little late, so it has weight */
    tick(dt, cam, place, power, still) {
      const to = (u, v, k) => { u.value += (v - u.value) * (still ? 1 : 1 - exp(-dt * k)); }; to(uniforms.on, power, 1.4); if (power > 0) to(uniforms.life, 1, 0.7);
      const g = uniforms.grow, gap = place - g.value; g.value = still ? place : g.value + max(-abs(gap), min(abs(gap), Math.sign(gap) * dt * max(0.42, abs(gap) * 0.55)));
      tree.position.copy(cam.position); if (turned && !still) tree.quaternion.slerp(cam.quaternion, 1 - exp(-dt * 2.4)); else tree.quaternion.copy(cam.quaternion); turned = true; tree.visible = uniforms.on.value > 0.004;
    } };
}
