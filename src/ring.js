/* The world: a ring of metal and light around empty space, with a city on its inner surface, a planet beside it and the stars behind. */
import * as T from './three.js';
import { clock, V, TAU, Build, hoop, box, extrude, trail, CYAN, AMBER, ICE } from './kit.js';

export const R = 420, HALF = 60, DISC = 34, LONG = TAU * R; // radius, half the width, radius of a plaza, length of the way round
const NOISE = 'float h1(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); } float h3(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); } float n3(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); } float fbm(vec3 p){ float a=.5,s=0.; for(int i=0;i<5;i++){ s+=a*n3(p); p=p*2.03+7.1; a*=.5; } return s; }';
export const place = (x, h, s) => { const a = s / R, r = R - h; return V(x, -r * Math.cos(a), -r * Math.sin(a)); };

/* A profile carried all the way round. Each profile point is [x, height] */
function sweep(profile, n = 540) {
  const pos = [], nor = [], uv = []; let along = 0;
  for (let j = 0; j < profile.length - 1; j++) {
    const [a, b] = [profile[j], profile[j + 1]], len = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / len, nh = (b[0] - a[0]) / len;
    for (let i = 0; i < n; i++) { const s = [i, i + 1].map((k) => (k / n) * LONG); for (const [q, k] of [[a, 0], [b, 0], [b, 1], [a, 0], [b, 1], [a, 1]]) { const p = place(q[0], q[1], s[k]), t = s[k] / R; pos.push(p.x, p.y, p.z); nor.push(nx, nh * Math.cos(t), nh * Math.sin(t)); uv.push(s[k], q === a ? along : along + len); } }
    along += len;
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); return g;
}

const share = { uTime: clock, uFog: { value: 0.0016 }, uSun: { value: V(-0.55, 0.42, 0.72).normalize() } };
export const fogs = share.uFog;
const FOG = 'uniform float uFog; vec3 veil(vec3 c,float d){ float f=d*uFog; return mix(vec3(.003,.008,.019),c,exp(-f*f)); }';
const VERT = 'varying vec3 w,n; varying vec2 q; void main(){ q=uv; w=(modelMatrix*vec4(position,1.)).xyz; n=mat3(modelMatrix)*normal; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }';

/* The floor: metal plates, a grid of light, circuits and a road that carries it. Plazas are cut out, so that you can see through their glass */
const floor = (steps) => new T.ShaderMaterial({ side: T.DoubleSide, uniforms: share, vertexShader: VERT, fragmentShader: `uniform float uTime; uniform vec3 uSun; varying vec3 w,n; varying vec2 q; ${NOISE} ${FOG}
float line(float v,float t){ float f=fwidth(v); return smoothstep(t+f,t-f*.2,abs(v))*min(1.,t*2.2/f); }
float grid(float v,float s,float t){ return line((fract(v/s-.5)-.5)*s,t); }
void main(){ float st=${(LONG / steps).toFixed(4)}, s=mod(q.x+st*.5,st)-st*.5, x=q.y-${HALF.toFixed(1)}, d=length(vec2(x,s)); if(d<${DISC.toFixed(1)}) discard;
 vec3 e=cameraPosition-w; float dist=length(e); e/=dist; vec3 N=normalize(n), H=normalize(e+uSun);
 vec2 cell=vec2(q.x,x+90.)/vec2(12.,10.); vec2 id=floor(cell); float r=h1(id), r2=h1(floor(vec2(q.x,x+90.)/vec2(48.,30.))+9.);
 float fr=pow(1.-max(0.,dot(N,e)),3.);
 vec3 c=mix(vec3(.005,.008,.014),vec3(.018,.026,.042),r*.6+r2*.5)*(.5+.9*max(0.,dot(N,uSun)))+vec3(.012,.034,.056)*fr*(.35+.9*r)+vec3(.25,.4,.6)*pow(max(0.,dot(N,H)),60.)*(.3+r)*.5;
 vec3 cy=vec3(.10,.62,1.), am=vec3(1.,.42,.12);
 c+=cy*(grid(q.x,12.,.05)+grid(x,10.,.05))*.07; c+=cy*(grid(q.x,48.,.10)+grid(x-15.,30.,.10))*.26;
 float ax=abs(x), road=step(ax,7.); c=mix(c,vec3(.006,.010,.018),road);
 float flowA=pow(fract(q.x/64.-uTime*.55+step(0.,x)*.37),14.), flowB=pow(fract(-q.x/88.-uTime*.4+.2),18.);
 c+=cy*(line(ax-7.,.16)*1.6+line(ax-2.2,.07)*(.35+3.4*flowA))+am*line(ax-4.6,.07)*(.2+3.6*flowB);
 float tr=step(.80,h1(id+3.)), tx=line(fract(cell.y)-.5,.012), run=pow(fract(cell.x*.5-uTime*(.2+r*.5)+r),10.); c+=cy*tr*tx*(1.-road)*(.25+3.*run);
 c+=mix(cy,am,step(.7,r2))*step(.93,h1(id*1.7+5.))*smoothstep(.36,.30,max(abs(fract(cell.x)-.5),abs(fract(cell.y)-.5)))*.16;
 c+=cy*(line(d-${(DISC + 1.2).toFixed(1)},.22)*1.3+line(d-${(DISC + 5).toFixed(1)},.08)*.8+line(d-${(DISC + 9).toFixed(1)},.05)*.4);
 c+=cy*line(ax-${(HALF - 1).toFixed(1)},.3)*1.4;
 gl_FragColor=vec4(veil(c,dist),1.); }` });
