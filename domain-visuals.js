/**
 * Amila Wijesooriya Gallery-Monochrome Interactive Architecture Visualization Engine
 * Pure white-to-black / obsidian-to-silver architectural drafting simulations for all 6 domains.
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

    this.graphNodes = Array.from({ length: 24 }, (_, i) => {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / 24);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      return {
        x: Math.sin(phi) * Math.cos(theta),
        y: Math.sin(phi) * Math.sin(theta),
        z: Math.cos(phi),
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
      this.ripples.push({ x: e.clientX - rect.left, y: e.clientY - rect.top, r: 4, alpha: 0.85 });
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
    this.ripples.push({ x: this.w * 0.5, y: this.h * 0.5, r: 10, alpha: 0.65 });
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

  _palette(isDark) {
    return isDark
      ? {
          ink: '#F7F7F5',
          inkRgb: '247, 247, 245',
          mid: '#A1A1AA',
          dim: '#71717A',
          cardBg: 'rgba(16, 16, 20, 0.94)',
          cardInvBg: '#F7F7F5',
          cardInvText: '#09090B',
          grid: 'rgba(255, 255, 255, 0.045)',
        }
      : {
          ink: '#09090B',
          inkRgb: '9, 9, 11',
          mid: '#52525B',
          dim: '#71717A',
          cardBg: 'rgba(255, 255, 255, 0.96)',
          cardInvBg: '#09090B',
          cardInvText: '#FAFAFA',
          grid: 'rgba(9, 9, 11, 0.055)',
        };
  }

  _addHotspot(x, y, r, title, detail) {
    this.hotspots.push({ x, y, r, title, detail });
  }

  _drawGlowLine(ctx, x1, y1, cx1, cy1, cx2, cy2, x2, y2, pal, width = 1.5, alpha = 0.28, dashed = false) {
    ctx.save();
    ctx.strokeStyle = `rgba(${pal.inkRgb}, ${alpha})`;
    ctx.lineWidth = width;
    if (dashed) ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.bezierCurveTo(cx1, cy1, cx2, cy2, x2, y2);
    ctx.stroke();
    ctx.restore();
  }

  _drawPacketOnBezier(ctx, x1, y1, cx1, cy1, cx2, cy2, x2, y2, t, pal, radius = 4, label = '') {
    const p = ((t % 1) + 1) % 1;
    const inv = 1 - p;
    const px = inv * inv * inv * x1 + 3 * inv * inv * p * cx1 + 3 * inv * p * p * cx2 + p * p * p * x2;
    const py = inv * inv * inv * y1 + 3 * inv * inv * p * cy1 + 3 * inv * p * p * cy2 + p * p * p * y2;

    const g = ctx.createRadialGradient(px, py, 0, px, py, radius * 3.2);
    g.addColorStop(0, `rgba(${pal.inkRgb}, 0.55)`);
    g.addColorStop(1, `rgba(${pal.inkRgb}, 0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(px, py, radius * 3.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = pal.ink;
    ctx.beginPath();
    ctx.arc(px, py, radius * 0.72, 0, Math.PI * 2);
    ctx.fill();

    if (label) {
      ctx.save();
      ctx.font = '500 9.5px "IBM Plex Mono", monospace';
      ctx.fillStyle = pal.mid;
      ctx.textAlign = 'center';
      ctx.fillText(label, px, py - 10);
      ctx.restore();
    }
  }

  _drawArchNode(ctx, x, y, title, sub, pal, highlighted = false, wBox = 128, hBox = 54) {
    ctx.save();
    if (highlighted) {
      const halo = ctx.createRadialGradient(x, y, 8, x, y, wBox * 0.75);
      halo.addColorStop(0, `rgba(${pal.inkRgb}, 0.18)`);
      halo.addColorStop(1, `rgba(${pal.inkRgb}, 0)`);
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(x, y, wBox * 0.75, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = highlighted ? pal.cardInvBg : pal.cardBg;
    ctx.strokeStyle = highlighted ? pal.ink : `rgba(${pal.inkRgb}, 0.35)`;
    ctx.lineWidth = highlighted ? 1.8 : 1.25;
    ctx.beginPath();
    ctx.roundRect(x - wBox / 2, y - hBox / 2, wBox, hBox, 10);
    ctx.fill();
    ctx.stroke();

    // Precision top ink bar
    ctx.fillStyle = highlighted ? pal.cardInvText : pal.ink;
    ctx.fillRect(x - wBox / 2 + 14, y - hBox / 2, wBox - 28, 2);

    ctx.fillStyle = highlighted ? pal.cardInvText : pal.ink;
    ctx.font = '700 12.5px "Syne", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, x, y - 3);

    ctx.fillStyle = highlighted ? pal.cardInvText : pal.dim;
    ctx.globalAlpha = highlighted ? 0.75 : 1;
    ctx.font = '400 10px "IBM Plex Mono", monospace';
    ctx.fillText(sub, x, y + 14);
    ctx.restore();
  }

  render() {
    const { ctx, w, h, time } = this;
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const pal = this._palette(isDark);
    this.hotspots = [];
    ctx.clearRect(0, 0, w, h);

    // Subtle monochrome white-to-black radial studio wash
    const bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.45, 20, w * 0.5, h * 0.5, w * 0.72);
    bgGrad.addColorStop(0, `rgba(${pal.inkRgb}, 0.04)`);
    bgGrad.addColorStop(1, `rgba(${pal.inkRgb}, 0)`);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Precision Swiss architectural drafting grid
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    const step = 44;
    for (let x = (time * 6) % step; x < w; x += step) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
    for (let y = 24; y < h; y += step) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }

    switch (this.domainId) {
      case 'telecom-networks':
        this._drawTelecom(ctx, w, h, time, pal);
        break;
      case 'ai-engineering':
        this._drawAIEngineering(ctx, w, h, time, pal);
        break;
      case 'enterprise-strategy':
        this._drawStrategy(ctx, w, h, time, pal);
        break;
      case 'research-education':
        this._drawMambaVision(ctx, w, h, time, pal);
        break;
      case 'career-journey':
        this._drawCareer(ctx, w, h, time, pal);
        break;
      case 'github-code':
        this._drawGitHub(ctx, w, h, time, pal);
        break;
      default:
        this._drawAIEngineering(ctx, w, h, time, pal);
    }

    // Click pulse rings
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const rp = this.ripples[i];
      rp.r += 4.5;
      rp.alpha -= 0.022;
      if (rp.alpha <= 0) {
        this.ripples.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.strokeStyle = `rgba(${pal.inkRgb}, ${rp.alpha})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    this.hoveredSpot = null;
    if (this.mouse.active) {
      for (const spot of this.hotspots) {
        if (Math.hypot(this.mouse.x - spot.x, this.mouse.y - spot.y) <= spot.r) {
          this.hoveredSpot = spot;
          break;
        }
      }
    }
    this.canvas.style.cursor = this.hoveredSpot ? 'pointer' : 'crosshair';
    if (this.hoveredSpot) this._drawTooltip(ctx, w, h, this.hoveredSpot, pal);
  }

  _drawTooltip(ctx, w, h, spot, pal) {
    ctx.save();
    ctx.font = '700 12px "Syne", sans-serif';
    const tw1 = ctx.measureText(spot.title).width;
    ctx.font = '400 11px "Manrope", sans-serif';
    const tw2 = ctx.measureText(spot.detail).width;
    const boxW = Math.min(w - 24, Math.max(tw1, tw2) + 32);
    const boxH = 54;
    let tx = spot.x - boxW / 2;
    let ty = spot.y - spot.r - boxH - 12;
    if (tx < 12) tx = 12;
    if (tx + boxW > w - 12) tx = w - boxW - 12;
    if (ty < 12) ty = spot.y + spot.r + 12;

    ctx.fillStyle = pal.cardInvBg;
    ctx.beginPath();
    ctx.roundRect(tx, ty, boxW, boxH, 10);
    ctx.fill();

    ctx.fillStyle = pal.cardInvText;
    ctx.font = '700 12px "Syne", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(spot.title, tx + 14, ty + 21);

    ctx.globalAlpha = 0.78;
    ctx.font = '400 11px "Manrope", sans-serif';
    ctx.fillText(spot.detail, tx + 14, ty + 40);
    ctx.restore();
  }

  /* 1. TELECOM AND 5G NETWORKS */
  _drawTelecom(ctx, w, h, t, pal) {
    const mode = this.mode;
    const dim = (sec) => (mode === 'end-to-end' || mode === sec ? 1 : 0.18);

    const ranX = w * 0.10, ranY = h * 0.30;
    const gponX = w * 0.10, gponY = h * 0.72;
    const splitX = w * 0.25, splitY = h * 0.72;
    const pe1X = w * 0.37, pe1Y = h * 0.50;
    const p1X = w * 0.50, p1Y = h * 0.24;
    const p2X = w * 0.50, p2Y = h * 0.76;
    const pe2X = w * 0.63, pe2Y = h * 0.50;
    const coreX = w * 0.79, coreY = h * 0.36;
    const testX = w * 0.84, testY = h * 0.75;

    ctx.save();
    ctx.globalAlpha = dim('end-to-end');
    for (let r = 0; r < 4; r++) {
      const p = (t * 0.65 + r / 4) % 1;
      ctx.strokeStyle = `rgba(${pal.inkRgb}, ${(1 - p) * 0.55})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(ranX, ranY - 24, 14 + p * 54, -Math.PI * 0.85, -Math.PI * 0.15);
      ctx.stroke();
    }
    this._drawGlowLine(ctx, ranX + 55, ranY, ranX + 120, ranY, pe1X - 80, pe1Y - 30, pe1X - 30, pe1Y, pal, 1.8, 0.35);
    this._drawPacketOnBezier(ctx, ranX + 55, ranY, ranX + 120, ranY, pe1X - 80, pe1Y - 30, pe1X - 30, pe1Y, t * 0.5, pal, 4, 'eCPRI');
    this._drawArchNode(ctx, ranX, ranY, '5G Open RAN', 'RU / DU / CU', pal, this.hoveredSpot?.title === '5G Open RAN', 118, 52);
    this._addHotspot(ranX, ranY, 44, '5G Open RAN', 'Disaggregated radio access with beamforming and 5G precision timing sync');
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = dim('gpon-optics');
    [-34, 0, 34].forEach((dy, idx) => {
      const ox = gponX - 42, oy = gponY + dy;
      this._drawGlowLine(ctx, ox, oy, gponX + 20, oy, splitX - 30, splitY, splitX, splitY, pal, 1.6, 0.38);
      this._drawPacketOnBezier(ctx, ox, oy, gponX + 20, oy, splitX - 30, splitY, splitX, splitY, t * 0.55 + idx * 0.33, pal, 3.5);
      this._drawPacketOnBezier(ctx, splitX, splitY, splitX - 30, splitY, gponX + 20, oy, ox, oy, t * 0.42 + idx * 0.25, pal, 2.8);
    });
    ctx.fillStyle = `rgba(${pal.inkRgb}, 0.10)`;
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(splitX - 20, splitY - 22);
    ctx.lineTo(splitX + 22, splitY);
    ctx.lineTo(splitX - 20, splitY + 22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = pal.ink;
    ctx.font = '500 10px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('GPON 1:N', splitX, splitY + 36);
    ctx.fillStyle = pal.dim;
    ctx.fillText('1490nm / 1310nm', splitX, splitY + 49);

    this._drawGlowLine(ctx, splitX + 22, splitY, splitX + 60, splitY, pe1X - 60, pe1Y + 40, pe1X - 25, pe1Y, pal, 2, 0.42);
    this._drawPacketOnBezier(ctx, splitX + 22, splitY, splitX + 60, splitY, pe1X - 60, pe1Y + 40, pe1X - 25, pe1Y, t * 0.6, pal, 4, 'OLT');
    this._addHotspot(splitX, splitY, 38, 'GPON Passive Optical Splitter', 'Nokia, Huawei and ZTE lab PoCs delivering nationwide fibre broadband access');
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = dim('srv6-mesh');
    const meshEdges = [
      [pe1X, pe1Y, p1X, p1Y, 'SID-101', false],
      [p1X, p1Y, pe2X, pe2Y, 'SRv6', false],
      [pe1X, pe1Y, p2X, p2Y, 'EVPN', false],
      [p2X, p2Y, pe2X, pe2Y, 'SR-MPLS', false],
      [p1X, p1Y, p2X, p2Y, 'TI-LFA', true],
    ];
    meshEdges.forEach(([x1, y1, x2, y2, lbl, dash], idx) => {
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
      this._drawGlowLine(ctx, x1, y1, mx, my, mx, my, x2, y2, pal, 1.8, 0.38, dash);
      this._drawPacketOnBezier(ctx, x1, y1, mx, my, mx, my, x2, y2, t * 0.48 + idx * 0.21, pal, 4, lbl);
    });
    const routers = [
      { x: pe1X, y: pe1Y, t: 'PE-1 Edge', s: 'SDN Ingress', d: 'Metro transport ingress router with EVPN and SD-WAN uCPE onboarding' },
      { x: p1X, y: p1Y, t: 'SRv6 Core P1', s: 'Low Latency', d: 'Segment Routing IPv6 path steering for 5G slicing and MEC traffic' },
      { x: p2X, y: p2Y, t: 'SR-MPLS P2', s: 'High Capacity', d: 'Cisco and Huawei SR-MPLS PoC transport with TI-LFA fast reroute' },
      { x: pe2X, y: pe2Y, t: 'PE-2 Core', s: 'Service Edge', d: 'Carrier core handoff to 5G Core, OSS/BSS and MEC data centres' },
    ];
    routers.forEach((rt) => {
      this._drawArchNode(ctx, rt.x, rt.y, rt.t, rt.s, pal, this.hoveredSpot?.title === rt.t, 110, 48);
      this._addHotspot(rt.x, rt.y, 40, rt.t, rt.d);
    });
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = dim('5g-core-test');
    this._drawGlowLine(ctx, pe2X + 54, pe2Y, pe2X + 100, pe2Y - 25, coreX - 70, coreY, coreX - 58, coreY, pal, 2, 0.4);
    this._drawPacketOnBezier(ctx, pe2X + 54, pe2Y, pe2X + 100, pe2Y - 25, coreX - 70, coreY, coreX - 58, coreY, t * 0.52, pal, 4, '5GC');

    ctx.strokeStyle = `rgba(${pal.inkRgb}, 0.28)`;
    ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.ellipse(coreX, coreY, 76, 42, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);

    this._drawArchNode(ctx, coreX, coreY, '5G Core + MEC', 'AMF / SMF / UPF', pal, this.hoveredSpot?.title === '5G Core + MEC', 124, 54);
    this._addHotspot(coreX, coreY, 46, '5G Core + MEC', 'Cloud-native 5G core, NFVI and Multi-Access Edge Computing');

    this._drawGlowLine(ctx, testX - 20, testY - 26, testX - 35, (testY + coreY) / 2, coreX + 15, (testY + coreY) / 2, coreX + 10, coreY + 28, pal, 1.8, 0.45, true);
    this._drawPacketOnBezier(ctx, testX - 20, testY - 26, testX - 35, (testY + coreY) / 2, coreX + 15, (testY + coreY) / 2, coreX + 10, coreY + 28, t * 0.75, pal, 3.8, 'UE LOAD');

    this._drawArchNode(ctx, testX, testY, 'L2 to L7 Test', 'UE Emulation', pal, this.hoveredSpot?.title === 'L2 to L7 Test', 126, 52);
    this._addHotspot(testX, testY, 44, 'L2 to L7 Test', 'Core load generation, vulnerability security testing and 5G UE emulation');

    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let i = -52; i <= 52; i += 4) {
      const wy = testY + 38 + Math.sin(t * 7 + i * 0.22) * 5 * Math.cos(i * 0.05);
      if (i === -52) ctx.moveTo(testX + i, wy);
      else ctx.lineTo(testX + i, wy);
    }
    ctx.stroke();
    ctx.restore();
  }

  /* 2. AI ENGINEERING AND AGENTS */
  _drawAIEngineering(ctx, w, h, t, pal) {
    const mode = this.mode;
    const writeAlpha = mode === 'read-path' ? 0.18 : 1;
    const readAlpha = mode === 'write-path' ? 0.18 : 1;
    const cx = w * 0.50, cy = h * 0.50;
    const radius = Math.min(w * 0.11, 78);

    const projected = this.graphNodes.map((n) => {
      const cosY = Math.cos(t * 0.52), sinY = Math.sin(t * 0.52);
      const x1 = n.x * cosY - n.z * sinY;
      const z1 = n.x * sinY + n.z * cosY;
      const cosX = Math.cos(0.35), sinX = Math.sin(0.35);
      const y1 = n.y * cosX - z1 * sinX;
      const z2 = n.y * sinX + z1 * cosX;
      const scale = 1 / (2.4 - z2 * 0.65);
      return { sx: cx + x1 * radius * 1.45 * scale, sy: cy + y1 * radius * 1.45 * scale, z: z2 };
    });

    const sphereGlow = ctx.createRadialGradient(cx, cy, 10, cx, cy, radius * 1.55);
    sphereGlow.addColorStop(0, `rgba(${pal.inkRgb}, 0.12)`);
    sphereGlow.addColorStop(1, `rgba(${pal.inkRgb}, 0)`);
    ctx.fillStyle = sphereGlow;
    ctx.beginPath(); ctx.arc(cx, cy, radius * 1.55, 0, Math.PI * 2); ctx.fill();

    ctx.lineWidth = 1;
    for (let i = 0; i < projected.length; i++) {
      for (let j = i + 1; j < projected.length; j++) {
        const d = Math.hypot(projected[i].sx - projected[j].sx, projected[i].sy - projected[j].sy);
        if (d < 52) {
          ctx.strokeStyle = `rgba(${pal.inkRgb}, ${(1 - d / 52) * 0.35})`;
          ctx.beginPath(); ctx.moveTo(projected[i].sx, projected[i].sy); ctx.lineTo(projected[j].sx, projected[j].sy); ctx.stroke();
        }
      }
    }
    projected.forEach((p) => {
      ctx.fillStyle = `rgba(${pal.inkRgb}, ${0.35 + (p.z + 1) * 0.32})`;
      ctx.beginPath(); ctx.arc(p.sx, p.sy, 2.2 + (p.z + 1) * 1.2, 0, Math.PI * 2); ctx.fill();
    });

    ctx.fillStyle = pal.ink;
    ctx.font = '700 13px "Syne", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Hybrid Graph + Vector', cx, cy + radius + 24);
    ctx.fillStyle = pal.dim;
    ctx.font = '400 10px "IBM Plex Mono", monospace';
    ctx.fillText('PostgreSQL pgvector (Rebuildable)', cx, cy + radius + 40);
    this._addHotspot(cx, cy, radius, 'Hybrid Graph + Vector Index', 'Rebuildable pgvector knowledge graph with 1-hop entity expansion and provenance');

    ctx.save();
    ctx.globalAlpha = writeAlpha;
    const srcX = w * 0.12, srcY = h * 0.26;
    const gitX = w * 0.28, gitY = h * 0.26;
    this._drawGlowLine(ctx, srcX + 58, srcY, (srcX + gitX) / 2, srcY, (srcX + gitX) / 2, gitY, gitX - 58, gitY, pal, 1.8, 0.42);
    this._drawPacketOnBezier(ctx, srcX + 58, srcY, (srcX + gitX) / 2, srcY, (srcX + gitX) / 2, gitY, gitX - 58, gitY, t * 0.5, pal, 4, 'EVENTS');
    this._drawGlowLine(ctx, gitX + 58, gitY, gitX + 110, gitY, cx - 80, cy - 50, cx - radius * 0.7, cy - 20, pal, 1.8, 0.42);
    this._drawPacketOnBezier(ctx, gitX + 58, gitY, gitX + 110, gitY, cx - 80, cy - 50, cx - radius * 0.7, cy - 20, t * 0.55 + 0.2, pal, 4, 'PR MERGE');

    this._drawArchNode(ctx, srcX, srcY, 'Source Systems', 'Git, Jira, Docs', pal, this.hoveredSpot?.title === 'Source Systems', 120, 52);
    this._drawArchNode(ctx, gitX, gitY, 'Git Record', 'Human PR Review', pal, this.hoveredSpot?.title === 'Git Record', 120, 52);
    this._addHotspot(srcX, srcY, 44, 'Source Systems', 'Code repos, Jira, Confluence and ServiceNow emit authoring events');
    this._addHotspot(gitX, gitY, 44, 'Git Record', 'Single-claim knowledge notes reviewed by humans via pull requests');
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = readAlpha;
    const mcpX = w * 0.72, mcpY = h * 0.50;
    const agents = [
      { x: w * 0.88, y: h * 0.22, t: 'Coding Agent', s: 'AI-Native SDLC', d: 'Governed developer agents with verified repo and platform context' },
      { x: w * 0.88, y: h * 0.50, t: 'FinOps Agent', s: '3 Weeks to 3 Hrs', d: 'Multi-agent reserved capacity validation with explainable verdicts' },
      { x: w * 0.88, y: h * 0.78, t: 'AI SRE Agent', s: 'Root Cause AI', d: 'AI-assisted incident correlation and telemetry root cause analysis' },
    ];

    this._drawGlowLine(ctx, cx + radius * 0.8, cy, (cx + mcpX) / 2, cy, (cx + mcpX) / 2, mcpY, mcpX - 58, mcpY, pal, 2, 0.45);
    this._drawPacketOnBezier(ctx, cx + radius * 0.8, cy, (cx + mcpX) / 2, cy, (cx + mcpX) / 2, mcpY, mcpX - 58, mcpY, t * 0.65, pal, 4, '1-HOP');

    agents.forEach((ag, idx) => {
      this._drawGlowLine(ctx, mcpX + 58, mcpY, mcpX + 95, mcpY, ag.x - 95, ag.y, ag.x - 58, ag.y, pal, 1.8, 0.38);
      this._drawPacketOnBezier(ctx, mcpX + 58, mcpY, mcpX + 95, mcpY, ag.x - 95, ag.y, ag.x - 58, ag.y, t * 0.58 + idx * 0.3, pal, 3.8, 'CITED');
      this._drawArchNode(ctx, ag.x, ag.y, ag.t, ag.s, pal, this.hoveredSpot?.title === ag.t, 122, 50);
      this._addHotspot(ag.x, ag.y, 44, ag.t, ag.d);
    });

    this._drawArchNode(ctx, mcpX, mcpY, 'MCP Protocol', 'Auth + Provenance', pal, this.hoveredSpot?.title === 'MCP Protocol', 124, 56);
    this._addHotspot(mcpX, mcpY, 46, 'MCP Protocol', 'Permission-filtered retrieval returning version-pinned cited answers');
    ctx.restore();
  }

  /* 3. ENTERPRISE STRATEGY AND GOVERNANCE */
  _drawStrategy(ctx, w, h, t, pal) {
    const isThreatMode = this.mode === 'threat-block';
    const cy = h * 0.50;
    const idX = w * 0.16, shieldX = w * 0.45, gwX = w * 0.70, finX = w * 0.88;

    this._drawArchNode(ctx, idX, cy, 'OAuth RFC 8693', 'Token Exchange', pal, this.hoveredSpot?.title === 'OAuth RFC 8693', 130, 56);
    this._addHotspot(idX, cy, 48, 'OAuth RFC 8693', 'Scoped identity delegation preserving least-privilege human authorization');

    const shieldR = 64;
    ctx.save();
    ctx.translate(shieldX, cy);
    const shieldGlow = ctx.createRadialGradient(0, 0, 10, 0, 0, shieldR * 1.45);
    shieldGlow.addColorStop(0, `rgba(${pal.inkRgb}, ${isThreatMode ? 0.18 : 0.10})`);
    shieldGlow.addColorStop(1, `rgba(${pal.inkRgb}, 0)`);
    ctx.fillStyle = shieldGlow;
    ctx.beginPath(); ctx.arc(0, 0, shieldR * 1.45, 0, Math.PI * 2); ctx.fill();

    ctx.rotate(t * 0.25);
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = isThreatMode ? 2.4 : 1.6;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const hx = Math.cos(a) * shieldR, hy = Math.sin(a) * shieldR;
      if (i === 0) ctx.moveTo(hx, hy); else ctx.lineTo(hx, hy);
    }
    ctx.closePath(); ctx.stroke();

    ['S', 'T', 'R', 'I', 'D', 'E'].forEach((ch, i) => {
      const a = (i * Math.PI) / 3;
      ctx.fillStyle = pal.ink;
      ctx.font = '600 11px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(ch, Math.cos(a) * (shieldR + 15), Math.sin(a) * (shieldR + 15) + 4);
    });
    ctx.restore();

    ctx.fillStyle = pal.ink;
    ctx.font = '700 13px "Syne", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('STRIDE Policy Gate', shieldX, cy - 4);
    ctx.fillStyle = pal.dim;
    ctx.font = '400 10px "IBM Plex Mono", monospace';
    ctx.fillText('OPA and Cedar', shieldX, cy + 14);
    this._addHotspot(shieldX, cy, shieldR, 'STRIDE Policy Gate', 'Six-vector threat modelling with OPA and Cedar policy-based access control');

    this._drawGlowLine(ctx, idX + 65, cy, (idX + shieldX) / 2, cy, (idX + shieldX) / 2, cy, shieldX - shieldR, cy, pal, 2, 0.42);
    this._drawPacketOnBezier(ctx, idX + 65, cy, (idX + shieldX) / 2, cy, (idX + shieldX) / 2, cy, shieldX - shieldR, cy, t * 0.55, pal, 4, 'SCOPED');

    const threatP = (t * 0.72) % 1;
    const txStart = shieldX - 150, tyStart = cy - 115;
    const txHit = shieldX - 46, tyHit = cy - 44;
    if (isThreatMode || threatP < 0.75) {
      const p = Math.min(1, threatP * 1.4);
      const px = txStart + (txHit - txStart) * p, py = tyStart + (tyHit - tyStart) * p;
      ctx.strokeStyle = `rgba(${pal.inkRgb}, 0.35)`;
      ctx.setLineDash([3, 4]);
      ctx.beginPath(); ctx.moveTo(txStart, tyStart); ctx.lineTo(txHit, tyHit); ctx.stroke();
      ctx.setLineDash([]);
      if (p < 0.98) {
        ctx.fillStyle = pal.ink;
        ctx.beginPath(); ctx.arc(px, py, 4.2, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.strokeStyle = pal.ink;
        ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.arc(txHit, tyHit, 10 + (threatP - 0.7) * 38, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = pal.ink;
        ctx.font = '600 10px "IBM Plex Mono", monospace';
        ctx.fillText('BLOCKED', txHit - 12, tyHit - 16);
      }
    }

    this._drawGlowLine(ctx, shieldX + shieldR, cy, (shieldX + gwX) / 2, cy, (shieldX + gwX) / 2, cy, gwX - 60, cy, pal, 2, 0.42);
    this._drawPacketOnBezier(ctx, shieldX + shieldR, cy, (shieldX + gwX) / 2, cy, (shieldX + gwX) / 2, cy, gwX - 60, cy, t * 0.55 + 0.35, pal, 4, 'VERIFIED');

    this._drawArchNode(ctx, gwX, cy, 'LLM Gateway', 'Apigee + Quotas', pal, this.hoveredSpot?.title === 'LLM Gateway', 124, 56);
    this._addHotspot(gwX, cy, 46, 'LLM Gateway', 'Centralized rate limits, prompt caching and multi-provider routing');

    this._drawGlowLine(ctx, gwX + 62, cy, gwX + 82, cy, finX - 60, cy, finX - 48, cy, pal, 1.8, 0.4);
    this._drawPacketOnBezier(ctx, gwX + 62, cy, gwX + 82, cy, finX - 60, cy, finX - 48, cy, t * 0.65, pal, 3.8, 'TOKENS');

    ['SDLC', 'FIN', 'SRE', 'CTX'].forEach((lbl, i) => {
      const bx = finX - 38 + i * 24;
      const bh = 32 + Math.sin(t * 2.4 + i * 1.4) * 24 + 26;
      ctx.fillStyle = `rgba(${pal.inkRgb}, ${0.14 + i * 0.14})`;
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.roundRect(bx, cy + 44 - bh, 16, bh, 4); ctx.fill(); ctx.stroke();

      ctx.fillStyle = pal.dim;
      ctx.font = '500 9px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(lbl, bx + 8, cy + 58);
    });
    ctx.fillStyle = pal.ink;
    ctx.font = '700 11px "Syne", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Token Economics', finX, cy - 56);
    this._addHotspot(finX, cy, 52, 'Token Economics', 'Central FinOps spend attribution and unit economics across business units');
  }

  /* 4. RESEARCH AND VISION AI (MAMBA-YOLO AUTONOMOUS DRIVING HUD) */
  _drawMambaVision(ctx, w, h, t, pal) {
    const isZeroShot = this.mode === 'zero-shot';
    const horizonY = h * 0.34, cx = w * 0.44;

    const roadGrad = ctx.createLinearGradient(0, horizonY, 0, h);
    roadGrad.addColorStop(0, `rgba(${pal.inkRgb}, 0.03)`);
    roadGrad.addColorStop(1, `rgba(${pal.inkRgb}, 0.11)`);
    ctx.fillStyle = roadGrad;
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.06, horizonY); ctx.lineTo(cx + w * 0.06, horizonY);
    ctx.lineTo(cx + w * 0.45, h); ctx.lineTo(cx - w * 0.45, h);
    ctx.closePath(); ctx.fill();

    ctx.strokeStyle = `rgba(${pal.inkRgb}, 0.28)`;
    ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(0, horizonY); ctx.lineTo(w * 0.72, horizonY); ctx.stroke();

    for (const spread of [-0.44, -0.15, 0.15, 0.44]) {
      ctx.beginPath(); ctx.moveTo(cx + spread * w * 0.12, horizonY); ctx.lineTo(cx + spread * w, h); ctx.stroke();
    }

    for (let i = 0; i < 6; i++) {
      const depth = ((t * 0.45 + i / 6) % 1);
      const y = horizonY + depth * depth * (h - horizonY);
      ctx.strokeStyle = `rgba(${pal.inkRgb}, ${depth * 0.25})`;
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(cx - depth * w * 0.44, y); ctx.lineTo(cx + depth * w * 0.44, y); ctx.stroke();
    }

    const scanX = ((t * 0.28) % 1) * (w * 0.70);
    const beam = ctx.createLinearGradient(scanX - 80, 0, scanX + 8, 0);
    beam.addColorStop(0, `rgba(${pal.inkRgb}, 0)`);
    beam.addColorStop(1, `rgba(${pal.inkRgb}, 0.16)`);
    ctx.fillStyle = beam;
    ctx.fillRect(scanX - 80, 0, 88, h);
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(scanX, 0); ctx.lineTo(scanX, h); ctx.stroke();

    const detections = [
      { x: 0.22, y: 0.48, bw: 126, bh: 72, lbl: isZeroShot ? 'VEHICLE 0.96 (UNSEEN)' : 'VEHICLE 0.98 (KITTI)', d: 'Zero-shot vehicle detection under road domain shift using Mamba-YOLO' },
      { x: 0.46, y: 0.41, bw: 92, bh: 56, lbl: isZeroShot ? 'TRUCK 0.93' : 'TRUCK 0.96', d: 'Long-range spatial feature tracking via linear-time selective state spaces' },
      { x: 0.61, y: 0.50, bw: 68, bh: 84, lbl: isZeroShot ? 'CYCLIST 0.91' : 'CYCLIST 0.95', d: 'Small vulnerable road user detection with cross-dataset generalization' },
    ];

    detections.forEach((b, idx) => {
      const bx = b.x * w * 0.86 + Math.sin(t * 0.8 + idx) * 14;
      const by = b.y * h + Math.cos(t * 0.7 + idx) * 5;
      const locked = Math.abs(scanX - (bx + b.bw / 2)) < 95;
      const cLen = 14;

      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = locked ? 2.4 : 1.4;
      ctx.beginPath();
      ctx.moveTo(bx, by + cLen); ctx.lineTo(bx, by); ctx.lineTo(bx + cLen, by);
      ctx.moveTo(bx + b.bw - cLen, by); ctx.lineTo(bx + b.bw, by); ctx.lineTo(bx + b.bw, by + cLen);
      ctx.moveTo(bx + b.bw, by + b.bh - cLen); ctx.lineTo(bx + b.bw, by + b.bh); ctx.lineTo(bx + b.bw - cLen, by + b.bh);
      ctx.moveTo(bx + cLen, by + b.bh); ctx.lineTo(bx, by + b.bh); ctx.lineTo(bx, by + b.bh - cLen);
      ctx.stroke();

      ctx.fillStyle = `rgba(${pal.inkRgb}, 0.08)`;
      ctx.fillRect(bx, by, b.bw, b.bh);

      ctx.fillStyle = pal.cardInvBg;
      ctx.fillRect(bx, by - 20, Math.max(b.bw, 134), 20);
      ctx.fillStyle = pal.cardInvText;
      ctx.font = '500 9.5px "IBM Plex Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText(b.lbl, bx + 6, by - 6);

      this._addHotspot(bx + b.bw / 2, by + b.bh / 2, 46, b.lbl, b.d);
    });

    const px = w * 0.73, pw = w * 0.25;
    ctx.fillStyle = pal.cardBg;
    ctx.strokeStyle = `rgba(${pal.inkRgb}, 0.25)`;
    ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.roundRect(px, 22, pw, h - 44, 14); ctx.fill(); ctx.stroke();

    ctx.fillStyle = pal.ink;
    ctx.font = '600 11px "IBM Plex Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('MAMBA SSM STATE', px + 16, 46);

    ctx.fillStyle = pal.dim;
    ctx.font = '400 10.5px "IBM Plex Mono", monospace';
    ctx.fillText('h(t) = A h(t-1) + B x(t)', px + 16, 65);

    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    for (let x = 0; x < pw - 32; x += 3) {
      const wy = 122 + Math.sin(t * 4 + x * 0.08) * 18 * Math.sin(x * 0.025 + t);
      if (x === 0) ctx.moveTo(px + 16 + x, wy); else ctx.lineTo(px + 16 + x, wy);
    }
    ctx.stroke();

    ctx.fillStyle = pal.ink;
    ctx.font = '700 12.5px "Syne", sans-serif';
    ctx.fillText(isZeroShot ? 'Zero-Shot Domain Shift' : 'KITTI Baseline Training', px + 16, 186);

    const drawBar = (y, label, pct, opacity) => {
      ctx.fillStyle = pal.dim;
      ctx.font = '400 10px "IBM Plex Mono", monospace';
      ctx.fillText(label, px + 16, y);
      ctx.fillStyle = `rgba(${pal.inkRgb}, 0.10)`;
      ctx.beginPath(); ctx.roundRect(px + 16, y + 7, pw - 32, 10, 5); ctx.fill();
      ctx.fillStyle = `rgba(${pal.inkRgb}, ${opacity})`;
      ctx.beginPath(); ctx.roundRect(px + 16, y + 7, (pw - 32) * pct, 10, 5); ctx.fill();
    };
    drawBar(216, 'Mamba-YOLO Generalization', isZeroShot ? 0.88 : 0.94, 0.92);
    drawBar(260, 'YOLO Baseline Reference', isZeroShot ? 0.72 : 0.91, 0.42);

    ctx.fillStyle = pal.ink;
    ctx.font = '500 10px "IBM Plex Mono", monospace';
    ctx.fillText('STATUS: MSC IN PROGRESS', px + 16, h - 42);
    this._addHotspot(px + pw / 2, h * 0.5, 70, 'Mamba-YOLO MSc Research', 'Active University of Moratuwa thesis evaluating cross-dataset generalization');
  }

  /* 5. CAREER JOURNEY */
  _drawCareer(ctx, w, h, t, pal) {
    const stages = [
      { x: w * 0.18, y: h * 0.68, r: 42, title: 'Dialog Axiata', sub: '2016 to 2022', detail: 'Carrier Transport, GPON, SR-MPLS, SRv6, 5G Core Testing and SD-WAN', sats: ['GPON', 'SRv6', '5G Sync', 'L2-L7'] },
      { x: w * 0.50, y: h * 0.48, r: 46, title: 'Just In Time Tech', sub: '2022 to 2024', detail: 'Built Telecom Practice, Open RAN, Won TRCSL IMEI and Founded AI Team', sats: ['Open RAN', 'TRCSL', 'OSS/BSS', 'RAG'] },
      { x: w * 0.82, y: h * 0.28, r: 52, title: 'Sysco LABS', sub: '2024 to Present', detail: 'AI Architect leading Context Platform, Agentic FinOps, AI SRE and AI-Native SDLC', sats: ['Context', 'MCP', 'FinOps', 'AI SRE'] },
    ];

    for (let i = 0; i < stages.length - 1; i++) {
      const a = stages[i], b = stages[i + 1];
      this._drawGlowLine(ctx, a.x, a.y, (a.x + b.x) / 2, a.y, (a.x + b.x) / 2, b.y, b.x, b.y, pal, 2.2, 0.35);
      for (let k = 0; k < 2; k++) {
        this._drawPacketOnBezier(ctx, a.x, a.y, (a.x + b.x) / 2, a.y, (a.x + b.x) / 2, b.y, b.x, b.y, t * 0.4 + k * 0.5, pal, 4.5);
      }
    }

    stages.forEach((st, idx) => {
      const orbitR = st.r + 28;
      ctx.strokeStyle = `rgba(${pal.inkRgb}, 0.22)`;
      ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.arc(st.x, st.y, orbitR, 0, Math.PI * 2); ctx.stroke();

      st.sats.forEach((sat, si) => {
        const angle = t * (0.45 + idx * 0.1) + (si * Math.PI * 2) / st.sats.length;
        const sx = st.x + Math.cos(angle) * orbitR, sy = st.y + Math.sin(angle) * orbitR;
        ctx.fillStyle = pal.ink;
        ctx.beginPath(); ctx.arc(sx, sy, 3.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = pal.mid;
        ctx.font = '500 9.5px "IBM Plex Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(sat, sx, sy - 8);
      });

      const active = this.hoveredSpot?.title === st.title;
      ctx.fillStyle = active ? pal.cardInvBg : pal.cardBg;
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = active ? 2.4 : 1.8;
      ctx.beginPath(); ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      ctx.fillStyle = active ? pal.cardInvText : pal.ink;
      ctx.font = '700 12px "Syne", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(st.title, st.x, st.y - 2);
      ctx.fillStyle = active ? pal.cardInvText : pal.dim;
      ctx.font = '400 9.5px "IBM Plex Mono", monospace';
      ctx.fillText(st.sub, st.x, st.y + 14);

      this._addHotspot(st.x, st.y, st.r + 16, st.title, st.detail);
    });
  }

  /* 6. LIVE GITHUB AND OPEN SOURCE */
  _drawGitHub(ctx, w, h, t, pal) {
    const cy = h * 0.50;
    const x1 = w * 0.14, x2 = w * 0.36, x3 = w * 0.62, x4 = w * 0.85;

    [-64, 0, 64].forEach((dy, i) => {
      this._drawGlowLine(ctx, x1, cy + dy, x1 + 70, cy + dy, x2 - 70, cy, x2, cy, pal, 1.8, 0.35);
      this._drawPacketOnBezier(ctx, x1, cy + dy, x1 + 70, cy + dy, x2 - 70, cy, x2, cy, t * 0.5 + i * 0.33, pal, 3.8);
      ctx.fillStyle = pal.ink;
      ctx.beginPath(); ctx.arc(x1, cy + dy, 5, 0, Math.PI * 2); ctx.fill();
    });

    this._drawGlowLine(ctx, x2 + 60, cy, (x2 + x3) / 2, cy, (x2 + x3) / 2, cy, x3 - 60, cy, pal, 2, 0.42);
    this._drawPacketOnBezier(ctx, x2 + 60, cy, (x2 + x3) / 2, cy, (x2 + x3) / 2, cy, x3 - 60, cy, t * 0.6, pal, 4, 'WEBHOOK');

    this._drawGlowLine(ctx, x3 + 60, cy, (x3 + x4) / 2, cy, (x3 + x4) / 2, cy, x4 - 60, cy, pal, 2, 0.42);
    this._drawPacketOnBezier(ctx, x3 + 60, cy, (x3 + x4) / 2, cy, (x3 + x4) / 2, cy, x4 - 60, cy, t * 0.6 + 0.35, pal, 4, 'DEPLOY');

    for (let r = 0; r < 3; r++) {
      const p = (t * 0.55 + r / 3) % 1;
      ctx.strokeStyle = `rgba(${pal.inkRgb}, ${(1 - p) * 0.45})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(x4, cy, 42 + p * 46, 0, Math.PI * 2); ctx.stroke();
    }

    this._drawArchNode(ctx, x2, cy, 'GitHub Push', 'Public Repos', pal, this.hoveredSpot?.title === 'GitHub Push', 124, 54);
    this._drawArchNode(ctx, x3, cy, 'Actions Sync', 'JSON + Pages', pal, this.hoveredSpot?.title === 'Actions Sync', 124, 54);
    this._drawArchNode(ctx, x4, cy, 'Live Portfolio', 'Auto-Updated', pal, this.hoveredSpot?.title === 'Live Portfolio', 124, 54);

    this._addHotspot(x2, cy, 48, 'GitHub Push', 'Any push to public repositories triggers automatic metadata discovery');
    this._addHotspot(x3, cy, 48, 'Actions Sync', 'Scheduled workflow and live browser GitHub API fetch keep repos fresh');
    this._addHotspot(x4, cy, 48, 'Live Portfolio', 'Zero manual maintenance across amilawjsr.github.io and MUSICA Studio');
  }
}
