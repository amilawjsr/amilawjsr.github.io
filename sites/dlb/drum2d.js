// Flat fallback for devices without WebGL
export function startFlat(cv, calm) {
  const ctx = cv.getContext('2d'), N = innerWidth < 600 ? 22 : 30; let W, H, R, cx, cy, r, bs = [], sprites = [], raf = 0, stir = 0, seen = true;
  const COLS = ['#d3202c', '#eba91c', '#ffffff', '#1f5fc4', '#2f9a4c', '#e2559a', '#ec7d22', '#7b3fa8'];
  const sprite = (c, n) => { const s = document.createElement('canvas'), q = Math.ceil(r * 2 * dpr); s.width = s.height = q; const x = s.getContext('2d'), h = q / 2; const base = x.createRadialGradient(h * .8, h * .7, h * .1, h, h, h); base.addColorStop(0, c); base.addColorStop(.6, c); base.addColorStop(1, '#2a0308'); x.fillStyle = c; x.beginPath(); x.arc(h, h, h - 1, 0, 7); x.fill(); x.globalAlpha = .6; x.fillStyle = base; x.fill(); x.globalAlpha = 1; x.fillStyle = '#fff'; x.beginPath(); x.arc(h, h, h * .56, 0, 7); x.fill(); x.fillStyle = '#2b1a1d'; x.font = `700 ${h * .74}px "Anek Latin",sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(n, h, h * 1.06); return s; };
  let dpr = 1; const gloss = () => { const s = document.createElement('canvas'), q = Math.ceil(r * 2 * dpr); s.width = s.height = q; const x = s.getContext('2d'), h = q / 2, g = x.createRadialGradient(h * .62, h * .5, 0, h * .62, h * .5, h * .5); g.addColorStop(0, '#ffffffd9'); g.addColorStop(1, '#fff0'); x.fillStyle = g; x.fillRect(0, 0, q, q); return s; };
  let shine;
  const size = () => { dpr = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; R = W * .43; cx = W / 2; cy = R + W * .03; r = R * .142; shine = gloss();
    const nums = Array.from({ length: N }, (_, i) => String((i * 37) % 80 + 1).padStart(2, '0')); sprites = nums.map((n, i) => sprite(COLS[i % COLS.length], n));
    if (!bs.length) bs = nums.map((_, i) => { const a = i * 2.4, d = R * .75 * Math.sqrt(i / N); return { x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d, vx: 0, vy: 0, a: i, w: 0 }; }); else bs.forEach((b) => { b.x = cx; b.y = cy; }); };
  const step = (t) => { const power = .5 + .3 * Math.sin(t / 2600) + stir; stir *= .985;
    for (const b of bs) { b.vy += .2; const dx = (b.x - cx) / R, low = (b.y - cy) / R; if (low > .1) b.vy -= power * (1.05 - Math.abs(dx)) * .95 * Math.random() * 1.6; b.vx += (-dx * .05 - low * .05) * (1 + stir) + (Math.random() - .5) * .22 * (1 + stir); b.vx *= .992; b.vy *= .992; b.x += b.vx; b.y += b.vy; b.a += b.w; b.w = b.w * .97 + b.vx * .0025;
      const ox = b.x - cx, oy = b.y - cy, d = Math.hypot(ox, oy), m = R - r - 5; if (d > m) { const nx = ox / d, ny = oy / d, v = b.vx * nx + b.vy * ny; b.x = cx + nx * m; b.y = cy + ny * m; if (v > 0) { b.vx -= 1.7 * v * nx; b.vy -= 1.7 * v * ny; } } }
    for (let k = 0; k < 2; k++) for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) { const p = bs[i], q = bs[j], x = q.x - p.x, y = q.y - p.y, d2 = x * x + y * y; if (d2 < 4 * r * r) { const d = Math.sqrt(d2) || .01, nx = x / d, ny = y / d, o = (2 * r - d) / 2; p.x -= nx * o; p.y -= ny * o; q.x += nx * o; q.y += ny * o; const v = (p.vx - q.vx) * nx + (p.vy - q.vy) * ny; if (v > 0) { p.vx -= v * .9 * nx; p.vy -= v * .9 * ny; q.vx += v * .9 * nx; q.vy += v * .9 * ny; } } } };
  const draw = () => { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#36050b'; ctx.beginPath(); ctx.moveTo(cx - R * .5, cy + R * .8); ctx.lineTo(cx + R * .5, cy + R * .8); ctx.lineTo(cx + R * .66, H); ctx.lineTo(cx - R * .66, H); ctx.fill();
    let g = ctx.createRadialGradient(cx - R * .3, cy - R * .4, R * .1, cx, cy, R); g.addColorStop(0, '#c5475640'); g.addColorStop(.75, '#5c0a1480'); g.addColorStop(1, '#2a0308d0'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill();
    bs.forEach((b, i) => { ctx.save(); ctx.translate(b.x, b.y); ctx.save(); ctx.rotate(b.a); ctx.drawImage(sprites[i], -r, -r, 2 * r, 2 * r); ctx.restore(); ctx.drawImage(shine, -r, -r, 2 * r, 2 * r); ctx.restore(); });
    ctx.lineWidth = R * .035; g = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R); g.addColorStop(0, '#ffe3a1'); g.addColorStop(.5, '#d6920f'); g.addColorStop(1, '#8a5a04'); ctx.strokeStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();
    ctx.lineCap = 'round'; ctx.strokeStyle = '#ffffff70'; ctx.lineWidth = R * .05; ctx.beginPath(); ctx.arc(cx, cy, R * .87, 3.5, 4.35); ctx.stroke(); ctx.beginPath(); ctx.arc(cx, cy, R * .87, 4.5, 4.6); ctx.stroke(); };
  let last = 0, acc = 0; const loop = (t) => { acc += Math.min(50, t - last); last = t; while (acc >= 16) { step(t); acc -= 16; } draw(); raf = requestAnimationFrame(loop); };
  const run = () => { cancelAnimationFrame(raf); raf = 0; if (!calm && seen && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  const boot = () => { size(); for (let i = 0; i < (calm ? 900 : 60); i++) { if (calm) stir = -.75; step(0); } stir = 0; draw(); run(); };
  boot(); document.fonts.ready.then(() => { size(); if (calm) boot(); draw(); });
  let w0 = cv.clientWidth; const ro = new ResizeObserver(() => { if (cv.clientWidth !== w0) { w0 = cv.clientWidth; boot(); } }); ro.observe(cv);
  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }); io.observe(cv); document.addEventListener('visibilitychange', run);
  const drum = () => { stir = 1.1; }; cv.addEventListener('pointerdown', drum); return drum;
}