/* The structure beneath and the walls at both sides */
const hull = (steps) => new T.ShaderMaterial({ side: T.DoubleSide, uniforms: share, vertexShader: VERT, fragmentShader: `uniform float uTime; uniform vec3 uSun; varying vec3 w,n; varying vec2 q; ${NOISE} ${FOG}
float line(float v,float t){ float f=fwidth(v); return smoothstep(t+f,t-f*.2,abs(v))*min(1.,t*2.2/f); }
void main(){ float st=${(LONG / steps).toFixed(4)}, s=mod(q.x+st*.5,st)-st*.5; if(length(vec2(w.x,s))<${(DISC + 1).toFixed(1)}) discard;
 vec3 e=cameraPosition-w; float dist=length(e); e/=dist; vec3 N=normalize(n); if(dot(N,e)<0.) N=-N; vec3 H=normalize(e+uSun);
 vec2 c1=q/vec2(26.,6.), c2=q/vec2(6.5,2.); float a=h1(floor(c1)), b=h1(floor(c2)+7.), seam=min(1.,line((fract(c1.x)-.5)*26.-13.,.12)+line((fract(c1.x)-.5)*26.+13.,.12)+line((fract(c1.y)-.5)*6.-3.,.1)+line((fract(c1.y)-.5)*6.+3.,.1));
 float sun=max(0.,dot(N,uSun)); vec3 c=mix(vec3(.05,.065,.09),vec3(.15,.18,.23),a*.7+b*.3)*(.12+1.25*sun)*(1.-.6*seam)+vec3(.9,.95,1.)*pow(max(0.,dot(N,H)),40.)*(.2+a)*.5+vec3(.02,.06,.1)*pow(1.-max(0.,dot(N,e)),3.);
 c+=vec3(.12,.66,1.)*step(.965,b)*smoothstep(.42,.36,abs(fract(c2.y)-.5))*1.1+vec3(1.,.45,.14)*step(.985,h1(floor(c2)+21.))*1.4;
 gl_FragColor=vec4(veil(c,dist),1.); }` });

