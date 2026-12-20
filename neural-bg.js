/**
 * Pure Monochrome Cursor-Reactive Architectural Flow Mesh
 * Subtle white-to-black / black-to-white living network across the Overview screen.
 */

export function initNeuralCanvas(canvasId) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return { triggerPulse: () => {} };
  const ctx = canvas.getContext('2d');

  let w = 1200;
  let h = 760;
  const mouse = { x: -999, y: -999, active: false };
  const pulses = [];

  const nodes = Array.from({ length: 56 }, (_, i) => ({
    x: Math.random() * 1400,
    y: Math.random() * 820,
    vx: (Math.random() - 0.5) * 0.38,
    vy: (Math.random() - 0.5) * 0.38,
    r: 1.4 + (i % 3) * 0.65,
    shade: i % 3 === 0 ? 0.85 : i % 3 === 1 ? 0.55 : 0.35,
  }));

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth || window.innerWidth;
    h = canvas.clientHeight || window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize);

  window.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
    mouse.active = mouse.y >= 0 && mouse.y <= h;
  });

  function triggerPulse() {
    pulses.push({ x: w * 0.5, y: h * 0.35, r: 20, alpha: 0.45 });
  }

  function render() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const rgb = isDark ? '245, 245, 244' : '9, 9, 11';
    ctx.clearRect(0, 0, w, h);

    for (const n of nodes) {
      n.x += n.vx;
      n.y += n.vy;
      if (n.x < 0 || n.x > w) n.vx *= -1;
      if (n.y < 0 || n.y > h) n.vy *= -1;

      if (mouse.active) {
        const dx = mouse.x - n.x;
        const dy = mouse.y - n.y;
        const d = Math.hypot(dx, dy);
        if (d < 185 && d > 1) {
          n.x += (dx / d) * 0.48;
          n.y += (dy / d) * 0.48;
        }
      }
    }

    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 145) {
          ctx.strokeStyle = `rgba(${rgb}, ${(1 - d / 145) * (isDark ? 0.16 : 0.12)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      if (mouse.active) {
        const dm = Math.hypot(a.x - mouse.x, a.y - mouse.y);
        if (dm < 170) {
          ctx.strokeStyle = `rgba(${rgb}, ${(1 - dm / 170) * (isDark ? 0.42 : 0.32)})`;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }
      }

      ctx.fillStyle = `rgba(${rgb}, ${a.shade * (isDark ? 0.55 : 0.42)})`;
      ctx.beginPath();
      ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = pulses.length - 1; i >= 0; i--) {
      const p = pulses[i];
      p.r += 9;
      p.alpha -= 0.013;
      if (p.alpha <= 0) {
        pulses.splice(i, 1);
        continue;
      }
      ctx.strokeStyle = `rgba(${rgb}, ${p.alpha})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.stroke();
    }

    requestAnimationFrame(render);
  }

  requestAnimationFrame(render);
  return { triggerPulse };
}
