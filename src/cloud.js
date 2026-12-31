/* A cloud of particles that is one thing: a sculpture, a wonder, or a line of signs.
   Every particle moves by itself, on the graphics card. A cloud can be energy, a shape, or on its way between the two. */
import { Points, BufferGeometry, BufferAttribute, ShaderMaterial, AdditiveBlending } from './three.js';

export const phone = Math.min(innerWidth, innerHeight) < 700, MOST = phone ? 48000 : 120000;
/* Shared by everything that moves: time, the music, pixels, and how calm to be */
export const world = { t: { value: 0 }, beat: { value: [0.4, 0.4, 0.4] }, calm: { value: 0 }, px: { value: 1 }, force: { value: 0 }, hand: { value: [0, 0, 0, 1] }, lamp: { value: [0, 0, 0, 30] } };

const VERTEX = `
attribute vec4 p,c,r; attribute float o; uniform vec4 lamp; uniform float t,calm,px,force,form,scale,gain,mini,focus; uniform vec3 beat; uniform vec4 hand; uniform vec2 turn; uniform int M;
varying vec3 col; varying float atom,spin;
vec3 path(float u,float f){ return vec3(2.5*sin(u*1.7+f*2.1),1.15*sin(u*2.3+f*1.3)+.25,1.5*cos(u*1.3+f*.9)); }
vec3 flow(vec3 p,float w){ return vec3(sin(p.y*1.7+w)+cos(p.z*1.3-w*.7),sin(p.z*1.9+w*.8)+cos(p.x*1.5+w),sin(p.x*1.6-w)+cos(p.y*1.4+w*.6)); }
vec3 move(int s,vec4 q,vec4 r,inout vec3 c){
  vec3 p=q.xyz; float k=q.w; vec3 n=flow(p*1.4+r.xyz,t*.5);
  if(k<8.5&&k>7.9){ c*=k>8.09?.45+1.5*pow(.5+.5*sin((k-8.1)*46.-t*2.6),6.)*(.6+beat.y):.86+.2*beat.x; return p; }
  if(k>9.9){
    float f=fract(k);
    if(k<19.){ // a string: some particles draw the line, the rest fill the blur it leaves in the air
      float n=floor(k)-9.,s1=sin(3.14159*n*f),a=(.022+.05*beat.x+.06*beat.y+.16*force)*(1.-.75*calm)/sqrt(n*.6+.4),ph=r.y<.45?r.x*6.28:0.,w=t*(4.+n*1.7)+n*2.;
      p+=a*s1*vec3(.6*sin(w+ph+1.),sin(w+ph),.8*cos(w*.83+ph)); c*=(r.y<.45?.5:1.)*(.55+.9*abs(s1)*beat.y+1.7*pow(.5+.5*sin(6.28318*(f*1.5-t*.3)+n*1.9),12.)); return p; }
    if(k<22.){ // light itself: two fields at right angles, each making the other
      float w=sin(6.28318*(f*5.-t*.8)),u=r.y<.5?1.:r.x,A=.33*smoothstep(0.,.1,f)*(1.-.5*f)*(.75+beat.x*.6);
      if(k<21.) p.y+=A*w*u; else p.xz+=normalize(vec2(-p.z,p.x)+.0001)*A*w*u; c*=(u==1.?1.:.4)*(.35+.9*abs(w))*smoothstep(1.,.8,f); return p; }
    float g=fract(f+t*.11); p=vec3(0.,1.2,0.)+p*g; c*=pow(1.-g,1.4)*smoothstep(0.,.06,g)*(.7+beat.x*.9); return p;
  }
  if(k>8.5){ c*=.55+.45*sin(t*(.6+r.x*2.)+r.y*40.); return p; }
  if(s==11){ if(k>5.) c*=.7+.6*beat.x; else if(k>.9){ c*=.4+1.6*pow(.5+.5*sin(6.28318*(fract(k)*2.-t*.3)),8.); } else c*=.75+.35*sin(t*(.7+r.x*2.)+r.y*40.); return p; }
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
  vec3 a=c.rgb; bool person=p.w>7.9&&p.w<8.5; vec3 q=move(M,p,r,a);
  float cy=cos(turn.x),sy=sin(turn.x),cx=cos(turn.y),sx=sin(turn.y);
  if(!person){ q.xz=mat2(cy,-sy,sy,cy)*q.xz; q.yz=mat2(cx,sx,-sx,cx)*q.yz; }
  if(M==11) a*=mix(.13,1.,smoothstep(-.6,1.9,q.z)); // the far side of the globe is faint
  // Before it is a thing it is a stream of energy, turning around the way the visitor comes from
  float wait=r.x*.42+.13*r.y,e=smoothstep(wait,wait+.45,form),mid=sin(3.14159*e); e=e*e*(3.-2.*e);
  if(form<.999){ float w=6.28318*r.z+(1.-e)*4.+t*.3,R=.7+9.*r.y*r.y; vec3 s=vec3(cos(w)*R,sin(w)*R,(fract(r.w*7.)-.4)*64.); q=mix(s,q,e)+flow(q*.5+r.xyz,t*.4)*mid*.7; a=a*(.45+.55*e)*(1.+mid*1.1)+vec3(.25,.35,.6)*mid*.12; }
  // A picture is only dust until the spark arrives
  if(o>0.){ float l=smoothstep(o-.28,o+.06,focus),w=1.-l; q+=flow(q*2.1+r.xyz*5.,t*.35)*w*w*.2; a*=.07+.93*l+2.2*l*smoothstep(o+.9,o,focus); }
  // Colours drift, and a wave of light runs through everything with the music
  if(!person&&M!=10&&M!=11){ a=mix(a,a.gbr,.2*pow(.5+.5*sin(t*.33+q.y*.7+q.x*.45),2.)); a*=1.+(.5+1.3*beat.x)*pow(.5+.5*sin(length(q)*1.7-t*1.8),22.); }
  vec4 v=modelViewMatrix*vec4(q,1.); gl_Position=projectionMatrix*v; float z=-v.z/scale;
  // The visitor's hand stirs the particles, and they light up around it
  { vec2 s=gl_Position.xy/max(gl_Position.w,.001)*vec2(hand.w,1.)-hand.xy; float g=dot(s,s),h=exp(-g*16.); a*=1.+h*(.35+1.5*hand.z); gl_Position.xy+=(vec2(-s.y,s.x)*1.1+s*.5)*h*hand.z*vec2(1./hand.w,1.)*gl_Position.w*(.35+r.y); }
  // The spark wakes whatever it passes
  { vec2 s=gl_Position.xy/max(gl_Position.w,.001)*vec2(hand.w,1.)-lamp.xy; float h=exp(-dot(s,s)*lamp.w)*lamp.z; a*=1.+h*1.15; gl_Position.xy+=normalize(s+.0001)*vec2(1./hand.w,1.)*h*.018*r.y*gl_Position.w; }
  float w=c.a,size=mix(1.5,5.6,w*w*w)*(1.+beat.z*.3*w)*px*6./max(z,.05);
  float few=step(.94,r.w); size=clamp(size*1.22,px*1.5,px*mix(14.,140.,few));
  atom=smoothstep(px*20.,px*44.,size); spin=r.x*6.28318+t*(1.5+r.y*2.);
  { float l=dot(a,vec3(.3,.59,.11)); a=max(vec3(0.),mix(vec3(l),a,1.45)); } col=a*gain*1.3*smoothstep(.08,.8,z)*mix(clamp(1.5-z*.05,.34,1.),1.,mini)*mix(1.,.42,atom); gl_PointSize=size; if(z<.03) gl_Position.z=9.*gl_Position.w;
}`;
/* From afar a particle is a point of light. Close by it is an atom: a core, a shell, and something that circles */
const FRAGMENT = `
varying vec3 col; varying float atom,spin;
void main(){
  vec2 u=gl_PointCoord*2.-1.; float d=length(u),a=smoothstep(1.,.2,d);
  if(atom>.01){ vec2 q=mat2(cos(spin*.2),-sin(spin*.2),sin(spin*.2),cos(spin*.2))*u; q.y*=2.1; float o=length(q); vec2 n=vec2(cos(spin),sin(spin))*.8-q;
    a=mix(a,exp(-d*d*46.)*2.6+exp(-d*d*7.)*.28+.5*exp(-pow((o-.8)*17.,2.))+exp(-dot(n,n)*130.)*1.6,atom)*smoothstep(1.,.86,d); }
  gl_FragColor=vec4(col*a,1.);
}`;

