// The phone you leave from and the phone you arrive at. Its screen is drawn once on a canvas.
import { T } from './engine.js';
import { U } from './worlds.js';
const PI = Math.PI, TAU = PI * 2;
/** The phone in your hand: a message, waiting to be sent */
const screen = []; // kept, because every ride starts and ends with them
function draw(got) {
  const c = document.createElement('canvas'), W = c.width = 720, H = c.height = 1530, x = c.getContext('2d'); let g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0b1430'); g.addColorStop(.55, '#123a4c'); g.addColorStop(1, '#0d6f62'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  g = x.createRadialGradient(W / 2, H * .56, 20, W / 2, H * .56, 620); g.addColorStop(0, '#5dffd0aa'); g.addColorStop(.4, '#2bd4a83a'); g.addColorStop(1, '#2bd4a800'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.strokeStyle = '#8dffe0'; for (let i = 1; i < 6; i++) { x.globalAlpha = .26 / i; x.lineWidth = 4; x.beginPath(); x.arc(W / 2, H * .56, 130 + i * 74, 0, TAU); x.stroke(); } x.globalAlpha = 1;
  const pill = (a, b, w, h, r, f) => { x.fillStyle = f; x.beginPath(); x.roundRect(a, b, w, h, r); x.fill(); }; pill(W / 2 - 84, 40, 168, 46, 23, '#000');
  for (let i = 0; i < 4; i++) pill(556 + i * 20, 72 - i * 9, 13, 14 + i * 9, 4, '#fff'); x.fillStyle = '#fff'; x.font = '600 38px "Instrument Sans", sans-serif'; x.fillText('9:41', 66, 84);
  const says = (a, y, c, k, s) => { pill(a, y, 476, 156, 60, c); x.fillStyle = k; x.font = '700 78px Bricolage, sans-serif'; x.fillText(s, a + 58, y + 104); }; says(got ? 66 : 178, 300, got ? '#f6fffb' : '#4debb8', '#06251f', 'Hello, you');
  if (got) says(178, 496, '#4debb8', '#06251f', 'Hello!'); else { x.shadowColor = '#4debb8'; x.shadowBlur = 90; x.fillStyle = '#f6fffb'; x.beginPath(); x.arc(W / 2, H * .56, 128, 0, TAU); x.fill(); x.shadowBlur = 0; x.strokeStyle = '#0a6a56'; x.lineWidth = 26; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(W / 2, H * .56 + 58); x.lineTo(W / 2, H * .56 - 56); x.moveTo(W / 2 - 50, H * .56 - 8); x.lineTo(W / 2, H * .56 - 58); x.lineTo(W / 2 + 50, H * .56 - 8); x.stroke(); } pill(W / 2 - 110, H - 44, 220, 10, 5, '#ffffffa0');
  const tx = new T.CanvasTexture(c); tx.anisotropy = 8; return tx;
}
export function handset(to, got) {
  const q = new T.Group(), w = .37, h = .78, sq = (w, h, r) => { const p = new T.Shape(); p.moveTo(-w + r, -h); p.lineTo(w - r, -h); p.absarc(w - r, -h + r, r, -PI / 2, 0); p.lineTo(w, h - r); p.absarc(w - r, h - r, r, 0, PI / 2); p.lineTo(-w + r, h); p.absarc(-w + r, h - r, r, PI / 2, PI); p.lineTo(-w, -h + r); p.absarc(-w + r, -h + r, r, PI, PI * 1.5); return p; }, std = (c, o) => new T.MeshStandardMaterial({ color: c, ...o });
  const rim = new T.Mesh(new T.ExtrudeGeometry(sq(w, h, .115), { depth: .05, bevelSize: .014, bevelThickness: .014, bevelSegments: 5, curveSegments: 14 }), std(0xaab4c4, { metalness: .75, roughness: .28 })), glass = new T.Mesh(new T.ExtrudeGeometry(sq(w - .004, h - .004, .111), { depth: .004, bevelEnabled: false, curveSegments: 14 }), std(0x05070b, { roughness: .2 })); glass.position.z = .0645;
  for (const [x, y, l] of [[w + .014, .3, .2], [-w - .014, .36, .1], [-w - .014, .2, .1]]) { const b = new T.Mesh(new T.BoxGeometry(.014, l, .026), std(0x8c96a6, { metalness: .8, roughness: .3 })); b.position.set(x, y, .026); q.add(b); }
  const tx = screen[got ? 1 : 0] ||= draw(got); const a = w - .026, b = h - .026, geo = new T.ShapeGeometry(sq(a, b, .09), 14), P = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < P.count; i++) uv.setXY(i, (P.getX(i) + a) / a / 2, (P.getY(i) + b) / b / 2);
  const scr = new T.Mesh(geo, new T.ShaderMaterial({ uniforms: { ...U, m: { value: tx } }, vertexShader: 'varying vec2 u; varying vec3 v,n; void main(){ u=uv; vec4 p=modelViewMatrix*vec4(position,1.); v=normalize(-p.xyz); n=normalize(normalMatrix*normal); gl_Position=projectionMatrix*p; }',
    fragmentShader: 'uniform sampler2D m; uniform float t; varying vec2 u; varying vec3 v,n; void main(){ vec3 c=texture2D(m,u).rgb; float d=length((u-vec2(.5,.44))*vec2(.74,1.57)), k=fract(t*.32), r=exp(-pow((d-k*.8)*26.,2.))*(1.-k); c+=vec3(.45,1.,.82)*r*.34; float s=u.x+u.y*.55-1.02+v.x*1.4; c+=vec3(.7,.82,1.)*smoothstep(.16,.0,abs(s))*.055; gl_FragColor=vec4(c,1.); }' })); scr.position.z = .0705;
  q.add(rim, glass, scr); to.add(q); return q;
}

