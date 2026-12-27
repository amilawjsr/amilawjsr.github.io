/* One canvas, one crowd of dots. A scene says where every dot should be; the crowd flies there.
   Each dot can also run along a path (streams) or turn around a point (galaxies). */
export const N = 21782;
const SIZE = 11; // x y size r g b a | x2 y2 speed | (spare: depth)
const VS = `#version 300 es
precision highp float;
in vec3 a0; in vec4 c0; in vec3 f0;
in vec3 a1; in vec4 c1; in vec3 f1;
in float seed;
uniform vec2 res; uniform vec3 cam; uniform float t, clock, dpr, live, swirl; uniform vec3 mouse;
out vec4 col; out float big;
vec2 run(vec3 a, vec3 f, float s){
  if (f.z > 0.) { float q = fract(clock * f.z + s * 7.31); float e = q*q*(3.-2.*q); return vec2(mix(a.x, f.x, e), mix(a.y, f.y, q)); }
  if (f.z < 0.) { float g = -clock * f.z; vec2 d = a.xy - f.xy; return f.xy + mat2(cos(g), sin(g), -sin(g), cos(g)) * d; }
  return a.xy;
}
float ends(vec3 f, float s){ if (f.z <= 0.) return 1.; float q = fract(clock * f.z + s * 7.31); return smoothstep(0., .07, q) * (1. - smoothstep(.93, 1., q)); }
void main(){
  float q = clamp((t - seed * .42) / .58, 0., 1.);
  float e = q < .5 ? 4.*q*q*q : 1. - pow(-2.*q + 2., 3.) / 2.;
  vec2 A = run(a0, f0, seed), B = run(a1, f1, seed);
  vec2 p = mix(A, B, e);
  float arc = sin(3.14159 * e) * swirl;
  vec2 d = B - A;
  p += vec2(-d.y, d.x) * arc * (.10 + .32 * seed) * (fract(seed * 91.) > .5 ? 1. : -.55);
  float z = arc * (fract(seed * 37.) * 1.5 - .25);            // towards the eye mid-flight
  p = mix(p, res * .5 + (p - res * .5) * (1. + z * .7), step(.001, arc));
  p += live * vec2(sin(clock * 1.3 + seed * 61.), cos(clock * 1.1 + seed * 97.));
  p = (p - res * .5) * cam.z + res * .5 + cam.xy;
  vec2 m = p - mouse.xy; float r = length(m);
  if (mouse.z > 0. && r < mouse.z) p += normalize(m + .001) * (mouse.z - r) * .55;
  gl_Position = vec4(p.x / res.x * 2. - 1., 1. - p.y / res.y * 2., 0., 1.);
  float s = mix(a0.z, a1.z, e) * (1. + z * 1.3) * mix(1., cam.z, .5) * 1.3;
  col = mix(c0, c1, e);
  col.a *= mix(ends(f0, seed), ends(f1, seed), e) * (.86 + .14 * sin(clock * 2. + seed * 200.));
  big = s * dpr;
  gl_PointSize = max(big * 2.6, 1.5);
}`;
const FS = `#version 300 es
precision mediump float;
in vec4 col; in float big; out vec4 o;
void main(){
  float d = length(gl_PointCoord - .5) * 2.;
  float core = 1. - smoothstep(.36, .56, d);
  float halo = pow(max(0., 1. - d), 2.2) * .5;
  float a = min(1., col.a * 1.18) * max(core, halo);
  o = vec4(col.rgb * a, a * .55);
}`;

