/* Cosmic radiation. A ray arrives from far away, meets something, and breaks into a shower of particles that curl in a magnetic field,
   the way they do in a bubble chamber. It never stops and it is never the same twice. */
import { LineSegments, BufferGeometry, BufferAttribute, ShaderMaterial, AdditiveBlending } from './three.js';
import { phone } from './cloud.js';
export function makeRays(shared, on) {
  const E = phone ? 5 : 9, K = phone ? 9 : 14, S = phone ? 54 : 84, a = new Float32Array(E * K * S * 6); let o = 0;
  for (let e = 0; e < E; e++) for (let k = 0; k < K; k++) for (let i = 0; i < S; i++) for (const q of [i, i + 1]) { a[o++] = q / S; a[o++] = k; a[o++] = e; }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(a, 3));
  const rays = new LineSegments(g, new ShaderMaterial({ blending: AdditiveBlending, depthTest: false, depthWrite: false, transparent: true, uniforms: { ...shared, on }, vertexShader: `uniform float t,on; uniform vec3 b,c,d,beat; varying vec3 k3; float h(float n){ return fract(sin(n*91.7+3.1)*4375.5453); }
void main(){ float f=position.x,k=position.y,e=position.z,w=t/(5.+h(e)*5.)+h(e+9.),n=floor(w)*7.+e*131.,u=fract(w);
  vec3 v=vec3((h(n)-.5)*22.,(h(n+1.)-.35)*9.,-1.5-h(n+2.)*11.),D=normalize(vec3(h(n+3.)-.5,-.9,.5*(h(n+4.)-.5))),p; float l; vec3 tone;
  if(k<.5){ float s=u/.16; p=v-D*20.*(1.-f); l=step(f,s)*smoothstep(s-.55,s,f)*step(u,.36)*(1.-smoothstep(.14,.36,u))*2.4; tone=mix(c,vec3(1.),.7); }
  else { float m=n+k*17.,q=max(0.,(u-.15)/.85),r=smoothstep(0.,.55,q),way=6.28318*h(m),turns=(.35+2.6*h(m+1.)*h(m+1.))*6.28318,z=h(m+2.)<.5?-1.:1.,A=.5+2.6*h(m+3.); vec3 x=normalize(vec3(cos(way),sin(way),.8*(h(m+4.)-.5))+D*.7),y=normalize(cross(x,vec3(.2*(h(m+5.)-.5),.2,1.)));
    if(h(m+6.)<.3) p=v+x*f*(5.+7.*h(m+7.)); else { float g=f*turns,s=A*exp(-f*2.1); p=v+y*z*A-y*z*cos(g)*s+x*sin(g)*s; }
    l=step(f,r)*step(.0001,q)*exp(-q*3.4)*(1.-.6*f)*(.5+2.2*smoothstep(r-.07,r,f)*(1.-smoothstep(.4,.6,q))); tone=mix(mix(c,d*1.4,h(m+8.)),vec3(1.),exp(-f*9.)*.7); }
  vec4 z4=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*z4; k3=tone*l*on*(.55+.6*beat.y)*smoothstep(.5,4.,-z4.z); }`, fragmentShader: 'varying vec3 k3; void main(){ gl_FragColor=vec4(k3,1.); }' }));
  rays.frustumCulled = false; rays.renderOrder = -2; return rays;
}
