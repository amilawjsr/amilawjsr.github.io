/**
 * Amila Wijesooriya — Interactive 3D Spatial Architecture Universe
 * True 3D perspective projection, drag-to-orbit rotation, smooth hierarchical zoom,
 * Level 0 (Universe) -> Level 1 (Domain Constellation) -> Level 2 (Blueprint Drawer).
 */

import { SITE, UNIVERSE_DOMAINS } from './data.js';

const $ = (id) => document.getElementById(id);

const stage = $('universeStage');
const canvas = $('spaceCanvas');
const ctx = canvas.getContext('2d');
const nodesLayer = $('nodesLayer');
const breadcrumbEl = $('breadcrumb');
const backLevelBtn = $('backLevelBtn');
const domainDock = $('domainDock');
const stageHint = $('stageHint');

const blueprintDrawer = $('blueprintDrawer');
const drawerBody = $('drawerBody');
const prevSiblingBtn = $('prevSiblingBtn');
const nextSiblingBtn = $('nextSiblingBtn');

const classicView = $('classicView');
const classicContent = $('classicContent');
const viewModeBtn = $('viewModeBtn');
const contactModal = $('contactModal');

/* =========================================================================
   STATE & 3D CAMERA
   ========================================================================= */
const state = {
  activeDomainId: null, // null = Level 0 Universe, string = Level 1 Domain
  activeChildId: null,  // string = Level 2 Blueprint Drawer open
  classicMode: false,

  // 3D Orbital Camera (radians)
  yaw: 0.25,
  pitch: 0.24,
  targetYaw: 0.25,
  targetPitch: 0.24,
  zoom: 1.0,
  targetZoom: 1.0,
  autoSpin: true,

  // Pointer drag state
  dragging: false,
  dragMoved: false,
  lastX: 0,
  lastY: 0,
};

let width = window.innerWidth;
let height = window.innerHeight;
let activeNodes = []; // { id, kind, data, x, y, z, el }
let packets = [];     // Traveling 3D data pulses along links

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
resize();
window.addEventListener('resize', resize);

/* =========================================================================
   THEME TOGGLE & CONTACT MODAL
   ========================================================================= */
const savedTheme = localStorage.getItem('aw_theme') || 'dark';
document.documentElement.setAttribute('data-theme', savedTheme);
$('themeToggleBtn').addEventListener('click', () => {
  const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('aw_theme', next);
});

$('contactBtn').addEventListener('click', () => contactModal.classList.remove('hidden'));
$('closeContactBtn').addEventListener('click', () => contactModal.classList.add('hidden'));
contactModal.addEventListener('click', (e) => {
  if (e.target === contactModal) contactModal.classList.add('hidden');
});

/* =========================================================================
   BUILD 3D SCENE GRAPH FOR LEVEL 0 (UNIVERSE) OR LEVEL 1 (DOMAIN)
   ========================================================================= */
