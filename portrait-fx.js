/**
 * Interactive Portrait Holographic Constellation & 3D Magnetic Tilt Engine
 * Renders a living orbital neural aura around Amila's portrait that reacts dramatically on hover and click.
 */

export function initPortraitFX(cardEl, canvasEl) {
  if (!cardEl || !canvasEl) return;
  const ctx = canvasEl.getContext('2d');
  let w = 260;
  let h = 260;
  let hovered = false;
  let energy = 0;
  let time = 0;
  let pointer = { x: 130, y: 130 };
  const bursts = [];

  const particles = Array.from({ length: 34 }, (_, i) => ({
    angle: (i / 34) * Math.PI * 2,
    radius: 76 + (i % 4) * 14,
    speed: (i % 2 === 0 ? 1 : -1) * (0.28 + (i % 5) * 0.08),
    size: 1.8 + (i % 3) * 0.9,
    col: i % 3 === 0 ? '#38BDF8' : i % 3 === 1 ? '#818CF8' : '#E879F9',
  }));

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvasEl.clientWidth || 260;
    h = canvasEl.clientHeight || 260;
    canvasEl.width = Math.floor(w * dpr);
    canvasEl.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);

  cardEl.addEventListener('pointerenter', () => {
    hovered = true;
    bursts.push({ r: 62, alpha: 0.85, col: '#38BDF8' });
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
    bursts.push({ r: 55, alpha: 1.0, col: '#E879F9' });
    bursts.push({ r: 42, alpha: 0.9, col: '#38BDF8' });
  });

  function render() {
    time += 0.016;
    energy += ((hovered ? 1 : 0) - energy) * 0.08;
    ctx.clearRect(0, 0, w, h);

    const cx = w / 2;
    const cy = h / 2;

    // 1. Breathing ambient halo glow behind portrait
    const glowR = 92 + energy * 34 + Math.sin(time * 2.2) * 5;
    const aura = ctx.createRadialGradient(cx, cy, 42, cx, cy, glowR);
    aura.addColorStop(0, `rgba(129, 140, 248, ${0.18 + energy * 0.32})`);
    aura.addColorStop(0.55, `rgba(56, 189, 248, ${0.10 + energy * 0.22})`);
    aura.addColorStop(0.85, `rgba(232, 121, 249, ${0.05 + energy * 0.16})`);
    aura.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(cx, cy, glowR, 0, Math.PI * 2);
    ctx.fill();

    // 2. Dual counter-rotating precision orbital rings
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(time * (0.28 + energy * 1.1));
    ctx.strokeStyle = `rgba(56, 189, 248, ${0.26 + energy * 0.55})`;
    ctx.lineWidth = 1.4 + energy * 0.8;
    ctx.setLineDash([18, 12, 5, 10]);
    ctx.beginPath();
    ctx.arc(0, 0, 79 + energy * 10, 0, Math.PI * 2);
    ctx.stroke();

    ctx.rotate(-time * (0.52 + energy * 1.8));
    ctx.strokeStyle = `rgba(232, 121, 249, ${0.20 + energy * 0.50})`;
    ctx.lineWidth = 1.2 + energy * 0.7;
    ctx.setLineDash([8, 14]);
    ctx.beginPath();
    ctx.arc(0, 0, 92 + energy * 16, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // 3. Orbiting constellation nodes & magnetic synaptic filaments
    const pts = particles.map((p) => {
      p.angle += p.speed * 0.016 * (1 + energy * 2.4);
      const r = p.radius + energy * 16 + Math.sin(time * 2 + p.angle * 3) * 3;
      return {
        x: cx + Math.cos(p.angle) * r,
        y: cy + Math.sin(p.angle) * r,
        col: p.col,
        size: p.size + energy * 0.8,
      };
    });

    // Synaptic links between nearby orbiting particles when hovered
    if (energy > 0.05) {
      ctx.lineWidth = 1;
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const d = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
          if (d < 46) {
            ctx.strokeStyle = `rgba(129, 140, 248, ${(1 - d / 46) * energy * 0.55})`;
            ctx.beginPath();
            ctx.moveTo(pts[i].x, pts[i].y);
            ctx.lineTo(pts[j].x, pts[j].y);
            ctx.stroke();
          }
        }
        // Magnetic attraction beams toward pointer
        const dp = Math.hypot(pts[i].x - pointer.x, pts[i].y - pointer.y);
        if (hovered && dp < 95) {
          ctx.strokeStyle = `rgba(56, 189, 248, ${(1 - dp / 95) * 0.75})`;
          ctx.beginPath();
          ctx.moveTo(pts[i].x, pts[i].y);
          ctx.lineTo(pointer.x, pointer.y);
          ctx.stroke();
        }
      }
    }

    pts.forEach((pt) => {
      ctx.fillStyle = pt.col;
      ctx.globalAlpha = 0.55 + energy * 0.45;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    // 4. Hover & click expanding shockwave rings
    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i];
      b.r += 3.2;
      b.alpha -= 0.025;
      if (b.alpha <= 0) {
        bursts.splice(i, 1);
        continue;
      }
      ctx.strokeStyle = b.col;
      ctx.globalAlpha = b.alpha;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, b.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    requestAnimationFrame(render);
  }

  requestAnimationFrame(render);
}