/* A city: every block is one box with lit edges and windows, all in one draw */
function city(steps, count, rand) {
  const g = new T.BoxGeometry(1, 1, 1).toNonIndexed().translate(0, 0.5, 0), m = new T.InstancedMesh(g, new T.ShaderMaterial({ uniforms: share,
    vertexShader: 'attribute float seed; varying vec3 l,sz,nn,w,N; varying float k; void main(){ k=seed; nn=normal; sz=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz)); l=(position-vec3(0.,.5,0.))*sz; w=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz; N=normalize(mat3(instanceMatrix)*(normal/(sz*sz))); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }',
    fragmentShader: `uniform float uTime; uniform vec3 uSun; varying vec3 l,sz,nn,w,N; varying float k; ${NOISE} ${FOG}
void main(){ vec3 h=sz*.5-abs(l); vec2 e,u; if(abs(nn.x)>.5){e=h.zy;u=l.zy;} else if(abs(nn.y)>.5){e=h.xz;u=l.xz;} else {e=h.xy;u=l.xy;}
 vec3 v=cameraPosition-w; float dist=length(v); v/=dist; float ed=min(e.x,e.y), f=fwidth(ed)+.001, edge=smoothstep(.13+f,.13-f*.5,ed)*min(1.,.3/f);
 vec3 cy=mix(vec3(.10,.60,1.),vec3(1.,.44,.14),step(.86,k)), c=vec3(.014,.022,.036)*(.7+.9*max(0.,dot(N,uSun)))+vec3(.01,.035,.06)*pow(1.-abs(dot(N,v)),2.);
 vec2 p=vec2(u.x/1.1,u.y/.8), i=floor(p), o=abs(fract(p)-.5); float far=smoothstep(260.,60.,dist), on=step(.72,h1(i+k*91.))*(1.-step(.5,abs(nn.y))); c+=cy*on*step(o.x,.34)*step(o.y,.2)*.34*far+cy*on*.05*(1.-far);
 float lift=fract(uTime*(.1+k*.14)+k*7.), ln=exp(-abs(l.y/sz.y+.5-lift)*sz.y*1.2)*(1.-step(.5,abs(nn.y))); c+=cy*(edge*(.20+.34*k)*mix(.55,1.,far)+ln*.16*step(.6,k));
 gl_FragColor=vec4(veil(c,dist),1.); }` }), count), o = new T.Object3D(), seeds = new Float32Array(count), st = LONG / steps;
  for (let i = 0; i < count; i++) {
    let x, s, d, z; do { x = (12 + 45 * Math.pow(rand(), 0.8)) * (rand() < 0.5 ? -1 : 1); s = rand() * LONG; z = ((s + st / 2) % st) - st / 2; d = Math.hypot(x, z); } while (d < DISC + 13 || (z < 0 && z > -130 && Math.abs(x) < 47));
    const near = Math.min(1, (d - DISC - 13) / 60), tall = z < 0 && z > -130 ? 2 + rand() * 4 : 3 + Math.pow(rand(), 3) * (10 + 32 * near), wide = 2.5 + rand() * 5; x = Math.max(-55, Math.min(55, Math.round(x / 3) * 3)); s = Math.round(s / 4) * 4;
    o.position.copy(place(x, 0, s)); o.rotation.set(s / R, 0, 0); o.scale.set(wide, tall, 2.5 + rand() * 6); o.updateMatrix(); m.setMatrixAt(i, o.matrix); seeds[i] = rand();
  }
  g.setAttribute('seed', new T.InstancedBufferAttribute(seeds, 1)); m.frustumCulled = false; return m;
}

const SKY = `uniform vec3 uSun,uPlanet; varying vec3 v; ${NOISE}
float stars(vec3 d,float s,float cut){ vec3 p=d*s,i=floor(p); float h=h3(i); if(h<cut) return 0.; vec3 o=vec3(h3(i+3.),h3(i+7.),h3(i+11.))*.6+.2; return smoothstep(.22,0.,length(p-i-o))*(h-cut)/(1.-cut); }
void main(){ vec3 d=normalize(v); float s=stars(d,150.,.985)*1.5+stars(d,70.,.985)*2.4; float band=exp(-pow(dot(d,normalize(vec3(.3,.75,.5)))*2.6,2.)), n=fbm(d*3.2), m=fbm(d*7.+4.);
 vec3 c=vec3(.003,.006,.014)+vec3(.02,.05,.10)*band*n*n*1.7+vec3(.09,.035,.05)*band*pow(m,3.)*1.5+vec3(.75,.88,1.)*s*(.5+band);
 float g=max(0.,dot(d,uSun)); c+=vec3(1.,.86,.66)*(pow(g,2600.)*12.+pow(g,220.)*.22+pow(g,24.)*.025); gl_FragColor=vec4(c,1.); }`;
