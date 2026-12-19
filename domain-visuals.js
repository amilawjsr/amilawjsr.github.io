/**
 * Amila Wijesooriya Interactive Architecture Visualization Engine
 * Deep, connected, pointer-reactive simulations for every portfolio domain.
 * Hover any node for live technical inspection. Click anywhere to fire signal pulses.
 */

export const DOMAIN_MODES = {
  'telecom-networks': [
    { id: 'end-to-end', label: 'End-to-End 5G Topology' },
    { id: 'gpon-optics', label: 'GPON Optical Split' },
    { id: 'srv6-mesh', label: 'SR-MPLS and SRv6 Mesh' },
    { id: '5g-core-test', label: '5G Core and L2 to L7 Test' },
  ],
  'ai-engineering': [
    { id: 'dual-path', label: 'Dual-Path Context Flow' },
    { id: 'write-path', label: 'Write Path (Git + PR)' },
    { id: 'read-path', label: 'Read Path (MCP + 1-Hop)' },
  ],
  'enterprise-strategy': [
    { id: 'governed-flow', label: 'Zero-Trust Governance' },
    { id: 'threat-block', label: 'STRIDE Threat Defence' },
  ],
  'research-education': [
    { id: 'zero-shot', label: 'Zero-Shot Domain Shift' },
    { id: 'kitti-train', label: 'KITTI Training Scan' },
  ],
  'career-journey': [
    { id: 'evolution', label: '10-Year Architecture Arc' },
    { id: 'constellation', label: 'Capability Constellation' },
  ],
  'github-code': [
    { id: 'auto-sync', label: 'Live GitHub Sync' },
    { id: 'ci-cd', label: 'Pages Auto-Deploy' },
  ],
};