export function makeField(canvas, calm) {
  const seed = new Float32Array(N);
  for (let i = 0; i < N; i++) seed[i] = ((i * 0.61803398875) % 1 + ((i * 7919) % 101) / 5000) % 1;
  const from = new Float32Array(N * SIZE), to = new Float32Array(N * SIZE);
  let gl = canvas.getContext('webgl2', { antialias: false, alpha: true, premultipliedAlpha: true });
  let W = 1, H = 1, dpr = 1, start = -1e9, dur = 1, swirl = 1, clock = 0, last = 0, live = .5, ready = false;
  const cam = [0, 0, 1], mouse = [0, 0, 0];
  const flat = gl ? null : canvas.getContext('2d');
  let U = {}, B = {}, vao;

  function setup() {
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); return s; };
    const p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); gl.useProgram(p);
    for (const n of ['res', 'cam', 't', 'clock', 'dpr', 'live', 'swirl', 'mouse']) U[n] = gl.getUniformLocation(p, n);
    vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    const bind = (name, data, parts, stride) => {
      const b = B[name] = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
      for (const [attr, n, off] of parts) { const l = gl.getAttribLocation(p, attr); if (l < 0) continue; gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, stride * 4, off * 4); }
    };
    bind('from', from, [['a0', 3, 0], ['c0', 4, 3], ['f0', 3, 7]], SIZE);
    bind('to', to, [['a1', 3, 0], ['c1', 4, 3], ['f1', 3, 7]], SIZE);
    bind('seed', seed, [['seed', 1, 0]], 1);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }
  if (gl) setup();
  canvas.addEventListener('webglcontextlost', e => e.preventDefault());
  canvas.addEventListener('webglcontextrestored', setup);

  const now = () => performance.now();
  const progress = () => Math.min(1, (now() - start) / dur);
  const spot = (a, i, s) => {
    const x = a[i], y = a[i + 1], v = a[i + 9];
    if (v > 0) { const q = (clock * v + s * 7.31) % 1, e = q * q * (3 - 2 * q); return [x + (a[i + 7] - x) * e, y + (a[i + 8] - y) * q]; }
    if (v < 0) { const g = -clock * v, c = Math.cos(g), n = Math.sin(g), dx = x - a[i + 7], dy = y - a[i + 8]; return [a[i + 7] + c * dx - n * dy, a[i + 8] + n * dx + c * dy]; }
    return [x, y];
  };
  /** Freeze the crowd where it is now, so a new flight can begin mid-air. */
  function freeze() {
    const t = progress();
    if (t >= 1) { from.set(to); return; }
    for (let k = 0, i = 0; k < N; k++, i += SIZE) {
      const s = seed[k], q = Math.min(1, Math.max(0, (t - s * .42) / .58));
      const e = q < .5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2;
      if (e >= 1) { for (let j = 0; j < SIZE; j++) from[i + j] = to[i + j]; continue; }
      if (e <= 0) continue;
      const A = spot(from, i, s), C = spot(to, i, s);
      const arc = Math.sin(Math.PI * e) * swirl, dx = C[0] - A[0], dy = C[1] - A[1], w = arc * (.1 + .32 * s) * ((s * 91) % 1 > .5 ? 1 : -.55);
      from[i] = A[0] + dx * e - dy * w; from[i + 1] = A[1] + dy * e + dx * w;
      for (let j = 2; j < 7; j++) from[i + j] += (to[i + j] - from[i + j]) * e;
      from[i + 7] = from[i + 8] = from[i + 9] = 0;
    }
  }

  let k = 0;
  const pen = {
    /** One dot. flow: [x2, y2, loops per second] or [cx, cy, -turns] */
    dot(x, y, size, c, a = 1, flow) {
      if (k >= N) return; const i = k++ * SIZE;
      to[i] = x; to[i + 1] = y; to[i + 2] = size; to[i + 3] = c[0]; to[i + 4] = c[1]; to[i + 5] = c[2]; to[i + 6] = a;
      if (flow) { to[i + 7] = flow[0]; to[i + 8] = flow[1]; to[i + 9] = flow[2]; } else to[i + 7] = to[i + 8] = to[i + 9] = 0;
    },
    left: () => N - k,
    rnd: (i, m = 1) => { const v = Math.sin(i * 12.9898 + m * 78.233) * 43758.5453; return v - Math.floor(v); },
  };

  function paint(draw, opt = {}) {
    freeze(); k = 0; draw(pen);
    // Whoever has no part to play becomes the sky
    const free = N - k, shown = opt.dust ?? .16;
    for (let j = 0; k < N; j++) pen.dot(pen.rnd(k, 1) * W, pen.rnd(k, 2) * H, .55 + pen.rnd(k, 3) * .7, [.62, .8, .86], j < 900 || free < 900 ? shown * pen.rnd(k, 4) * 2.2 : 0);
    if (!ready) { from.set(to); for (let j = 0; j < N * SIZE; j += SIZE) { const s = j / SIZE, g = pen.rnd(s, 9) * 6.283, r = (.2 + pen.rnd(s, 8)) * Math.max(W, H); from[j] = W / 2 + Math.cos(g) * r; from[j + 1] = H / 2 + Math.sin(g) * r; from[j + 6] = 0; from[j + 9] = 0; } ready = true; }
    dur = calm() ? 1 : opt.ms ?? 1500; swirl = opt.swirl ?? 1; live = opt.live ?? .5; start = now();
    if (gl) { gl.bindBuffer(gl.ARRAY_BUFFER, B.from); gl.bufferSubData(gl.ARRAY_BUFFER, 0, from); gl.bindBuffer(gl.ARRAY_BUFFER, B.to); gl.bufferSubData(gl.ARRAY_BUFFER, 0, to); }
  }

  function frame(ms) {
    requestAnimationFrame(frame);
    if (document.hidden) { last = ms; return; }
    const dt = Math.min(.05, (ms - last) / 1000); last = ms;
    if (!calm()) clock += dt;
    if (!ready) return;
    if (gl) {
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(U.res, W, H); gl.uniform3f(U.cam, ...cam); gl.uniform1f(U.t, progress()); gl.uniform1f(U.clock, clock);
      gl.uniform1f(U.dpr, dpr); gl.uniform1f(U.live, calm() ? 0 : live); gl.uniform1f(U.swirl, calm() ? 0 : swirl); gl.uniform3f(U.mouse, ...mouse);
      gl.drawArrays(gl.POINTS, 0, N);
    } else if (flat) { // no WebGL: every third dot, plainly drawn
      const t = progress(); flat.setTransform(dpr, 0, 0, dpr, 0, 0); flat.clearRect(0, 0, W, H);
      for (let j = 0; j < N; j += 3) {
        const i = j * SIZE, A = spot(from, i, seed[j]), C = spot(to, i, seed[j]), a = to[i + 6]; if (a < .02) continue;
        const x = ((A[0] + (C[0] - A[0]) * t) - W / 2) * cam[2] + W / 2 + cam[0], y = ((A[1] + (C[1] - A[1]) * t) - H / 2) * cam[2] + H / 2 + cam[1], s = to[i + 2] * 1.5;
        flat.globalAlpha = a; flat.fillStyle = `rgb(${to[i + 3] * 255},${to[i + 4] * 255},${to[i + 5] * 255})`; flat.fillRect(x - s / 2, y - s / 2, s, s);
      }
    }
  }
  function resize() {
    W = innerWidth; H = innerHeight; dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = W * dpr; canvas.height = H * dpr;
    if (gl) gl.viewport(0, 0, canvas.width, canvas.height);
  }
  resize(); requestAnimationFrame(frame);
  return { paint, resize, cam, mouse, settled: () => progress() >= 1 };
}
