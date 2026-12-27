/* The journey through the ring: light, camera, travel, and the chamber that opens for every piece of work. */
import * as T from './three.js';
import { V, TAU, Build, clock, lineSize, tile, box, extrude, hoop, curve, CYAN, AMBER, ICE, GOLD, MINT, VIOLET } from './kit.js';
import { R, LONG, fogs, makeRing, plaza, craft } from './ring.js';
import { construct } from './places.js';

export const calm = matchMedia('(prefers-reduced-motion: reduce)');
const { min, max, sin, cos, tan, PI, abs, round, floor, hypot } = Math;
const ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2), soft = (a, b, v) => { const k = min(1, max(0, (v - a) / (b - a))); return k * k * (3 - 2 * k); };
const seeded = (n) => () => { n = (n * 1664525 + 1013904223) >>> 0; return n / 4294967296; };
const SKY = 104; // how high above a plaza its chambers open

const FINISH = {
  uniforms: { tDiffuse: { value: null }, uTime: clock, uSpeed: { value: 0 }, uDim: { value: 1 }, uAspect: { value: 1 } },
  vertexShader: 'varying vec2 q; void main(){ q=uv; gl_Position=vec4(position.xy,0.,1.); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uTime,uSpeed,uDim,uAspect; varying vec2 q;
vec3 film(vec3 x){ x*=.92; return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
void main(){ vec2 d=q-.5; float r=dot(d,d); vec3 c; if(uSpeed>.01){ c=vec3(0.); float w=0.; for(int i=0;i<9;i++){ float k=float(i)/8., s=1.-k*uSpeed*.16*smoothstep(0.,.25,r); vec2 p=.5+d*s; float a=1.-k*.6; c+=vec3(texture2D(tDiffuse,.5+d*s*(1.+uSpeed*.012)).r,texture2D(tDiffuse,p).g,texture2D(tDiffuse,.5+d*s*(1.-uSpeed*.012)).b)*a; w+=a; } c/=w; } else { vec2 o=d*r*.006; c=vec3(texture2D(tDiffuse,q+o).r,texture2D(tDiffuse,q).g,texture2D(tDiffuse,q-o).b); }
 c=film(c*uDim)*(1.-.62*smoothstep(.12,.62,r)); c=mix(c*12.92,1.055*pow(max(c,vec3(.0031308)),vec3(1./2.4))-.055,step(.0031308,c)); c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233))+fract(uTime))*43758.5453)-.5)/160.; gl_FragColor=vec4(c,1.); }` };

export function startWorld(canvas, { stations, items, first, intro, follow }) {
  const lite = matchMedia('(pointer: coarse)').matches || (navigator.hardwareConcurrency ?? 8) < 5, N = stations.length, STEP = TAU / N, full = document.documentElement.dataset.full;
  const gl = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); gl.toneMapping = T.NoToneMapping; gl.outputColorSpace = T.LinearSRGBColorSpace; gl.setClearColor(0x010309);
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(46, 1, 0.5, 9000); scene.fog = new T.FogExp2(0x010308, 0.0019);

  /* ---------- Light ---------- */
  { // a studio of soft panels, reflected in every metal surface
    const s = new T.Scene(), add = (x, y, z, w, h, c, k) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
    s.add(new T.Mesh(new T.SphereGeometry(60, 24, 16), new T.MeshBasicMaterial({ color: '#0a1626', side: T.BackSide }))); add(0, 30, 6, 30, 16, '#cfe4ff', 3.4); add(-32, 8, 14, 6, 34, '#6fc4ff', 6); add(32, 10, 8, 5, 34, '#ffb27a', 5); add(0, 4, 40, 44, 3, '#a8d8ff', 3); add(0, -30, 0, 50, 50, '#06243a', 1.5); add(12, 16, -34, 18, 5, '#8ab8ff', 3);
    const p = new T.PMREMGenerator(gl); scene.environment = p.fromScene(s, 0.03).texture; scene.environmentIntensity = 0.95; p.dispose();
  }
  const rig = new T.Group(), key = new T.DirectionalLight('#ffe8cf', 2.4), rim = new T.DirectionalLight('#58b8ff', 1.7); key.position.set(-30, 60, 50); rim.position.set(40, 20, -50); rig.add(key, key.target, rim, rim.target); scene.add(rig);

  const ring = makeRing(N, lite, seeded(77)); scene.add(ring.g);
  const guide = craft(CYAN); guide.visible = false; scene.add(guide);

  /* ---------- Frames: every place has its own up, down and forward ---------- */
  const frame = (a) => { const g = new T.Group(), inner = new T.Group(); g.rotation.x = a; inner.position.y = -R; g.add(inner); scene.add(g); return { g, inner }; };
  const places = [], copy = [];
  function raise(i) { // builds the plaza, its construct and its tiles, once
    if (places[i]) return places[i];
    const s = stations[i], f = frame(i * STEP), b = construct(s.id), p = (places[i] = { ...f, ticks: b.ticks, tiles: [] }); f.inner.add(plaza(), b.g); p.model = b.g;
    (s.items ?? []).forEach((id) => { const t = tile(items[id].g, s.id === 'arena' ? [CYAN, AMBER, VIOLET][p.tiles.length % 3] : CYAN, 5.2); f.inner.add(t.g); p.tiles.push({ id, word: items[id].word, g: t.g, size: 5.2, lift: 0 }); });
    seat(p); return p;
  }
  /* Tiles stand in a gentle arc in front of the construct, or on steps when the screen is tall */
  function seat(p) {
    const n = p.tiles.length, tall = view.tall, per = tall ? 3 : n; p.tiles.forEach((t, i) => { const r = floor(i / per), inRow = min(per, n - r * per), c = (i % per) - (inRow - 1) / 2; t.home = tall ? V(c * 8.9, 5.4 + (Math.ceil(n / per) - 1 - r) * 4.6, 42 - (Math.ceil(n / per) - 1 - r) * 10) : V(c * min(8, (58 / n) * min(1, view.w / view.h / 1.62)), 3.3, 27.5 - (c * 6) ** 2 / 120); t.g.rotation.set(tall ? -0.3 : -0.14, tall ? 0 : -c * 0.055, 0); });
  }
  /* The reflection beneath the glass */
  let mirror = null; const mirrored = new T.Group();
  function reflect(i) {
    if (mirror?.i === i || quality.low) return; mirrored.removeFromParent(); mirrored.clear(); const p = places[i], twin = p.model.clone(true), pairs = [], walk = (a, b) => { pairs.push([a, b]); if (a.isInstancedMesh) b.instanceMatrix = a.instanceMatrix; a.children.forEach((c, k) => walk(c, b.children[k])); }; walk(p.model, twin);
    mirrored.scale.y = -1; mirrored.add(twin); p.inner.add(mirrored); mirror = { i, pairs };
  }

  /* ---------- Chambers: the machine inside one piece of work ---------- */
  let room = null;
  function open(i, id) {
    if (room?.id === id && room.tall === view.tall) return room; shut();
    const it = items[id], p = raise(i), b = new Build(), nodes = [], g = new T.Group(); g.position.set(0, SKY, 0); p.inner.add(g); const tall = view.tall;
    let w, h;
    if (it.flow) {
      const S = it.flow.length, most = max(...it.flow.map((s) => s.length)), size = tall ? 6 : 6.4, dx = tall ? 14 : 11.4, dy = tall ? 10.3 : 9.8, C = [CYAN, MINT, VIOLET, CYAN, AMBER, GOLD], at = (s, k, n) => (tall ? V((k - (n - 1) / 2) * dx, ((S - 1) / 2 - s) * dy, 0) : V((s - (S - 1) / 2) * dx, ((n - 1) / 2 - k) * dy, -abs(s - (S - 1) / 2) * -0.6));
      w = tall ? (most - 1) * dx + size : (S - 1) * dx + size; h = tall ? (S - 1) * dy + size : (most - 1) * dy + size;
      it.flow.forEach((stage, s) => stage.forEach((n, k) => { const c = s === S - 1 ? GOLD : C[s % 4], t = tile(n.g, c, size); g.add(t.g); nodes.push({ word: n.word, g: t.g, size, home: at(s, k, stage.length), s, lift: 0 }); if (s) it.flow[s - 1].forEach((_, j) => { const A = at(s - 1, j, it.flow[s - 1].length), B = nodes.at(-1).home, e = size * 0.52; const a = tall ? [A.x, A.y - e - 1.6, A.z] : [A.x + e, A.y, A.z], z = tall ? [B.x, B.y + e, B.z] : [B.x - e, B.y, B.z], m = tall ? [[A.x, (A.y - 1.6 + B.y) / 2 + 0.4, 0.4], [B.x, (A.y - 1.6 + B.y) / 2 - 0.4, 0.4]] : [[(A.x + B.x) / 2 - 0.5, A.y, A.z + 0.4], [(A.x + B.x) / 2 + 0.5, B.y, B.z + 0.4]]; b.pipe(curve([a, ...m, z]), c, { r: 0.17, speed: 1.3 }); }); }));
    } else {
      w = 24; h = 24; const c = [CYAN, AMBER, VIOLET][stations[i].items.indexOf(id) % 3];
      b.put(hoop(11.4, 1.1, 1.8, 110), { mat: 'plate', edge: c, ek: 1.2, turn: 40, w: 1.8 }).glow(hoop(10, 0.2, 1, 110), c, 2.8).put(extrude([[-9, 0], [9, 0], [6.5, 2.4], [-6.5, 2.4]], 5, 0.2), { p: [0, -13.4, 0], edge: c, ek: 0.9 });
      b.part((o) => { for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; o.put(box(1.6, 0.5, 0.7), { p: [cos(a) * 13.2, sin(a) * 13.2, 0], r: [0, 0, a + PI / 2], mat: 'plate', edge: k % 3 ? ICE : c, ek: k % 3 ? 0.6 : 2 }); } }, (q, t) => { q.rotation.z = t * 0.12; });
      const t = tile(it.g, c, 11); g.add(t.g); nodes.push({ g: t.g, size: 11, home: V(), lift: 0, s: 0, sway: true });
    }
    g.add(b.done().g); return (room = { id, i, g, nodes, ticks: b.ticks, w, h, tall, born: clock.value });
  }
  function shut() { if (!room) return; room.g.traverse((o) => { if (o.geometry && !o.isInstancedMesh) o.geometry.dispose(); }); room.g.removeFromParent(); room = null; }

  /* ---------- Camera ---------- */
  const view = { w: 1, h: 1, tall: innerWidth / innerHeight < 0.85 }, pose = { a: 0, p: V(), t: V(), fov: 46, x: 0, y: 0 }, hand = { x: 0, y: 0, sx: 0, sy: 0, yaw: 0, tilt: 0, syaw: 0, stilt: 0 };
  function shot({ s, item }) {
    const tall = view.tall, W = view.w, H = view.h, o = stations[s];
    if (!item) return tall ? { a: s * STEP, p: V(o.items ? 0.6 : 3, o.items ? 34 : 24, o.items ? 86 : 76), t: V(0, o.items ? 7 : 12, 0), fov: 58, x: 0, y: 0 } : { a: s * STEP, p: V(o.side ?? 5, o.items ? 21 : 17, o.near ?? (o.items ? 70 : 64)), t: V(0, o.items ? 8.6 : o.near ? 8 : 13, 0), fov: 46, x: W * (o.items ? 0.05 : 0.1), y: o.items ? (H < 520 ? -34 : -8) : 0 };
    // a chamber fits into the free part of the screen, beside the words or below them
    const size0 = max(34, W * 0.042), r = open(s, item), fov = tall ? 50 : 42, k = tan((fov * PI) / 360), low = H < 520, top = low ? 58 : 64, wraps = (items[item].line.length * 8.8 > W - 40 ? 24 : 0) + (items[item].word.length * size0 * 0.62 > W - 40 ? size0 : 0), foot = H - (low ? 62 : 92), size = min(64, max(34, W * 0.042));
    const rooms = tall ? [[14, (H < 700 ? 240 : 256) + wraps, W - 14, H - (H < 700 ? 78 : 96)]] : [[max(W * 0.4, 330, W * 0.04 + items[item].word.length * size * 0.64 + 24), top, W - 24, foot], [W * 0.05, low ? 9999 : 84 + 30 + size + 104, W * 0.95, foot]];
    const fits = rooms.filter(([, y0, , y1]) => y1 - y0 > 90).map(([x0, y0, x1, y1]) => ({ d: max(((r.h + 1.6) * H) / (y1 - y0), ((r.w + 1.5) * W) / ((x1 - x0) * (W / H))) / (2 * k), x: (x0 + x1 - W) / 2, y: (y0 + y1 - H) / 2 - (0.8 * H) / 90 })), best = fits.sort((a, b) => a.d - b.d)[0], d = max(best.d + 1.5, 20);
    return { a: s * STEP, p: V(tall ? 2 : d * 0.1, SKY + d * 0.07, d), t: V(0, SKY, 0), fov, x: best.x, y: best.y };
  }
  const look = new T.Matrix4(), turn = new T.Matrix4(), eye = V(), aim = V(), up = V(), q1 = new T.Quaternion(), space = { on: 0, from: view.tall ? V(-1500, 640, 1500) : V(-960, 400, 960), q: new T.Quaternion() };
  space.q.setFromRotationMatrix(look.lookAt(space.from, view.tall ? V(0, 60, 0) : V(-190, 10, -190), V(0, 1, 0)));
  function aimCamera(t) {
    const k = 1 - space.on, yaw = (hand.syaw + hand.sx * -0.07) * k, tilt = (hand.stilt + hand.sy * 0.035) * k; eye.copy(pose.p).sub(pose.t); const flat = hypot(eye.x, eye.z), d = eye.length(), a0 = Math.atan2(eye.x, eye.z) + yaw + (calm.matches ? 0 : 0.018 * sin(t * 0.23)), e0 = min(1.2, max(-0.12, Math.atan2(eye.y, flat) + tilt + (calm.matches ? 0 : 0.008 * sin(t * 0.31))));
    eye.set(sin(a0) * cos(e0) * d, sin(e0) * d, cos(a0) * cos(e0) * d).add(pose.t); aim.copy(pose.t); turn.makeRotationX(pose.a); eye.y -= R; aim.y -= R; eye.applyMatrix4(turn); aim.applyMatrix4(turn); up.set(0, 1, 0).applyMatrix4(turn);
    cam.quaternion.setFromRotationMatrix(look.lookAt(eye, aim, up)); cam.position.copy(eye);
    if (space.on > 0) { const w = 1 - space.on, m = V(-560, -150, 420), a = space.from.clone().lerp(m, w), b = m.lerp(eye, w); q1.copy(cam.quaternion); cam.position.copy(a.lerp(b, w)); cam.quaternion.copy(space.q).slerp(q1, soft(0, 1, w)); if (space.on === 1) cam.position.applyAxisAngle(V(0, 1, 0), 0.05 * sin(t * 0.12)); }
    fogs.value = scene.fog.density = 0.0019 * (1 - space.on) ** 2; rig.rotation.x = pose.a; scene.environmentRotation.x = pose.a; ring.sky.position.copy(cam.position);
    const fov = pose.fov + kick * 26; cam.fov = fov; cam.setViewOffset(view.w, view.h, -pose.x * (1 - space.on), -pose.y * (1 - space.on), view.w, view.h); cam.updateMatrixWorld();
  }

  /* ---------- Travel ---------- */
  let now = { ...first }, trip = null, kick = 0;
  const put = (o) => { pose.a = o.a; pose.p.copy(o.p); pose.t.copy(o.t); pose.fov = o.fov; pose.x = o.x; pose.y = o.y; };
  function go(to, instant) {
    raise(to.s); const from = { a: pose.a, p: pose.p.clone(), t: pose.t.clone(), fov: pose.fov, x: pose.x, y: pose.y }, end = shot(to); if (!to.item && !calm.matches) reflect(to.s);
    let d = (end.a - from.a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; const steps = abs(d) / STEP; now = { ...to }; hand.yaw = hand.tilt = 0; busy.hover = -1; trip?.done(false);
    if (instant || calm.matches) { put(end); trip = null; tidy(); return Promise.resolve(true); }
    return new Promise((done) => { trip = { k: 0, from, end: { ...end, a: from.a + d }, d, steps, time: space.on > 0 ? 5.4 : steps > 0.5 ? 2.7 + steps * 0.42 : 1.7, done, enter: space.on > 0 }; });
  }
  function tidy() { if (!now.item) shut(); if (!quality.low) reflect(now.s); mirrored.visible = !now.item; }
  function travel(dt) {
    if (!trip) { kick *= Math.exp(-dt * 5); return; }
    trip.k = min(1, trip.k + dt / trip.time); const { from, end, k, steps, d } = trip, e = ease(k), far = steps > 0.5;
    if (trip.enter) { space.on = 1 - soft(0, 1, k); put(end); kick = 0.35 * sin(k * PI) ** 2; }
    else { pose.a = from.a + d * e; const rise = far ? soft(0, 0.2, k) * soft(1, 0.72, k) : 0; pose.p.lerpVectors(from.p, end.p, e); pose.t.lerpVectors(from.t, end.t, e); pose.p.y += rise * (38 + steps * 10); pose.t.y += rise * (22 + steps * 4); pose.p.x += rise * 6; for (const n of ['fov', 'x', 'y']) pose[n] = from[n] + (end[n] - from[n]) * e; kick = far ? min(1, (1 - abs(2 * k - 1)) ** 1.6 * 1.25) * min(1, 0.6 + steps * 0.2) : 0.12 * sin(k * PI); }
    { // the guide flies ahead
      const show = far && !trip.enter, w = ring.wall; guide.visible = show && k > 0.06; w.uA.value = show ? soft(0.05, 0.25, k) * soft(1, 0.9, k) : 0;
      if (show) { const dir = Math.sign(d), s = (from.a + d * ease(min(1, k * 1.12)) + dir * (0.16 + 0.1 * k)) * R, a = s / R; guide.position.set(7.4, -(R - 9) * cos(a), -(R - 9) * sin(a)); guide.rotation.set(a, 0, 0); guide.rotation.x = a; guide.children[0] && (guide.scale.z = dir); w.uHead.value = ((s / LONG) % 1 + 1) % 1; w.uDir.value = dir; }
    }
    if (k === 1) { const t = trip; trip = null; space.on = 0; guide.visible = false; ring.wall.uA.value = 0; tidy(); t.done(true); }
  }

  /* ---------- Names beside things ---------- */
  const busy = { hover: -1 }, P = V(), shown = [];
  function tell(t, dt) {
    const arrived = !trip || trip.k > 0.82, list = now.item ? room?.nodes ?? [] : places[now.s]?.tiles ?? []; shown.length = 0;
    const each = (nodes, live) => nodes.forEach((n, i) => { const on = live && busy.hover === i, go = n.s === undefined ? 1 : soft(0, 0.6, t - room.born - 0.5 - n.s * 0.16); n.lift += ((on ? 1 : 0) - n.lift) * min(1, dt * 10); n.g.position.copy(n.home); n.g.position.y += n.lift * 0.7 + (calm.matches ? 0 : 0.12 * sin(t * 1.1 + i * 0.9)); n.g.position.z += n.lift * 1.6; n.g.scale.setScalar(max(0.001, (1 + n.lift * 0.1) * go)); if (n.sway) n.g.rotation.y = 0.5 * sin(t * 0.6); });
    places.forEach((p, i) => each(p.tiles, i === now.s && !now.item)); if (room) each(room.nodes, !!now.item);
    if (arrived && space.on === 0) list.forEach((n, i) => { n.g.getWorldPosition(P); const d = P.distanceTo(cam.position), px = (n.size * view.h) / (2 * d * tan((cam.fov * PI) / 360)); P.project(cam); shown.push({ i, x: (P.x * 0.5 + 0.5) * view.w, y: (-P.y * 0.5 + 0.5) * view.h, r: px / 2, on: P.z < 1 }); });
    follow?.(shown, arrived && space.on === 0);
  }

  /* ---------- Picture ---------- */
  const quality = { low: false, scale: min(devicePixelRatio || 1, lite ? 1.75 : 2), slow: 0, n: 0, sum: 0 };
  const target = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4 }), film = new T.EffectComposer(gl, target), bloom = new T.UnrealBloomPass(new T.Vector2(4, 4), 0.42, 0.5, 0.86), finish = new T.ShaderPass(FINISH);
  film.addPass(new T.RenderPass(scene, cam)); film.addPass(bloom); film.addPass(finish);
  function size() {
    view.w = canvas.clientWidth || innerWidth; view.h = canvas.clientHeight || innerHeight; view.tall = view.w / view.h < 0.85; cam.aspect = view.w / view.h; gl.setPixelRatio(quality.scale); gl.setSize(view.w, view.h, false); film.setPixelRatio(quality.scale); film.setSize(view.w, view.h); lineSize(view.w, view.h, view.h < 500 ? 0.75 : 1);
    places.forEach((p) => p && seat(p)); if (!trip) put(shot(now));
  }
  function pace(ms) { // a slow device gets fewer pixels first, then no reflection
    if (full || document.hidden || ms > 400) return; quality.sum += ms; if (++quality.n < 45) return; const mean = quality.sum / quality.n; quality.sum = quality.n = 0; if (mean < 26 || trip) return;
    if (quality.scale > 0.8) { quality.scale = max(0.75, quality.scale * 0.82); size(); } else if (!quality.low) { quality.low = true; mirrored.removeFromParent(); mirror = null; bloom.enabled = mean < 45; }
  }
  let last = 0, alive = true, dim = 0, dead = false;
  function draw(ms) {
    if (!alive) return; requestAnimationFrame(draw); if (document.hidden || dead) return; const real = ms - last, dt = min(0.05, real / 1000 || 0.016); last = ms; if (!calm.matches || clock.value < 2) clock.value += dt; const t = clock.value; pace(real);
    const f = 1 - Math.exp(-dt * 4); hand.sx += (hand.x - hand.sx) * f; hand.sy += (hand.y - hand.sy) * f; hand.syaw += (hand.yaw - hand.syaw) * f * 1.6; hand.stilt += (hand.tilt - hand.stilt) * f * 1.6;
    travel(dt); aimCamera(t); const here = pose.a / STEP; places.forEach((p, i) => { if (!p) return; let d = abs((((here - i) % N) + N) % N); d = min(d, N - d); p.g.visible = space.on > 0.3 ? i === now.s : d < 2.2; if (d < 0.75) p.ticks.forEach((k) => k(t, dt)); }); if (room) { room.ticks.forEach((k) => k(t, dt)); room.g.visible = true; } ring.ticks.forEach((k) => k(t));
    if (mirror && mirrored.visible && !now.item) for (const [a, b] of mirror.pairs) { b.position.copy(a.position); b.quaternion.copy(a.quaternion); b.scale.copy(a.scale); b.visible = a.visible; }
    scene.updateMatrixWorld(); tell(t, dt); dim += (1 - dim) * min(1, dt * 1.6); finish.uniforms.uDim.value = dim; finish.uniforms.uSpeed.value = kick; film.render(dt);
  }
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); dead = true; }); canvas.addEventListener('webglcontextrestored', () => { dead = false; });

  raise(first.s); if (first.item) open(first.s, first.item); space.on = intro ? 1 : 0; size(); put(shot(now)); if (!first.item) reflect(first.s); addEventListener('resize', size);
  let k = 0; const more = () => { if (k++ < N) { raise((first.s + k) % N); setTimeout(more, 90); } }; setTimeout(more, intro ? 700 : 1500);
  requestAnimationFrame((ms) => { last = ms; draw(ms); });

  return {
    go, get at() { return now; }, get moving() { return !!trip; }, hover(i) { busy.hover = i; },
    point(e) { hand.x = (e.clientX / innerWidth) * 2 - 1; hand.y = (e.clientY / innerHeight) * 2 - 1; },
    drag(dx, dy) { hand.yaw = max(-1.1, min(1.1, hand.yaw - dx * 0.0052)); hand.tilt = max(-0.22, min(0.62, hand.tilt + dy * 0.004)); },
    enter: () => go({ ...now }), info: () => ({ scale: quality.scale, low: quality.low, places: places.filter(Boolean).length }),
  };
}