function buildScene() {
  nodesLayer.innerHTML = '';
  activeNodes = [];
  packets = [];

  const isMobile = width < 680;
  const radius = Math.min(width, height) * (isMobile ? 0.34 : 0.36);

  if (!state.activeDomainId) {
    // LEVEL 0: Amila Core at (0,0,0) + 7 Orbiting Domain Spheres in 3D
    const coreEl = document.createElement('div');
    coreEl.className = 'node-3d core-hub';
    coreEl.innerHTML = `
      <img src="${SITE.avatar}" alt="${SITE.fullName}" class="core-hub-avatar" />
      <span class="core-hub-pill">AI ARCHITECT · SYSCO LABS</span>
      <h1>${SITE.fullName}</h1>
      <p>Click any orbiting domain to explore my architecture, 22 projects &amp; breadth.</p>
    `;
    coreEl.addEventListener('click', (e) => {
      if (state.dragMoved) return;
      e.stopPropagation();
      contactModal.classList.remove('hidden');
    });
    nodesLayer.appendChild(coreEl);
    activeNodes.push({ id: 'core', kind: 'core', x: 0, y: 0, z: 0, color: '#0F8B8D', el: coreEl });

    const count = UNIVERSE_DOMAINS.length;
    UNIVERSE_DOMAINS.forEach((dom, i) => {
      const theta = (i / count) * Math.PI * 2 - Math.PI / 2;
      const elev = Math.sin(i * 1.7) * 0.42; // Varied 3D elevation!
      const x = Math.cos(theta) * radius;
      const y = elev * radius * 0.62;
      const z = Math.sin(theta) * radius;

      const el = document.createElement('button');
      el.className = 'node-3d orbit-node';
      el.style.setProperty('--node-color', dom.color);
      el.style.setProperty('--node-accent', dom.accent);
      el.innerHTML = `
        <div class="orbit-head">
          <span class="orbit-icon">${dom.icon}</span>
          <span class="orbit-badge">${dom.children.length} nodes →</span>
        </div>
        <div class="orbit-title">${dom.title}</div>
        <div class="orbit-sub">${dom.tagline}</div>
      `;
      el.addEventListener('click', (e) => {
        if (state.dragMoved) return;
        e.stopPropagation();
        enterDomain(dom.id);
      });
      nodesLayer.appendChild(el);
      activeNodes.push({ id: dom.id, kind: 'domain', data: dom, x, y, z, color: dom.color, el });
      packets.push({ nodeIdx: i + 1, t: Math.random(), speed: 0.005 + Math.random() * 0.004, color: dom.accent });
    });

    stageHint.textContent = 'Drag to orbit 3D space · Click any domain to dive inside';
  } else {
    // LEVEL 1: Selected Domain Hub at (0,0,0) + Child Projects Orbiting in 3D
    const dom = UNIVERSE_DOMAINS.find((d) => d.id === state.activeDomainId);
    if (!dom) return enterUniverse();

    const hubEl = document.createElement('div');
    hubEl.className = 'node-3d domain-center-hub';
    hubEl.style.setProperty('--node-color', dom.color);
    hubEl.innerHTML = `
      <div class="domain-center-icon">${dom.icon}</div>
      <h2>${dom.title}</h2>
      <p>${dom.tagline}</p>
      <span class="core-hub-pill">← Click to Zoom Out</span>
    `;
    hubEl.addEventListener('click', (e) => {
      if (state.dragMoved) return;
      e.stopPropagation();
      enterUniverse();
    });
    nodesLayer.appendChild(hubEl);
    activeNodes.push({ id: dom.id, kind: 'hub', data: dom, x: 0, y: 0, z: 0, color: dom.color, el: hubEl });

    const kids = dom.children;
    const count = kids.length;
    kids.forEach((child, i) => {
      const theta = (i / count) * Math.PI * 2 - Math.PI / 2;
      const elev = Math.sin(i * 1.9 + 0.5) * 0.48;
      const rScale = count > 6 ? 1.08 : 0.96;
      const x = Math.cos(theta) * radius * rScale;
      const y = elev * radius * 0.65;
      const z = Math.sin(theta) * radius * rScale;

      const el = document.createElement('button');
      el.className = `node-3d orbit-node${child.id === state.activeChildId ? ' selected' : ''}`;
      el.style.setProperty('--node-color', dom.color);
      el.style.setProperty('--node-accent', dom.accent);
      el.innerHTML = `
        <div class="orbit-head">
          <span class="orbit-icon">${dom.icon}</span>
          <span class="orbit-badge">${child.badge}</span>
        </div>
        <div class="orbit-title">${child.title}</div>
        <div class="orbit-sub">${child.subtitle}</div>
      `;
      el.addEventListener('click', (e) => {
        if (state.dragMoved) return;
        e.stopPropagation();
        openBlueprint(dom, child);
      });
      nodesLayer.appendChild(el);
      activeNodes.push({ id: child.id, kind: 'child', data: child, x, y, z, color: dom.accent, el });
      packets.push({ nodeIdx: i + 1, t: Math.random(), speed: 0.006 + Math.random() * 0.004, color: dom.accent });
    });

    stageHint.textContent = `${dom.title} · Click any node to open its architecture blueprint`;
  }

  updateHUD();
}

