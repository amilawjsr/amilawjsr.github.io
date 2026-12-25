/* The architecture model: five layers drawn as points and lines in plain WebGL.
   Scroll position decides how far the layers separate and which one is in focus. */
const VERT = `
precision highp float;
attribute vec3 p; attribute vec2 c; attribute vec3 m; // position, spin centre, (layer, seed, spin)
uniform float t, enter, open, focus, aspect, dpr, zoom; uniform mediump float line; uniform vec2 rot, off;
varying float a; varying float hot;
void main(){
  float L=m.x, s=fract(m.y); hot=step(1.,m.y);
  vec3 q=p; float gap=mix(.76,1.5,open);
  float near=1.-clamp(abs(L-focus),0.,1.);
  float vis=mix(1.,mix(.1,1.,near),open);
  if(L<-.5){ // signals travelling through every layer
    float k=fract(s+t*.09*(1.+c.y));
    q.y=mix(-2.3,2.3,k)*gap; vis=smoothstep(0.,.12,k)*smoothstep(1.,.88,k)*mix(1.,.45,open);
  } else {
    float w=t*m.z; vec2 d=q.xz-c; q.xz=c+mat2(cos(w),-sin(w),sin(w),cos(w))*d;
    if(L>3.5) q.y+=.07*sin(q.x*4.+t*.9)+.05*sin(q.z*5.-t*.7);
    else if(L>2.5) q.y*=.62+.38*sin(t*.8+s*6.283);
    else if(L>1.5) q.y+=.05*sin(t*.9+s*6.283);
    q.y+=(2.-L)*gap;
  }
  float e=clamp(enter*1.7-s*.7,0.,1.); e=1.-pow(1.-e,4.);
  q+=(1.-e)*vec3(sin(s*91.)*2.6,2.2+sin(s*47.)*2.,cos(s*73.)*2.6);
  q.y-=open*(2.-focus)*gap;
  float cy=cos(rot.x),sy=sin(rot.x),cx=cos(rot.y),sx=sin(rot.y);
  q.xz=mat2(cy,-sy,sy,cy)*q.xz; q.yz=mat2(cx,sx,-sx,cx)*q.yz;
  float z=7.-q.z; vec2 v=q.xy*zoom*7./z;
  gl_Position=vec4(vec2(v.x/aspect,v.y)+off,0.,1.);
  gl_PointSize=(2.1+hot*1.6+open*near*.7)*dpr*7./z;
  a=vis*e*(line>1.5?.34:mix(.95,.42,line))*clamp(1.35-(z-5.5)*.24,.35,1.);
}`;
const FRAG = `
precision mediump float; uniform vec3 ink, accent, sea; uniform float line; varying float a; varying float hot;
void main(){ float k=1.; if(line<.5){ float r=length(gl_PointCoord-.5); k=smoothstep(.5,.36,r); } 
  if(line>1.5) gl_FragColor=vec4(mix(sea,ink,.07),1.)*min(1.,a*2.6); else gl_FragColor=vec4(mix(ink,accent,hot),1.)*(a*k); }`;

const NAV = 60;
function rng(seed) { return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646; }