export class DomainVisualizer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.domainId = 'ai-engineering';
    this.mode = 'dual-path';
    this.rafId = null;
    this.time = 0;
    this.w = 960;
    this.h = 400;

    this.mouse = { x: -999, y: -999, active: false };
    this.hotspots = [];
    this.ripples = [];
    this.hoveredSpot = null;

    // Precomputed 3D graph nodes for AI Context Constellation
    this.graphNodes = Array.from({ length: 24 }, (_, i) => {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / 24);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      return {
        x: Math.sin(phi) * Math.cos(theta),
        y: Math.sin(phi) * Math.sin(theta),
        z: Math.cos(phi),
        col: i % 3 === 0 ? '#38BDF8' : i % 3 === 1 ? '#818CF8' : '#E879F9',
      };
    });

    this._bindEvents();
    this.resize();
  }

  _bindEvents() {
    window.addEventListener('resize', () => this.resize());
    this.canvas.addEventListener('pointermove', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      this.mouse.x = e.clientX - rect.left;
      this.mouse.y = e.clientY - rect.top;
      this.mouse.active = true;
    });
    this.canvas.addEventListener('pointerleave', () => {
      this.mouse.active = false;
      this.mouse.x = -999;
      this.mouse.y = -999;
      this.hoveredSpot = null;
      this.canvas.style.cursor = 'default';
    });
    this.canvas.addEventListener('click', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      this.ripples.push({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        r: 4,
        alpha: 0.9,
      });
    });
  }

  resize() {
    if (!this.canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = this.canvas.clientWidth || 960;
    this.h = this.canvas.clientHeight || 400;
    this.canvas.width = Math.floor(this.w * dpr);
    this.canvas.height = Math.floor(this.h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  setDomain(domainId, mode) {
    this.domainId = domainId;
    const modes = DOMAIN_MODES[domainId] || [];
    this.mode = mode || (modes[0] ? modes[0].id : 'default');
    this.ripples = [];
    this.resize();
  }

  setMode(mode) {
    this.mode = mode;
    this.ripples.push({ x: this.w * 0.5, y: this.h * 0.5, r: 10, alpha: 0.75 });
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

  _addHotspot(x, y, r, title, detail, col) {
    this.hotspots.push({ x, y, r, title, detail, col });
  }

  _drawGlowLine(ctx, x1, y1, cx1, cy1, cx2, cy2, x2, y2, col, width = 1.6, alpha = 0.35) {
    ctx.save();
    ctx.strokeStyle = col;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.bezierCurveTo(cx1, cy1, cx2, cy2, x2, y2);
    ctx.stroke();
    ctx.restore();
  }

  _drawPacketOnBezier(ctx, x1, y1, cx1, cy1, cx2, cy2, x2, y2, t, col, radius = 4.5, label = '') {
    const p = ((t % 1) + 1) % 1;
    const inv = 1 - p;
    const px =
      inv * inv * inv * x1 +
      3 * inv * inv * p * cx1 +
      3 * inv * p * p * cx2 +
      p * p * p * x2;
    const py =
      inv * inv * inv * y1 +
      3 * inv * inv * p * cy1 +
      3 * inv * p * p * cy2 +
      p * p * p * y2;

    const g = ctx.createRadialGradient(px, py, 0, px, py, radius * 3.4);
    g.addColorStop(0, col);
    g.addColorStop(0.4, col + '88');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(px, py, radius * 3.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(px, py, radius * 0.65, 0, Math.PI * 2);
    ctx.fill();

    if (label) {
      ctx.save();
      ctx.font = '600 9.5px "JetBrains Mono", monospace';
      ctx.fillStyle = col;
      ctx.textAlign = 'center';
      ctx.fillText(label, px, py - 10);
      ctx.restore();
    }
  }

  _drawArchNode(ctx, x, y, title, sub, col, isDark, highlighted = false, wBox = 128, hBox = 54) {
    ctx.save();
    if (highlighted) {
      const halo = ctx.createRadialGradient(x, y, 8, x, y, wBox * 0.72);
      halo.addColorStop(0, col + '44');
      halo.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(x, y, wBox * 0.72, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = isDark ? 'rgba(13, 15, 24, 0.92)' : 'rgba(255, 255, 255, 0.95)';
    ctx.strokeStyle = highlighted ? '#FFFFFF' : col;
    ctx.lineWidth = highlighted ? 2.2 : 1.4;
    ctx.beginPath();
    ctx.roundRect(x - wBox / 2, y - hBox / 2, wBox, hBox, 11);
    ctx.fill();
    ctx.stroke();

    // Top accent bar
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.roundRect(x - wBox / 2 + 12, y - hBox / 2, wBox - 24, 2.5, 2);
    ctx.fill();

    ctx.fillStyle = isDark ? '#F8FAFC' : '#09090B';
    ctx.font = '600 12.5px "Outfit", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, x, y - 3);

    ctx.fillStyle = isDark ? '#94A3B8' : '#475569';
    ctx.font = '400 10.5px "JetBrains Mono", monospace';
    ctx.fillText(sub, x, y + 14);
    ctx.restore();
  }

  render() {
    const { ctx, w, h, time } = this;
    const isDark = document.documentElement.getAttribute('data-theme') !== 'light';
    this.hotspots = [];
    ctx.clearRect(0, 0, w, h);

    // Subtle spatial perspective grid and ambient vignette
    const bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.45, 20, w * 0.5, h * 0.5, w * 0.72);
    bgGrad.addColorStop(0, isDark ? 'rgba(56, 189, 248, 0.055)' : 'rgba(79, 70, 229, 0.045)');
    bgGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = isDark ? 'rgba(148, 163, 184, 0.05)' : 'rgba(15, 23, 42, 0.05)';
    ctx.lineWidth = 1;
    const step = 44;
    for (let x = (time * 8) % step; x < w; x += step) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
    for (let y = 24; y < h; y += step) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }

    switch (this.domainId) {
      case 'telecom-networks':
        this._drawTelecom(ctx, w, h, time, isDark);
        break;
      case 'ai-engineering':
        this._drawAIEngineering(ctx, w, h, time, isDark);
        break;
      case 'enterprise-strategy':
        this._drawStrategy(ctx, w, h, time, isDark);
        break;
      case 'research-education':
        this._drawMambaVision(ctx, w, h, time, isDark);
        break;
      case 'career-journey':
        this._drawCareer(ctx, w, h, time, isDark);
        break;
      case 'github-code':
        this._drawGitHub(ctx, w, h, time, isDark);
        break;
      default:
        this._drawAIEngineering(ctx, w, h, time, isDark);
    }

    // Click ripples
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const rp = this.ripples[i];
      rp.r += 4.5;
      rp.alpha -= 0.022;
      if (rp.alpha <= 0) {
        this.ripples.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.strokeStyle = `rgba(56, 189, 248, ${rp.alpha})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Check hovered hotspot and render floating telemetry inspector
    this.hoveredSpot = null;
    if (this.mouse.active) {
      for (const spot of this.hotspots) {
        const d = Math.hypot(this.mouse.x - spot.x, this.mouse.y - spot.y);
        if (d <= spot.r) {
          this.hoveredSpot = spot;
          break;
        }
      }
    }
    this.canvas.style.cursor = this.hoveredSpot ? 'pointer' : 'crosshair';
    if (this.hoveredSpot) {
      this._drawTooltip(ctx, w, h, this.hoveredSpot, isDark);
    }
  }

  _drawTooltip(ctx, w, h, spot, isDark) {
    ctx.save();
    ctx.font = '600 12px "Outfit", sans-serif';
    const tw1 = ctx.measureText(spot.title).width;
    ctx.font = '400 11px "Plus Jakarta Sans", sans-serif';
    const tw2 = ctx.measureText(spot.detail).width;
    const boxW = Math.min(w - 24, Math.max(tw1, tw2) + 32);
    const boxH = 54;
    let tx = spot.x - boxW / 2;
    let ty = spot.y - spot.r - boxH - 12;
    if (tx < 12) tx = 12;
    if (tx + boxW > w - 12) tx = w - boxW - 12;
    if (ty < 12) ty = spot.y + spot.r + 12;

    ctx.fillStyle = isDark ? 'rgba(9, 11, 20, 0.96)' : 'rgba(255, 255, 255, 0.98)';
    ctx.strokeStyle = spot.col;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(tx, ty, boxW, boxH, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = spot.col;
    ctx.font = '600 12px "Outfit", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(spot.title, tx + 14, ty + 21);

    ctx.fillStyle = isDark ? '#E2E8F0' : '#334155';
    ctx.font = '400 11px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(spot.detail, tx + 14, ty + 40);
    ctx.restore();
  }

  /* =========================================================================
     1. TELECOM AND 5G NETWORKS (RAN + GPON SPLITTER + SR-MPLS/SRv6 MESH + 5GC + L2-L7)
     ========================================================================= */
  _drawTelecom(ctx, w, h, t, isDark) {
    const mode = this.mode;
    const dim = (sec) => (mode === 'end-to-end' || mode === sec ? 1 : 0.22);

    // Coordinates across the wide architecture canvas
    const ranX = w * 0.10, ranY = h * 0.30;
    const gponX = w * 0.10, gponY = h * 0.72;
    const splitX = w * 0.25, splitY = h * 0.72;
    const pe1X = w * 0.37, pe1Y = h * 0.50;
    const p1X = w * 0.50, p1Y = h * 0.24;
    const p2X = w * 0.50, p2Y = h * 0.76;
    const pe2X = w * 0.63, pe2Y = h * 0.50;
    const coreX = w * 0.79, coreY = h * 0.36;
    const testX = w * 0.84, testY = h * 0.75;

    // --- A. 5G RAN / Open RAN Beamforming RF Lobes ---
    ctx.save();
    ctx.globalAlpha = dim('end-to-end');
    for (let r = 0; r < 4; r++) {
      const p = (t * 0.65 + r / 4) % 1;
      ctx.strokeStyle = `rgba(56, 189, 248, ${(1 - p) * 0.7})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(ranX, ranY - 24, 14 + p * 54, -Math.PI * 0.85, -Math.PI * 0.15);
      ctx.stroke();
    }
    this._drawGlowLine(ctx, ranX + 55, ranY, ranX + 120, ranY, pe1X - 80, pe1Y - 30, pe1X - 30, pe1Y, '#38BDF8', 2, 0.55);
    this._drawPacketOnBezier(ctx, ranX + 55, ranY, ranX + 120, ranY, pe1X - 80, pe1Y - 30, pe1X - 30, pe1Y, t * 0.5, '#38BDF8', 4.5, 'eCPRI');
    this._drawArchNode(ctx, ranX, ranY, '5G Open RAN', 'RU / DU / CU', '#38BDF8', isDark, this.hoveredSpot?.title === '5G Open RAN', 118, 52);
    this._addHotspot(ranX, ranY, 44, '5G Open RAN', 'Disaggregated radio access with beamforming and 5G precision timing sync', '#38BDF8');
    ctx.restore();

    // --- B. GPON Passive Optical Splitter (1490nm / 1310nm) ---
    ctx.save();
    ctx.globalAlpha = dim('gpon-optics');
    // 3 subscriber ONT branches fanning into splitter prism
    [-34, 0, 34].forEach((dy, idx) => {
      const ox = gponX - 42;
      const oy = gponY + dy;
      this._drawGlowLine(ctx, ox, oy, gponX + 20, oy, splitX - 30, splitY, splitX, splitY, '#818CF8', 1.8, 0.6);
      this._drawPacketOnBezier(ctx, ox, oy, gponX + 20, oy, splitX - 30, splitY, splitX, splitY, t * 0.55 + idx * 0.33, '#A78BFA', 3.5);
      // Upstream reverse laser
      this._drawPacketOnBezier(ctx, splitX, splitY, splitX - 30, splitY, gponX + 20, oy, ox, oy, t * 0.42 + idx * 0.25, '#38BDF8', 3);
    });
    // Optical prism triangle
    ctx.fillStyle = isDark ? 'rgba(129, 140, 248, 0.22)' : 'rgba(79, 70, 229, 0.16)';
    ctx.strokeStyle = '#818CF8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(splitX - 20, splitY - 22);
    ctx.lineTo(splitX + 22, splitY);
    ctx.lineTo(splitX - 20, splitY + 22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isDark ? '#E2E8F0' : '#0F172A';
    ctx.font = '600 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('GPON 1:N', splitX, splitY + 36);
    ctx.fillStyle = '#818CF8';
    ctx.fillText('1490nm / 1310nm', splitX, splitY + 49);

    this._drawGlowLine(ctx, splitX + 22, splitY, splitX + 60, splitY, pe1X - 60, pe1Y + 40, pe1X - 25, pe1Y, '#818CF8', 2.2, 0.65);
    this._drawPacketOnBezier(ctx, splitX + 22, splitY, splitX + 60, splitY, pe1X - 60, pe1Y + 40, pe1X - 25, pe1Y, t * 0.6, '#818CF8', 4.5, 'OLT');
    this._addHotspot(splitX, splitY, 38, 'GPON Passive Optical Splitter', 'Nokia, Huawei and ZTE lab PoCs delivering nationwide fibre broadband access', '#818CF8');
    ctx.restore();

    // --- C. SR-MPLS & SRv6 Segment Routing Carrier Mesh ---
    ctx.save();
    ctx.globalAlpha = dim('srv6-mesh');
    const meshEdges = [
      [pe1X, pe1Y, p1X, p1Y, '#C084FC', 'SID-101'],
      [p1X, p1Y, pe2X, pe2Y, '#C084FC', 'SRv6'],
      [pe1X, pe1Y, p2X, p2Y, '#38BDF8', 'EVPN'],
      [p2X, p2Y, pe2X, pe2Y, '#38BDF8', 'SR-MPLS'],
      [p1X, p1Y, p2X, p2Y, '#818CF8', 'TI-LFA'],
    ];
    meshEdges.forEach(([x1, y1, x2, y2, col, lbl], idx) => {
      const mx = (x1 + x2) / 2;
      const my = (y1 + y2) / 2;
      this._drawGlowLine(ctx, x1, y1, mx, my, mx, my, x2, y2, col, 2.2, 0.55);
      this._drawPacketOnBezier(ctx, x1, y1, mx, my, mx, my, x2, y2, t * 0.48 + idx * 0.21, col, 4.5, lbl);
    });

    const routers = [
      { x: pe1X, y: pe1Y, t: 'PE-1 Edge', s: 'SDN Ingress', c: '#C084FC', d: 'Metro transport ingress router with EVPN and SD-WAN uCPE onboarding' },
      { x: p1X, y: p1Y, t: 'SRv6 Core P1', s: 'Low Latency', c: '#E879F9', d: 'Segment Routing IPv6 path steering for 5G slicing and MEC traffic' },
      { x: p2X, y: p2Y, t: 'SR-MPLS P2', s: 'High Capacity', c: '#38BDF8', d: 'Cisco and Huawei SR-MPLS PoC transport with TI-LFA fast reroute' },
      { x: pe2X, y: pe2Y, t: 'PE-2 Core', s: 'Service Edge', c: '#C084FC', d: 'Carrier core handoff to 5G Core, OSS/BSS and MEC data centres' },
    ];
    routers.forEach((rt) => {
      this._drawArchNode(ctx, rt.x, rt.y, rt.t, rt.s, rt.c, isDark, this.hoveredSpot?.title === rt.t, 108, 48);
      this._addHotspot(rt.x, rt.y, 40, rt.t, rt.d, rt.c);
    });
    ctx.restore();

    // --- D. 5G Core + MEC & L2 to L7 Test Harness ---
    ctx.save();
    ctx.globalAlpha = dim('5g-core-test');
    this._drawGlowLine(ctx, pe2X + 54, pe2Y, pe2X + 100, pe2Y - 25, coreX - 70, coreY, coreX - 58, coreY, '#E879F9', 2.2, 0.6);
    this._drawPacketOnBezier(ctx, pe2X + 54, pe2Y, pe2X + 100, pe2Y - 25, coreX - 70, coreY, coreX - 58, coreY, t * 0.52, '#E879F9', 4.5, '5GC');

    // Orbiting MEC ring around 5G Core
    ctx.strokeStyle = 'rgba(232, 121, 249, 0.35)';
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.ellipse(coreX, coreY, 76, 42, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    this._drawArchNode(ctx, coreX, coreY, '5G Core + MEC', 'AMF / SMF / UPF', '#E879F9', isDark, this.hoveredSpot?.title === '5G Core + MEC', 124, 54);
    this._addHotspot(coreX, coreY, 46, '5G Core + MEC', 'Cloud-native 5G core, NFVI and Multi-Access Edge Computing', '#E879F9');

    // L2 to L7 Test Harness injecting load + oscilloscope waveform
    this._drawGlowLine(ctx, testX - 20, testY - 26, testX - 35, (testY + coreY) / 2, coreX + 15, (testY + coreY) / 2, coreX + 10, coreY + 28, '#34D399', 2, 0.7);
    this._drawPacketOnBezier(ctx, testX - 20, testY - 26, testX - 35, (testY + coreY) / 2, coreX + 15, (testY + coreY) / 2, coreX + 10, coreY + 28, t * 0.75, '#34D399', 4, 'UE LOAD');

    this._drawArchNode(ctx, testX, testY, 'L2 to L7 Test', 'UE Emulation', '#34D399', isDark, this.hoveredSpot?.title === 'L2 to L7 Test', 126, 52);
    this._addHotspot(testX, testY, 44, 'L2 to L7 Test', 'Core load generation, vulnerability security testing and 5G UE emulation', '#34D399');

    // Live mini load waveform under test node
    ctx.strokeStyle = '#34D399';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let i = -52; i <= 52; i += 4) {
      const wy = testY + 38 + Math.sin(t * 7 + i * 0.22) * 5 * Math.cos(i * 0.05);
      if (i === -52) ctx.moveTo(testX + i, wy);
      else ctx.lineTo(testX + i, wy);
    }
    ctx.stroke();
    ctx.restore();
  }

  /* =========================================================================
     2. AI ENGINEERING AND AGENTS (DUAL-PATH CONTEXT + 3D KNOWLEDGE GRAPH + MCP)
     ========================================================================= */
  _drawAIEngineering(ctx, w, h, t, isDark) {
    const mode = this.mode;
    const writeAlpha = mode === 'read-path' ? 0.2 : 1;
    const readAlpha = mode === 'write-path' ? 0.2 : 1;

    const cx = w * 0.50;
    const cy = h * 0.50;

    // --- Centerpiece: Rotating 3D-Projected Hybrid Knowledge Graph & pgvector Sphere ---
    const radius = Math.min(w * 0.11, 78);
    const projected = this.graphNodes.map((n) => {
      const cosY = Math.cos(t * 0.55);
      const sinY = Math.sin(t * 0.55);
      const x1 = n.x * cosY - n.z * sinY;
      const z1 = n.x * sinY + n.z * cosY;
      const cosX = Math.cos(0.35);
      const sinX = Math.sin(0.35);
      const y1 = n.y * cosX - z1 * sinX;
      const z2 = n.y * sinX + z1 * cosX;
      const scale = 1 / (2.4 - z2 * 0.65);
      return {
        sx: cx + x1 * radius * 1.45 * scale,
        sy: cy + y1 * radius * 1.45 * scale,
        z: z2,
        col: n.col,
      };
    });

    // Aura behind sphere
    const sphereGlow = ctx.createRadialGradient(cx, cy, 10, cx, cy, radius * 1.6);
    sphereGlow.addColorStop(0, 'rgba(129, 140, 248, 0.24)');
    sphereGlow.addColorStop(0.6, 'rgba(56, 189, 248, 0.08)');
    sphereGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sphereGlow;
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 1.6, 0, Math.PI * 2);
    ctx.fill();

    // Draw edges between nearby 3D graph nodes
    ctx.lineWidth = 1;
    for (let i = 0; i < projected.length; i++) {
      for (let j = i + 1; j < projected.length; j++) {
        const d = Math.hypot(projected[i].sx - projected[j].sx, projected[i].sy - projected[j].sy);
        if (d < 52) {
          ctx.strokeStyle = `rgba(129, 140, 248, ${(1 - d / 52) * 0.45})`;
          ctx.beginPath();
          ctx.moveTo(projected[i].sx, projected[i].sy);
          ctx.lineTo(projected[j].sx, projected[j].sy);
          ctx.stroke();
        }
      }
    }
    projected.forEach((p) => {
      ctx.fillStyle = p.col;
      ctx.globalAlpha = 0.45 + (p.z + 1) * 0.27;
      ctx.beginPath();
      ctx.arc(p.sx, p.sy, 2.2 + (p.z + 1) * 1.3, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    ctx.fillStyle = isDark ? '#F8FAFC' : '#09090B';
    ctx.font = '700 13px "Outfit", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Hybrid Graph + Vector', cx, cy + radius + 24);
    ctx.fillStyle = '#38BDF8';
    ctx.font = '500 10.5px "JetBrains Mono", monospace';
    ctx.fillText('PostgreSQL pgvector (Rebuildable)', cx, cy + radius + 40);
    this._addHotspot(cx, cy, radius, 'Hybrid Graph + Vector Index', 'Rebuildable pgvector knowledge graph with 1-hop entity expansion and provenance', '#818CF8');

    // --- Left: Write Path (Source Systems -> Authoring Agent -> Git PR Gate) ---
    ctx.save();
    ctx.globalAlpha = writeAlpha;
    const srcX = w * 0.12, srcY = h * 0.26;
    const gitX = w * 0.28, gitY = h * 0.26;
    this._drawGlowLine(ctx, srcX + 58, srcY, (srcX + gitX) / 2, srcY, (srcX + gitX) / 2, gitY, gitX - 58, gitY, '#818CF8', 2, 0.6);
    this._drawPacketOnBezier(ctx, srcX + 58, srcY, (srcX + gitX) / 2, srcY, (srcX + gitX) / 2, gitY, gitX - 58, gitY, t * 0.5, '#818CF8', 4, 'EVENTS');
    this._drawGlowLine(ctx, gitX + 58, gitY, gitX + 110, gitY, cx - 80, cy - 50, cx - radius * 0.7, cy - 20, '#38BDF8', 2, 0.65);
    this._drawPacketOnBezier(ctx, gitX + 58, gitY, gitX + 110, gitY, cx - 80, cy - 50, cx - radius * 0.7, cy - 20, t * 0.55 + 0.2, '#38BDF8', 4.5, 'PR MERGE');

    this._drawArchNode(ctx, srcX, srcY, 'Source Systems', 'Git, Jira, Docs', '#818CF8', isDark, this.hoveredSpot?.title === 'Source Systems', 120, 52);
    this._drawArchNode(ctx, gitX, gitY, 'Git Record', 'Human PR Review', '#38BDF8', isDark, this.hoveredSpot?.title === 'Git Record', 120, 52);
    this._addHotspot(srcX, srcY, 44, 'Source Systems', 'Code repos, Jira, Confluence and ServiceNow emit authoring events', '#818CF8');
    this._addHotspot(gitX, gitY, 44, 'Git Record', 'Single-claim knowledge notes reviewed by humans via pull requests', '#38BDF8');
    ctx.restore();

    // --- Right & Bottom: Read Path (MCP Bus -> Multi-Agent Swarm) ---
    ctx.save();
    ctx.globalAlpha = readAlpha;
    const mcpX = w * 0.72, mcpY = h * 0.50;
    const agents = [
      { x: w * 0.88, y: h * 0.22, t: 'Coding Agent', s: 'AI-Native SDLC', c: '#38BDF8', d: 'Governed developer agents with verified repo and platform context' },
      { x: w * 0.88, y: h * 0.50, t: 'FinOps Agent', s: '3 Weeks -> 3 Hrs', c: '#34D399', d: 'Multi-agent reserved capacity validation with explainable verdicts' },
      { x: w * 0.88, y: h * 0.78, t: 'AI SRE Agent', s: 'Root Cause AI', c: '#E879F9', d: 'AI-assisted incident correlation and telemetry root cause analysis' },
    ];

    this._drawGlowLine(ctx, cx + radius * 0.8, cy, (cx + mcpX) / 2, cy, (cx + mcpX) / 2, mcpY, mcpX - 58, mcpY, '#C084FC', 2.4, 0.7);
    this._drawPacketOnBezier(ctx, cx + radius * 0.8, cy, (cx + mcpX) / 2, cy, (cx + mcpX) / 2, mcpY, mcpX - 58, mcpY, t * 0.65, '#C084FC', 4.5, '1-HOP');

    agents.forEach((ag, idx) => {
      this._drawGlowLine(ctx, mcpX + 58, mcpY, mcpX + 95, mcpY, ag.x - 95, ag.y, ag.x - 58, ag.y, ag.c, 2, 0.6);
      this._drawPacketOnBezier(ctx, mcpX + 58, mcpY, mcpX + 95, mcpY, ag.x - 95, ag.y, ag.x - 58, ag.y, t * 0.58 + idx * 0.3, ag.c, 4, 'CITED');
      this._drawArchNode(ctx, ag.x, ag.y, ag.t, ag.s, ag.c, isDark, this.hoveredSpot?.title === ag.t, 122, 50);
      this._addHotspot(ag.x, ag.y, 44, ag.t, ag.d, ag.c);
    });

    this._drawArchNode(ctx, mcpX, mcpY, 'MCP Protocol', 'Auth + Provenance', '#C084FC', isDark, this.hoveredSpot?.title === 'MCP Protocol', 124, 56);
    this._addHotspot(mcpX, mcpY, 46, 'MCP Protocol', 'Permission-filtered retrieval returning version-pinned cited answers', '#C084FC');
    ctx.restore();
  }

  /* =========================================================================
     3. ENTERPRISE STRATEGY AND GOVERNANCE (OAUTH PRISM + STRIDE SHIELD + FINOPS)
     ========================================================================= */
  _drawStrategy(ctx, w, h, t, isDark) {
    const isThreatMode = this.mode === 'threat-block';
    const cy = h * 0.50;
    const idX = w * 0.16;
    const shieldX = w * 0.45;
    const gwX = w * 0.70;
    const finX = w * 0.88;

    // 1. OAuth RFC 8693 Identity Prism
    this._drawArchNode(ctx, idX, cy, 'OAuth RFC 8693', 'Token Exchange', '#818CF8', isDark, this.hoveredSpot?.title === 'OAuth RFC 8693', 130, 56);
    this._addHotspot(idX, cy, 48, 'OAuth RFC 8693', 'Scoped identity delegation preserving least-privilege human authorization', '#818CF8');

    // 2. Rotating Hexagonal STRIDE 6-Vector Policy Shield
    const shieldR = 64;
    ctx.save();
    ctx.translate(shieldX, cy);
    const shieldGlow = ctx.createRadialGradient(0, 0, 10, 0, 0, shieldR * 1.4);
    shieldGlow.addColorStop(0, isThreatMode ? 'rgba(244, 63, 94, 0.22)' : 'rgba(56, 189, 248, 0.22)');
    shieldGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = shieldGlow;
    ctx.beginPath();
    ctx.arc(0, 0, shieldR * 1.4, 0, Math.PI * 2);
    ctx.fill();

    // Outer rotating hex ring
    ctx.rotate(t * 0.25);
    ctx.strokeStyle = isThreatMode ? '#FB7185' : '#38BDF8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const hx = Math.cos(a) * shieldR;
      const hy = Math.sin(a) * shieldR;
      if (i === 0) ctx.moveTo(hx, hy);
      else ctx.lineTo(hx, hy);
    }
    ctx.closePath();
    ctx.stroke();

    // STRIDE vertex labels
    const strideLetters = ['S', 'T', 'R', 'I', 'D', 'E'];
    strideLetters.forEach((ch, i) => {
      const a = (i * Math.PI) / 3;
      const hx = Math.cos(a) * (shieldR + 14);
      const hy = Math.sin(a) * (shieldR + 14);
      ctx.fillStyle = isThreatMode ? '#FB7185' : '#38BDF8';
      ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(ch, hx, hy + 4);
    });
    ctx.restore();

    ctx.fillStyle = isDark ? '#F8FAFC' : '#09090B';
    ctx.font = '700 13px "Outfit", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('STRIDE Policy Gate', shieldX, cy - 4);
    ctx.fillStyle = isDark ? '#94A3B8' : '#475569';
    ctx.font = '500 10.5px "JetBrains Mono", monospace';
    ctx.fillText('OPA and Cedar', shieldX, cy + 14);
    this._addHotspot(shieldX, cy, shieldR, 'STRIDE Policy Gate', 'Six-vector threat modelling with OPA and Cedar policy-based access control', '#38BDF8');

    // Authorized flow
    this._drawGlowLine(ctx, idX + 65, cy, (idX + shieldX) / 2, cy, (idX + shieldX) / 2, cy, shieldX - shieldR, cy, '#818CF8', 2.2, 0.65);
    this._drawPacketOnBezier(ctx, idX + 65, cy, (idX + shieldX) / 2, cy, (idX + shieldX) / 2, cy, shieldX - shieldR, cy, t * 0.55, '#818CF8', 4.5, 'SCOPED');

    // Simulated Threat Vector deflected by STRIDE shield
    const threatP = (t * 0.72) % 1;
    const txStart = shieldX - 150, tyStart = cy - 115;
    const txHit = shieldX - 46, tyHit = cy - 44;
    if (isThreatMode || threatP < 0.75) {
      const p = Math.min(1, threatP * 1.4);
      const px = txStart + (txHit - txStart) * p;
      const py = tyStart + (tyHit - tyStart) * p;
      ctx.strokeStyle = 'rgba(251, 113, 133, 0.45)';
      ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(txStart, tyStart); ctx.lineTo(txHit, tyHit); ctx.stroke();
      ctx.setLineDash([]);
      if (p < 0.98) {
        ctx.fillStyle = '#FB7185';
        ctx.beginPath(); ctx.arc(px, py, 4.5, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.strokeStyle = '#FB7185';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(txHit, tyHit, 10 + (threatP - 0.7) * 40, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = '#FB7185';
        ctx.font = '600 10px "JetBrains Mono", monospace';
        ctx.fillText('BLOCKED', txHit - 12, tyHit - 16);
      }
    }

    // 3. Enterprise LLM Gateway -> Live FinOps Token Economics Bars
    this._drawGlowLine(ctx, shieldX + shieldR, cy, (shieldX + gwX) / 2, cy, (shieldX + gwX) / 2, cy, gwX - 60, cy, '#C084FC', 2.2, 0.65);
    this._drawPacketOnBezier(ctx, shieldX + shieldR, cy, (shieldX + gwX) / 2, cy, (shieldX + gwX) / 2, cy, gwX - 60, cy, t * 0.55 + 0.35, '#C084FC', 4.5, 'VERIFIED');

    this._drawArchNode(ctx, gwX, cy, 'LLM Gateway', 'Apigee + Quotas', '#C084FC', isDark, this.hoveredSpot?.title === 'LLM Gateway', 124, 56);
    this._addHotspot(gwX, cy, 46, 'LLM Gateway', 'Centralized rate limits, prompt caching and multi-provider routing', '#C084FC');

    // Live FinOps Token Metering Equalizer on far right
    this._drawGlowLine(ctx, gwX + 62, cy, gwX + 82, cy, finX - 60, cy, finX - 48, cy, '#34D399', 2, 0.6);
    this._drawPacketOnBezier(ctx, gwX + 62, cy, gwX + 82, cy, finX - 60, cy, finX - 48, cy, t * 0.65, '#34D399', 4, 'TOKENS');

    const bars = [
      { lbl: 'SDLC', col: '#38BDF8' },
      { lbl: 'FIN', col: '#34D399' },
      { lbl: 'SRE', col: '#E879F9' },
      { lbl: 'CTX', col: '#818CF8' },
    ];
    bars.forEach((b, i) => {
      const bx = finX - 38 + i * 24;
      const bh = 32 + Math.sin(t * 2.4 + i * 1.4) * 24 + 26;
      ctx.fillStyle = b.col + '33';
      ctx.strokeStyle = b.col;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(bx, cy + 44 - bh, 16, bh, 4);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = isDark ? '#94A3B8' : '#475569';
      ctx.font = '500 9px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(b.lbl, bx + 8, cy + 58);
    });
    ctx.fillStyle = '#34D399';
    ctx.font = '600 11px "Outfit", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Token Economics', finX, cy - 56);
    this._addHotspot(finX, cy, 52, 'Token Economics', 'Central FinOps spend attribution and unit economics across business units', '#34D399');
  }

  /* =========================================================================
     4. RESEARCH AND VISION AI (MAMBA-YOLO AUTONOMOUS DRIVING HUD + SSM WAVE)
     ========================================================================= */
  _drawMambaVision(ctx, w, h, t, isDark) {
    const isZeroShot = this.mode === 'zero-shot';
    const horizonY = h * 0.34;
    const cx = w * 0.44;

    // 1. Cyber Perspective Highway Geometry
    const roadGrad = ctx.createLinearGradient(0, horizonY, 0, h);
    roadGrad.addColorStop(0, isDark ? 'rgba(56, 189, 248, 0.06)' : 'rgba(79, 70, 229, 0.06)');
    roadGrad.addColorStop(1, isDark ? 'rgba(129, 140, 248, 0.16)' : 'rgba(79, 70, 229, 0.12)');
    ctx.fillStyle = roadGrad;
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.06, horizonY);
    ctx.lineTo(cx + w * 0.06, horizonY);
    ctx.lineTo(cx + w * 0.45, h);
    ctx.lineTo(cx - w * 0.45, h);
    ctx.closePath();
    ctx.fill();

    // Horizon line & lane edges
    ctx.strokeStyle = isDark ? 'rgba(56, 189, 248, 0.32)' : 'rgba(79, 70, 229, 0.32)';
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(0, horizonY); ctx.lineTo(w * 0.72, horizonY); ctx.stroke();

    for (const spread of [-0.44, -0.15, 0.15, 0.44]) {
      ctx.beginPath();
      ctx.moveTo(cx + spread * w * 0.12, horizonY);
      ctx.lineTo(cx + spread * w, h);
      ctx.stroke();
    }

    // Animated scrolling depth horizontal LiDAR scan ribs
    for (let i = 0; i < 6; i++) {
      const depth = ((t * 0.45 + i / 6) % 1);
      const y = horizonY + depth * depth * (h - horizonY);
      ctx.strokeStyle = `rgba(56, 189, 248, ${depth * 0.3})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx - depth * w * 0.44, y);
      ctx.lineTo(cx + depth * w * 0.44, y);
      ctx.stroke();
    }

    // 2. Sweeping Mamba Selective State-Space Scan Beam
    const scanX = ((t * 0.28) % 1) * (w * 0.70);
    const beam = ctx.createLinearGradient(scanX - 80, 0, scanX + 8, 0);
    beam.addColorStop(0, 'rgba(56, 189, 248, 0)');
    beam.addColorStop(1, 'rgba(56, 189, 248, 0.22)');
    ctx.fillStyle = beam;
    ctx.fillRect(scanX - 80, 0, 88, h);
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(scanX, 0); ctx.lineTo(scanX, h); ctx.stroke();

    // 3. Dynamic Autonomous Driving Bounding Reticles
    const detections = [
      { x: 0.22, y: 0.48, bw: 126, bh: 72, lbl: isZeroShot ? 'VEHICLE 0.96 (UNSEEN)' : 'VEHICLE 0.98 (KITTI)', col: '#38BDF8', d: 'Zero-shot vehicle detection under road domain shift using Mamba-YOLO' },
      { x: 0.46, y: 0.41, bw: 92, bh: 56, lbl: isZeroShot ? 'TRUCK 0.93' : 'TRUCK 0.96', col: '#818CF8', d: 'Long-range spatial feature tracking via linear-time selective state spaces' },
      { x: 0.61, y: 0.50, bw: 68, bh: 84, lbl: isZeroShot ? 'CYCLIST 0.91' : 'CYCLIST 0.95', col: '#E879F9', d: 'Small vulnerable road user detection with cross-dataset generalization' },
    ];

    detections.forEach((b, idx) => {
      const bx = b.x * w * 0.86 + Math.sin(t * 0.8 + idx) * 14;
      const by = b.y * h + Math.cos(t * 0.7 + idx) * 5;
      const locked = Math.abs(scanX - (bx + b.bw / 2)) < 95;
      const cLen = 14;

      ctx.strokeStyle = b.col;
      ctx.lineWidth = locked ? 2.6 : 1.6;
      // Corner HUD brackets
      ctx.beginPath();
      ctx.moveTo(bx, by + cLen); ctx.lineTo(bx, by); ctx.lineTo(bx + cLen, by);
      ctx.moveTo(bx + b.bw - cLen, by); ctx.lineTo(bx + b.bw, by); ctx.lineTo(bx + b.bw, by + cLen);
      ctx.moveTo(bx + b.bw, by + b.bh - cLen); ctx.lineTo(bx + b.bw, by + b.bh); ctx.lineTo(bx + b.bw - cLen, by + b.bh);
      ctx.moveTo(bx + cLen, by + b.bh); ctx.lineTo(bx, by + b.bh); ctx.lineTo(bx, by + b.bh - cLen);
      ctx.stroke();

      ctx.fillStyle = b.col + '18';
      ctx.fillRect(bx, by, b.bw, b.bh);

      ctx.fillStyle = b.col;
      ctx.fillRect(bx, by - 20, Math.max(b.bw, 128), 20);
      ctx.fillStyle = '#060609';
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText(b.lbl, bx + 6, by - 6);

      this._addHotspot(bx + b.bw / 2, by + b.bh / 2, 46, b.lbl, b.d, b.col);
    });

    // 4. Right Telemetry Panel: Mamba Selective State-Space Wave + Generalization Bars
    const px = w * 0.73;
    const pw = w * 0.25;
    ctx.fillStyle = isDark ? 'rgba(13, 15, 24, 0.90)' : 'rgba(255, 255, 255, 0.94)';
    ctx.strokeStyle = isDark ? 'rgba(129, 140, 248, 0.32)' : 'rgba(79, 70, 229, 0.25)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(px, 22, pw, h - 44, 14);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#38BDF8';
    ctx.font = '700 11px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('MAMBA SSM STATE', px + 16, 46);

    ctx.fillStyle = isDark ? '#94A3B8' : '#475569';
    ctx.font = '400 10.5px "JetBrains Mono", monospace';
    ctx.fillText('h(t) = A h(t-1) + B x(t)', px + 16, 65);

    // Animated SSM continuous state wave
    ctx.strokeStyle = '#E879F9';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x < pw - 32; x += 3) {
      const wy = 122 + Math.sin(t * 4 + x * 0.08) * 18 * Math.sin(x * 0.025 + t);
      if (x === 0) ctx.moveTo(px + 16 + x, wy);
      else ctx.lineTo(px + 16 + x, wy);
    }
    ctx.stroke();

    // Benchmark mode readout
    ctx.fillStyle = isDark ? '#F8FAFC' : '#09090B';
    ctx.font = '600 12px "Outfit", sans-serif';
    ctx.fillText(isZeroShot ? 'Zero-Shot Domain Shift' : 'KITTI Baseline Training', px + 16, 186);

    const drawBar = (y, label, pct, col) => {
      ctx.fillStyle = isDark ? '#94A3B8' : '#475569';
      ctx.font = '500 10px "JetBrains Mono", monospace';
      ctx.fillText(label, px + 16, y);
      ctx.fillStyle = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.08)';
      ctx.beginPath(); ctx.roundRect(px + 16, y + 7, pw - 32, 10, 5); ctx.fill();
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.roundRect(px + 16, y + 7, (pw - 32) * pct, 10, 5); ctx.fill();
    };
    drawBar(216, 'Mamba-YOLO Generalization', isZeroShot ? 0.88 : 0.94, '#38BDF8');
    drawBar(260, 'YOLO Baseline Reference', isZeroShot ? 0.72 : 0.91, '#818CF8');

    ctx.fillStyle = '#34D399';
    ctx.font = '600 10px "JetBrains Mono", monospace';
    ctx.fillText('STATUS: MSC RESEARCH IN PROGRESS', px + 16, h - 42);
    this._addHotspot(px + pw / 2, h * 0.5, 70, 'Mamba-YOLO MSc Research', 'Active University of Moratuwa thesis evaluating cross-dataset generalization', '#E879F9');
  }

  /* =========================================================================
     5. CAREER JOURNEY (ASCENDING ORBITAL CONSTELLATION)
     ========================================================================= */
  _drawCareer(ctx, w, h, t, isDark) {
    const stages = [
      {
        x: w * 0.18, y: h * 0.68, r: 42, col: '#38BDF8',
        title: 'Dialog Axiata', sub: '2016 to 2022',
        detail: 'Carrier Transport, GPON, SR-MPLS, SRv6, 5G Core Testing and SD-WAN',
        sats: ['GPON', 'SRv6', '5G Sync', 'L2-L7'],
      },
      {
        x: w * 0.50, y: h * 0.48, r: 46, col: '#818CF8',
        title: 'Just In Time Tech', sub: '2022 to 2024',
        detail: 'Built Telecom Practice, Open RAN, Won TRCSL IMEI and Founded AI Team',
        sats: ['Open RAN', 'TRCSL', 'OSS/BSS', 'RAG'],
      },
      {
        x: w * 0.82, y: h * 0.28, r: 52, col: '#E879F9',
        title: 'Sysco LABS', sub: '2024 to Present',
        detail: 'AI Architect leading Context Platform, Agentic FinOps, AI SRE and AI-Native SDLC',
        sats: ['Context', 'MCP', 'FinOps', 'AI SRE'],
      },
    ];

    // Ascending energy spline between career planets
    for (let i = 0; i < stages.length - 1; i++) {
      const a = stages[i], b = stages[i + 1];
      this._drawGlowLine(ctx, a.x, a.y, (a.x + b.x) / 2, a.y, (a.x + b.x) / 2, b.y, b.x, b.y, a.col, 2.8, 0.55);
      for (let k = 0; k < 2; k++) {
        this._drawPacketOnBezier(ctx, a.x, a.y, (a.x + b.x) / 2, a.y, (a.x + b.x) / 2, b.y, b.x, b.y, t * 0.4 + k * 0.5, b.col, 5);
      }
    }

    // Draw planets and orbiting capability satellites
    stages.forEach((st, idx) => {
      const glow = ctx.createRadialGradient(st.x, st.y, 10, st.x, st.y, st.r * 2.1);
      glow.addColorStop(0, st.col + '40');
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(st.x, st.y, st.r * 2.1, 0, Math.PI * 2);
      ctx.fill();

      // Orbit ring
      const orbitR = st.r + 28;
      ctx.strokeStyle = st.col + '44';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(st.x, st.y, orbitR, 0, Math.PI * 2);
      ctx.stroke();

      // Orbiting satellites
      st.sats.forEach((sat, si) => {
        const angle = t * (0.45 + idx * 0.1) + (si * Math.PI * 2) / st.sats.length;
        const sx = st.x + Math.cos(angle) * orbitR;
        const sy = st.y + Math.sin(angle) * orbitR;
        ctx.fillStyle = st.col;
        ctx.beginPath();
        ctx.arc(sx, sy, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = isDark ? '#E2E8F0' : '#1E293B';
        ctx.font = '600 9.5px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(sat, sx, sy - 8);
      });

      // Core planet circle
      ctx.fillStyle = isDark ? 'rgba(13, 15, 24, 0.96)' : 'rgba(255, 255, 255, 0.98)';
      ctx.strokeStyle = st.col;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = isDark ? '#F8FAFC' : '#09090B';
      ctx.font = '700 12.5px "Outfit", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(st.title, st.x, st.y - 2);
      ctx.fillStyle = st.col;
      ctx.font = '500 10px "JetBrains Mono", monospace';
      ctx.fillText(st.sub, st.x, st.y + 14);

      this._addHotspot(st.x, st.y, st.r + 16, st.title, st.detail, st.col);
    });
  }

  /* =========================================================================
     6. LIVE GITHUB AND OPEN SOURCE (BRANCHING DAG + ACTIONS + LIVE DEPLOY)
     ========================================================================= */
  _drawGitHub(ctx, w, h, t, isDark) {
    const cy = h * 0.50;
    const x1 = w * 0.14, x2 = w * 0.36, x3 = w * 0.62, x4 = w * 0.85;

    // Git branch curves converging into main push
    [-64, 0, 64].forEach((dy, i) => {
      const col = i === 0 ? '#818CF8' : i === 1 ? '#38BDF8' : '#E879F9';
      this._drawGlowLine(ctx, x1, cy + dy, x1 + 70, cy + dy, x2 - 70, cy, x2, cy, col, 2.2, 0.65);
      this._drawPacketOnBezier(ctx, x1, cy + dy, x1 + 70, cy + dy, x2 - 70, cy, x2, cy, t * 0.5 + i * 0.33, col, 4);
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.arc(x1, cy + dy, 6, 0, Math.PI * 2); ctx.fill();
    });

    this._drawGlowLine(ctx, x2 + 60, cy, (x2 + x3) / 2, cy, (x2 + x3) / 2, cy, x3 - 60, cy, '#38BDF8', 2.4, 0.7);
    this._drawPacketOnBezier(ctx, x2 + 60, cy, (x2 + x3) / 2, cy, (x2 + x3) / 2, cy, x3 - 60, cy, t * 0.6, '#38BDF8', 4.5, 'WEBHOOK');

    this._drawGlowLine(ctx, x3 + 60, cy, (x3 + x4) / 2, cy, (x3 + x4) / 2, cy, x4 - 60, cy, '#34D399', 2.4, 0.7);
    this._drawPacketOnBezier(ctx, x3 + 60, cy, (x3 + x4) / 2, cy, (x3 + x4) / 2, cy, x4 - 60, cy, t * 0.6 + 0.35, '#34D399', 4.5, 'DEPLOY');

    // Pulsing live deployment rings around Live Portfolio
    for (let r = 0; r < 3; r++) {
      const p = (t * 0.55 + r / 3) % 1;
      ctx.strokeStyle = `rgba(52, 211, 153, ${(1 - p) * 0.6})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(x4, cy, 42 + p * 46, 0, Math.PI * 2);
      ctx.stroke();
    }

    this._drawArchNode(ctx, x2, cy, 'GitHub Push', 'Public Repos', '#818CF8', isDark, this.hoveredSpot?.title === 'GitHub Push', 124, 54);
    this._drawArchNode(ctx, x3, cy, 'Actions Sync', 'JSON + Pages', '#38BDF8', isDark, this.hoveredSpot?.title === 'Actions Sync', 124, 54);
    this._drawArchNode(ctx, x4, cy, 'Live Portfolio', 'Auto-Updated', '#34D399', isDark, this.hoveredSpot?.title === 'Live Portfolio', 124, 54);

    this._addHotspot(x2, cy, 48, 'GitHub Push', 'Any push to public repositories triggers automatic metadata discovery', '#818CF8');
    this._addHotspot(x3, cy, 48, 'Actions Sync', 'Scheduled workflow and live browser GitHub API fetch keep repos fresh', '#38BDF8');
    this._addHotspot(x4, cy, 48, 'Live Portfolio', 'Zero manual maintenance across amilawjsr.github.io and MUSICA Studio', '#34D399');
  }
}