/* =========================================================================
   HIERARCHY NAVIGATION (LEVEL 0 <-> LEVEL 1 <-> LEVEL 2)
   ========================================================================= */
function enterUniverse() {
  state.activeDomainId = null;
  state.activeChildId = null;
  blueprintDrawer.classList.add('hidden');
  state.zoom = 0.72; // Smooth zoom-in pop animation
  state.targetZoom = 1.0;
  state.targetPitch = 0.22;
  buildScene();
}

function enterDomain(domainId) {
  state.activeDomainId = domainId;
  state.activeChildId = null;
  blueprintDrawer.classList.add('hidden');
  state.zoom = 0.58; // Dramatic 3D dive-in bloom
  state.targetZoom = 1.0;
  state.targetPitch = 0.18;
  buildScene();
}

function openBlueprint(dom, child) {
  state.activeChildId = child.id;
  activeNodes.forEach((n) => {
    if (n.kind === 'child') n.el.classList.toggle('selected', n.id === child.id);
  });

  const idx = dom.children.findIndex((c) => c.id === child.id);
  prevSiblingBtn.disabled = idx <= 0;
  nextSiblingBtn.disabled = idx >= dom.children.length - 1;
  prevSiblingBtn.onclick = () => idx > 0 && openBlueprint(dom, dom.children[idx - 1]);
  nextSiblingBtn.onclick = () => idx < dom.children.length - 1 && openBlueprint(dom, dom.children[idx + 1]);

  const diagramHtml = child.hasDiagram
    ? `
      <div class="context-svg-box">
        <span class="mono-kicker" style="display:block;margin-bottom:8px">WRITE PATH → GIT RECORD → READ PATH</span>
        <svg viewBox="0 0 640 105" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="6" y="22" width="136" height="60" rx="8" fill="#1F3864" stroke="#0F8B8D" stroke-width="1.5"/>
          <text x="74" y="48" text-anchor="middle" fill="#FFF" font-size="11.5" font-weight="600" font-family="Inter,sans-serif">Source Systems</text>
          <text x="74" y="65" text-anchor="middle" fill="#94A3B8" font-size="9.5" font-family="Inter,sans-serif">Git · Jira · Docs</text>
          <line x1="142" y1="52" x2="206" y2="52" stroke="#14B8A6" stroke-width="2" stroke-dasharray="4 4"/>
          <rect x="206" y="16" width="192" height="72" rx="8" fill="#0F8B8D"/>
          <text x="302" y="46" text-anchor="middle" fill="#FFF" font-size="12.5" font-weight="700" font-family="Inter,sans-serif">Git System of Record</text>
          <text x="302" y="64" text-anchor="middle" fill="#E2E8F0" font-size="10" font-family="Inter,sans-serif">PR Reviewed · Veracity Tiers</text>
          <line x1="398" y1="52" x2="462" y2="52" stroke="#14B8A6" stroke-width="2" stroke-dasharray="4 4"/>
          <rect x="462" y="22" width="172" height="60" rx="8" fill="#1F3864" stroke="#14B8A6" stroke-width="1.5"/>
          <text x="548" y="48" text-anchor="middle" fill="#FFF" font-size="11.5" font-weight="600" font-family="Inter,sans-serif">Graph + Vector Index</text>
          <text x="548" y="65" text-anchor="middle" fill="#94A3B8" font-size="9.5" font-family="Inter,sans-serif">MCP · Cited Context</text>
        </svg>
      </div>`
    : '';

  drawerBody.innerHTML = `
    <span class="mono-kicker">${dom.title} · ${child.subtitle}</span>
    <h2 class="drawer-title">${child.title}</h2>
    <div class="drawer-role">${child.role}</div>

    <div class="bp-block"><h4>Context &amp; Problem</h4><p>${child.problem}</p></div>
    <div class="bp-block"><h4>Approach &amp; Design</h4><p>${child.approach}</p></div>
    <div class="bp-block"><h4>Architecture &amp; Stack</h4><p>${child.architecture}</p></div>
    <div class="bp-block"><h4>Outcome</h4><p>${child.outcome}</p></div>
    ${diagramHtml}

    <div class="chip-row">
      ${child.tags.map((t) => `<span class="chip">${t}</span>`).join('')}
    </div>

    ${
      child.liveUrl || child.repoUrl
        ? `<div class="drawer-links">
            ${child.liveUrl ? `<a href="${child.liveUrl}" target="_blank" rel="noopener" class="hud-btn hud-btn-teal">Launch Live App ↗</a>` : ''}
            ${child.repoUrl ? `<a href="${child.repoUrl}" target="_blank" rel="noopener" class="hud-btn">View on GitHub ↗</a>` : ''}
          </div>`
        : ''
    }
  `;
  blueprintDrawer.classList.remove('hidden');
  updateHUD();
}