const PLANET = `uniform float uTime; uniform vec3 uSun; varying vec3 w,n; ${NOISE}
void main(){ vec3 N=normalize(n), e=normalize(cameraPosition-w); float land=smoothstep(.49,.56,fbm(N*2.6+2.)), cl=smoothstep(.46,.78,fbm(N*vec3(3.,6.5,3.)+vec3(uTime*.004,0.,0.)+fbm(N*5.)*.8)), l=dot(N,uSun), day=smoothstep(-.12,.35,l), rim=pow(1.-max(0.,dot(N,e)),3.2);
 vec3 c=mix(vec3(.008,.045,.10),mix(vec3(.05,.09,.075),vec3(.17,.14,.10),fbm(N*8.)),land); c=mix(c,vec3(.62,.70,.78),cl*.72)*day*1.15; c+=vec3(1.,.95,.85)*pow(max(0.,dot(N,normalize(e+uSun))),70.)*(1.-land)*(1.-cl)*day*.5;
 c+=vec3(1.,.55,.2)*(1.-day)*land*smoothstep(.62,.8,fbm(N*26.))*.55*(1.-cl); c+=vec3(.16,.50,1.)*rim*(.10+1.25*smoothstep(-.35,.5,l)); gl_FragColor=vec4(c,1.); }`;

/* A small craft. It leads the way and leaves a wall of light behind it */
export function craft(color = CYAN) {
  const b = new Build(), wing = [[0, 3.4], [0.55, 1], [2.6, -1.5], [2.5, -2.2], [0.7, -1.7], [-0.7, -1.7], [-2.5, -2.2], [-2.6, -1.5], [-0.55, 1]];
  b.put(extrude(wing, 0.28, 0.1), { r: [-Math.PI / 2, 0, 0], mat: 'dark', edge: color, ek: 1.6, w: 1.8 }).put(extrude([[0, 1.6], [0.45, 0], [0.4, -1.5], [-0.4, -1.5], [-0.45, 0]], 0.5, 0.12), { r: [-Math.PI / 2, 0, 0], p: [0, 0.35, 0], mat: 'plate' });
  b.glow(box(0.7, 0.22, 0.2), color, 5, { p: [0, 0.12, 1.85] }).glow(box(0.5, 0.12, 0.9), ICE, 2, { p: [0, 0.68, -0.5] });
  return b.done().g;
}