const any = new BufferAttribute(new Float32Array(MOST * 4).map(Math.random), 4);
export class Cloud {
  /* recipe(i) gives one particle. `m` is the way it moves, see worlds.js */
  constructor(recipe, n, { m = 9, turn = [0, 0], sway = 0, form = 1, mini = 0 } = {}) {
    this.recipe = recipe; this.n = Math.min(MOST, Math.floor(n)); this.made = 0; this.share = 1; this.turn = turn; this.sway = sway; this.level = 0; this.want = 1;
    const g = new BufferGeometry(); this.p = new BufferAttribute(new Float32Array(this.n * 4), 4); this.c = new BufferAttribute(new Uint8Array(this.n * 4), 4, true);
    g.setAttribute('position', this.p); g.setAttribute('p', this.p); g.setAttribute('c', this.c); g.setAttribute('r', any); g.setDrawRange(0, 0);
    this.u = { ...world, form: { value: form }, scale: { value: 1 }, gain: { value: 1 }, mini: { value: mini }, focus: { value: 0 }, turn: { value: [...turn] }, M: { value: m } };
    this.points = new Points(g, new ShaderMaterial({ uniforms: this.u, vertexShader: VERTEX, fragmentShader: FRAGMENT, blending: AdditiveBlending, depthTest: false, depthWrite: false, transparent: true })); this.points.frustumCulled = false;
  }
  /* Make particles until `most` exist or the time is up. True when there is nothing left to do */
  /* Particles of a story also carry the moment at which they wake */
  told() { this.o = new BufferAttribute(new Float32Array(this.n), 1); this.points.geometry.setAttribute('o', this.o); return this; }
  grow(most, until) {
    const end = Math.min(this.n, most), from = this.made; if (from >= end) return true;
    let i = from; const P = this.p.array, C = this.c.array;
    while (i < end) { const o = this.recipe(i); if (!o) return i === from ? false : this.sent(from, i, end); const j = i * 4; if (this.o) this.o.array[i] = o[8] ?? 0; for (let k = 0; k < 4; k++) { P[j + k] = o[k]; C[j + k] = Math.max(0, Math.min(255, o[k + 4] * 255)); } if (!(++i & 127) && performance.now() > until) break; }
    return this.sent(from, i, end);
  }
  sent(from, i, end) {
    this.made = i; for (const b of [this.p, this.c]) { b.addUpdateRange(from * 4, (i - from) * 4); b.needsUpdate = true; } if (this.o) { this.o.addUpdateRange(from, i - from); this.o.needsUpdate = true; } return i >= end;
  }
  /* `level` eases to `want`: how brightly it shines */
  tick(dt, x, few) {
    this.level += (this.want - this.level) * (1 - Math.exp(-dt * 3.2)); const n = Math.floor(Math.min(this.made, this.limit ?? this.n) * few), full = Math.min(this.n, this.limit ?? this.n);
    this.points.visible = this.level > 0.004 && n > 0; this.points.geometry.setDrawRange(0, n); this.u.gain.value = this.level * this.share * Math.min(2.2, Math.pow(full / Math.max(n, 1), 0.4));
    this.u.turn.value[0] = this.turn[0] + Math.sin(world.t.value * 0.13) * this.sway + x; this.u.scale.value = this.points.matrixWorld.getMaxScaleOnAxis();
  }
  dispose() { this.points.removeFromParent(); this.points.geometry.dispose(); this.points.material.dispose(); }
}