function updateHUD() {
  backLevelBtn.classList.toggle('hidden', !state.activeDomainId && !state.activeChildId);

  // Update Breadcrumb
  const dom = UNIVERSE_DOMAINS.find((d) => d.id === state.activeDomainId);
  const child = dom?.children.find((c) => c.id === state.activeChildId);
  let html = `<button class="crumb${!dom ? ' active' : ''}" id="crumbRoot">✦ Universe</button>`;
  if (dom) {
    html += `<span class="crumb-sep">/</span><button class="crumb${!child ? ' active' : ''}" id="crumbDom">${dom.short}</button>`;
  }
  if (child) {
    html += `<span class="crumb-sep">/</span><span class="crumb active">${child.title}</span>`;
  }
  breadcrumbEl.innerHTML = html;

  $('crumbRoot')?.addEventListener('click', enterUniverse);
  $('crumbDom')?.addEventListener('click', () => {
    state.activeChildId = null;
    blueprintDrawer.classList.add('hidden');
    updateHUD();
  });

  // Update Bottom Dock active state
  domainDock.querySelectorAll('.dock-item').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.dom === (state.activeDomainId || ''));
  });
}

function initDock() {
  domainDock.innerHTML = UNIVERSE_DOMAINS.map(
    (d) => `
      <button class="dock-item" data-dom="${d.id}" style="--dock-color:${d.color}">
        <span class="dock-dot"></span>
        <span>${d.short}</span>
      </button>`
  ).join('');
  domainDock.querySelectorAll('.dock-item').forEach((btn) => {
    btn.addEventListener('click', () => enterDomain(btn.dataset.dom));
  });
}

$('homeResetBtn').addEventListener('click', () => {
  if (state.classicMode) toggleClassicMode();
  enterUniverse();
});
backLevelBtn.addEventListener('click', () => {
  if (state.activeChildId) {
    state.activeChildId = null;
    blueprintDrawer.classList.add('hidden');
    updateHUD();
  } else {
    enterUniverse();
  }
});
$('closeDrawerBtn').addEventListener('click', () => {
  state.activeChildId = null;
  blueprintDrawer.classList.add('hidden');
  updateHUD();
});

/* =========================================================================
   CLASSIC OVERVIEW MODE (LINEAR ACCESSIBILITY / FAST SCAN)
   ========================================================================= */
