/**
 * Amila Wijesooriya Futuristic Minimal Portfolio Controller
 * Powers neural forward-pass backdrop, spotlight card tracking, staggered domain transitions,
 * interactive case-study reader, and automatic live GitHub repository sync.
 */

import {
  FOCUS_PILLARS,
  CAREER_ARC,
  DOMAINS,
  PRINCIPLES,
  CAPABILITIES,
} from './data.js';
import { ICONS } from './icons.js';
import { initNeuralCanvas } from './neural-bg.js';

const $ = (id) => document.getElementById(id);

/* =========================================================================
   1. NEURAL ARCHITECTURE BACKDROP & AGENTIC PIPELINE STEPPER
   ========================================================================= */
const neural = initNeuralCanvas('neuralCanvas');

const flowSteps = [...document.querySelectorAll('.flow-step')];
let flowIdx = 0;
setInterval(() => {
  flowSteps.forEach((el, i) => el.classList.toggle('active', i === flowIdx));
  flowIdx = (flowIdx + 1) % Math.max(1, flowSteps.length);
}, 2200);

/* =========================================================================
   2. DARK VELVET / ALABASTER LIGHT THEME TOGGLE
   ========================================================================= */
const themeToggle = $('themeToggle');
const themeLabel = $('themeLabel');

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  themeLabel.textContent = theme === 'dark' ? 'Light' : 'Dark';
  localStorage.setItem('aw_luxe_theme', theme);
}

applyTheme(localStorage.getItem('aw_luxe_theme') || 'dark');
themeToggle.addEventListener('click', () => {
  const cur = document.documentElement.getAttribute('data-theme');
  applyTheme(cur === 'dark' ? 'light' : 'dark');
});

/* =========================================================================
   3. MOUSE-TRACKING SPOTLIGHT ENGINE
   ========================================================================= */
function attachSpotlights(root = document) {
  root.querySelectorAll('.spotlight-card').forEach((card) => {
    if (card.dataset.spotBound) return;
    card.dataset.spotBound = '1';
    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      card.style.setProperty('--my', `${e.clientY - rect.top}px`);
    });
  });
}

/* =========================================================================
   4. RENDER CORE SECTIONS WITH CUSTOM MINIMAL SVG ICONS
   ========================================================================= */
function renderStaticSections() {
  $('pillarsGrid').innerHTML = FOCUS_PILLARS.map(
    (p, idx) => `
      <article class="pillar-card spotlight-card">
        <div class="pillar-head">
          <div class="svg-icon-wrap">${ICONS[`pillar-${idx}`] || ICONS.spark}</div>
          <span class="mono">${p.index}</span>
        </div>
        <h3>${p.title}</h3>
        <p>${p.description}</p>
      </article>`
  ).join('');

  $('careerArcGrid').innerHTML = CAREER_ARC.map(
    (c) => `
      <article class="arc-card spotlight-card">
        <div class="arc-head">
          <span class="mono">${c.period}</span>
          <span class="arc-phase">${c.phase}</span>
        </div>
        <h3>${c.org}</h3>
        <div class="arc-role">${c.role}</div>
        <p>${c.summary}</p>
      </article>`
  ).join('');

  $('capabilitiesGrid').innerHTML = CAPABILITIES.map(
    (cap) => `
      <article class="cap-card spotlight-card">
        <h3>${cap.group}</h3>
        <div class="chip-row">
          ${cap.skills.map((s) => `<span class="chip">${s}</span>`).join('')}
        </div>
      </article>`
  ).join('');

  $('principlesGrid').innerHTML = PRINCIPLES.map(
    (p) => `
      <article class="principle-card spotlight-card">
        <span class="mono">${p.num}</span>
        <h4>${p.title}</h4>
        <p>${p.text}</p>
      </article>`
  ).join('');

  attachSpotlights();
}

/* =========================================================================
   5. INTERACTIVE ARCHITECTURE EXPLORER WITH STAGGERED CASCADE TRANSITIONS
   ========================================================================= */
let activeDomainId = DOMAINS[0].id;

