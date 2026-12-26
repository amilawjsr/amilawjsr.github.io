/* One field of particles that can become any world or sculpture. Used by every page.
   Touch bends it, music moves it, and a pointer leaves light behind. */
import { WORLDS } from './worlds.js';
import { SCULPTURES } from './sculptures.js';
import { place } from './glyphs.js';
import { stamp, seedOf, hex, mix } from './clay.js';

export const calm = matchMedia('(prefers-reduced-motion: reduce)');
const FIXED = { ...WORLDS, ...SCULPTURES }, MOTION = Object.keys(WORLDS);
const skyOf = (w) => { const s = w.sky.map(hex); return w.art ? [mix([0, 0, 0.012], s[0], 0.2), mix(s[0], s[1], 0.5), s[2]] : s; };

/* ---------- Shaders ---------- */
const PARTICLES = `
precision highp float;
attribute vec4 p0,p1,c0,c1,r; uniform float t,go,px,gain,aspect,hold,force,calm; uniform vec3 beat; uniform vec2 mouse,from; uniform vec4 cam,lit[3]; uniform int A,B;
varying vec3 col; varying float soft;
vec3 path(float u,float f){ return vec3(2.5*sin(u*1.7+f*2.1),1.15*sin(u*2.3+f*1.3)+.25,1.5*cos(u*1.3+f*.9)); }
vec3 flow(vec3 p,float w){ return vec3(sin(p.y*1.7+w)+cos(p.z*1.3-w*.7),sin(p.z*1.9+w*.8)+cos(p.x*1.5+w),sin(p.x*1.6-w)+cos(p.y*1.4+w*.6)); }
vec3 move(int s,vec4 q,inout vec3 c){
  vec3 p=q.xyz; float k=q.w; vec3 n=flow(p*1.4+r.xyz,t*.5);
  if(k<8.5&&k>7.9){ c*=k>8.09?.45+1.5*pow(.5+.5*sin((k-8.1)*46.-t*2.6),6.)*(.6+beat.y):.86+.2*beat.x; return p; }
  if(k>8.5){ c*=.55+.45*sin(t*(.6+r.x*2.)+r.y*40.); return p; }
  if(s==0){ float a=t*.07,x=length(p.xz); p.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*p.xz; p.y+=sin(x*3.-t*1.1)*.05*beat.x; p*=1.+beat.x*.05; c*=.8+beat.z*.5*step(.8,r.z)+beat.x*.25*exp(-x); }
  else if(s==1){ if(k>1.5){ float d=length(p.xz-vec2(.4,-2.)); p.y+=.13*sin(p.x*1.3+t*.8)+.1*sin(p.z*1.7-t*1.05+p.x*.5)+.05*sin(p.x*3.1-t*1.7+p.z*2.);
      float w=pow(.5+.5*sin(d*1.7-t*1.5),14.); p.y+=w*.12*(.4+beat.x); c+=vec3(.12,.5,.6)*w*(.25+beat.y*.9)*exp(-d*.16); c*=.75+.5*sin(t*2.+r.x*50.)*r.y; } else p.y+=sin(t*.25)*.04; }
  else if(s==2){ if(k>1.5){ float f=fract(p.y+t*(.03+r.x*.035)); float h=mix(1.7,-1.8,f); p=vec3(p.x+sin(t*.7+r.y*20.)*.35+f*1.1,h,p.z+cos(t*.6+r.z*20.)*.35); c*=smoothstep(0.,.08,f)*smoothstep(1.,.93,f); }
      else if(k>.5){ float w=.5+.5*sin(p.x*1.1-t*.8); p+=n*.02*(1.+beat.y*2.)*w+vec3(.05,0.,.02)*w*(p.y+1.); c*=.72+.5*beat.y*r.x+.25*w; } }
  else if(s==3){ float w=pow(.5+.5*sin(p.z*2.6+p.y*1.4-t*1.7),8.),v=pow(.5+.5*sin(p.x*3.+p.z*4.+t*2.3),16.); p*=1.+.02*sin(t*.8)+beat.x*.025; c*=.62+w*(.5+beat.y*1.3); if(k>1.5) c*=.3+2.2*v; }
  else if(s==4){ float f=floor(p.x),u=fract(p.x)*1.5+t*.34+f*2.2,th=.12+.42*pow(.5+.5*sin(u*2.7+t*.5+f),2.)+beat.x*.14; vec3 o=path(u,f),d=normalize(path(u+.05,f)-o),s1=normalize(cross(d,vec3(.1,1.,.2))),s2=cross(d,s1);
      float a=p.z+u*1.2; c*=.6+.55*pow(.5+.5*sin(a*2.+u*5.-t),2.)+beat.z*.35*r.x; p=o+(s1*cos(a)*1.5+s2*sin(a)*.7)*p.y*th*1.5+n*.05; }
  else if(s==5){ if(k<1.5){ float a=-t*.1; p.xy=mat2(cos(a),-sin(a),sin(a),cos(a))*p.xy; p*=1.+beat.x*.02; c*=.8+.35*beat.x; }
      else if(k<2.5){ float x=length(p.xz),a=t*1.05/pow(x,1.5); p.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*p.xz; c*=(1.-.5*p.x/x)*(.7+beat.x*.5); if(p.z<0.&&abs(p.x)<.92&&abs(p.x)*abs(p.x)+.9*p.z*p.z*.07<.8) c*=.12; }
      else { float f=fract(r.x+t*.05),x=mix(5.5,.9,pow(f,.6)),a=atan(p.z,p.x)+5.*pow(f,2.5); p=vec3(cos(a)*x,p.y*(1.-f),sin(a)*x); c*=smoothstep(0.,.2,f)*smoothstep(1.,.9,f); } }
  else if(s==6){ float a=t*.06; if(k>1.5){ float f=fract(p.y+t*.04); p.y=mix(-.3,2.6,f); p.xz+=n.xz*.2; c*=smoothstep(0.,.15,f)*smoothstep(1.,.7,f); }
      else { float x=length(p.xz); p.y+=(.16*sin(t*.5)-beat.x*.2)*x*.35; p.xz*=1.+beat.x*.07+.03*sin(t*.5+1.); c*=.75+beat.y*.35; }
      p.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*p.xz; }
  else if(s==7){ if(k>1.5){ float f=fract(p.y+t*.03); p=vec3(p.x+n.x*.12,mix(-2.2,2.4,f),p.z); c*=smoothstep(0.,.2,f)*smoothstep(1.,.7,f)*.8; }
      else { float e=smoothstep(.55,1.,sin(p.y*.8-t*.35+r.y)); p+=n*(.007+.012*beat.x+.03*e*r.x*r.x); c*=.86+.22*beat.y; } }
  else if(s==9){
    if(k<0.){ p.y+=-k*(.13*sin(p.x*1.5+t*.9)+.09*sin(p.z*2.1-t*1.2+p.x*.6)+.05*sin(p.x*3.3-p.z*2.6+t*1.6))*(1.+beat.x*.6); c*=.75+.5*pow(.5+.5*sin(p.x*1.3-p.z*.8-t*1.1),3.)*(.6+beat.y); return p; }
    float m=floor(k),f=k-m;
    if(m<.5){ p+=n*(.004+.02*f*(1.+beat.y)); c*=.8+.3*beat.y+.22*sin(p.y*1.4+p.x-t*.7); }
    else if(m<1.5){ p+=n*.006; c*=.42+1.75*pow(.5+.5*sin(6.28318*(f*2.-t*.22)),9.)*(.6+beat.y*.8)+.2*beat.x; }
    else if(m<2.5){ float a=t*(.05+f*.8); p.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*p.xz; c*=.75+.45*beat.y+.2*p.z/(length(p.xz)+.3); }
    else if(m<4.5){ float g=fract(r.x*7.+t*(m<3.5?.09+r.y*.1:.22+r.y*.12)),l=f*4.*g; if(m<3.5){ p.y+=l; p.xz+=n.xz*(.05+.09*l)*min(1.,l*3.); } else p.y-=l; c*=smoothstep(0.,.08,g)*smoothstep(1.,m<3.5?.45:.93,g)*(.7+beat.y*.7); }
    else if(m<5.5){ float g=fract(f+t*.09); p.xz*=g; c*=(1.-g)*smoothstep(0.,.12,g)*(.6+beat.x); }
    else if(m<6.5){ p*=1.+f*(beat.x*.38-.1+.05*sin(t*1.7+atan(p.z,p.x)*6.)); c*=.65+.65*beat.x; }
    else { float w=abs(p.x),a=sin(t*1.5-w*.85); p.y+=a*w*.36+.1*sin(t*1.5+2.); p.x*=1.-.05*a*a*w; p.y+=.1*sin(t*.4); c*=.75+.4*beat.y+.22*a; }
  }
  else { if(k>1.5){ float f=fract(p.y+t*(.03+r.x*.03)),x=p.x; p.y=-.45-x*x*.09+f*3.2; p.x+=n.x*.15+f*(x-2.)*.35; c*=smoothstep(0.,.1,f)*pow(1.-f,1.6)*(.6+beat.y*.8); } else c*=.78+.4*beat.x*r.y+.15*sin(t*1.5+r.x*30.); }
  return p;
}
void main(){
  vec3 a=c0.rgb,b=c1.rgb;
  bool fa=p0.w>7.9&&p0.w<8.5,fb=p1.w>7.9&&p1.w<8.5; float held=fa&&fb?1.:0.;
  float d=r.x*.34+.12*r.y; float e=smoothstep(d,d+.5,go); e=mix(e*e*(3.-2.*e),smoothstep(.1,.9,go),held); float mid=sin(3.14159*e)*(1.-calm)*(1.-held);
  float cy=cos(cam.x),sy=sin(cam.x),cx=cos(cam.y),sx=sin(cam.y); mat2 ry=mat2(cy,-sy,sy,cy),rx=mat2(cx,sx,-sx,cx);
  vec3 qa=move(A,p0,a),qb=move(B,p1,b);
  if(!fa){ qa.xz=ry*qa.xz; qa.yz=rx*qa.yz; } if(!fb){ qb.xz=ry*qb.xz; qb.yz=rx*qb.yz; } // the figure always stands upright
  vec3 q=mix(qa,qb,e);
  q+=flow(q*.55+r.xyz*.6,t*.3)*mid*(.55+r.z*.7); q.z+=mid*r.y*r.y*7.; q.xy*=1.+mid*.35;
  float z=cam.z-q.z; vec2 s=q.xy*2.35/max(z,.05); s.y+=cam.w;
  float warm=0.; for(int i=0;i<3;i++){ vec2 l=s-lit[i].xy; warm+=lit[i].w*exp(-dot(l,l)/(lit[i].z*lit[i].z)); }
  vec2 m=(mouse-s); float g=dot(m,m); s+=vec2(-m.y,m.x)*exp(-g*9.)*force*.35-m*exp(-g*14.)*force*.22;
  s+=m*hold*(1.-exp(-1.2/(g*3.+.3)))*(.75+.25*r.x); float near=exp(-g*3.)*hold;
  gl_Position=vec4(s.x/aspect,s.y,0.,1.);
  float w=mix(c0.a,c1.a,e),size=mix(1.5,5.6,w*w*w)*(1.+beat.z*.3*w); soft=0.; col=mix(a,b,e)*(1.+mid*.35+near*.7+warm*1.5);
  if(r.w>.985&&held<.5&&!fb){ size=46.+r.x*70.; col*=.045; soft=1.; }
  gl_PointSize=min(size*px*6./max(z,.6),px*190.);
  col*=gain*smoothstep(.15,1.4,z)*clamp(1.5-z*.055,.3,1.); if(z<.1) gl_Position.z=9.;
}`;
const DOT = `precision mediump float; varying vec3 col; varying float soft; void main(){ float d=length(gl_PointCoord-.5)*2.; float a=soft>.5?pow(max(0.,1.-d),2.):smoothstep(1.,.25,d); gl_FragColor=vec4(col*a,0.); }`;
const QUAD = 'attribute vec2 v; varying vec2 u; void main(){ u=v; gl_Position=vec4(v,0.,1.); }';
const NEBULA = `
precision highp float; varying vec2 u; uniform vec3 a,b,c; uniform float t,aspect,shift,mid,hole,sun,energy; uniform vec2 mouse;
float h(vec2 p){ p=fract(p*vec2(123.34,345.45)); p+=dot(p,p+34.345); return fract(p.x*p.y); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float f(vec2 p){ float v=0.,k=.5; for(int i=0;i<5;i++){ v+=k*n(p); p=mat2(1.6,1.2,-1.2,1.6)*p+3.1; k*=.5; } return v; }
void main(){
  vec2 p=vec2(u.x*aspect,u.y)*(.85-mid*.25)+mouse*.04; vec2 s=vec2(shift*3.7,shift*1.9);
  vec2 q=vec2(f(p*.9+s+t*.018),f(p*.9+s+5.2-t*.014)); vec2 w=vec2(f(p+2.2*q+s+t*.03),f(p+2.2*q+s+8.3));
  float d=f(p*1.1+2.6*w+s); float body=smoothstep(.34,.86,d),light=pow(smoothstep(.5,.95,w.x*.55+d*.6),2.);
  vec3 o=a+b*body*(.34+energy*.16)+c*light*(.32+energy*.22)*body; o+=mix(b,c,.4)*mid*.1;
  float r=length(p); o*=1.-.55*smoothstep(.5,1.9,r); o*=mix(1.,smoothstep(.36,1.5,r)*.8,hole);
  vec2 l=vec2(u.x*aspect-.82,u.y+.32); o+=sun*(c*exp(-dot(l,l)*vec3(2.6,3.6,5.))*(.55+energy*.4)+vec3(1.,.8,.55)*exp(-dot(l,l)*26.)*.5);
  gl_FragColor=vec4(o,1.);
}`;
const COPY = `precision mediump float; varying vec2 u; uniform sampler2D s; uniform float k; void main(){ vec3 o=texture2D(s,u*.5+.5).rgb; float g=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233))+k)*43758.5453)-.5; gl_FragColor=vec4(o+g*.014,1.); }`;

