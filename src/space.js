/* The universe between places: the glow of nebulas, clouds to fly through, stars that stretch into lines,
   a river of energy along every flight, the first moment, and the lens it is all seen through. */
import { WebGLRenderer, Scene, PerspectiveCamera, Points, LineSegments, Mesh, BufferGeometry, BufferAttribute, InstancedBufferGeometry, InstancedBufferAttribute, ShaderMaterial, WebGLRenderTarget, HalfFloatType, AdditiveBlending, NoBlending, NormalBlending, Vector2, Vector3, NoToneMapping, LinearSRGBColorSpace, EffectComposer, RenderPass, ShaderPass, UnrealBloomPass } from './three.js';
import { world, phone } from './cloud.js';
import { makeRays } from './rays.js';

const v3 = () => new Vector3(), light = { blending: AdditiveBlending, depthTest: false, depthWrite: false, transparent: true };
const NOISE = `
float h3(vec3 p){ p=fract(p*vec3(.1031,.1130,.0973)); p+=dot(p,p.yzx+33.33); return fract((p.x+p.y)*p.z); }
float n3(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ float v=0.,k=.5; for(int i=0;i<4;i++){ v+=k*n3(p); p=p*2.03+vec3(3.1,1.7,5.3); k*=.5; } return v; }`;
/* The way of a flight, known to the river and to the clouds */
const WAY = `uniform vec3 w0,w1,w2,w3; vec3 bez(float u){ float e=1.-u; return w0*e*e*e+w1*3.*e*e*u+w2*3.*e*u*u+w3*u*u*u; } vec3 dir(float u){ float e=1.-u; return normalize((w1-w0)*e*e+(w2-w1)*2.*e*u+(w3-w2)*u*u); }`;