function renderExplorer() {
  const domainTree = $('domainTree');
  domainTree.innerHTML = DOMAINS.map(
    (d) => `
      <button class="domain-tab${d.id === activeDomainId ? ' active' : ''}" data-domain="${d.id}" role="tab" aria-selected="${d.id === activeDomainId}">
        <span class="domain-tab-icon">${ICONS[d.id] || ICONS.spark}</span>
        <div class="domain-tab-body">
          <div class="domain-tab-top">
            <span class="domain-tab-title">${d.title}</span>
            <span class="domain-tab-count">${d.items.length}</span>
          </div>
          <span class="domain-tab-desc">${d.summary}</span>
        </div>
      </button>`
  ).join('');

  domainTree.querySelectorAll('.domain-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeDomainId = btn.dataset.domain;
      neural.triggerPulse();
      renderExplorer();
    });
  });

  const dom = DOMAINS.find((d) => d.id === activeDomainId) || DOMAINS[0];
  $('activeDomainIcon').innerHTML = ICONS[dom.id] || ICONS.spark;
  $('activeDomainTitle').textContent = dom.title;
  $('activeDomainSummary').textContent = dom.summary;
  $('activeDomainCount').textContent = `${dom.items.length} case studies`;

  $('casesGrid').innerHTML = dom.items
    .map(
      (item, idx) => `
      <button class="case-card spotlight-card" data-item="${item.id}" style="animation-delay:${idx * 45}ms">
        <div>
          <div class="case-top">
            <span class="mono">${item.period}</span>
            <span class="status-pill">${item.status}</span>
          </div>
          <h4>${item.title}</h4>
          <p style="margin-top:8px">${item.problem}</p>
        </div>
        <div class="case-foot">
          <span>${item.role}</span>
          <span>Inspect blueprint →</span>
        </div>
      </button>`
    )
    .join('');

  $('casesGrid').querySelectorAll('.case-card').forEach((card) => {
    card.addEventListener('click', () => {
      const item = dom.items.find((i) => i.id === card.dataset.item);
      if (item) openCaseDrawer(dom, item);
    });
  });

  attachSpotlights($('casesGrid'));
}

function openCaseDrawer(dom, item) {
  const idx = dom.items.findIndex((i) => i.id === item.id);
  $('prevCaseBtn').disabled = idx <= 0;
  $('nextCaseBtn').disabled = idx >= dom.items.length - 1;
  $('prevCaseBtn').onclick = () => idx > 0 && openCaseDrawer(dom, dom.items[idx - 1]);
  $('nextCaseBtn').onclick = () => idx < dom.items.length - 1 && openCaseDrawer(dom, dom.items[idx + 1]);

  const contextDiagram = item.hasContextFlow
    ? `
      <div class="flow-box">
        <span class="mono" style="display:block;margin-bottom:10px">SYSTEM FLOW: WRITE PATH TO GIT RECORD TO READ PATH</span>
        <svg viewBox="0 0 600 96" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="flow-grad" x1="0" y1="0" x2="600" y2="96" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#818CF8"/>
              <stop offset="50%" stop-color="#38BDF8"/>
              <stop offset="100%" stop-color="#E879F9"/>
            </linearGradient>
          </defs>
          <rect x="4" y="18" width="144" height="60" rx="10" stroke="url(#flow-grad)" stroke-opacity="0.55" stroke-width="1.5"/>
          <text x="76" y="44" text-anchor="middle" fill="currentColor" font-size="11.5" font-weight="600" font-family="Space Grotesk,sans-serif">Source Systems</text>
          <text x="76" y="61" text-anchor="middle" fill="currentColor" fill-opacity="0.6" font-size="9.5" font-family="JetBrains Mono,monospace">Git, Jira, Docs</text>

          <line x1="148" y1="48" x2="206" y2="48" stroke="url(#flow-grad)" stroke-width="1.8" stroke-dasharray="4 4"/>

          <rect x="206" y="14" width="188" height="68" rx="10" fill="url(#flow-grad)"/>
          <text x="300" y="43" text-anchor="middle" fill="#060609" font-size="12" font-weight="700" font-family="Space Grotesk,sans-serif">Git System of Record</text>
          <text x="300" y="61" text-anchor="middle" fill="#060609" fill-opacity="0.78" font-size="9.5" font-family="JetBrains Mono,monospace">PR Reviewed, Veracity</text>

          <line x1="394" y1="48" x2="452" y2="48" stroke="url(#flow-grad)" stroke-width="1.8" stroke-dasharray="4 4"/>

          <rect x="452" y="18" width="144" height="60" rx="10" stroke="url(#flow-grad)" stroke-opacity="0.55" stroke-width="1.5"/>
          <text x="524" y="44" text-anchor="middle" fill="currentColor" font-size="11.5" font-weight="600" font-family="Space Grotesk,sans-serif">Graph and Vector</text>
          <text x="524" y="61" text-anchor="middle" fill="currentColor" fill-opacity="0.6" font-size="9.5" font-family="JetBrains Mono,monospace">MCP Cited Context</text>
        </svg>
      </div>`
    : '';

  $('drawerContent').innerHTML = `
    <span class="mono">${dom.title} (${item.period})</span>
    <h2>${item.title}</h2>
    <div class="drawer-role">${item.role} (${item.status})</div>

    <div class="detail-block"><h4>The Problem</h4><p>${item.problem}</p></div>
    <div class="detail-block"><h4>Approach</h4><p>${item.approach}</p></div>
    <div class="detail-block"><h4>Architecture</h4><p>${item.architecture}</p></div>
    <div class="detail-block"><h4>Outcome</h4><p>${item.outcome}</p></div>
    ${contextDiagram}

    <div class="chip-row" style="margin-top:18px">
      ${item.tags.map((t) => `<span class="chip">${t}</span>`).join('')}
    </div>
  `;

  $('drawerBackdrop').classList.remove('hidden');
}