function geometry(dense) {
  const r = rng(77), B = Array.from({ length: 6 }, () => [[], [], []]), TAU = Math.PI * 2;
  const pt = (x, y, z, L, s = r(), spin = 0, cx = 0, cz = 0) => B[L][2].push(x, y, z, cx, cz, L, s, spin);
  const ln = (a, b, L, s1 = r(), s2 = s1, spin = 0) => { B[L][1].push(...a, 0, 0, L, s1, spin, ...b, 0, 0, L, s2, spin); };
  const step = dense ? 1 : 1.5;
  for (let L = 0; L < 5; L++) { // plate outline
    const e = 1.12, y = L === 3 || L === 1 ? -0.16 : 0, k = [[-e, y, -e], [e, y, -e], [e, y, e], [-e, y, e]];
    k.forEach((v, i) => ln(v, k[(i + 1) % 4], L, 0.2));
    for (const i of L === 4 ? [] : [0, 1, 2, 0, 2, 3]) B[L][0].push(...k[i], 0, 0, L, 0.2, 0);
  }
  // Governance: slow rings of checks around a centre
  [0.22, 0.46, 0.7, 0.94].forEach((R, i) => {
    const n = Math.round((60 + i * 74) / step), spin = (i % 2 ? -1 : 1) * (0.16 - i * 0.025);
    for (let k = 0; k < n; k++) { const g = (k / n) * TAU; if (i && (k / n * (3 + i)) % 1 > 0.86) continue; pt(Math.cos(g) * R, 0, Math.sin(g) * R, 0, r() + (k % Math.round(n / (2 + i)) < 2 ? 1 : 0), spin); }
  });
  // Agents: one orchestrator and four workers
  const ag = [[0, 0, 0.3], [0.68, 0.68, 0.2], [-0.68, 0.68, 0.2], [0.68, -0.68, 0.2], [-0.68, -0.68, 0.2]];
  ag.forEach(([x, z, R], i) => {
    const n = Math.round((i ? 190 : 330) / step);
    for (let k = 0; k < n; k++) { const h = 1 - (2 * (k + 0.5)) / n, q = Math.sqrt(1 - h * h), g = k * 2.39996; pt(x + Math.cos(g) * q * R, h * R, z + Math.sin(g) * q * R, 1, r() + (!i && k % 9 === 0 ? 1 : 0), i ? 0.5 : -0.3, x, z); }
    if (i) for (let j = -1; j < 2; j++) ln([j * 0.03, 0, j * 0.03], [x + j * 0.03, 0, z - j * 0.03], 1, 0.5);
  });
  // Context: a knowledge graph
  const nodes = [];
  while (nodes.length < (dense ? 92 : 64)) { const v = [(r() - 0.5) * 2.1, (r() - 0.5) * 0.36, (r() - 0.5) * 2.1]; if (nodes.every((o) => Math.hypot(o[0] - v[0], o[2] - v[2]) > 0.13)) nodes.push([...v, r()]); }
  nodes.forEach((v, i) => {
    const hub = i % 11 === 0, n = hub ? 26 : 7;
    for (let k = 0; k < n; k++) { const R = hub ? 0.055 : 0.02; pt(v[0] + (r() - 0.5) * R * 2, v[1] + (r() - 0.5) * R * 2, v[2] + (r() - 0.5) * R * 2, 2, v[3] + (hub ? 1 : 0)); }
    nodes.map((o, j) => [Math.hypot(o[0] - v[0], o[2] - v[2]), j]).sort((a, b) => a[0] - b[0]).slice(1, hub ? 8 : 3).forEach(([, j]) => ln(v.slice(0, 3), nodes[j].slice(0, 3), 2, v[3], nodes[j][3]));
  });
  // Platform: workloads as columns on a grid
  const G = dense ? 7 : 6;
  for (let i = 0; i < G; i++) for (let j = 0; j < G; j++) {
    const x = (i / (G - 1) - 0.5) * 1.84, z = (j / (G - 1) - 0.5) * 1.84, h = 0.1 + Math.pow(r(), 2.4) * 0.5, w = 0.085, s = r(), hot = r() > 0.9 ? 1 : 0;
    const c = [[-w, -w], [w, -w], [w, w], [-w, w]].map(([dx, dz]) => [x + dx, z + dz]);
    c.forEach(([cx, cz], q) => {
      const [nx, nz] = c[(q + 1) % 4];
      ln([cx, 0, cz], [cx, h, cz], 3, s + hot); ln([cx, h, cz], [nx, h, nz], 3, s + hot); pt(cx, h, cz, 3, s + hot);
    });
  }
  // Network: a mesh that carries everything
  const M = dense ? 30 : 22, at = (i, j) => [(i / (M - 1) - 0.5) * 2.2, 0, (j / (M - 1) - 0.5) * 2.2];
  for (let i = 0; i < M; i++) for (let j = 0; j < M; j++) {
    pt(...at(i, j), 4, r() + (r() > 0.975 ? 1 : 0));
    if (i < M - 1 && j % 2 === 0) ln(at(i, j), at(i + 1, j), 4, 0.3); if (j < M - 1 && i % 2 === 0) ln(at(i, j), at(i, j + 1), 4, 0.3);
  }
  for (let k = 0; k < 12; k++) { const x = (r() - 0.5) * 1.7, z = (r() - 0.5) * 1.7, s = r(), v = r(); for (let n = 0; n < 16; n++) B[5][2].push(x, 0, z, 0, v, -1, ((s + n * 0.006) % 1) * 0.999 + 1, 0); }
  // One buffer: every layer keeps its plate, lines and points together so layers can be painted bottom to top
  const data = [], parts = B.map((kinds) => kinds.map((d) => { const at = data.length / 8; for (const v of d) data.push(v); return [at, d.length / 8]; }));
  return { data: new Float32Array(data), parts };
}