function renderClassicOverview() {
  classicContent.innerHTML = `
    <div class="classic-hero">
      <img src="${SITE.avatar}" alt="${SITE.fullName}" class="classic-avatar" />
      <div style="flex:1;min-width:240px">
        <span class="mono-kicker">AI ARCHITECT · SYSCO LABS · COLOMBO, SRI LANKA</span>
        <h1 style="font-size:32px;margin:6px 0">${SITE.fullName}</h1>
        <p style="font-size:14.5px;color:var(--text-muted);max-width:680px">${SITE.intro}</p>
        <div class="drawer-links" style="margin-top:12px">
          <a href="mailto:${SITE.contact.email}" class="hud-btn hud-btn-teal">${SITE.contact.email}</a>
          <a href="${SITE.contact.linkedin}" target="_blank" rel="noopener" class="hud-btn">LinkedIn ↗</a>
          <a href="${SITE.contact.github}" target="_blank" rel="noopener" class="hud-btn">GitHub ↗</a>
          <a href="${SITE.contact.musicaLive}" target="_blank" rel="noopener" class="hud-btn">MUSICA Studio ↗</a>
        </div>
      </div>
    </div>
    ${UNIVERSE_DOMAINS.map(
      (dom) => `
      <section>
        <span class="mono-kicker" style="color:${dom.accent}">${dom.icon} ${dom.title}</span>
        <p style="font-size:13.5px;color:var(--text-muted);margin-top:4px">${dom.tagline}</p>
        <div class="classic-domain-grid">
          ${dom.children
            .map(
              (c) => `
            <article class="classic-item" data-dom="${dom.id}" data-child="${c.id}" style="border-left-color:${dom.color}">
              <span class="mono-kicker">${c.badge} · ${c.subtitle}</span>
              <h4>${c.title}</h4>
              <p>${c.problem}</p>
            </article>`
            )
            .join('')}
        </div>
      </section>`
    ).join('')}
  `;

  classicContent.querySelectorAll('.classic-item').forEach((card) => {
    card.addEventListener('click', () => {
      const dom = UNIVERSE_DOMAINS.find((d) => d.id === card.dataset.dom);
      const child = dom?.children.find((c) => c.id === card.dataset.child);
      if (dom && child) openBlueprint(dom, child);
    });
  });
}

function toggleClassicMode() {
  state.classicMode = !state.classicMode;
  classicView.classList.toggle('hidden', !state.classicMode);
  viewModeBtn.textContent = state.classicMode ? '✦ 3D Universe' : '☰ Overview';
  if (state.classicMode) renderClassicOverview();
}
viewModeBtn.addEventListener('click', toggleClassicMode);

/* =========================================================================
   3D ORBIT POINTER DRAG + KEYBOARD SHORTCUTS
   ========================================================================= */
stage.addEventListener('pointerdown', (e) => {
  if (e.target.closest('.domain-dock')) return;
  state.dragging = true;
  state.dragMoved = false;
  state.autoSpin = false;
  state.lastX = e.clientX;
  state.lastY = e.clientY;
});

window.addEventListener('pointermove', (e) => {
  if (!state.dragging) return;
  const dx = e.clientX - state.lastX;
  const dy = e.clientY - state.lastY;
  if (Math.hypot(dx, dy) > 4) state.dragMoved = true;
  state.targetYaw += dx * 0.0055;
  state.targetPitch = Math.max(-0.68, Math.min(0.68, state.targetPitch + dy * 0.0045));
  state.lastX = e.clientX;
  state.lastY = e.clientY;
});

window.addEventListener('pointerup', () => {
  state.dragging = false;
  setTimeout(() => {
    state.dragMoved = false;
    state.autoSpin = true;
  }, 120);
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (!contactModal.classList.contains('hidden')) contactModal.classList.add('hidden');
    else if (state.activeChildId) {
      state.activeChildId = null;
      blueprintDrawer.classList.add('hidden');
      updateHUD();
    } else if (state.activeDomainId) {
      enterUniverse();
    }
  }
});

/* =========================================================================
   60FPS 3D PROJECTION & RENDERING LOOP
   ========================================================================= */
