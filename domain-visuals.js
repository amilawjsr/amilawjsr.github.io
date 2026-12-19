/**
 * Domain-Specific Live Interactive Architecture Visualizers
 * Each domain renders its own bespoke animation explaining how its real-world systems operate:
 * - ai-engineering: Context Platform, pgvector Graph and Multi-Agent MCP Pipeline
 * - enterprise-strategy: Identity (RFC 8693), STRIDE Policy Gate, Token Meter and FinOps
 * - telecom-networks: 5G RAN/Open RAN, GPON Optical Splitter, SR-MPLS/SRv6 Transport, 5G Core and L2 to L7 Test
 * - research-education: Mamba-YOLO Selective State-Space Real-Time Autonomous Vision Scanner
 * - career-journey: Ascending 3-Stage Architecture Evolution
 * - github-code: Automated GitHub Push to Portfolio Live Sync Pipeline
 */

export class DomainVisualizer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.domainId = 'ai-engineering';
    this.rafId = null;
    this.time = 0;
    this.w = 800;
    this.h = 260;

    this._onResize = () => this.resize();
    window.addEventListener('resize', this._onResize);
    this.resize();
  }

  resize() {
    if (!this.canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = this.canvas.clientWidth || 800;
    this.h = this.canvas.clientHeight || 260;
    this.canvas.width = Math.floor(this.w * dpr);
    this.canvas.height = Math.floor(this.h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  setDomain(domainId) {
    this.domainId = domainId;
    this.resize();
  }

  start() {
    if (this.rafId) return;
    const tick = () => {
      this.time += 0.016;
      this.render();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  stop() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  render() {
    const { ctx, w, h, time } = this;
    const isDark = document.documentElement.getAttribute('data-theme') !== 'light';
    ctx.clearRect(0, 0, w, h);

    // Subtle architectural grid background
    ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.035)' : 'rgba(15,23,42,0.045)';
    ctx.lineWidth = 1;
    for (let x = 32; x < w; x += 48) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
    for (let y = 32; y < h; y += 48) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }

    switch (this.domainId) {
      case 'telecom-networks':
        this._drawTelecom(ctx, w, h, time, isDark);
        break;
      case 'enterprise-strategy':
        this._drawPipeline(ctx, w, h, time, isDark, [
          { title: 'OAuth RFC 8693', sub: 'Scoped Identity', col: '#818CF8' },
          { title: 'STRIDE Policy', sub: 'OPA and Cedar', col: '#38BDF8' },
          { title: 'LLM Gateway', sub: 'Token Metering', col: '#C084FC' },
          { title: 'FinOps Ledger', sub: 'Cost Attribution', col: '#34D399' },
        ]);
        break;
      case 'research-education':
        this._drawMambaVision(ctx, w, h, time, isDark);
        break;
      case 'career-journey':
        this._drawPipeline(ctx, w, h, time, isDark, [
          { title: 'Dialog Axiata', sub: '5G and Transport', col: '#38BDF8' },
          { title: 'Just In Time', sub: 'Telco and AI Team', col: '#818CF8' },
          { title: 'Sysco LABS', sub: 'AI Architecture', col: '#E879F9' },
        ]);
        break;
      case 'github-code':
        this._drawPipeline(ctx, w, h, time, isDark, [
          { title: 'Git Push', sub: 'Any Public Repo', col: '#818CF8' },
          { title: 'GitHub API', sub: 'Live Fetch', col: '#38BDF8' },
          { title: 'Actions Sync', sub: 'Scheduled JSON', col: '#C084FC' },
          { title: 'Portfolio Live', sub: 'Always Updated', col: '#34D399' },
        ]);
        break;
      default:
        this._drawPipeline(ctx, w, h, time, isDark, [
          { title: 'Source Systems', sub: 'Git, Jira, Docs', col: '#818CF8' },
          { title: 'Git Record', sub: 'PR Verified Notes', col: '#38BDF8' },
          { title: 'Graph + Vector', sub: 'pgvector Index', col: '#C084FC' },
          { title: 'MCP Agents', sub: 'FinOps, SRE, SDLC', col: '#E879F9' },
        ]);
    }
  }

  /**
   * Bespoke End-to-End Telecom Animation:
   * 5G RAN / Open RAN -> GPON Passive Optical Splitter -> SR-MPLS / SRv6 Transport -> 5G Core & MEC -> L2 to L7 Test
   */
  _drawTelecom(ctx, w, h, t, isDark) {
    const stages = [
      { title: '5G RAN', sub: 'Open RAN Radio', x: 0.11, col: '#38BDF8' },
      { title: 'GPON Fiber', sub: 'Passive Optical', x: 0.31, col: '#818CF8' },
      { title: 'SR-MPLS / SRv6', sub: 'Segment Routing', x: 0.53, col: '#C084FC' },
      { title: '5G Core', sub: 'MEC and Cloud', x: 0.74, col: '#E879F9' },
      { title: 'L2 to L7 Test', sub: 'UE Emulation', x: 0.91, col: '#34D399' },
    ];

    const cy = h * 0.52;
    const textCol = isDark ? '#F8FAFC' : '#09090B';
    const subCol = isDark ? '#94A3B8' : '#475569';

    // 1. Animated 5G Radio Waves at RAN tower (stage 0)
    const rx = stages[0].x * w;
    for (let r = 0; r < 3; r++) {
      const p = (t * 0.7 + r / 3) % 1;
      ctx.strokeStyle = `rgba(56, 189, 248, ${(1 - p) * 0.55})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(rx, cy - 18, 12 + p * 36, -Math.PI * 0.8, -Math.PI * 0.2);
      ctx.stroke();
    }

    // 2. Optical Fiber Split Lines between RAN/GPON and SRv6 multi-path hops
    for (let i = 0; i < stages.length - 1; i++) {
      const x1 = stages[i].x * w;
      const x2 = stages[i + 1].x * w;
      const paths = i === 1 ? [-26, 0, 26] : i === 2 ? [-20, 20] : [0];

      paths.forEach((offsetY, pi) => {
        ctx.strokeStyle = isDark ? 'rgba(148, 163, 184, 0.24)' : 'rgba(15, 23, 42, 0.2)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(x1, cy);
        ctx.bezierCurveTo((x1 + x2) / 2, cy + offsetY, (x1 + x2) / 2, cy + offsetY, x2, cy);
        ctx.stroke();

        // Traveling optical/SRv6 packet pulse
        const pt = (t * (0.48 + i * 0.06) + pi * 0.33 + i * 0.2) % 1;
        const inv = 1 - pt;
        const midX = (x1 + x2) / 2;
        const px = inv * inv * inv * x1 + 3 * inv * inv * pt * midX + 3 * inv * pt * pt * midX + pt * pt * pt * x2;
        const py = inv * inv * inv * cy + 3 * inv * inv * pt * (cy + offsetY) + 3 * inv * pt * pt * (cy + offsetY) + pt * pt * pt * cy;

        const g = ctx.createRadialGradient(px, py, 0, px, py, 9);
        g.addColorStop(0, stages[i].col);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(px, py, 9, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    // 3. Draw Stage Architectural Nodes
    const boxW = Math.min(138, w * 0.165);
    const boxH = 66;
    stages.forEach((s) => {
      const x = s.x * w;
      ctx.fillStyle = isDark ? 'rgba(16, 17, 24, 0.94)' : 'rgba(255, 255, 255, 0.96)';
      ctx.strokeStyle = s.col;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(x - boxW / 2, cy - boxH / 2, boxW, boxH, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = textCol;
      ctx.font = '600 13px "Outfit", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(s.title, x, cy - 4);

      ctx.fillStyle = subCol;
      ctx.font = '400 11px "JetBrains Mono", monospace';
      ctx.fillText(s.sub, x, cy + 16);
    });
  }

  /**
   * Mamba-YOLO Autonomous Driving Selective State-Space Vision Animation
   */
  _drawMambaVision(ctx, w, h, t, isDark) {
    const horizonY = h * 0.36;
    const cx = w * 0.5;

    // Perspective road lane geometry
    ctx.strokeStyle = isDark ? 'rgba(129, 140, 248, 0.25)' : 'rgba(79, 70, 229, 0.25)';
    ctx.lineWidth = 1.5;
    for (const spread of [-0.42, -0.18, 0.18, 0.42]) {
      ctx.beginPath();
      ctx.moveTo(cx + spread * w * 0.12, horizonY);
      ctx.lineTo(cx + spread * w, h);
      ctx.stroke();
    }

    // Sweeping Mamba Selective State-Space Scan Beam
    const scanX = ((t * 0.28) % 1) * w;
    const scanGrad = ctx.createLinearGradient(scanX - 70, 0, scanX + 10, 0);
    scanGrad.addColorStop(0, 'rgba(56, 189, 248, 0)');
    scanGrad.addColorStop(1, 'rgba(56, 189, 248, 0.22)');
    ctx.fillStyle = scanGrad;
    ctx.fillRect(scanX - 70, 0, 80, h);
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(scanX, 0); ctx.lineTo(scanX, h); ctx.stroke();

    // Animated Real-Time Detection Bounding Boxes
    const boxes = [
      { x: 0.24, y: 0.46, bw: 118, bh: 64, label: 'VEHICLE 0.97', col: '#38BDF8' },
      { x: 0.54, y: 0.42, bw: 96, bh: 54, label: 'VEHICLE 0.94', col: '#818CF8' },
      { x: 0.78, y: 0.48, bw: 78, bh: 74, label: 'CYCLIST 0.92', col: '#E879F9' },
    ];

    boxes.forEach((b, idx) => {
      const bx = b.x * w + Math.sin(t * 0.9 + idx) * 14;
      const by = b.y * h + Math.cos(t * 0.7 + idx) * 5;
      const active = Math.abs(scanX - (bx + b.bw / 2)) < 90;

      ctx.strokeStyle = b.col;
      ctx.lineWidth = active ? 2.4 : 1.5;
      ctx.strokeRect(bx, by, b.bw, b.bh);

      ctx.fillStyle = b.col;
      ctx.fillRect(bx, by - 20, b.bw, 20);
      ctx.fillStyle = '#060609';
      ctx.font = '600 10.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText(b.label, bx + 6, by - 6);
    });

    ctx.fillStyle = isDark ? '#94A3B8' : '#475569';
    ctx.font = '500 11.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('MAMBA-YOLO SELECTIVE STATE SPACE SCAN (CROSS-DATASET GENERALIZATION)', 18, 26);
  }

  /**
   * Clean Multi-Stage Animated Pipeline (AI Agents, Strategy, Career, GitHub Sync)
   */
  _drawPipeline(ctx, w, h, t, isDark, stages) {
    const n = stages.length;
    const padX = Math.max(84, w * 0.12);
    const span = Math.max(200, w - padX * 2);
    const cy = h * 0.52;
    const boxW = Math.min(168, (span / Math.max(1, n - 1)) * 0.68);
    const boxH = 74;
    const textCol = isDark ? '#F8FAFC' : '#09090B';
    const subCol = isDark ? '#94A3B8' : '#475569';

    const pts = stages.map((s, i) => ({
      ...s,
      x: n === 1 ? w * 0.5 : padX + (i / (n - 1)) * span,
    }));

    // Connections and luminous pulses
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      ctx.strokeStyle = isDark ? 'rgba(148, 163, 184, 0.25)' : 'rgba(15, 23, 42, 0.2)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(a.x, cy);
      ctx.lineTo(b.x, cy);
      ctx.stroke();

      for (let k = 0; k < 2; k++) {
        const p = (t * 0.45 + i * 0.25 + k * 0.5) % 1;
        const px = a.x + (b.x - a.x) * p;
        const g = ctx.createRadialGradient(px, cy, 0, px, cy, 11);
        g.addColorStop(0, a.col);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(px, cy, 11, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Stage boxes
    pts.forEach((s, i) => {
      const pulse = 0.5 + 0.5 * Math.sin(t * 2.2 - i * 1.1);
      ctx.fillStyle = isDark ? 'rgba(16, 17, 24, 0.94)' : 'rgba(255, 255, 255, 0.96)';
      ctx.strokeStyle = s.col;
      ctx.lineWidth = 1.4 + pulse * 0.9;
      ctx.beginPath();
      ctx.roundRect(s.x - boxW / 2, cy - boxH / 2, boxW, boxH, 12);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = textCol;
      ctx.font = '600 14px "Outfit", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(s.title, s.x, cy - 5);

      ctx.fillStyle = subCol;
      ctx.font = '400 11.5px "JetBrains Mono", monospace';
      ctx.fillText(s.sub, s.x, cy + 17);
    });
  }
}