const TRAIL = 'attribute vec4 v; varying vec3 col; varying float soft; uniform vec3 ink; uniform float px,aspect; void main(){ gl_Position=vec4(v.x/aspect,v.y,0.,1.); gl_PointSize=(1.5+v.w*3.)*px*v.z+1.; col=ink*v.z*v.z; soft=0.; }';

export function startSpace(canvas, { track, first, intro = false, quiet = 1, graphs = {}, each }) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'high-performance' });
  if (!gl) return null;

  /* The energy of the track, measured beforehand, so it works on every phone */
  let score = null;
  fetch('/assets/audio/aethelgard.json').then((r) => r.json()).then((j) => { score = { fps: j.fps, d: Uint8Array.from(atob(j.data), (c) => c.charCodeAt(0)) }; }).catch(() => {});
  const beat = [0.4, 0.4, 0.4];
  function listen(t, dt) {
    for (let k = 0; k < 3; k++) {
      let v = 0.36 + 0.16 * Math.sin(t * (0.7 + k * 0.33) + k * 2);
      if (score && !track.paused) { const x = track.currentTime * score.fps, i = Math.floor(x), n = score.d.length / 3, a = score.d[(i % n) * 3 + k], b = score.d[((i + 1) % n) * 3 + k]; v = (a + (b - a) * (x - i)) / 255; }
      beat[k] += (v - beat[k]) * (1 - Math.exp(-dt * (v > beat[k] ? 12 : 4)));
    }
  }

  const phone = Math.min(innerWidth, innerHeight) < 700, N = phone ? 52000 : 120000;
  let P, F, C, T, quad, rnd, fbo, tex, trail;
  function program(vs, fs, attrs) {
    const p = gl.createProgram();
    for (const [k, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); }
    attrs.forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
    const u = {}; for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); }
    return { p, u };
  }
  const buffer = (d) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); return b; };
  const random = new Float32Array(N * 4).map(Math.random);
  function setup() {
    P = program(PARTICLES, DOT, ['p0', 'p1', 'c0', 'c1', 'r']); F = program(QUAD, NEBULA, ['v']); C = program(QUAD, COPY, ['v']); T = program(TRAIL, DOT, ['v']);
    quad = buffer(new Float32Array([-1, -1, 3, -1, -1, 3])); rnd = buffer(random); trail = gl.createBuffer(); tex = gl.createTexture(); fbo = gl.createFramebuffer();
    for (const s of made.values()) { s.bp = buffer(s.p); s.bc = buffer(s.c); }
  }

  /* Pictures made of signs are arranged for the shape of the screen */
  let shaped = {}, shape = 0;
  const PLACE = (id) => FIXED[id] ?? (graphs[id] ? (shaped[id] ??= place(graphs[id], graphs[id].colours, innerWidth / innerHeight)) : FIXED[first]);
  async function reshape() {
    const a = innerWidth / innerHeight; if (Math.abs(a / shape - 1) < 0.06) return; shape = a; shaped = {};
    for (const [k, s] of [...made]) if (graphs[k]) { if (k === at || k === from) { const w = await PLACE(k).make(N); stamp(w, PLACE(k).fig, hex(PLACE(k).sky[2])); gl.deleteBuffer(s.bp); gl.deleteBuffer(s.bc); keep(k, w); } else { gl.deleteBuffer(s.bp); gl.deleteBuffer(s.bc); made.delete(k); } }
  }

  /* Places are made when needed, and the oldest are let go */
  const made = new Map(), making = new Map();
  let from = first, at = first;
  const keep = (id, w) => {
    const c = PLACE(id); made.set(id, { ...w, bp: buffer(w.p), bc: buffer(w.c), id, m: MOTION.includes(id) ? MOTION.indexOf(id) : 9, sky: skyOf(c), cam: c.cam, far: c.far ?? 0.55 });
    for (const [k, s] of made) if (made.size > 7 && k !== from && k !== at && k !== id) { gl.deleteBuffer(s.bp); gl.deleteBuffer(s.bc); made.delete(k); }
  };
  function load(id) {
    if (made.has(id)) return Promise.resolve();
    if (!making.has(id)) making.set(id, Promise.resolve(PLACE(id).make(N)).then((w) => { stamp(w, PLACE(id).fig, hex(PLACE(id).sky[2])); keep(id, w); }).finally(() => making.delete(id)));
    return making.get(id);
  }

  let W, H, dpr, cap = Math.min(devicePixelRatio || 1, phone ? 2 : 1.75), nw, nh;
  function size() {
    reshape(); W = innerWidth; H = innerHeight; dpr = cap; canvas.width = W * dpr; canvas.height = H * dpr;
    nw = Math.max(64, Math.round(W / 5)); nh = Math.max(64, Math.round(H / 5));
    gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, nw, nh, 0, gl.RGB, gl.UNSIGNED_BYTE, null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  }

  let go = 1, span = 3.2, t = 0, last = 0, drawn = N, slow = 0, frames = 0, busy = false, lost = false, reveal = null, drift = [...first].reduce((a, c) => (a * 7 + c.charCodeAt(0)) % 23, first === 'origin' ? 9 : 0), driftFrom = drift;
  let mx = 0, my = 0, sx = 0, sy = 0, force = 0, hold = 0, holding = false, wait = false, dark = false;
  const lerp = (a, b, k) => a + (b - a) * k, mixv = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
  const sparks = [], light = new Float32Array(360 * 4), lit = new Float32Array(12);

  function frame(ms) {
    requestAnimationFrame(frame);
    if (document.hidden || lost || !made.has(at)) { last = ms; return; }
    const raw = (ms - last) / 1000 || 0.016, dt = Math.min(0.05, raw); last = ms;
    t += dt * (calm.matches ? 0.25 : 1); if (!wait) go = Math.min(1, go + Math.min(0.12, raw) / (calm.matches ? 1.2 : span)); if (reveal && go > 0.42) { reveal(); reveal = null; } listen(t, dt);
    // Fewer particles, then fewer pixels, until the device is comfortable
    if (++frames > 30 && raw < 0.5 && !document.documentElement.dataset.full) { slow = slow * 0.95 + raw * 0.05; if (frames % 45 === 0) { if (slow > 0.024 && drawn > N * 0.3) drawn = Math.floor(drawn * 0.82); else if (slow > 0.028 && cap > 1) { cap = Math.max(1, cap - 0.35); size(); } } } else slow ||= 0.016;
    sx += (mx - sx) * Math.min(1, dt * 5); sy += (my - sy) * Math.min(1, dt * 5); force *= Math.exp(-dt * 1.6); hold += ((holding ? 0.85 : 0) - hold) * (1 - Math.exp(-dt * (holding ? 1.6 : 5)));
    const X = made.get(from) ?? made.get(at), Y = made.get(at), k = go * go * (3 - 2 * go), aspect = W / H, mid = Math.sin(Math.PI * k), tall = Math.max(1, 1.12 / aspect);
    const view = ({ cam: c, far, m }) => [c[0] + Math.sin(t * 0.13) * c[4] + sx * 0.16, c[1] - sy * 0.07 + Math.sin(t * 0.1) * 0.03, c[2] * (m === 9 ? 1.09 : 1) * (1 + (tall - 1) * far), c[3] + (m === 9 ? 0.05 : 0) + (aspect < 1 ? 0.12 : 0)];
    const cam = mixv(view(X), view(Y), k);
    // Where each sign is on the screen, and which of them are lit
    lit.fill(0); const nodes = PLACE(at).nodes; let L = 0;
    if (each) {
      const [cy, sy, cx, sn] = [Math.cos(cam[0]), Math.sin(cam[0]), Math.cos(cam[1]), Math.sin(cam[1])];
      const seen = nodes?.map((v) => { const x = cy * v.x + sy * v.z, z = cy * v.z - sy * v.x, y = cx * v.y - sn * z, d = 2.35 / (cam[2] - sn * v.y - cx * z); return { x: x * d, y: y * d + cam[3], r: v.r * d }; });
      each(seen?.map((v) => ({ x: (v.x / aspect + 1) / 2 * W, y: (1 - v.y) / 2 * H, r: v.r / 2 * H })), go, t)?.forEach((i) => { const v = seen?.[i]; if (v && L < 3) lit.set([v.x, v.y, v.r * 1.7, 1], L++ * 4); });
    }
  
    gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, nw, nh); gl.useProgram(F.p);
    for (let i = 1; i < 5; i++) gl.disableVertexAttribArray(i);
    gl.enableVertexAttribArray(0); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    ['a', 'b', 'c'].forEach((n, i) => gl.uniform3fv(F.u[n], mixv(X.sky[i], Y.sky[i], k)));
    gl.uniform1f(F.u.t, t); gl.uniform1f(F.u.aspect, aspect); gl.uniform1f(F.u.shift, lerp(driftFrom, drift, k)); gl.uniform1f(F.u.mid, mid); gl.uniform1f(F.u.hole, lerp(+(X.m === 5), +(Y.m === 5), k)); gl.uniform1f(F.u.sun, lerp(+(X.m === 8), +(Y.m === 8), k)); gl.uniform1f(F.u.energy, beat[0] * 0.6 + beat[1] * 0.6); gl.uniform2f(F.u.mouse, sx, sy);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); gl.useProgram(C.p); gl.uniform1f(C.u.k, (t % 7)); gl.drawArrays(gl.TRIANGLES, 0, 3);
  
    gl.useProgram(P.p); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    [[X.bp, 4, gl.FLOAT, false], [Y.bp, 4, gl.FLOAT, false], [X.bc, 4, gl.UNSIGNED_BYTE, true], [Y.bc, 4, gl.UNSIGNED_BYTE, true], [rnd, 4, gl.FLOAT, false]].forEach(([b, n, y, z], i) => { gl.enableVertexAttribArray(i); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.vertexAttribPointer(i, n, y, z, 0, 0); });
    const px = (H / 900) * dpr * (aspect < 1 ? 0.82 : 1);
    for (const [n, v] of Object.entries({ t, go: k, px, aspect, hold, force: Math.min(1, force), calm: +calm.matches, gain: quiet * 0.98 * Math.pow(120000 / drawn, 0.42) * Math.min(1, 0.55 + t * 0.2) })) gl.uniform1f(P.u[n], v);
    gl.uniform1i(P.u.A, X.m); gl.uniform1i(P.u.B, Y.m); gl.uniform3fv(P.u.beat, beat); gl.uniform2f(P.u.mouse, sx * aspect, -sy); gl.uniform4fv(P.u.cam, cam); gl.uniform4fv(P.u['lit[0]'], lit);
    gl.drawArrays(gl.POINTS, 0, drawn);
  
    // Light left behind by the visitor's hand
    let n = 0;
    for (let i = sparks.length; i--;) { const s = sparks[i]; s.life -= dt * 0.62; if (s.life <= 0) { sparks.splice(i, 1); continue; } s.x += s.vx * dt; s.y += s.vy * dt; s.vy -= dt * 0.05; light.set([s.x * aspect, s.y, s.life, s.s], n++ * 4); }
    if (n) { gl.useProgram(T.p); for (let i = 1; i < 5; i++) gl.disableVertexAttribArray(i); gl.bindBuffer(gl.ARRAY_BUFFER, trail); gl.bufferData(gl.ARRAY_BUFFER, light.subarray(0, n * 4), gl.DYNAMIC_DRAW); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); gl.uniform3fv(T.u.ink, mix(Y.sky[2], [1, 1, 1], 0.35)); gl.uniform1f(T.u.px, px); gl.uniform1f(T.u.aspect, aspect); gl.drawArrays(gl.POINTS, 0, n); }
  }

  /* Travel to a place. `arrive` runs when the particles are half way there. */
  async function travel(id, arrive, steps = 1) {
    if (busy || id === at || go < 0.7) return false;
    busy = true; await load(id).catch(() => {}); busy = false;
    if (!made.has(id)) return false;
    from = at; at = id; go = 0; force = 1; span = PLACE(id).art ? 2.9 : 3.4; driftFrom = drift; drift += steps * (PLACE(id).art ? 0.45 : 1); reveal = arrive;
    return true;
  }
  function point(e) {
    const x = (e.clientX / W) * 2 - 1, y = (e.clientY / H) * 2 - 1, d = Math.hypot(x - mx, y - my);
    if (!calm.matches) for (let i = Math.min(5, Math.ceil(d * 60)); i--;) if (sparks.length < 360) { const k = Math.random(); sparks.push({ x: lerp(mx, x, k), y: -lerp(my, y, k), vx: (Math.random() - 0.5) * 0.09, vy: (Math.random() - 0.5) * 0.09, life: 0.6 + Math.random() * 0.4, s: Math.random() }); }
    force = Math.min(1, force + d * 1.4); mx = x; my = y;
  }

  setup(); size(); addEventListener('resize', size);
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; });
  canvas.addEventListener('webglcontextrestored', () => { setup(); size(); lost = false; });
  return {
    travel, load, point,
    get at() { return at; },
    jump() { sx = mx; sy = my; },
    settle() { go = 1; reveal?.(); reveal = null; },
    hold(on) { if (holding && !on) force = 1; holding = on; },
    /* Stay in the dark before the beginning, until let go */
    dark(on) { dark = on; if (!on) wait = false; },
    /* Begin. With an intro, everything unfolds out of the figure's hand. */
    async begin(arrive) {
      await load(first);
      if (intro && !calm.matches) {
        const s = seedOf(N, PLACE(first).fig), w = made.get(first);
        made.set('seed', { ...s, bp: buffer(s.p), bc: buffer(s.c), m: 9, sky: [[0, 0, 0.012], [0.01, 0.015, 0.05], [0.03, 0.03, 0.08]], cam: w.cam, far: w.far });
        from = 'seed'; go = 0; span = 6; reveal = arrive; setTimeout(() => { if (!dark) wait = false; }, 2400); wait = true;
      } else arrive?.();
      requestAnimationFrame(frame);
    },
  };
}