function closeDrawer() {
  $('drawerBackdrop').classList.add('hidden');
}
$('closeDrawerBtn').addEventListener('click', closeDrawer);
$('drawerBackdrop').addEventListener('click', (e) => {
  if (e.target === $('drawerBackdrop')) closeDrawer();
});
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeDrawer();
});

/* =========================================================================
   6. AUTOMATIC LIVE GITHUB REPOSITORY SYNC
   ========================================================================= */
let cachedRepos = [];
let repoFilter = 'original';

function formatRelativeDate(iso) {
  if (!iso) return '';
  const diffDays = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 86400000));
  if (diffDays === 0) return 'Updated today';
  if (diffDays === 1) return 'Updated yesterday';
  if (diffDays < 30) return `Updated ${diffDays} days ago`;
  const months = Math.floor(diffDays / 30);
  return months === 1 ? 'Updated 1 month ago' : `Updated ${months} months ago`;
}

function resolveLiveUrl(repo) {
  if (repo.homepage && repo.homepage.startsWith('http')) return repo.homepage;
  if (repo.name.toLowerCase() === 'musica') return 'https://amilawjsr.github.io/musica/';
  if (repo.name.toLowerCase() === 'amilawjsr.github.io') return 'https://amilawjsr.github.io/';
  if (repo.has_pages) return `https://amilawjsr.github.io/${repo.name}/`;
  return '';
}

function renderRepos() {
  const list = repoFilter === 'original' ? cachedRepos.filter((r) => !r.fork) : cachedRepos;
  if (list.length === 0) {
    $('reposGrid').innerHTML = '<p class="section-sub">No repositories found.</p>';
    return;
  }

  $('reposGrid').innerHTML = list
    .map((repo) => {
      const liveUrl = resolveLiveUrl(repo);
      const rawDesc = repo.description || 'Public GitHub repository.';
      const desc = rawDesc.replace(/\s*[—–·;]\s*/g, ', ');
      const lang = repo.language || 'Repository';
      return `
        <article class="repo-card spotlight-card">
          <div>
            <div class="repo-top">
              <h3>${repo.name}</h3>
              <span class="status-pill">${repo.fork ? 'Fork' : lang}</span>
            </div>
            <p class="repo-desc">${desc}</p>
            <div class="repo-meta">
              <span>Stars: ${repo.stargazers_count || 0}</span>
              <span>${formatRelativeDate(repo.pushed_at)}</span>
            </div>
          </div>
          <div class="repo-actions">
            <a href="${repo.html_url}" target="_blank" rel="noopener" class="btn btn-glass btn-sm">Repository</a>
            ${liveUrl ? `<a href="${liveUrl}" target="_blank" rel="noopener" class="btn btn-gradient btn-sm">Open Live</a>` : ''}
          </div>
        </article>`;
    })
    .join('');

  attachSpotlights($('reposGrid'));
}

async function syncGitHubRepos() {
  try {
    const snapRes = await fetch('./github-repos.json');
    if (snapRes.ok) {
      cachedRepos = await snapRes.json();
      renderRepos();
    }
  } catch (_) {}

  try {
    const res = await fetch('https://api.github.com/users/amilawjsr/repos?sort=pushed&per_page=30');
    if (res.ok) {
      const liveData = await res.json();
      if (Array.isArray(liveData) && liveData.length > 0) {
        cachedRepos = liveData;
        renderRepos();
        $('syncStatus').textContent = `Live from GitHub (${liveData.filter((r) => !r.fork).length} original repos)`;
        return;
      }
    }
  } catch (_) {}

  $('syncStatus').textContent = `Synced snapshot (${cachedRepos.filter((r) => !r.fork).length} original repos)`;
}

$('repoFilterGroup').addEventListener('click', (e) => {
  const btn = e.target.closest('.seg-btn');
  if (!btn) return;
  repoFilter = btn.dataset.filter;
  $('repoFilterGroup').querySelectorAll('.seg-btn').forEach((b) => b.classList.remove('active'));
  btn.classList.add('active');
  renderRepos();
});

// Boot
renderStaticSections();
renderExplorer();
syncGitHubRepos();