function project3D(x, y, z) {
  const cosY = Math.cos(state.yaw), sinY = Math.sin(state.yaw);
  const cosP = Math.cos(state.pitch), sinP = Math.sin(state.pitch);

  // Rotate around Y (yaw)
  const x1 = x * cosY - z * sinY;
  const z1 = x * sinY + z * cosY;
  // Rotate around X (pitch)
  const y2 = y * cosP - z1 * sinP;
  const z2 = y * sinP + z1 * cosP;

  const fov = 860;
  const persp = (fov / (fov + z2 + 220)) * state.zoom;
  const cx = state.activeChildId && width > 900 ? width * 0.36 : width * 0.5;
  const cy = height * 0.5;

  return {
    sx: cx + x1 * persp,
    sy: cy + y2 * persp,
    scale: persp,
    depth: z2,
  };
}

function animate() {
  if (!state.classicMode) {
    if (state.autoSpin && !state.dragging) {
      state.targetYaw += 0.0018;
    }
    state.yaw += (state.targetYaw - state.yaw) * 0.09;
    state.pitch += (state.targetPitch - state.pitch) * 0.09;
    state.zoom += (state.targetZoom - state.zoom) * 0.1;

    ctx.clearRect(0, 0, width, height);
    const isDark = document.documentElement.getAttribute('data-theme') !== 'light';

    // 1. Subtle 3D orbital guide rings
    const ringR = Math.min(width, height) * 0.36;
    ctx.strokeStyle = isDark ? 'rgba(148, 163, 184, 0.10)' : 'rgba(31, 56, 100, 0.10)';
    ctx.lineWidth = 1;
    for (const mult of [0.65, 1.0, 1.32]) {
      ctx.beginPath();
      for (let i = 0; i <= 72; i++) {
        const a = (i / 72) * Math.PI * 2;
        const p = project3D(Math.cos(a) * ringR * mult, 0, Math.sin(a) * ringR * mult);
        if (i === 0) ctx.moveTo(p.sx, p.sy);
        else ctx.lineTo(p.sx, p.sy);
      }
      ctx.stroke();
    }

    // 2. Project all active 3D nodes
    const projected = activeNodes.map((n) => ({
      node: n,
      proj: project3D(n.x, n.y, n.z),
    }));

    const centerProj = projected[0]?.proj;

    // 3. Draw 3D architectural connection lines from center to orbiting nodes
    if (centerProj) {
      for (let i = 1; i < projected.length; i++) {
        const p = projected[i].proj;
        const col = projected[i].node.color || '#0F8B8D';
        ctx.strokeStyle = isDark ? 'rgba(20, 184, 166, 0.24)' : 'rgba(15, 139, 141, 0.28)';
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(centerProj.sx, centerProj.sy);
        ctx.lineTo(p.sx, p.sy);
        ctx.stroke();

        // Small crisp anchor dot
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, 3 * p.scale, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. Draw animated flat data packets streaming along 3D edges
      for (const pkt of packets) {
        const target = projected[pkt.nodeIdx];
        if (!target) continue;
        pkt.t = (pkt.t + pkt.speed) % 1;
        const px = centerProj.sx + (target.proj.sx - centerProj.sx) * pkt.t;
        const py = centerProj.sy + (target.proj.sy - centerProj.sy) * pkt.t;
        ctx.fillStyle = pkt.color;
        ctx.beginPath();
        ctx.arc(px, py, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 5. Depth-sort & transform DOM nodes in 3D perspective
    for (const { node, proj } of projected) {
      const zIndex = Math.round(500 - proj.depth);
      const alpha = Math.max(0.42, Math.min(1, 0.72 + (proj.scale - 0.75) * 1.1));
      node.el.style.zIndex = String(node.kind === 'core' || node.kind === 'hub' ? 520 : zIndex);
      node.el.style.opacity = String(node.kind === 'core' || node.kind === 'hub' ? 1 : alpha);
      node.el.style.transform = `translate3d(${proj.sx}px, ${proj.sy}px, 0) translate(-50%, -50%) scale(${proj.scale.toFixed(3)})`;
    }
  }

  requestAnimationFrame(animate);
}

// Boot
initDock();
buildScene();
requestAnimationFrame(animate);
