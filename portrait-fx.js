/**
 * Interactive Monochrome Portrait Holographic Constellation & 3D Magnetic Tilt Engine
 * Adapts automatically between Gallery White (obsidian ink & graphite) and Obsidian Black (white & silver).
 */

export function initPortraitFX(cardEl, canvasEl) {
  if (!cardEl || !canvasEl) return;
  const ctx = canvasEl.getContext('2d');
  let w = 248;
  let h = 248;
  let hovered = false;
  let energy = 0;
  let time = 0;
  let pointer = { x: 124, y: 124 };
  const bursts = [];

  const particles = Array.from({ length: 34 }, (_, i) => ({
    angle: (i / 34) * Math.PI * 2,
    radius: 76 + (i % 4) * 13,
    speed: (i % 2 === 0 ? 1 : -1) * (0.28 + (i % 5) * 0.08),
    size: 1.7 + (i % 3) * 0.85,
    shade: i % 3 === 0 ? 1 : i % 3 === 1 ? 0.65 : 0.4,
  }));

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvasEl.clientWidth || 248;
    h = canvasEl.clientHeight || 248;
    canvasEl.width = Math.floor(w * dpr);
    canvasEl.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);

  cardEl.addEventListener('pointerenter', () => {
    hovered = true;
    bursts.push({ r: 62, alpha: 0.75 });
  });

  cardEl.addEventListener('pointermove', (e) => {
    const rect = cardEl.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    cardEl.style.transform = `perspective(900px) rotateX(${(-ny * 10).toFixed(2)}deg) rotateY(${(nx * 12).toFixed(2)}deg) translateY(-4px)`;

    const cRect = canvasEl.getBoundingClientRect();
    pointer.x = e.clientX - cRect.left;
    pointer.y = e.clientY - cRect.top;
  });

  cardEl.addEventListener('pointerleave', () => {
    hovered = false;
    cardEl.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0px)';
  });

  cardEl.addEventListener('click', () => {
    bursts.push({ r: 54, alpha: 0.9 });
    bursts.push({ r: 40, alpha: 0.7 });
  });

  function render() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const rgb = isDark ? '245, 245, 244' : '9, 9, 11';

    time += 0.016;
    energy += ((hovered ? 1 : 0) - energy) * 0.08;
    ctx.clearRect(0, 0, w, h);

    const cx = w / 2;
    const cy = h / 2;

    // 1. Monochrome tonal halo breathing behind portrait
    const glowR = 92 + energy * 30 + Math.sin(time * 2.2) * 4;
    const aura = ctx.createRadialGradient(cx, cy, 42, cx, cy, glowR);
    aura.addColorStop(0, `rgba(${rgb}, ${0.10 + energy * 0.16})`);
    aura.addColorStop(0.65, `rgba(${rgb}, ${0.04 + energy * 0.08})`);
    aura.addColorStop(1, `rgba(${rgb}, 0)`);
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(cx, cy, glowR, 0, Math.PI * 2);
    ctx.fill();

    // 2. Dual counter-rotating Swiss drafting orbital rings
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(time * (0.28 + energy * 1.1));
    ctx.strokeStyle = `rgba(${rgb}, ${0.22 + energy * 0.48})`;
    ctx.lineWidth = 1.3 + energy * 0.7;
    ctx.setLineDash([16, 11, 4, 9]);
    ctx.beginPath();
    ctx.arc(0, 0, 79 + energy * 10, 0, Math.PI * 2);
    ctx.stroke();

    ctx.rotate(-time * (0.52 + energy * 1.8));
    ctx.strokeStyle = `rgba(${rgb}, ${0.14 + energy * 0.36})`;
    ctx.lineWidth = 1.1 + energy * 0.5;
    ctx.setLineDash([6, 14]);
    ctx.beginPath();
    ctx.arc(0, 0, 92 + energy * 15, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // 3. Orbiting constellation nodes & magnetic synaptic filaments
    const pts = particles.map((p) => {
      p.angle += p.speed * 0.016 * (1 + energy * 2.3);
      const r = p.radius + energy * 15 + Math.sin(time * 2 + p.angle * 3) * 2.5;
      return {
        x: cx + Math.cos(p.angle) * r,
        y: cy + Math.sin(p.angle) * r,
        shade: p.shade,
        size: p.size + energy * 0.75,
      };
    });

    if (energy > 0.05) {
      ctx.lineWidth = 1;
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const d = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
          if (d < 46) {
            ctx.strokeStyle = `rgba(${rgb}, ${(1 - d / 46) * energy * 0.42})`;
            ctx.beginPath();
            ctx.moveTo(pts[i].x, pts[i].y);
            ctx.lineTo(pts[j].x, pts[j].y);
            ctx.stroke();
          }
        }
        const dp = Math.hypot(pts[i].x - pointer.x, pts[i].y - pointer.y);
        if (hovered && dp < 95) {
          ctx.strokeStyle = `rgba(${rgb}, ${(1 - dp / 95) * 0.65})`;
          ctx.beginPath();
          ctx.moveTo(pts[i].x, pts[i].y);
          ctx.lineTo(pointer.x, pointer.y);
          ctx.stroke();
        }
      }
    }

    pts.forEach((pt) => {
      ctx.fillStyle = `rgba(${rgb}, ${pt.shade * (0.45 + energy * 0.55)})`;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
    });

    // 4. Hover & click expanding architectural rings
    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i];
      b.r += 3.1;
      b.alpha -= 0.024;
      if (b.alpha <= 0) {
        bursts.splice(i, 1);
        continue;
      }
      ctx.strokeStyle = `rgba(${rgb}, ${b.alpha})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(cx, cy, b.r, 0, Math.PI * 2);
      ctx.stroke();
    }

    requestAnimationFrame(render);
  }

  requestAnimationFrame(render);
}
