/**
 * Amila Wijesooriya Gallery-Monochrome Editorial Architecture Portfolio
 * Home Overview -> Click Any Domain -> Interactive Monochrome Simulation + Varied Editorial Layouts
 */

import {
  DOMAINS,
  CAREER_ARC,
  PRINCIPLES,
  CAPABILITIES,
  ACTIVE_RESEARCH,
  ACADEMIC_DEGREES,
  PROFESSIONAL_MEMBERSHIPS,
  TECHNICAL_CERTIFICATIONS,
  SPEAKING_AND_TRAINING,
  LANGUAGES,
} from './data.js';
import { ICONS } from './icons.js';
import { initNeuralCanvas } from './neural-bg.js';
import { DomainVisualizer, DOMAIN_MODES } from './domain-visuals.js';
import { initPortraitFX } from './portrait-fx.js';

const $ = (id) => document.getElementById(id);

const homeView = $('homeView');
const domainView = $('domainView');
const breadcrumb = $('breadcrumb');
const backHomeBtn = $('backHomeBtn');

const neural = initNeuralCanvas('neuralCanvas');
const domainViz = new DomainVisualizer($('domainCanvas'));
initPortraitFX($('portraitCard'), $('portraitCanvas'));

/* =========================================================================
   GALLERY WHITE (DEFAULT) <-> OBSIDIAN BLACK THEME TOGGLE
   ========================================================================= */
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  $('themeLabel').textContent = theme === 'light' ? 'Obsidian' : 'Gallery White';
  localStorage.setItem('aw_monochrome_theme', theme);
}
applyTheme(localStorage.getItem('aw_monochrome_theme') || 'light');
$('themeToggle').addEventListener('click', () => {
  applyTheme(document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light');
});

/* =========================================================================
   AWWWARDS INVERTED ARCHITECTURAL CURSOR RING (DESKTOP)
   ========================================================================= */
const cursorRing = $('cursorRing');
if (cursorRing && window.matchMedia('(hover: hover)').matches) {
  window.addEventListener('pointermove', (e) => {
    cursorRing.style.left = `${e.clientX}px`;
    cursorRing.style.top = `${e.clientY}px`;
    cursorRing.classList.add('visible');
    const interactive = e.target.closest('button, a, .portrait-frame, .tree-node-card, .hub-card');
    cursorRing.classList.toggle('active', Boolean(interactive));
  });
  document.addEventListener('pointerleave', () => cursorRing.classList.remove('visible'));
}

/* =========================================================================
   MAGNETIC SPOTLIGHT & 3D TILT ENGINE
   ========================================================================= */
function attachSpotlights(root = document) {
  root.querySelectorAll('.spotlight-card').forEach((card) => {
    if (card.dataset.spotBound) return;
    card.dataset.spotBound = '1';
    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      card.style.setProperty('--my', `${e.clientY - rect.top}px`);

      if (card.classList.contains('hub-card')) {
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(850px) rotateX(${(-ny * 6.5).toFixed(2)}deg) rotateY(${(nx * 7.5).toFixed(2)}deg) translateY(-5px)`;
      }
    });
    if (card.classList.contains('hub-card')) {
      card.addEventListener('pointerleave', () => {
        card.style.transform = 'perspective(850px) rotateX(0deg) rotateY(0deg) translateY(0px)';
      });
    }
  });
}

/* =========================================================================
   DOMAIN HUB CATALOG (6 HIGH-LEVEL DOMAINS)
   ========================================================================= */
const HUB_DOMAINS = [
  {
    id: 'ai-engineering',
    index: '01',
    title: 'AI Engineering and Agents',
    summary: 'Enterprise context platforms, multi-agent FinOps, AI SRE, LLM gateways and AI-native delivery.',
    visualCaption: 'Interactive Architecture: Dual-Path Context Platform, 3D Graph and Vector Index and MCP Swarm',
    countLabel: '08 systems',
  },
  {
    id: 'enterprise-strategy',
    index: '02',
    title: 'Enterprise Strategy and Governance',
    summary: 'Token economics, STRIDE threat modelling, AI Fluency enablement and architecture principles.',
    visualCaption: 'Interactive Architecture: OAuth RFC 8693, Hexagonal STRIDE Policy Shield and FinOps Metering',
    countLabel: '05 briefs',
  },
  {
    id: 'telecom-networks',
    index: '03',
    title: 'Telecom and 5G Networks',
    summary: '5G RAN and Open RAN, GPON passive optical access, SR-MPLS, SRv6, 5G core, L2 to L7 test and TRCSL.',
    visualCaption: 'Interactive Topology: 5G Open RAN, GPON Optical Splitter, SR-MPLS and SRv6 Mesh, 5G Core and L2 to L7 Test',
    countLabel: '07 dossiers',
  },
  {
    id: 'research-education',
    index: '04',
    title: 'Research, Education and Credentials',
    summary: 'Active MSc Mamba-YOLO autonomous driving research, academic degrees, IESL membership, HCIP certification and speaking.',
    visualCaption: 'Interactive Simulation: Mamba-YOLO Selective State-Space Autonomous Driving HUD',
    countLabel: 'MSc in progress',
  },
  {
    id: 'career-journey',
    index: '05',
    title: 'Career Journey and Capabilities',
    summary: 'Progression from Dialog Axiata and Just In Time Technologies to Sysco LABS, plus 8 principles and full skills tree.',
    visualCaption: 'Interactive Constellation: 10-Year Evolution from Carrier Networks to Enterprise AI Architecture',
    countLabel: '03 stages',
  },
  {
    id: 'github-code',
    index: '06',
    title: 'Live GitHub and Open Source',
    summary: 'Public builds including MUSICA Studio, automatically synchronized whenever new code is pushed to GitHub.',
    visualCaption: 'Interactive Pipeline: Automated GitHub Push to Live Portfolio Synchronization',
    countLabel: 'Auto-synced',
  },
];

let cachedRepos = [];
let activeDomainId = null;

function renderHomeHub() {
  $('domainHubGrid').innerHTML = HUB_DOMAINS.map(
    (d) => `
      <button class="hub-card spotlight-card" data-domain="${d.id}">
        <div>
          <div class="hub-card-top">
            <div class="hub-icon-box">${ICONS[d.id]}</div>
            <span class="hub-count">${d.index} / ${d.countLabel}</span>
          </div>
          <h2 style="margin-top:18px">${d.title}</h2>
          <p>${d.summary}</p>
        </div>
        <span class="hub-enter">ENTER DOMAIN →</span>
      </button>`
  ).join('');

  $('domainHubGrid').querySelectorAll('.hub-card').forEach((card) => {
    card.addEventListener('click', () => openDomainView(card.dataset.domain));
  });
  attachSpotlights();
}

/* =========================================================================
   VIEW NAVIGATION (HOME <-> DOMAIN DEEP-DIVE)
   ========================================================================= */
function goHome() {
  activeDomainId = null;
  domainViz.stop();
  domainView.classList.add('hidden');
  homeView.classList.remove('hidden');
  backHomeBtn.classList.add('hidden');
  breadcrumb.innerHTML = '<span class="crumb active">Overview</span>';
  window.scrollTo({ top: 0, behavior: 'smooth' });
  neural.triggerPulse();
}

function renderModeTabs(domainId) {
  const modes = DOMAIN_MODES[domainId] || [];
  const tabsEl = $('dvModeTabs');
  tabsEl.innerHTML = modes
    .map(
      (m, idx) =>
        `<button class="mode-tab-btn${idx === 0 ? ' active' : ''}" data-mode="${m.id}">${m.label}</button>`
    )
    .join('');

  tabsEl.querySelectorAll('.mode-tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      tabsEl.querySelectorAll('.mode-tab-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      domainViz.setMode(btn.dataset.mode);
    });
  });
}

function openDomainView(domainId) {
  const hub = HUB_DOMAINS.find((h) => h.id === domainId);
  if (!hub) return;
  activeDomainId = domainId;

  homeView.classList.add('hidden');
  domainView.classList.remove('hidden');
  backHomeBtn.classList.remove('hidden');

  breadcrumb.innerHTML = `
    <button class="crumb" id="crumbHomeBtn">Overview</button>
    <span class="crumb-sep">/</span>
    <span class="crumb active">${hub.title}</span>
  `;
  $('crumbHomeBtn').addEventListener('click', goHome);

  $('dvIcon').innerHTML = ICONS[hub.id];
  $('dvKicker').textContent = `${hub.index} / ARCHITECTURE DOMAIN`;
  $('dvTitle').textContent = hub.title;
  $('dvSummary').textContent = hub.summary;
  $('dvVisualCaption').textContent = hub.visualCaption;

  renderModeTabs(domainId);
  domainViz.setDomain(domainId);
  domainViz.start();

  renderDomainTree(domainId);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* =========================================================================
   TAILORED HIERARCHICAL TREE RENDERERS FOR EACH DOMAIN
   ========================================================================= */
function renderDomainTree(domainId) {
  const container = $('dvTreeContainer');

  // 1. RESEARCH, EDUCATION, IESL MEMBERSHIP, HCIP CERTIFICATION & SPEAKING
  if (domainId === 'research-education') {
    container.innerHTML = `
      <div class="tree-branch">
        <h2 class="tree-branch-title">Active MSc Research (Currently In Progress)</h2>
        <article class="research-feature-card spotlight-card">
          <div class="node-top">
            <span class="mono">${ACTIVE_RESEARCH.institution}</span>
            <span class="status-pill">${ACTIVE_RESEARCH.stage}</span>
          </div>
          <h3 style="font-size:25px">${ACTIVE_RESEARCH.title}</h3>
          <div class="research-meta-grid">
            <div class="research-meta-box">
              <h4>Research Question</h4>
              <p>${ACTIVE_RESEARCH.researchQuestion}</p>
            </div>
            <div class="research-meta-box">
              <h4>Methodology</h4>
              <p>${ACTIVE_RESEARCH.methodology}</p>
            </div>
            <div class="research-meta-box">
              <h4>Foundation (PGDip Report)</h4>
              <p>${ACTIVE_RESEARCH.background}</p>
            </div>
            <div class="research-meta-box">
              <h4>Research Focus</h4>
              <p>${ACTIVE_RESEARCH.focusArea}</p>
            </div>
          </div>
          <div class="chip-row">
            ${ACTIVE_RESEARCH.tags.map((t) => `<span class="chip">${t}</span>`).join('')}
          </div>
        </article>
      </div>

      <div class="tree-branch">
        <h2 class="tree-branch-title">Academic Education</h2>
        <div class="tree-nodes-grid">
          ${ACADEMIC_DEGREES.map(
            (deg) => `
            <article class="tree-node-card spotlight-card" style="cursor:default">
              <div>
                <div class="node-top">
                  <span class="mono">${deg.period}</span>
                  <span class="status-pill">${deg.status}</span>
                </div>
                <h3>${deg.degree}</h3>
                <p style="font-weight:600;color:var(--text);margin:6px 0 10px">${deg.institution}</p>
                <p>${deg.details}</p>
                <div class="chip-row" style="margin-top:14px">
                  ${deg.coursework.map((c) => `<span class="chip">${c}</span>`).join('')}
                </div>
              </div>
            </article>`
          ).join('')}
        </div>
      </div>

      <div class="tree-branch">
        <h2 class="tree-branch-title">Professional Membership (IESL)</h2>
        <div class="tree-nodes-grid">
          ${PROFESSIONAL_MEMBERSHIPS.map(
            (m) => `
            <article class="tree-node-card spotlight-card" style="cursor:default">
              <div>
                <div class="node-top">
                  <span class="mono">${m.since}</span>
                  <span class="status-pill">Professional Body</span>
                </div>
                <h3>${m.organization}</h3>
                <p style="font-weight:600;color:var(--text);margin:6px 0 8px">${m.title}</p>
                <p>${m.description}</p>
              </div>
            </article>`
          ).join('')}
        </div>
      </div>

      <div class="tree-branch">
        <h2 class="tree-branch-title">Technical Certification (Huawei HCIP)</h2>
        <div class="tree-nodes-grid">
          ${TECHNICAL_CERTIFICATIONS.map(
            (c) => `
            <article class="tree-node-card spotlight-card" style="cursor:default">
              <div>
                <div class="node-top">
                  <span class="mono">${c.year} (${c.location})</span>
                  <span class="status-pill">Vendor Certification</span>
                </div>
                <h3>${c.credential}</h3>
                <p style="font-weight:600;color:var(--text);margin:6px 0 8px">${c.issuer}</p>
                <p>${c.description}</p>
              </div>
            </article>`
          ).join('')}
        </div>
      </div>

      <div class="tree-branch">
        <h2 class="tree-branch-title">Speaking, Training and Languages</h2>
        <div class="tree-nodes-grid">
          ${SPEAKING_AND_TRAINING.map(
            (s) => `
            <article class="tree-node-card spotlight-card" style="cursor:default">
              <div>
                <div class="node-top">
                  <span class="mono">${s.year}</span>
                  <span class="status-pill">${s.role}</span>
                </div>
                <h3>${s.title}</h3>
                <p style="font-weight:600;color:var(--text);margin:6px 0 8px">${s.venue}</p>
                <p>${s.description}</p>
              </div>
            </article>`
          ).join('')}
          <article class="tree-node-card spotlight-card" style="cursor:default">
            <div>
              <div class="node-top">
                <span class="mono">Communication</span>
                <span class="status-pill">Languages</span>
              </div>
              <h3>Languages</h3>
              <div class="chip-row" style="margin-top:12px">
                ${LANGUAGES.map((l) => `<span class="chip">${l.name} (${l.level})</span>`).join('')}
              </div>
            </div>
          </article>
        </div>
      </div>
    `;
    attachSpotlights(container);
    return;
  }

  // 2. CAREER JOURNEY, CAPABILITIES & PRINCIPLES TREE
  if (domainId === 'career-journey') {
    container.innerHTML = `
      <div class="tree-branch">
        <h2 class="tree-branch-title">Career Progression</h2>
        <div class="tree-nodes-grid">
          ${CAREER_ARC.map(
            (c) => `
            <article class="tree-node-card spotlight-card" style="cursor:default">
              <div>
                <div class="node-top">
                  <span class="mono">${c.period}</span>
                  <span class="status-pill">${c.phase}</span>
                </div>
                <h3>${c.org}</h3>
                <p style="font-weight:600;color:var(--text);margin:4px 0 8px">${c.role}</p>
                <p>${c.summary}</p>
              </div>
            </article>`
          ).join('')}
        </div>
      </div>

      <div class="tree-branch">
        <h2 class="tree-branch-title">Capabilities and Technical Breadth</h2>
        <div class="tree-nodes-grid">
          ${CAPABILITIES.map(
            (cap) => `
            <article class="tree-node-card spotlight-card" style="cursor:default">
              <div>
                <h3>${cap.group}</h3>
                <div class="chip-row">
                  ${cap.skills.map((s) => `<span class="chip">${s}</span>`).join('')}
                </div>
              </div>
            </article>`
          ).join('')}
        </div>
      </div>

      <div class="tree-branch">
        <h2 class="tree-branch-title">Eight Architecture Principles</h2>
        <div class="tree-nodes-grid">
          ${PRINCIPLES.map(
            (p) => `
            <article class="tree-node-card spotlight-card" style="cursor:default">
              <div>
                <span class="mono">${p.num}</span>
                <h3>${p.title}</h3>
                <p style="margin-top:6px">${p.text}</p>
              </div>
            </article>`
          ).join('')}
        </div>
      </div>
    `;
    attachSpotlights(container);
    return;
  }

  // 3. LIVE AUTO-SYNCED GITHUB REPOSITORIES TREE
  if (domainId === 'github-code') {
    const originals = cachedRepos.filter((r) => !r.fork);
    const list = originals.length > 0 ? originals : cachedRepos;
    container.innerHTML = `
      <div class="tree-branch">
        <h2 class="tree-branch-title">Public Repositories (Auto-Synced with GitHub)</h2>
        <div class="tree-nodes-grid">
          ${list
            .map((repo) => {
              const rawDesc = repo.description || 'Public GitHub repository.';
              const desc = rawDesc.replace(/\s*[\u2014\u2013\u00B7;]\s*/g, ', ');
              const liveUrl =
                repo.name.toLowerCase() === 'musica'
                  ? 'https://amilawjsr.github.io/musica/'
                  : repo.name.toLowerCase() === 'amilawjsr.github.io'
                  ? 'https://amilawjsr.github.io/'
                  : repo.homepage && repo.homepage.startsWith('http')
                  ? repo.homepage
                  : '';
              return `
                <article class="tree-node-card spotlight-card" style="cursor:default">
                  <div>
                    <div class="node-top">
                      <span class="mono">${repo.language || 'Repository'}</span>
                      <span class="status-pill">Stars: ${repo.stargazers_count || 0}</span>
                    </div>
                    <h3>${repo.name}</h3>
                    <p style="margin-top:8px">${desc}</p>
                  </div>
                  <div class="drawer-nav" style="margin-top:12px">
                    <a href="${repo.html_url}" target="_blank" rel="noopener" class="btn btn-outline btn-sm">Repository</a>
                    ${liveUrl ? `<a href="${liveUrl}" target="_blank" rel="noopener" class="btn btn-ink btn-sm">Open Live</a>` : ''}
                  </div>
                </article>`;
            })
            .join('')}
        </div>
      </div>
    `;
    attachSpotlights(container);
    return;
  }

  // 4. VARIED EDITORIAL DOMAIN TREES (SYSTEM BLUEPRINTS, STRATEGY BRIEFS, CARRIER DOSSIERS)
  const dom = DOMAINS.find((d) => d.id === domainId);
  if (!dom) return;

  const branchLabel =
    domainId === 'enterprise-strategy'
      ? `Executive Strategy Briefs (${dom.items.length})`
      : domainId === 'telecom-networks'
      ? `Carrier Engineering Dossiers (${dom.items.length})`
      : `Enterprise AI Systems (${dom.items.length})`;

  const ctaLabel =
    domainId === 'enterprise-strategy'
      ? 'READ BRIEF →'
      : domainId === 'telecom-networks'
      ? 'OPEN DOSSIER →'
      : 'INSPECT SYSTEM →';

  container.innerHTML = `
    <div class="tree-branch">
      <h2 class="tree-branch-title">${branchLabel}</h2>
      <div class="tree-nodes-grid">
        ${dom.items
          .map(
            (item, idx) => `
          <button class="tree-node-card spotlight-card" data-item="${item.id}">
            <div>
              <div class="node-top">
                <span class="mono">${String(idx + 1).padStart(2, '0')} / ${item.period}</span>
                <span class="status-pill">${item.status}</span>
              </div>
              <h3>${item.title}</h3>
              ${
                domainId === 'enterprise-strategy'
                  ? `<p class="node-quote">"${item.problem}"</p>`
                  : `<p style="margin-top:8px">${item.approach}</p>`
              }
              <div class="chip-row">
                ${item.tags.slice(0, 4).map((t) => `<span class="chip">${t}</span>`).join('')}
              </div>
            </div>
            <div class="node-foot">
              <span>${item.role}</span>
              <span>${ctaLabel}</span>
            </div>
          </button>`
          )
          .join('')}
      </div>
    </div>
  `;

  container.querySelectorAll('.tree-node-card').forEach((card) => {
    card.addEventListener('click', () => {
      const item = dom.items.find((i) => i.id === card.dataset.item);
      if (item) openCaseDrawer(dom, item);
    });
  });
  attachSpotlights(container);
}

/* =========================================================================
   VARIED EDITORIAL DOSSIER READER DRAWER (DISTINCT PER DOMAIN)
   ========================================================================= */
function openCaseDrawer(dom, item) {
  const idx = dom.items.findIndex((i) => i.id === item.id);
  $('prevCaseBtn').disabled = idx <= 0;
  $('nextCaseBtn').disabled = idx >= dom.items.length - 1;
  $('prevCaseBtn').onclick = () => idx > 0 && openCaseDrawer(dom, dom.items[idx - 1]);
  $('nextCaseBtn').onclick = () => idx < dom.items.length - 1 && openCaseDrawer(dom, dom.items[idx + 1]);

  let bodyHtml = '';

  if (dom.id === 'enterprise-strategy') {
    // Executive Strategy Brief Layout
    bodyHtml = `
      <div class="drawer-pullquote">"${item.problem}"</div>
      <div class="detail-block"><h4>Strategic Direction</h4><p>${item.approach}</p></div>
      <div class="detail-block"><h4>Governance Foundation</h4><p>${item.architecture}</p></div>
      <div class="detail-block"><h4>Organizational Shift</h4><p>${item.outcome}</p></div>
    `;
  } else if (dom.id === 'telecom-networks') {
    // Carrier Engineering Dossier Layout
    bodyHtml = `
      <div class="drawer-pullquote">${item.problem}</div>
      <div class="detail-block"><h4>Vendor and Technology Evaluation</h4><p>${item.approach}</p></div>
      <div class="detail-block"><h4>Network Architecture</h4><p>${item.architecture}</p></div>
      <div class="detail-block"><h4>Carrier Milestone</h4><p>${item.outcome}</p></div>
    `;
  } else {
    // System Architecture Blueprint Layout (AI Engineering)
    bodyHtml = `
      <div class="drawer-pullquote">${item.problem}</div>
      <div class="detail-block"><h4>How the System Works</h4><p>${item.approach}</p></div>
      <div class="detail-block">
        <h4>Platform Stack and Components</h4>
        <p>${item.architecture}</p>
        <div class="flow-steps-row">
          ${item.tags.map((t) => `<span class="flow-step-pill">${t}</span>`).join('')}
        </div>
      </div>
      <div class="detail-block"><h4>Production Impact</h4><p>${item.outcome}</p></div>
    `;
  }

  $('drawerContent').innerHTML = `
    <span class="mono kicker">${dom.title} (${item.period})</span>
    <h2>${item.title}</h2>
    <div class="drawer-role">${item.role} (${item.status})</div>
    ${bodyHtml}
    ${
      dom.id !== 'ai-engineering'
        ? `<div class="chip-row" style="margin-top:20px">${item.tags.map((t) => `<span class="chip">${t}</span>`).join('')}</div>`
        : ''
    }
  `;
  $('drawerBackdrop').classList.remove('hidden');
}

function closeDrawer() {
  $('drawerBackdrop').classList.add('hidden');
}

$('goHomeBtn').addEventListener('click', goHome);
$('backHomeBtn').addEventListener('click', goHome);
$('dvBackBtn').addEventListener('click', goHome);
$('closeDrawerBtn').addEventListener('click', closeDrawer);
$('drawerBackdrop').addEventListener('click', (e) => {
  if (e.target === $('drawerBackdrop')) closeDrawer();
});

$('openContactBtn').addEventListener('click', () => $('contactModal').classList.remove('hidden'));
$('closeContactBtn').addEventListener('click', () => $('contactModal').classList.add('hidden'));
$('contactModal').addEventListener('click', (e) => {
  if (e.target === $('contactModal')) $('contactModal').classList.add('hidden');
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (!$('contactModal').classList.contains('hidden')) $('contactModal').classList.add('hidden');
    else if (!$('drawerBackdrop').classList.contains('hidden')) closeDrawer();
    else if (!domainView.classList.contains('hidden')) goHome();
  }
});

/* =========================================================================
   LIVE GITHUB REPOSITORY SYNC
   ========================================================================= */
async function syncGitHubRepos() {
  try {
    const snapRes = await fetch('./github-repos.json');
    if (snapRes.ok) {
      cachedRepos = await snapRes.json();
      if (activeDomainId === 'github-code') renderDomainTree('github-code');
    }
  } catch (_) {}

  try {
    const res = await fetch('https://api.github.com/users/amilawjsr/repos?sort=pushed&per_page=30');
    if (res.ok) {
      const liveData = await res.json();
      if (Array.isArray(liveData) && liveData.length > 0) {
        cachedRepos = liveData;
        if (activeDomainId === 'github-code') renderDomainTree('github-code');
      }
    }
  } catch (_) {}
}

// Boot
renderHomeHub();
syncGitHubRepos();