export function makeSpace(canvas) {
  const gl = new WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' }); gl.toneMapping = NoToneMapping; gl.outputColorSpace = LinearSRGBColorSpace; gl.autoClear = false;
  const cam = new PerspectiveCamera(46, 1, 0.004, 1500), scene = new Scene(), far = new Scene();
  const rnd = (n, k) => new Float32Array(n * k).map(Math.random), square = new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0]), 3), corners = new BufferAttribute(new Uint16Array([0, 1, 2, 2, 1, 3]), 1);
  const quad = (o) => { const g = new BufferGeometry(); g.setAttribute('position', square); g.setIndex(corners); const m = new Mesh(g, new ShaderMaterial(o)); m.frustumCulled = false; return m; };
  const lines = (g, o) => { const l = new LineSegments(g, new ShaderMaterial({ ...light, ...o })); l.frustumCulled = false; return l; };
  const shared = { a: { value: v3() }, b: { value: v3() }, c: { value: v3() }, d: { value: v3() }, warp: { value: 0 }, vel: { value: v3() }, born: { value: 1 }, glory: { value: 0 }, ...world };
  const leg = { w0: { value: v3() }, w1: { value: v3() }, w2: { value: v3() }, w3: { value: v3() }, ca: { value: v3() }, cb: { value: v3() }, on: { value: 0 } };

  /* The glow of the sky, and the walls of the tunnel when the flight is fast. Drawn small: it is soft anyway */
  const basis = { rx: { value: v3() }, ry: { value: v3() }, rz: { value: v3() }, tan: { value: new Vector2() }, shift: { value: v3() }, run: { value: 0 } };
  far.add(quad({ depthTest: false, depthWrite: false, blending: NoBlending, uniforms: { ...shared, ...basis }, vertexShader: 'varying vec2 u; void main(){ u=position.xy; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: `varying vec2 u; uniform vec3 a,b,c,d,rx,ry,rz,shift,vel,beat; uniform vec2 tan; uniform float t,warp,run,born,glory;${NOISE}
void main(){
  vec3 y=normalize(rx*u.x*tan.x+ry*u.y*tan.y-rz),p=y*1.55+shift; float w=fbm(p*1.3+vec3(0.,t*.012,0.)),v=fbm(p*1.7+vec3(w*2.6,-w*1.9,w*1.4)+t*.01),x=fbm(p*3.3-vec3(v*2.2,w*2.,t*.015));
  float body=smoothstep(.36,.78,v),fire=pow(smoothstep(.42,.86,v*.55+x*.62),2.),dark=smoothstep(.62,.36,x);
  vec3 odd=d; float veil=smoothstep(.45,.8,fbm(p*.9+7.3)); vec3 o=a*.7+mix(b,odd,veil*.8)*body*(.42+beat.x*.16)*(1.-.6*dark)+c*fire*(.36+beat.y*.42)*body+mix(odd,c,.5)*pow(body*x*1.7,4.)*.34;
  o/=1.+max(0.,dot(o,vec3(.3,.5,.2))-.19)*1.6; // the sky never outshines what stands in it
  // threads of plasma, and a rain of radiation far away
  { float e=1.-abs(2.*fbm(p*1.15+vec3(v*1.6,t*.008,w))-1.),g=1.-abs(2.*fbm(p*2.6+vec3(w*2.,v,-t*.012)+9.)-1.); o+=(mix(b,c,g)*pow(e,24.)*.66+mix(d,vec3(1.),.25)*pow(g,36.)*.5)*(.2+body)*(.6+.8*beat.y); }
  // one light above everything. Its rays reach down softly and breathe with the music
  { vec3 L=normalize(-rz+ry*.56+rx*.1),s1=normalize(cross(L,rx)),s2=cross(L,s1); float z=dot(y,L),h=acos(clamp(z,-1.,1.)); vec2 q=vec2(dot(y,s1),dot(y,s2))/(length(vec2(dot(y,s1),dot(y,s2)))+1e-4);
    float ray=fbm(vec3(q*2.6,t*.02))*.6+fbm(vec3(q*8.,t*.03+4.))*.4; ray=smoothstep(.4,.72,ray); vec3 dawn=mix(c,vec3(1.,.86,.66),.6); o+=dawn*(ray*exp(-h*2.1)*.42+exp(-h*h*12.)*.1)*(.7+.6*beat.x+1.1*glory)*(1.-warp); }
  if(warp>.01){ vec3 f=normalize(vel+vec3(0.,0.,1e-5)),s1=normalize(cross(f,vec3(.12,1.,.07))),s2=cross(f,s1); float z=dot(y,f),r=length(vec2(dot(y,s1),dot(y,s2)))+1e-4; vec2 q=vec2(dot(y,s1),dot(y,s2))/r; float deep=z/r;
    float e=fbm(vec3(q*2.4,deep*.8+run*.05)),g=fbm(vec3(q*7.,deep*.35+run*.11)+e*2.); float wall=smoothstep(.32,.8,e)*(.35+1.5*pow(smoothstep(.35,.8,g),2.));
    vec3 odd2=d*1.5; vec3 k=mix(mix(b*2.1,odd2,smoothstep(.35,.65,fbm(vec3(q*1.3,deep*.2+run*.02)+4.))),c*1.15,smoothstep(.42,.8,g))*wall*smoothstep(.02,.5,r)*.95+mix(c,vec3(1.),.45)*exp(-r*r*34.)*step(0.,z)*.34; o=mix(o,o*.35+k*.8,warp); }
  gl_FragColor=vec4(o*born,1.); }` }));

  /* Clouds of gas around the way */
  const NC = phone ? 26 : 40, cg = new InstancedBufferGeometry(); cg.setAttribute('position', square); cg.setIndex(corners); cg.setAttribute('r', new InstancedBufferAttribute(rnd(NC, 4), 4)); cg.instanceCount = NC;
  const gas = new Mesh(cg, new ShaderMaterial({ ...light, uniforms: { ...shared, ...leg }, vertexShader: `attribute vec4 r; varying vec2 u; varying vec3 k; varying float s; uniform vec3 ca,cb,d; uniform float on,t; ${WAY}
void main(){ float x=.06+.88*r.x; vec3 w=dir(x),a=normalize(cross(w,vec3(.1,1.,.05))),b=cross(w,a); float g=6.28318*r.y,R=5.+38.*r.z*r.z,z; vec4 v=modelViewMatrix*vec4(bez(x)+(a*cos(g)+b*sin(g))*R,1.); float size=9.+20.*r.w+R*.35; z=-v.z;
  float q=r.w*6.+t*.02; v.xy+=mat2(cos(q),-sin(q),sin(q),cos(q))*position.xy*size; gl_Position=projectionMatrix*v; u=position.xy; s=r.x*40.; k=mix(ca,cb,smoothstep(.25,.75,x+(r.y-.5)*.3)); k=mix(k,d*1.1,step(.6,r.w)*.85); float l=dot(k,vec3(.33)); k=max(vec3(0.),mix(vec3(l),k,1.6))*min(on,.35+on*.5)*step(.001,on)*on*smoothstep(3.,16.,z)*smoothstep(230.,60.,z)*(.3+.6*r.z); }`,
    fragmentShader: `varying vec2 u; varying vec3 k; varying float s; uniform float t;${NOISE} void main(){ float d=length(u); if(d>1.) discard; float n=fbm(vec3(u*1.9+s,t*.03+s)),m=fbm(vec3(u*4.+n*2.4,s)); gl_FragColor=vec4(k*pow(1.-d,1.3)*smoothstep(.3,.8,n)*(.3+1.3*m*m)*.62,1.); }` })); gas.frustumCulled = false; far.add(gas);
  /* Pillars of nebula, taller than anything. Dust that hides the light, and edges set on fire by it. Some stand by the way, some wait behind the place */
  const NP = phone ? 9 : 14, pg = new InstancedBufferGeometry(); pg.setAttribute('position', square); pg.setIndex(corners); pg.setAttribute('r', new InstancedBufferAttribute(rnd(NP, 4), 4)); pg.setAttribute('n', new InstancedBufferAttribute(new Float32Array(NP).map((_, i) => i), 1)); pg.instanceCount = NP;
  const pillars = new Mesh(pg, new ShaderMaterial({ blending: NormalBlending, premultipliedAlpha: true, transparent: true, depthTest: false, depthWrite: false, uniforms: { ...shared, ...leg }, vertexShader: `attribute vec4 r; attribute float n; varying vec2 u; varying vec3 e; varying float s,fade; uniform float on,warp; ${WAY}
void main(){ float back=step(${phone ? 6 : 10}.5,n),x=.93-n*${phone ? '.12' : '.077'},side=mod(n,2.)<.5?-1.:1.; vec3 w=dir(clamp(x,.02,.99)),a=normalize(cross(w,vec3(0.,1.,0.))),up=normalize(cross(a,w)); float H=34.+26.*r.y,R=15.+13.*r.z; vec3 at=bez(clamp(x,0.,1.))+a*side*R+up*(r.w-.5)*14.;
  if(back>.5){ float q=n-${phone ? 7 : 11}.; at=w3+dir(.99)*(74.+q*16.)+a*(q-1.)*${phone ? 34 : 58}.+up*(r.w*10.-8.); H=44.+16.*r.y; }
  vec3 p=at+a*position.x*side*H*(.42+.2*r.x)+up*position.y*H; vec4 v=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*v; float z=-v.z; u=position.xy; s=n*7.3+r.x*20.; e=vec3(r.x,r.y,back);
  fade=back>.5?min(1.,on*4.)*smoothstep(330.,170.,z)*mix(.55,1.,warp):smoothstep(.02,.3,on)*smoothstep(4.,20.,z)*smoothstep(250.,130.,z); }`,
    fragmentShader: `varying vec2 u; varying vec3 e; varying float s,fade; uniform vec3 a,b,c,d,ca,cb,beat; uniform float t;${NOISE}
void main(){ if(fade<.003) discard; vec2 q=vec2(u.x*1.5,u.y*3.2); float n=fbm(vec3(q*.9,s+t*.012)),m=fbm(vec3(q*2.3+n*2.2,s*1.7-t*.02)),f=fbm(vec3(q*5.5+m*2.,s)); float top=u.y*.5+.5,wide=mix(.62,.2,smoothstep(.1,.95,top))+.12*sin(q.y*1.7+s);
  float x=abs(u.x+(n-.5)*1.05+.14*sin(q.y*.9+s))+(m-.5)*.5,body=smoothstep(wide+.06,wide-.34,x)*smoothstep(.98,.6,top+(m-.5)*.35)*smoothstep(-.02,.22,top)*smoothstep(1.,.8,abs(u.x)),rim=smoothstep(.0,.55,body)*smoothstep(1.,.3,body);
  vec3 warm=mix(ca,cb,e.x),cool=mix(b,d,e.y); vec3 o=mix(cool*.55,warm*.8,smoothstep(.3,.7,m))*body*(.3+2.4*pow(f,2.)*(.4+m)); o+=mix(warm,vec3(1.,.84,.62),.4)*rim*(.12+1.25*f*f)*(.3+1.1*top)*(.8+.5*beat.x); o+=mix(cool,warm,n)*exp(-max(0.,x-wide)*5.)*.17*smoothstep(1.,.55,length(u)); // the glow around it
  o+=vec3(1.,.9,.75)*pow(f,6.)*body*top*5.; gl_FragColor=vec4(o*fade*(1.-.45*e.z),body*(.35+.55*smoothstep(.62,.35,f))*fade); }` })); pillars.frustumCulled = false; pillars.renderOrder = 1; far.add(pillars);
  const soft = new WebGLRenderTarget(4, 4, { type: HalfFloatType, depthBuffer: false });
  const back = quad({ depthTest: false, depthWrite: false, blending: NoBlending, uniforms: { s: { value: soft.texture } }, vertexShader: 'varying vec2 u; void main(){ u=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: 'varying vec2 u; uniform sampler2D s; void main(){ gl_FragColor=vec4(texture2D(s,u).rgb,1.); }' }); back.renderOrder = -9; scene.add(back);

  /* Stars. At rest they are points, in flight they are lines */
  const NS = phone ? 3600 : 8000, box = 220, at = { here: { value: v3() } }, sp = rnd(NS, 3), sr = rnd(NS, 3), two = (a) => { const o = new Float32Array(NS * 6); for (let i = 0; i < NS; i++) for (let k = 0; k < 6; k++) o[i * 6 + k] = a[i * 3 + (k % 3)]; return o; };
  const STAR = (line) => `attribute vec3 r; ${line ? 'attribute float e;' : ''} uniform vec3 here,vel,c; uniform float t,px,warp,born; varying vec3 k;
void main(){ vec3 p=mod(position*${box}.-here,${box}.)-${box / 2}.; float d=length(p),lum=smoothstep(${box / 2}.,50.,d)*smoothstep(.6,5.,d)*(.25+r.x*r.x*1.1); vec3 tone=mix(vec3(.62,.76,1.),vec3(1.,.82,.62),smoothstep(.3,.9,r.y)); float s=length(vel);
  ${line ? `float a=dot(p/d,vel/(s+.001)); tone=mix(tone,mix(vec3(1.,.5,.35),vec3(.5,.78,1.),smoothstep(-.5,.7,a)),.55*warp)+c*.35*warp; p+=vel*(e-.5)*.052; lum*=smoothstep(1.5,14.,s)*.85*(1.-.55*e);` : `lum*=(.7+.3*sin(t*(1.+r.z*3.)+r.y*40.))*(1.-.8*smoothstep(4.,30.,s)); gl_PointSize=px*(1.1+2.2*r.x*r.x*r.x);`}
  gl_Position=projectionMatrix*vec4((viewMatrix*vec4(p,0.)).xyz,1.); k=tone*lum*born; }`;
  const dot = 'varying vec3 k; void main(){ gl_FragColor=vec4(k,1.); }', round = 'varying vec3 k; void main(){ gl_FragColor=vec4(k*smoothstep(1.,.1,length(gl_PointCoord*2.-1.)),1.); }';
  { const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(sp, 3)); g.setAttribute('r', new BufferAttribute(sr, 3)); const s = new Points(g, new ShaderMaterial({ ...light, uniforms: { ...shared, ...at }, vertexShader: STAR(false), fragmentShader: round })); s.frustumCulled = false; scene.add(s);
    const l = new BufferGeometry(); l.setAttribute('position', new BufferAttribute(two(sp), 3)); l.setAttribute('r', new BufferAttribute(two(sr), 3)); l.setAttribute('e', new BufferAttribute(new Float32Array(NS * 2).map((_, i) => i % 2), 1)); scene.add(lines(l, { uniforms: { ...shared, ...at }, vertexShader: STAR(true), fragmentShader: dot })); }

  /* The river: threads of energy that leave one place and become the next */
  const strands = phone ? 80 : 150, steps = phone ? 130 : 180, rg = new BufferGeometry(), ra = new Float32Array(strands * steps * 6);
  for (let s = 0, o = 0; s < strands; s++) { const a = Math.random(), b = Math.random(); for (let i = 0; i < steps; i++) for (const q of [i, i + 1]) { ra[o++] = q / steps; ra[o++] = a; ra[o++] = b; } }
  rg.setAttribute('position', new BufferAttribute(ra, 3));
  const river = lines(rg, { uniforms: { ...shared, ...leg }, vertexShader: `uniform vec3 ca,cb,beat; uniform float on,t,warp; varying vec3 k; ${WAY}
void main(){ float x=position.x,s=position.y,q=position.z; vec3 d=dir(x),a=normalize(cross(d,vec3(.1,1.,.05))),b=cross(d,a); float tight=pow(sin(3.14159*clamp(x,0.,1.)),.7),g=6.28318*s*7.+x*(5.+9.*q)+t*.25*(q-.5),R=(.9+10.*q*q)*tight+.05+.35*sin(x*46.+s*60.+t*2.)*tight*(.3+beat.y);
  vec3 p=bez(x)+(a*cos(g)+b*sin(g))*R; vec4 v=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*v; float z=-v.z,pulse=pow(.5+.5*sin(x*(50.+q*40.)-t*(5.+s*4.)+s*50.),10.);
  k=(mix(ca,cb,smoothstep(.2,.8,x+(s-.5)*.4))*.9+.05)*(.16+.3*beat.y*q+1.5*pulse)*smoothstep(0.,.5,q+.25)*on*smoothstep(.4,5.,z)*smoothstep(210.,30.,z)*smoothstep(0.,.06,x)*smoothstep(1.,.95,x); }`, fragmentShader: dot }); river.renderOrder = 1; scene.add(river);

  /* A loom of light behind every place: long strings that cross, swing and carry the music */
  const LR = phone ? 34 : 56, LS = phone ? 90 : 150, lg = new BufferGeometry(), la = new Float32Array(LR * LS * 6); for (let s = 0, o = 0; s < LR; s++) for (let i = 0; i < LS; i++) for (const q of [i, i + 1]) { la[o++] = q / LS * 2 - 1; la[o++] = (s + 0.5) / LR; la[o++] = s % 2; } lg.setAttribute('position', new BufferAttribute(la, 3));
  const loom = lines(lg, { uniforms: { ...shared, on: { value: 0 } }, vertexShader: `uniform vec3 b,c,d,beat; uniform float on,t; varying vec3 k;
void main(){ float x=position.x,s=position.y,o=position.z*2.-1.,w=t*.22; float fold=sin(x*3.1+w+s*2.4)*.9+sin(x*7.3-w*1.7+s*5.)*.3,swing=sin(x*22.+t*(2.+s)+s*30.)*(.03+.2*beat.y*beat.y);
  vec3 p=vec3(x*24.,(s-.5)*(3.+5.5*pow(.5+.5*sin(x*2.3+w*.8),1.5))+fold*2.6+o*sin(x*5.+w)*.8+swing,-15.+cos(x*2.6+w+s*3.)*3.5*o-abs(x)*4.); vec4 v=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*v;
  float run=pow(.5+.5*sin(x*9.*o-t*1.6+s*43.),14.); k=mix(mix(b*1.5,d*1.3,smoothstep(.1,.6,s+sin(x*2.+w)*.3)),c,smoothstep(.55,1.,s+sin(x*3.-w)*.25))*(.1+.16*beat.x+.9*run)*pow(1.-abs(x),.8)*on; }`, fragmentShader: dot }); loom.add(makeRays(shared, loom.material.uniforms.on)); loom.visible = false; loom.renderOrder = -3; scene.add(loom);

  /* A star that dies far away. It brightens, bursts, throws its shell into space, and three waves of radiation cross the whole sky */
  const nova = quad({ ...light, uniforms: { ...shared, at: { value: v3() }, age: { value: 99 }, seed: { value: 0 } }, vertexShader: `varying vec2 u; uniform vec3 at; void main(){ u=position.xy; vec3 f=normalize(at),x=normalize(cross(f,vec3(0.,1.,0.))),y=cross(x,f); gl_Position=projectionMatrix*vec4((viewMatrix*vec4(f*100.+(x*u.x+y*u.y)*95.,0.)).xyz,1.); }`, fragmentShader: `varying vec2 u; uniform vec3 b,c,d; uniform float t,age,seed,warp,born;${NOISE}
void main(){ float r=length(u); if(r>1.) discard; vec2 n=u/(r+1e-4); vec3 o=vec3(0.); float lit=smoothstep(0.,.45,age)*exp(-max(0.,age-.45)*.75),dying=smoothstep(-2.4,0.,age)*(1.-smoothstep(0.,.3,age))*(.7+.3*sin(age*age*9.));
  vec3 gold=vec3(1.,.86,.62),red=vec3(1.,.3,.26),sea=vec3(.25,.85,1.); float heart=lit*3.2+dying*.5+.3*smoothstep(.5,3.,age)*exp(-max(0.,age)*.1);
  o+=mix(gold,vec3(1.),.6)*heart*exp(-r*r*mix(40000.,11000.,min(1.,lit)))*2.2+gold*lit*exp(-r*30.)*.75+mix(gold,c,.5)*lit*exp(-r*6.)*.13;
  vec2 q=mat2(.97,-.24,.24,.97)*u; o+=mix(gold,vec3(1.),.5)*heart*(exp(-abs(q.y)*620.)*exp(-abs(q.x)*(26.-11.*lit))+exp(-abs(q.x)*620.)*exp(-abs(q.y)*(26.-11.*lit)))*.85;
  if(age>.15){ float a=age-.15,R=.082*(1.-exp(-a*.38))+a*.0022,fade=smoothstep(0.,.9,a)*exp(-a*.11)*smoothstep(20.,14.,age);
    if(r<R*1.35&&fade>.004){ vec3 l=vec3(n*2.1,seed); float lump=(fbm(l)-.47)*.5+(fbm(l*3.1+4.)-.47)*.34; for(int i=0;i<2;i++){ float in_=float(i),Q=R*(1.-.3*in_)*(1.+lump*.75),k=r/Q; if(k<1.){ float z=sqrt(1.-k*k); for(int s=0;s<2;s++){ vec3 p=vec3(u/Q,s==0?z:-z); float w=fbm(p*1.6+seed),f=1.-abs(2.*fbm(p*(3.4+in_*1.6)+w*2.4+seed*(1.+in_)+a*.015)-1.),thin=pow(f,12.)*1.25+pow(f,4.)*.05; float limb=min(3.2,.45/(z+.1)); vec3 tone=i==0?mix(red,gold,smoothstep(.35,.62,w)):mix(sea,d,smoothstep(.4,.65,w)); tone=mix(tone,c,.18); o+=tone*thin*limb*fade*(s==0?.5:.26)*(.5+.5*smoothstep(0.,5.,a)); } } }
      o+=mix(sea,d,.4)*exp(-pow((r-R*(1.06+lump*.35))/(R*.045+.0015),2.))*fade*.13+mix(red,sea,smoothstep(R,0.,r))*smoothstep(R*1.2,0.,r)*fade*.05; } }
  for(int i=0;i<3;i++){ float a=age-.35-float(i)*1.25; if(a>0.){ float R=a*.17,w=.006+R*.022,e=(r-R)/w,front=exp(-e*e)+.32*exp(-max(0.,-e)*.28)*step(e,0.); o+=mix(mix(c,sea,.45),b*1.6,min(1.,R*1.3))*front*(.45+.9*fbm(vec3(n*3.,R*3.+float(i)*5.)))*exp(-R*3.)*(.42-.08*float(i)); } }
  gl_FragColor=vec4(o*smoothstep(1.,.8,r)*born*(1.-.75*warp),1.); }` }); nova.visible = false; nova.renderOrder = -8; scene.add(nova);

  /* A pulsar. Two beams turn like those of a lighthouse, and its field lines hum around it */
  const pulsar = quad({ ...light, uniforms: { ...shared, at: { value: v3() }, on: { value: 0 } }, vertexShader: nova.material.vertexShader.replace('95.', '60.'), fragmentShader: `varying vec2 u; uniform vec3 b,c,d,beat; uniform float t,on,warp,born;
void main(){ float r=length(u); if(r>1.) discard; float w=t*1.15; vec3 m=normalize(vec3(cos(w)*.62,.8,sin(w)*.62)); vec2 a=normalize(m.xy+1e-4); float l=dot(u,a),s=dot(u,vec2(-a.y,a.x)),spread=.004+abs(l)*.055,beam=exp(-pow(s/spread,2.)),near=l>0.?m.z:-m.z; vec3 ice=vec3(.72,.9,1.);
  float pack=.55+.45*sin(abs(l)*70.-t*9.); vec3 o=mix(ice,c,smoothstep(0.,.8,abs(l)))*beam*exp(-abs(l)*3.4)*(.2+.5*smoothstep(-.3,.62,near))*(.6+.4*pack); o+=ice*(exp(-r*r*16000.)*2.+exp(-r*26.)*(.2+1.1*pow(max(0.,abs(m.z)/.62),14.)));
  vec2 v=vec2(dot(u,vec2(.97,.24)),dot(u,vec2(-.24,.97))); float th=atan(abs(v.x),v.y),sn=max(.02,sin(th)),L=r/(sn*sn); float ln=abs(fract(L*9.-.5)-.5)/9./(1.+L*2.); o+=mix(d,c,.4)*exp(-ln*ln*90000.*sn)*exp(-L*4.6)*smoothstep(.0,.05,r)*(.16+.2*beat.y)*(.5+.5*sin(th*14.-t*3.+L*20.));
  gl_FragColor=vec4(o*smoothstep(1.,.6,r)*on*born*(1.-warp),1.); }` }); pulsar.visible = false; pulsar.renderOrder = -8; scene.add(pulsar);

  /* Motes close to the eye, out of focus, always rising. They give the space air and depth */
  const MN = phone ? 70 : 150, mg = new BufferGeometry(); mg.setAttribute('position', new BufferAttribute(rnd(MN, 3), 3)); mg.setAttribute('r', new BufferAttribute(rnd(MN, 3), 3));
  const motes = new Points(mg, new ShaderMaterial({ ...light, uniforms: { ...shared, ...at }, vertexShader: `attribute vec3 r; uniform vec3 here,c,d,beat; uniform float t,px,born,warp; varying vec3 k;
void main(){ vec3 p=mod(position*22.-here+vec3(sin(t*.11+r.x*30.)*.5,t*(.1+.16*r.y),cos(t*.09+r.z*30.)*.5),22.)-11.; float z=length(p),near=smoothstep(7.,1.5,z); gl_Position=projectionMatrix*vec4((viewMatrix*vec4(p,0.)).xyz,1.); gl_PointSize=px*min(64.,(2.+9.*r.x)*(1.+3.*near)*6./max(z,1.));
  k=mix(vec3(1.,.84,.62),mix(c,d,step(.7,r.z)),.4)*smoothstep(11.,7.,z)*smoothstep(.8,2.2,z)*(.6+.4*sin(t*(.3+r.y*.6)+r.x*40.))*mix(.34,.055,near)*(.8+.5*beat.x)*born*(1.-warp); }`,
    fragmentShader: 'varying vec3 k; void main(){ float r=length(gl_PointCoord*2.-1.); gl_FragColor=vec4(k*smoothstep(1.,.55,r)*(.75+.35*smoothstep(.5,.9,r)),1.); }' })); motes.frustumCulled = false; motes.renderOrder = 3; scene.add(motes);

  /* Bright stars with rays, and comets that cross the sky */
  const fg = new BufferGeometry(), FN = 70; fg.setAttribute('position', new BufferAttribute(rnd(FN, 3), 3)); fg.setAttribute('r', new BufferAttribute(rnd(FN, 3), 3)); const flare = new Points(fg, new ShaderMaterial({ ...light, uniforms: { ...shared, ...at }, vertexShader: `attribute vec3 r; uniform vec3 here,vel,c,d,beat; uniform float t,px,born; varying vec3 k;
void main(){ vec3 p=mod(position*${box}.-here,${box}.)-${box / 2}.; float z=length(p); gl_Position=projectionMatrix*vec4((viewMatrix*vec4(p,0.)).xyz,1.); gl_PointSize=px*(16.+58.*r.x*r.x)*(.75+.25*sin(t*(.6+r.y)+r.z*40.)+.35*beat.z*r.y); k=mix(vec3(.75,.85,1.),mix(c,d,step(.5,r.z)),.45)*smoothstep(${box / 2}.,70.,z)*smoothstep(12.,34.,z)*born*(1.-.8*smoothstep(4.,40.,length(vel))); }`,
    fragmentShader: 'varying vec3 k; void main(){ vec2 u=abs(gl_PointCoord*2.-1.); float r=length(u); float a=exp(-r*r*90.)*1.8+.05*exp(-r*r*8.)+.011/(u.x+.012)*exp(-u.y*u.y*0.)*smoothstep(1.,0.,u.y)*smoothstep(.16,0.,u.x)*.5+.011/(u.y+.012)*smoothstep(1.,0.,u.x)*smoothstep(.16,0.,u.y)*.5; gl_FragColor=vec4(k*a*smoothstep(1.,.6,r),1.); }' })); flare.frustumCulled = false; scene.add(flare);
  const CN = phone ? 5 : 8, CT = phone ? 90 : 170, kg = new BufferGeometry(), ka = new Float32Array(CN * CT * 3); for (let i = 0; i < CN * CT; i++) { ka[i * 3] = Math.floor(i / CT); ka[i * 3 + 1] = (i % CT) / CT; ka[i * 3 + 2] = Math.random(); } kg.setAttribute('position', new BufferAttribute(ka, 3));
  const comets = new Points(kg, new ShaderMaterial({ ...light, uniforms: { ...shared, rx: basis.rx, ry: basis.ry, rz: basis.rz }, vertexShader: `uniform vec3 rx,ry,rz,c,d; uniform float t,px,born,warp; varying vec3 k; float h(float n){ return fract(sin(n*91.7)*4375.5); }
void main(){ float i=position.x,f=position.y,q=position.z,w=t/(7.+i*2.3)+i*.37,n=floor(w)+i*17.,u=fract(w)*3.2; float side=h(n)<.5?-1.:1.; vec2 a=vec2(-side*(1.3+h(n+2.)*.4),.25+h(n+1.)*.8),g=vec2(side*2.6,-.35-h(n+3.)*.7); float s=u-f*.34; vec2 p=a+g*s+vec2(h(q*7.+i)-.5,h(q*13.)-.5)*f*f*.13;
  vec3 y=(rx*p.x*1.1+ry*p.y*.62-rz*1.6)*30.; gl_Position=projectionMatrix*vec4((viewMatrix*vec4(y,0.)).xyz,1.); gl_PointSize=px*mix(5.5,1.3,pow(f,.35)); k=mix(vec3(1.),mix(c,d,step(.5,h(n+5.))),smoothstep(0.,.35,f))*pow(1.-f,2.)*step(0.,s)*step(u,1.6)*(f<.01?3.:.75)*born*(1.-warp); }`, fragmentShader: round })); comets.frustumCulled = false; scene.add(comets);

  /* A black hole. Light really bends around it: the disc behind it is seen above and below */
  const hole = quad({ blending: NormalBlending, premultipliedAlpha: true, transparent: true, depthTest: false, depthWrite: false, uniforms: { ...shared, eye: { value: v3() }, lit: { value: 0 } }, vertexShader: 'varying vec2 u; varying vec3 at; uniform vec3 eye; void main(){ u=position.xy; vec3 f=normalize(eye),x=normalize(cross(vec3(0.,1.,0.),f)),y=cross(f,x); at=(x*u.x+y*u.y)*14.; gl_Position=projectionMatrix*modelViewMatrix*vec4(at,1.); }', fragmentShader: `varying vec2 u; varying vec3 at; uniform vec3 eye,c,d; uniform float t,lit;${NOISE}
void main(){ float edge=smoothstep(1.,.72,length(u)); if(edge<=0.||lit<.004) discard; vec3 v=normalize(at-eye),p=at-v*13.; float b=dot(p,v); p=p-v*b-v*sqrt(max(0.,196.-dot(p-v*b,p-v*b))); vec3 L=cross(p,v); float h2=dot(L,L); vec3 o=vec3(0.); float gone=0.,thick=0.;
  for(int i=0;i<${phone ? 56 : 84};i++){ float r=length(p); if(r<1.02){ gone=1.; break; } if(r>14.6) break; float s=clamp(r*.17,.07,.62); vec3 q=p; v+=-1.5*h2*p/pow(r,5.)*s; p+=v*s;
    if(q.y*p.y<0.){ vec3 m=mix(q,p,q.y/(q.y-p.y)); float R=length(m.xz); if(R>2.5&&R<9.){ float a=atan(m.z,m.x),spin=t*2.6/pow(R,1.5); vec2 g=vec2(cos(a-spin),sin(a-spin)); float n=fbm(vec3(g*R*.8,R*1.9)),band=.55+.45*sin(R*5.+n*5.),f=smoothstep(2.5,3.1,R)*smoothstep(9.,4.,R); float side=1.+.75*dot(normalize(vec3(-m.z,0.,m.x)),-normalize(v)); vec3 k=mix(mix(vec3(1.,.93,.8),c*1.2,smoothstep(2.6,5.,R)),d*.8,smoothstep(5.,9.,R)); o+=(1.-thick)*k*f*(.25+n*1.5)*band*pow(max(side,.05),2.)*1.7; thick=min(1.,thick+f*n*.75); } } }
  { float s=(length(cross(eye,normalize(at-eye)))-2.66)*7.; o+=vec3(1.,.9,.74)*(exp(-s*s)*.9+exp(-abs(s)*.55)*.16)*(1.-thick*.8)*(1.-gone*.7); }
  gl_FragColor=vec4(o*edge*lit,max(gone,thick*.7)*edge*min(1.,lit*2.)); }` }); hole.visible = false; hole.renderOrder = -5; scene.add(hole);

  /* Threads that weave a portrait */
  const weave = lines(new BufferGeometry(), { uniforms: { ...shared, form: { value: 0 }, on: { value: 0 } }, vertexShader: `attribute vec4 p; attribute vec3 k3; uniform vec3 beat,c,d; uniform float t,form,on; varying vec3 k;
void main(){ float s=k3.x,f=k3.y,h=fract(sin(s*713.1+k3.z*7.)*4375.5),wait=h*.45,e=smoothstep(wait,wait+.5,form),far=1.-e; vec3 q=p.xyz; float side=h<.5?-1.:1.,seen=smoothstep(far*1.25-.2,far*1.25,side>0.?f:1.-f);
  float loose=far*far+.018*(1.-smoothstep(.04,.2,p.w)); q.y+=sin(f*24.+t*(3.+h*3.)+h*40.)*(loose*1.6+.012*beat.y); q.z+=cos(f*17.-t*3.+h*60.)*loose*2.6+far*side*3.;
  float run=pow(.5+.5*sin(f*(k3.z>.5?16.:9.)*side-t*2.3+h*50.),18.); vec3 tone=mix(mix(vec3(1.,.72,.42),vec3(1.,.93,.8),smoothstep(.2,.7,p.w)),mix(c,d,h),k3.z>.5?.28:.6);
  k=tone*(p.w*(k3.z>.5?.95:.4)+far*.22+run*(.1+p.w*.9+far*.4))*seen*on*smoothstep(0.,.12,f)*smoothstep(1.,.88,f); gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.); }`, fragmentShader: dot }); weave.visible = false; scene.add(weave);

  /* The first moment. Everything falls into one point, then leaves it */
  const NB = phone ? 26000 : 60000, bg = new BufferGeometry(); bg.setAttribute('position', new BufferAttribute(rnd(NB, 3), 3));
  const bang = { age: { value: -1 }, ...world }; const first = new Points(bg, new ShaderMaterial({ ...light, uniforms: bang, vertexShader: `uniform float age,t,px; varying vec3 k;
void main(){ vec3 r=position; float u=r.x*2.-1.,a=6.28318*r.y,s=sqrt(1.-u*u); vec3 w=vec3(cos(a)*s,u,sin(a)*s); float clump=pow(.5+.5*sin(w.x*9.+w.z*4.)*sin(w.y*11.-w.x*3.),2.),lum,R; vec3 p;
  if(age<0.){ float f=fract(r.z-t*.09*(.6+r.x)); R=.03+3.4*f*f; float g=t*.5/(R+.35)+a; p=vec3(cos(g)*R,u*R*.5*f,sin(g)*R); p.yz=mat2(.86,-.5,.5,.86)*p.yz; lum=.32*smoothstep(1.,.5,f)*step(r.y,.35); k=mix(vec3(1.,.82,.6),vec3(.35,.45,1.),smoothstep(0.,.7,f))*lum; }
  else { R=(.2+pow(fract(r.z*7.),1.6)*(.25+clump)*2.6)*(age*46.+18.*(1.-exp(-age*5.))); p=w*R; p+=sin(w.yzx*7.+age*2.)*R*.06; float far=fract(r.z*7.)*(.4+clump); lum=exp(-age*.62)*smoothstep(0.,.05,age)*(.35+clump);
    k=mix(mix(vec3(1.,.95,.86),vec3(1.,.6,.22),smoothstep(0.,.5,far+age*.12)),mix(vec3(.95,.24,.55),vec3(.32,.42,1.),smoothstep(.5,1.,far)),smoothstep(.25,.75,far+age*.1))*lum; }
  vec4 v=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*v; float z=-v.z; gl_PointSize=clamp(px*(age<0.?9.:46.)*(.3+r.y*r.y)/max(z,.1),px*1.2,px*26.); k*=smoothstep(.1,2.,z); }`, fragmentShader: round })); first.frustumCulled = false; first.visible = false; scene.add(first);
  const heart = quad({ ...light, uniforms: { ...world, power: { value: 0 }, size: { value: 1 } }, vertexShader: 'varying vec2 u; uniform float size; void main(){ u=position.xy; vec4 v=modelViewMatrix*vec4(0.,0.,0.,1.); v.xy+=u*size; gl_Position=projectionMatrix*v; }', fragmentShader: `varying vec2 u; uniform float t,power; uniform vec3 beat;
float h(vec2 p){ p=fract(p*vec2(123.34,345.45)); p+=dot(p,p+34.345); return fract(p.x*p.y); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
void main(){
  float r=length(u),a=atan(u.y,u.x); if(r>1.) discard; vec2 d=u/(r+.001); vec3 o=vec3(0.);
  for(int i=0;i<8;i++){ float f=float(i),q=t*(.42+f*.05)+f*.37,life=fract(q),born=floor(q),on=sin(3.14159*life);
    float way=6.28318*h(vec2(born+.5,f+.5)),reach=(.4+.6*h(vec2(f,born)))*(.55+.45*on);
    float bent=(n(vec2(r*5.-t*2.5,f*7.+born))-.5)*1.9*r+(n(vec2(r*17.+t*6.,f*3.+born))-.5)*.5*smoothstep(0.,.3,r);
    float gap=abs(mod(a-way-bent+3.14159,6.28318)-3.14159)*r; o+=mix(vec3(.45,.6,1.),vec3(1.,.4,.75),mod(f,2.))*.0055/(gap+.005)*smoothstep(reach,reach*.45,r)*on*(.5+beat.y*.9); }
  float v=n(u*7.-d*t*1.5)*.6+n(u*15.-d*t*2.4)*.4; o+=mix(vec3(1.,.72,.32),vec3(.9,.2,.55),smoothstep(.05,.42,r))*pow(v,2.2)*1.6*smoothstep(.5+beat.x*.12,.06,r);
  float e=fract(t*.17),R=e*.95+.09*(n(d*2.6+t*.7)-.5)*(.3+e); o+=mix(vec3(1.,.85,.6),vec3(.55,.35,1.),e)*exp(-pow((r-R)/(.014+.05*e),2.))*pow(1.-e,1.6)*.5;
  o+=vec3(1.,.5,.2)*exp(-fract(t*.17)*7.)*exp(-r*r*7.)*.9;
  o+=vec3(1.,.93,.8)*(exp(-r*r*190.)*2.+.016/(r+.03)*(.7+beat.x*.7));
  gl_FragColor=vec4(o*power*smoothstep(1.,.5,r),1.);
}` }); heart.visible = false; scene.add(heart);

  /* The lens: glow, speed, and space itself bending when something happens */
  const draw = new WebGLRenderTarget(4, 4, { type: HalfFloatType, depthBuffer: false }), film = new EffectComposer(gl, draw); film.addPass(new RenderPass(scene, cam));
  const bloom = new UnrealBloomPass(new Vector2(4, 4), 0.5, 0.82, 0.5); film.addPass(bloom);
  const lens = new ShaderPass({ uniforms: { tDiffuse: { value: null }, warp: { value: 0 }, eye: { value: new Vector2() }, aspect: { value: 1 }, blast: { value: new Vector3(0, 0, 0) }, age: { value: 9 }, t: { value: 0 }, flash: { value: 0 }, glory: { value: 0 }, wave: { value: v3() }, sun: { value: new Vector2(0, 0.3) } }, vertexShader: 'varying vec2 u; void main(){ u=position.xy; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: `varying vec2 u; uniform sampler2D tDiffuse; uniform float warp,aspect,age,t,flash,glory; uniform vec2 eye,sun; uniform vec3 blast,wave;
void main(){
  vec2 c=u-eye; float r=length(c*vec2(aspect,1.)); vec2 x=vec2(u.x*aspect,u.y)-blast.xy,n=x/(length(x)+.001); float d=length(x),R=age*2.4,ring=exp(-pow((d-R)/(.06+R*.1),2.))*blast.z*exp(-age*1.5);
  vec2 q=u-c*warp*.1*(1.-smoothstep(0.,1.5,r))-n*ring*.09/vec2(aspect,1.); if(wave.z>0.){ vec2 e=vec2(u.x*aspect,u.y)-wave.xy; float l=length(e)+.001,g=(l-wave.z)/(.035+wave.z*.06); q-=e/l*g*exp(-g*g)*.016*exp(-wave.z*.7)/vec2(aspect,1.); } vec3 o=vec3(0.),sum=vec3(0.); float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.99,78.23))+t)*43758.5);
  float pull=warp*.13*smoothstep(.1,1.4,r)+ring*.05; const int N=7; for(int i=0;i<N;i++){ float f=(float(i)+j)/float(N); vec2 s=(q-c*f*pull)*.5+.5; vec3 k=1.-abs(vec3(f*2.,f*2.-1.,f*2.-2.))*.45; o+=texture2D(tDiffuse,s).rgb*k; sum+=k; if(pull<.00001) break; }
  o/=sum;
  // shafts: whatever shines sends its light outward, away from the heart of the picture
  { vec2 a=sun-u; vec3 g=vec3(0.); float w=1.; const int S=${phone ? 8 : 14}; for(int i=0;i<S;i++){ float f=(float(i)+j)/float(S); vec3 k=texture2D(tDiffuse,clamp((u+a*f*.82)*.5+.5,0.,1.)).rgb; g+=max(vec3(0.),k-.8)*w; w*=.9; } g/=float(S)*.55; g=g/(1.+.45*max(g.r,max(g.g,g.b))); o+=g*mix(vec3(1.),vec3(1.,.88,.68),.5)*(.5+.9*glory)*(1.-.6*warp); }
  o+=vec3(1.,.8,.62)*ring*.12+vec3(1.,.93,.82)*flash*(.35+exp(-d*d*1.5)*1.6);
  float y=dot(o,vec3(.3,.59,.11)); o=max(vec3(0.),mix(vec3(y),o,1.12)); float m=max(o.r,max(o.g,o.b))+1e-4; float x2=m*(1.4+.5*glory); o*=(1.-exp(-x2))/m; o=mix(o,vec3(1.,.965,.89),smoothstep(1.,5.5,m)*.86); o=mix(o,o*o*(3.-2.*o),.16); o=pow(o,vec3(.9)); o*=1.-.34*smoothstep(.55,1.75,length(u*vec2(min(aspect,1.4)*.8,1.)));
  gl_FragColor=vec4(o+(j-.5)*.016,1.); }` }); film.addPass(lens);

  let W = 1, H = 1; const V = v3(), Q = new Vector3();
  return {
    gl, cam, scene, loom, hole, weave, river, gas, pillars, nova, pulsar, first, heart, bang, bloom, lens: lens.uniforms, shared, leg,
    size(w, h, dpr) { W = w; H = h; gl.setPixelRatio(dpr); gl.setSize(w, h, false); film.setPixelRatio(dpr); film.setSize(w, h); soft.setSize(Math.ceil(w / (phone ? 3 : 4)), Math.ceil(h / (phone ? 3 : 4))); cam.aspect = world.hand.value[3] = w / h; lens.uniforms.aspect.value = w / h; world.px.value = (h / 900) * dpr * (w < h ? 1.06 : 1); },
    render(dt) {
      cam.updateProjectionMatrix(); cam.updateMatrixWorld(); const e = cam.matrixWorld.elements, k = Math.tan(cam.fov * Math.PI / 360), P = cam.position, m = (v) => ((v % box) + box) % box;
      basis.rx.value.set(e[0], e[1], e[2]); basis.ry.value.set(e[4], e[5], e[6]); basis.rz.value.set(e[8], e[9], e[10]); basis.tan.value.set(k * cam.aspect, k); at.here.value.set(m(P.x), m(P.y), m(P.z)); basis.shift.value.set(P.x, P.y, P.z).multiplyScalar(0.0055); basis.run.value += shared.vel.value.length() * dt;
      V.copy(shared.vel.value); const s = V.length(); Q.set(0, 0, 0); if (s > 1) { V.divideScalar(s).multiplyScalar(100).add(P).project(cam); if (V.z < 1) Q.set(Math.max(-1, Math.min(1, V.x)), Math.max(-1, Math.min(1, V.y)), 0); } lens.uniforms.eye.value.set(Q.x, Q.y); lens.uniforms.warp.value = shared.warp.value; lens.uniforms.t.value = world.t.value % 7;
      if (hole.visible) { hole.updateMatrixWorld(); hole.material.uniforms.eye.value.copy(P); hole.worldToLocal(hole.material.uniforms.eye.value); } gas.visible = river.visible = leg.on.value > 0.004; pillars.visible = gas.visible && bloom.enabled; gl.setRenderTarget(soft); gl.render(far, cam); gl.setRenderTarget(null); film.render(dt);
    },
  };
}