export function startStack(stage, canvas, tags) {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'low-power' });
  if (!gl) return false;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const dense = innerWidth > 800;
  let u, geo;
  function setup() {
    const prog = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return false; }
      gl.attachShader(prog, s);
    }
    ['p', 'c', 'm'].forEach((n, i) => gl.bindAttribLocation(prog, i, n));
    gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(prog)); return false; }
    gl.useProgram(prog);
    u = Object.fromEntries(['t', 'enter', 'open', 'focus', 'aspect', 'dpr', 'line', 'zoom', 'rot', 'off', 'ink', 'accent', 'sea'].map((n) => [n, gl.getUniformLocation(prog, n)]));
    geo ??= geometry(dense);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, geo.data, gl.STATIC_DRAW);
    [[3, 0], [2, 12], [3, 20]].forEach(([n, at], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 32, at); });
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    return true;
  }
  if (!setup()) return false;

  let W = 1, H = 1, dpr = 1, tops = [], room = [1, 1], raf = 0, seen = true, t = 0, last = 0, enter = still.matches ? 1 : 0;
  let open = 0, focus = 0, px = 0, py = 0, mx = 0, my = 0, first = true;
  const labels = [...tags.children], layers = [...stage.querySelectorAll('.layer')];
  const rgb = (v) => { const h = getComputedStyle(document.documentElement).getPropertyValue(v).trim().slice(1); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255); };
  const colours = () => { gl.uniform3fv(u.ink, rgb('--glow')); gl.uniform3fv(u.accent, rgb('--hot')); gl.uniform3fv(u.sea, rgb('--sea')); };
  function size() {
    W = canvas.clientWidth; H = canvas.clientHeight; dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = W * dpr; canvas.height = H * dpr; gl.viewport(0, 0, canvas.width, canvas.height);
    tops = layers.map((l) => l.offsetTop);
    const free = (y) => Math.max(0.3, ((y - NAV - 20) / H) * 2);
    room = [free(stage.querySelector('h1').offsetTop), free(Math.min(...layers.map((l) => l.firstElementChild.offsetTop)))];
  }
  const ease = (x) => { x = Math.min(1, Math.max(0, (x - 0.2) / 0.6)); return x * x * (3 - 2 * x); };
  function target() {
    const y = scrollY - stage.offsetTop;
    if (y <= tops[0]) return [ease(y / tops[0]), 0];
    let i = 0; while (i < tops.length - 1 && y >= tops[i + 1]) i++;
    return [1, i === tops.length - 1 ? i : i + ease((y - tops[i]) / (tops[i + 1] - tops[i]))];
  }
  function draw(now) {
    raf = 0;
    const dt = Math.min(50, now - last || 16); last = now;
    if (!still.matches) { t += dt / 1000; enter = Math.min(1, enter + dt / 1900); }
    const [o, f] = target(), k = first || still.matches ? 1 : 1 - Math.exp(-dt / 90); first = false;
    open += (o - open) * k; focus += (f - focus) * k; px += (mx - px) * k * 0.4; py += (my - py) * k * 0.4;
    const aspect = W / H, wide = W > 860 || aspect > 1.3;
    const rot = [0.72 + Math.sin(t * 0.12) * 0.22 + px * 0.25 + focus * 0.22, 0.5 + py * 0.1 + open * 0.12];
    const mix = (a, b) => a + (b - a) * open;
    // On phones the model fits the free space above the words
    const zoom = wide ? mix(Math.min(0.345, (W * 0.315 - 120) / (H * 0.88)), 0.47 * Math.min(1, aspect / 1.6)) : mix(Math.min(room[0] / 4.3, aspect * 0.56), Math.min(room[1] / 2.1, aspect * 0.6));
    const off = wide ? [0.37, -0.04] : [0, mix(1 - NAV / H * 2 - room[0] / 2, 1 - NAV / H * 2 - room[1] / 2)];
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    for (const [n, v] of Object.entries({ t, enter, open, focus, aspect, dpr: dpr * Math.min(1, Math.max(0.5, (zoom * H) / 200)), zoom })) gl.uniform1f(u[n], v);
    gl.uniform2fv(u.rot, rot); gl.uniform2fv(u.off, off);
    for (const L of [4, 3, 2, 1, 0, 5]) geo.parts[L].forEach(([at, n], kind) => {
      if (!n) return;
      gl.uniform1f(u.line, 2 - kind); gl.drawArrays([gl.TRIANGLES, gl.LINES, gl.POINTS][kind], at, n);
    });
    // Names sit beside the right-hand corner of each layer
    const show = wide ? Math.max(0, enter * 3 - 2) * Math.max(0, 1 - open * 2.5) : 0;
    tags.style.opacity = show; tags.style.visibility = show > 0.02 ? 'visible' : 'hidden';
    if (show > 0.02) labels.forEach((el, L) => {
      const gap = 0.76 + open * 0.74, a = rot[0], corners = [[1.12, 1.12], [1.12, -1.12], [-1.12, 1.12], [-1.12, -1.12]];
      let bx = -9, by = 0;
      for (const [cx, cz] of corners) {
        const x = Math.cos(a) * cx + Math.sin(a) * cz, z0 = -Math.sin(a) * cx + Math.cos(a) * cz, y0 = (2 - L) * gap - open * (2 - focus) * gap;
        const y = Math.cos(rot[1]) * y0 - Math.sin(rot[1]) * z0, z = Math.sin(rot[1]) * y0 + Math.cos(rot[1]) * z0, s = (zoom * 7) / (7 - z);
        if (x * s > bx) { bx = x * s; by = y * s; }
      }
      el.style.transform = `translate(${((bx / aspect + off[0] + 1) / 2) * W + 14}px,${((1 - by - off[1]) / 2) * H}px) translateY(-50%)`;
    });
    if (seen && !document.hidden && !still.matches) queue();
  }
  const queue = () => { raf ||= requestAnimationFrame(draw); };
  colours(); size();
  new ResizeObserver(() => { size(); queue(); }).observe(stage);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) { last = performance.now(); queue(); } }).observe(stage);
  addEventListener('scroll', () => { if (seen) queue(); }, { passive: true });
  if (matchMedia('(hover: hover)').matches) addEventListener('pointermove', (e) => { mx = (e.clientX / innerWidth) * 2 - 1; my = (e.clientY / innerHeight) * 2 - 1; }, { passive: true });
  document.addEventListener('visibilitychange', () => { last = performance.now(); queue(); });
  addEventListener('gem', () => { colours(); queue(); });
  still.addEventListener('change', () => { enter = 1; queue(); });
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); cancelAnimationFrame(raf); raf = 1; });
  canvas.addEventListener('webglcontextrestored', () => { raf = 0; if (setup()) { colours(); size(); queue(); } });
  queue();
  return true;
}
