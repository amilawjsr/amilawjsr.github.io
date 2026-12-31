/* One spark runs through the whole universe. It is the star of the emblem, and it tells every story:
   it flies from picture to picture, wakes each one, and leaves a trail of embers. Lives on the screen, so it fits every place. */
import { Points, BufferGeometry, BufferAttribute, ShaderMaterial, AdditiveBlending } from './three.js';
import { world, phone } from './cloud.js';
export function makeSpark(scene, colours) {
  const N = phone ? 1300 : 3200, a = new BufferAttribute(new Float32Array(N * 4).fill(-99), 4), b = new BufferAttribute(new Float32Array(N * 4), 4), g = new BufferGeometry(); g.setAttribute('position', a); g.setAttribute('a', a); g.setAttribute('b', b);
  const points = new Points(g, new ShaderMaterial({ blending: AdditiveBlending, depthTest: false, depthWrite: false, transparent: true, uniforms: { ...world, c: colours.c, d: colours.d },
    vertexShader: `attribute vec4 a,b; uniform float t,px; uniform vec4 hand; uniform vec3 c,d; varying vec3 k;
void main(){ float age=t-a.z,life=b.w<0.?.07:.35+1.9*a.w*a.w,f=age/life; if(f<0.||f>1.){ gl_Position=vec4(9.,9.,9.,1.); gl_PointSize=0.; k=vec3(0.); return; }
  vec2 p=a.xy+b.xy*(1.-exp(-age*2.6))/2.6+vec2(sin(age*5.+a.w*40.),cos(age*4.+a.w*31.))*.012*f-vec2(0.,.05*age*age);
  gl_Position=vec4(p.x/hand.w,p.y,0.,1.); gl_PointSize=px*b.z*(1.-f*.7); k=.62*mix(vec3(1.,.93,.8),mix(c,d,abs(b.w))*1.3,smoothstep(0.,.45,f))*pow(1.-f,b.w<0.?.5:1.7); }`,
    fragmentShader: 'varying vec3 k; void main(){ float r=length(gl_PointCoord*2.-1.); gl_FragColor=vec4(k*(exp(-r*r*7.)+.6*exp(-r*r*40.))*smoothstep(1.,.7,r),1.); }' })); points.frustumCulled = false; points.renderOrder = 9; scene.add(points);
  let at = 0, last = null, from = 0;
  const put = (x, y, t, vx, vy, size, head) => { const j = at * 4; a.array.set([x, y, t, Math.random()], j); b.array.set([vx, vy, size, head ? -1 : Math.random()], j); at = (at + 1) % N; };
  const send = () => { const n = (at - from + N) % N; if (!n) return; for (const v of [a, b]) { if (from < at) v.addUpdateRange(from * 4, n * 4); else { v.addUpdateRange(from * 4, (N - from) * 4); v.addUpdateRange(0, at * 4); } v.needsUpdate = true; } from = at; };
  return {
    /* Fly to a point. Embers fill the way it came */
    fly(x, y, t, dt) { const [u, v] = last ?? [x, y], n = Math.min(90, Math.ceil(dt * (phone ? 420 : 1100))), far = Math.hypot(x - u, y - v) < 0.6; for (let i = 0; i < n; i++) { const f = far ? (i + Math.random()) / n : 1, w = Math.random() * 6.283, m = 0.05 * Math.random(); put(u + (x - u) * f, v + (y - v) * f, t - dt * (1 - f), Math.cos(w) * m + (far ? (x - u) * 1.5 : 0), Math.sin(w) * m + (far ? (y - v) * 1.5 : 0), 2 + Math.random() * 4); } put(x, y, t, 0, 0, 34, true); last = [x, y]; send(); },
    burst(x, y, t, n, power) { for (let i = 0; i < n; i++) { const w = Math.random() * 6.283, m = power * (0.25 + Math.random()); put(x, y, t, Math.cos(w) * m, Math.sin(w) * m, 2 + Math.random() * 6); } send(); },
    rest() { last = null; },
  };
}