export function makeRing(steps, lite, rand) {
  const g = new T.Group(), H = HALF;
  g.add(new T.Mesh(sweep([[-H, 0], [H, 0]]), floor(steps)));
  g.add(new T.Mesh(sweep([[-H, 0], [-H - 1.5, 9], [-H - 5, 11], [-H - 9, 6], [-H - 9, -6], [-H + 6, -15], [H - 6, -15], [H + 9, -6], [H + 9, 6], [H + 5, 11], [H + 1.5, 9], [H, 0]], 420), hull(steps)));
  for (const [x, h, c, k] of [[-H - 3.2, 10.6, CYAN, 1.5], [H + 3.2, 10.6, CYAN, 1.5], [-H - 9.1, 0, AMBER, 1.3], [H + 9.1, 0, AMBER, 1.3]]) { const e = new T.Mesh(sweep(Math.abs(x) > H + 6 ? [[x, h - 0.35], [x, h + 0.35]] : [[x - 0.35, h], [x + 0.35, h]], 420), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); g.add(e); }
  const town = city(steps, lite ? 1100 : 2400, rand); g.add(town);
  // arches that carry the road between plazas
  const b = new Build(), arch = extrude([[-17, 0], [-13, 0], [-10, 13], [10, 13], [13, 0], [17, 0], [12.5, 17], [-12.5, 17]], 1.6, 0.25), st = LONG / steps, spots = []; for (let i = 0; i < steps; i++) for (const k of [0.34, 0.5, 0.66]) spots.push((i + k) * st);
  b.many(arch, spots.length, 'hull', (i, o) => { o.position.copy(place(0, 0, spots[i])); o.rotation.set(spots[i] / R, 0, 0); }); b.many(box(19.4, 0.22, 1.9), spots.length, 'glow', (i, o) => { o.position.copy(place(0, 12.7, spots[i])); o.rotation.set(spots[i] / R, 0, 0); }, { c: AMBER, k: 2.2 });
  // traffic
  const cars = 34, car = craftShape(); b.many(car, cars, 'glow', (i, o, t) => { const way = i % 2 ? 1 : -1, s = way * (t * (26 + (i * 7) % 19)) + i * LONG / cars, a = s / R; o.position.copy(place(way * (i % 3 ? 4.6 : 24), i % 3 ? 1.2 : 20 + (i % 5) * 4, s)); o.rotation.set(a, 0, 0); o.scale.set(1, 1, 1 + (i % 4) * 0.5); }, { c: ICE, k: 2.4, live: true });
  g.add(b.g);
  // the wall of light behind the guide
  const wallMat = trail(CYAN, 0.075); wallMat.uniforms.uA.value = 0; const wall = new T.Mesh(sweep([[7.4, 8.2], [7.4, 9.9]], 420), wallMat); wall.geometry.attributes.uv.array.forEach((v, i, a) => { a[i] = i % 2 ? v / 1.7 : v / LONG; }); wall.renderOrder = 4; g.add(wall);
  const sky = new T.Mesh(new T.SphereGeometry(5000, 32, 20), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { ...share, uPlanet: { value: V() } }, vertexShader: 'varying vec3 v; void main(){ v=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: SKY })); sky.renderOrder = -5; g.add(sky);
  const planet = new T.Mesh(new T.SphereGeometry(900, 96, 64), new T.ShaderMaterial({ uniforms: share, vertexShader: VERT, fragmentShader: PLANET })); planet.position.set(1250, -90, -1700); g.add(planet);
  const air = new T.Mesh(new T.SphereGeometry(940, 64, 48), new T.ShaderMaterial({ side: T.BackSide, transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: share, vertexShader: VERT, fragmentShader: 'uniform vec3 uSun; varying vec3 w,n; void main(){ vec3 N=normalize(n),e=normalize(cameraPosition-w); float r=max(0.,-dot(N,e)); gl_FragColor=vec4(vec3(.14,.46,1.)*pow(r,2.6)*2.2*smoothstep(-.45,.55,dot(N,uSun)),1.); }' })); air.position.copy(planet.position); g.add(air);
  return { g, wall: wallMat.uniforms, sky, ticks: b.ticks };
}
const craftShape = () => box(0.5, 0.18, 3.2);

/* The glass floor of a plaza */
export function plaza() {
  const g = new T.Group(), glass = new T.Mesh(new T.CircleGeometry(DISC, 96).rotateX(-Math.PI / 2), new T.ShaderMaterial({ transparent: true, uniforms: { uTime: clock, uA: { value: 1 } }, vertexShader: 'varying vec3 l,w; void main(){ l=position; w=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }',
    fragmentShader: 'uniform float uTime,uA; varying vec3 l,w; float line(float v,float t){ float f=fwidth(v); return smoothstep(t+f,t-f*.2,abs(v))*min(1.,t*2.2/f); } void main(){ float d=length(l.xz), a=atan(l.z,l.x), sp=line((fract(a/6.28318*36.-.5)-.5)*d*.1745,.035)*step(12.,d), rg=line((fract(d/5.5-.5)-.5)*5.5,.045), sw=pow(fract(-d/34.+uTime*.16),12.); vec3 cy=vec3(.10,.62,1.); gl_FragColor=vec4(vec3(.004,.008,.016)+cy*(sp*.28+rg*(.35+2.2*sw)+line(d-33.4,.3)*1.1),.70); }' })); glass.renderOrder = 1; g.add(glass);
  const b = new Build(); b.put(hoop(DISC + 1.1, 1.5, 0.7, 96), { r: [-Math.PI / 2, 0, 0], p: [0, 0.1, 0], mat: 'plate' }); g.add(b.done().g); return g;
}
