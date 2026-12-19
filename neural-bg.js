/**
 * Artistic Agentic Neural Architecture & Forward-Pass Canvas
 * Renders delicate multi-layer neural columns with smooth gradient activation pulses
 * and interactive cursor proximity lighting.
 */

export function initNeuralCanvas(canvasId) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return { triggerPulse: () => {} };
  const ctx = canvas.getContext('2d');

  let w = 0;
  let h = 0;
  let mouseX = -999;
  let mouseY = -999;
  let pulseWave = 0;

  const layersSpec = [4, 6, 7, 6, 4];
  let nodes = [];
  let edges = [];
  let signals = [];

  function buildNetwork() {
    nodes = [];
    edges = [];
    signals = [];

    const padX = Math.max(40, w * 0.08);
    const usableW = Math.max(200, w - padX * 2);
    const padY = Math.max(50, h * 0.14);
    const usableH = Math.max(160, h - padY * 2);

    const layerGroups = [];
    layersSpec.forEach((count, li) => {
      const col = [];
      const x = padX + (li / (layersSpec.length - 1)) * usableW;
      for (let ni = 0; ni < count; ni++) {
        const y = padY + ((ni + 0.5) / count) * usableH + Math.sin(li * 1.4 + ni) * 14;
        const node = {
          x,
          y,
          baseY: y,
          layer: li,
          phase: Math.random() * Math.PI * 2,
          act: 0.15,
        };
        nodes.push(node);
        col.push(node);
      }
      layerGroups.push(col);
    });

    // Sparse, architectural connections between adjacent layers
    for (let li = 0; li < layerGroups.length - 1; li++) {
      const aCol = layerGroups[li];
      const bCol = layerGroups[li + 1];
      aCol.forEach((a, ai) => {
        bCol.forEach((b, bi) => {
          if (Math.abs(ai / aCol.length - bi / bCol.length) < 0.42) {
            edges.push({ a, b });
          }
        });
      });
    }

    // Traveling forward-pass activation signals
    for (let i = 0; i < 24; i++) {
      const e = edges[Math.floor(Math.random() * edges.length)];
      if (!e) continue;
      signals.push({
        edge: e,
        t: Math.random(),
        speed: 0.004 + Math.random() * 0.005,
        hue: i % 3, // 0: indigo, 1: cyan, 2: orchid
      });
    }
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth || window.innerWidth;
    h = canvas.clientHeight || 560;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    buildNetwork();
  }

  resize();
  window.addEventListener('resize', resize);

  window.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouseX = e.clientX - rect.left;
    mouseY = e.clientY - rect.top;
  });

  const colorsDark = ['rgba(129, 140, 248, 0.85)', 'rgba(56, 189, 248, 0.85)', 'rgba(232, 121, 249, 0.8)'];
  const colorsLight = ['rgba(79, 70, 229, 0.55)', 'rgba(2, 132, 199, 0.55)', 'rgba(192, 38, 211, 0.5)'];

  let tNow = 0;
  function frame() {
    tNow += 0.012;
    if (pulseWave > 0) pulseWave = Math.max(0, pulseWave - 0.02);

    ctx.clearRect(0, 0, w, h);
    const isDark = document.documentElement.getAttribute('data-theme') !== 'light';
    const palette = isDark ? colorsDark : colorsLight;

    // Gentle organic float on nodes
    for (const n of nodes) {
      n.y = n.baseY + Math.sin(tNow + n.phase) * 6;
      const dMouse = Math.hypot(n.x - mouseX, n.y - mouseY);
      const prox = Math.max(0, 1 - dMouse / 190);
      n.act = 0.18 + prox * 0.72 + pulseWave * 0.45;
    }

    // Draw hairline neural synapses
    ctx.lineWidth = 1;
    for (const e of edges) {
      const alpha = (isDark ? 0.075 : 0.08) + (e.a.act + e.b.act) * 0.07;
      ctx.strokeStyle = isDark
        ? `rgba(148, 163, 184, ${alpha.toFixed(3)})`
        : `rgba(79, 70, 229, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(e.a.x, e.a.y);
      const midX = (e.a.x + e.b.x) * 0.5;
      ctx.bezierCurveTo(midX, e.a.y, midX, e.b.y, e.b.x, e.b.y);
      ctx.stroke();
    }

    // Draw smooth forward-pass activation pulses
    for (const s of signals) {
      s.t += s.speed * (1 + pulseWave * 2.2);
      if (s.t >= 1) {
        s.t = 0;
        s.edge = edges[Math.floor(Math.random() * edges.length)] || s.edge;
      }
      const { a, b } = s.edge;
      const t = s.t;
      const inv = 1 - t;
      const midX = (a.x + b.x) * 0.5;
      // Cubic bezier evaluation
      const px = inv * inv * inv * a.x + 3 * inv * inv * t * midX + 3 * inv * t * t * midX + t * t * t * b.x;
      const py = inv * inv * inv * a.y + 3 * inv * inv * t * a.y + 3 * inv * t * t * b.y + t * t * t * b.y;

      const grad = ctx.createRadialGradient(px, py, 0, px, py, 10);
      grad.addColorStop(0, palette[s.hue]);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(px, py, 10, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw refined neural nodes
    for (const n of nodes) {
      const r = 2.4 + n.act * 2.2;
      ctx.fillStyle = isDark
        ? `rgba(226, 232, 240, ${(0.28 + n.act * 0.55).toFixed(2)})`
        : `rgba(30, 41, 59, ${(0.22 + n.act * 0.45).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);

  return {
    triggerPulse() {
      pulseWave = 1.0;
    },
  };
}
