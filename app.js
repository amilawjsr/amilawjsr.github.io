/**
 * Amila Wijesooriya Portfolio — Interactive Animations & Renderer
 */

import {
  SITE,
  FOCUS_TILES,
  WHAT_I_BRING,
  STORY_PARAGRAPHS,
  TIMELINE,
  EXPERIENCE,
  PROJECTS,
  PRINCIPLES,
  SKILLS_MATRIX,
  GITHUB_REPOS,
} from './data.js';

const $ = (id) => document.getElementById(id);

/* =========================================================================
   1. PROFILE AVATAR WITH CLEAN FALLBACK (LINKEDIN LOCAL -> GITHUB AVATAR)
   ========================================================================= */
const avatarImg = $('profileAvatar');
avatarImg.addEventListener('error', () => {
  if (avatarImg.src !== SITE.avatarFallback) {
    avatarImg.src = SITE.avatarFallback;
  }
});

/* =========================================================================
   2. DARK / LIGHT FLAT THEME TOGGLE
   ========================================================================= */
const themeToggle = $('themeToggle');
const savedTheme = localStorage.getItem('aw_theme') || 'dark';
document.documentElement.setAttribute('data-theme', savedTheme);
themeToggle.addEventListener('click', () => {
  const cur = document.documentElement.getAttribute('data-theme');
  const next = cur === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('aw_theme', next);
});

/* =========================================================================
   3. ANIMATED FLAT SYSTEMS-ARCHITECTURE HERO CANVAS
   ========================================================================= */
function initHeroCanvas() {
  const canvas = $('heroCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0;
  let mouseX = 0.5, mouseY = 0.5;

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = Math.max(1, Math.floor(w * dpr));
    canvas.height = Math.max(1, Math.floor(h * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  window.addEventListener('pointermove', (e) => {
    mouseX = e.clientX / Math.max(1, window.innerWidth);
    mouseY = e.clientY / Math.max(1, window.innerHeight);
  });

  // Flat geometric architecture nodes
  const nodes = Array.from({ length: 26 }, (_, i) => ({
    x: Math.random(),
    y: Math.random(),
    vx: (Math.random() - 0.5) * 0.00028,
    vy: (Math.random() - 0.5) * 0.00028,
    shape: i % 3, // 0: circle, 1: square, 2: diamond
    size: 4 + (i % 3) * 2.5,
    isTeal: i % 2 === 0,
  }));

  // Traveling flat data packets along edges
  const packets = Array.from({ length: 14 }, (_, i) => ({
    a: i % nodes.length,
    b: (i * 3 + 5) % nodes.length,
    t: Math.random(),
    speed: 0.003 + Math.random() * 0.004,
  }));

  function draw() {
    ctx.clearRect(0, 0, w, h);
    const isDark = document.documentElement.getAttribute('data-theme') !== 'light';
    const lineCol = isDark ? 'rgba(148, 163, 184, 0.14)' : 'rgba(31, 56, 100, 0.12)';
    const tealCol = isDark ? '#14B8A6' : '#0F8B8D';
    const navyCol = isDark ? '#3B5998' : '#1F3864';

    const pxOff = (mouseX - 0.5) * 18;
    const pyOff = (mouseY - 0.5) * 14;

    // Move nodes softly
    for (const n of nodes) {
      n.x += n.vx;
      n.y += n.vy;
      if (n.x < 0.03 || n.x > 0.97) n.vx *= -1;
      if (n.y < 0.05 || n.y > 0.95) n.vy *= -1;
    }

    // Draw flat architectural links
    const maxDist = Math.min(w, h) * 0.34;
    ctx.strokeStyle = lineCol;
    ctx.lineWidth = 1;
    for (let i = 0; i < nodes.length; i++) {
      const ax = nodes[i].x * w + pxOff;
      const ay = nodes[i].y * h + pyOff;
      for (let j = i + 1; j < nodes.length; j++) {
        const bx = nodes[j].x * w + pxOff;
        const by = nodes[j].y * h + pyOff;
        if (Math.hypot(ax - bx, ay - by) < maxDist) {
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(bx, by);
          ctx.stroke();
        }
      }
    }

    // Draw moving data packets
    for (const p of packets) {
      p.t += p.speed;
      if (p.t >= 1) {
        p.t = 0;
        p.a = p.b;
        p.b = Math.floor(Math.random() * nodes.length);
      }
      const na = nodes[p.a], nb = nodes[p.b];
      const x = (na.x + (nb.x - na.x) * p.t) * w + pxOff;
      const y = (na.y + (nb.y - na.y) * p.t) * h + pyOff;
      ctx.fillStyle = tealCol;
      ctx.beginPath();
      ctx.arc(x, y, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw flat geometric nodes
    for (const n of nodes) {
      const x = n.x * w + pxOff;
      const y = n.y * h + pyOff;
      ctx.fillStyle = n.isTeal ? tealCol : navyCol;
      if (n.shape === 0) {
        ctx.beginPath();
        ctx.arc(x, y, n.size * 0.6, 0, Math.PI * 2);
        ctx.fill();
      } else if (n.shape === 1) {
        ctx.fillRect(x - n.size * 0.5, y - n.size * 0.5, n.size, n.size);
      } else {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(Math.PI / 4);
        ctx.fillRect(-n.size * 0.45, -n.size * 0.45, n.size * 0.9, n.size * 0.9);
        ctx.restore();
      }
    }

    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
}

/* =========================================================================
   4. RENDER ALL PORTFOLIO SECTIONS
   ========================================================================= */
function renderSections() {
  // Focus tiles
  $('focusGrid').innerHTML = FOCUS_TILES.map(
    (t) => `
      <div class="focus-tile reveal">
        <span class="focus-num">${t.num} · ${t.tag.toUpperCase()}</span>
        <h3>${t.title}</h3>
        <p>${t.text}</p>
      </div>`
  ).join('');

  // Story & What I Bring
  $('storyContainer').innerHTML = STORY_PARAGRAPHS.map((p) => `<p>${p}</p>`).join('');
  $('bringContainer').innerHTML = WHAT_I_BRING.map(
    (b) => `
      <div class="bring-card">
        <h4>${b.title}</h4>
        <p>${b.text}</p>
      </div>`
  ).join('');

  // Principles
  $('principlesGrid').innerHTML = PRINCIPLES.map(
    (p) => `
      <div class="principle-card reveal">
        <span class="principle-num">${p.num}</span>
        <h4>${p.title}</h4>
        <p>${p.text}</p>
      </div>`
  ).join('');

  // Timeline
  $('timelineStrip').innerHTML = TIMELINE.map(
    (t) => `
      <div class="tl-node">
        <span class="tl-period">${t.period}</span>
        <div class="tl-org">${t.org}</div>
        <div class="tl-role">${t.role}</div>
      </div>`
  ).join('');

  // Experience
  $('experienceList').innerHTML = EXPERIENCE.map(
    (e) => `
      <article class="exp-card reveal">
        <div class="exp-head">
          <div>
            <h3>${e.role}</h3>
            <div class="exp-org">${e.org} · ${e.subtitle}</div>
          </div>
          <div class="exp-meta">${e.period}<br/>${e.location}</div>
        </div>
        <p class="exp-summary">${e.summary}</p>
        ${e.groups
          .map(
            (g) => `
          <div class="exp-group">
            <h4>${g.title}</h4>
            <ul class="clean-list">
              ${g.items.map((item) => `<li>${item}</li>`).join('')}
            </ul>
          </div>`
          )
          .join('')}
        <div class="chip-row">
          ${e.stack.map((s) => `<span class="chip">${s}</span>`).join('')}
        </div>
      </article>`
  ).join('');

  // Skills Matrix
  $('skillsGrid').innerHTML = SKILLS_MATRIX.map(
    (s) => `
      <div class="skill-card reveal">
        <h3>${s.area}</h3>
        <div class="chip-row" style="margin-top:0">
          ${s.items.map((i) => `<span class="chip">${i}</span>`).join('')}
        </div>
      </div>`
  ).join('');

  // GitHub Repos
  $('reposGrid').innerHTML = GITHUB_REPOS.map(
    (r) => `
      <article class="repo-card reveal">
        <div>
          <div class="repo-head">
            <h3>${r.name}</h3>
            <span class="status-badge">${r.badge}</span>
          </div>
          <p class="card-body" style="margin-top:10px">${r.description}</p>
          <div class="chip-row">
            ${r.tags.map((t) => `<span class="chip">${t}</span>`).join('')}
          </div>
        </div>
        <div class="repo-links">
          <a href="${r.url}" target="_blank" rel="noopener" class="btn btn-outline btn-sm">View Repository ↗</a>
          ${r.liveUrl ? `<a href="${r.liveUrl}" target="_blank" rel="noopener" class="btn btn-teal btn-sm">Launch Live ↗</a>` : ''}
        </div>
      </article>`
  ).join('');
}

/* =========================================================================
   5. FILTERABLE CASE STUDIES & MODAL
   ========================================================================= */
let activeCategory = 'All';

function renderProjectFilters() {
  const cats = ['All', ...new Set(PROJECTS.map((p) => p.category))];
  $('projectFilters').innerHTML = cats
    .map(
      (c) => `<button class="filter-btn${c === activeCategory ? ' active' : ''}" data-cat="${c}">${c}</button>`
    )
    .join('');

  $('projectFilters').querySelectorAll('.filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCategory = btn.dataset.cat;
      renderProjectFilters();
      renderProjects();
    });
  });
}

function renderProjects() {
  const list = activeCategory === 'All' ? PROJECTS : PROJECTS.filter((p) => p.category === activeCategory);
  $('projectsGrid').innerHTML = list
    .map(
      (p) => `
      <article class="project-card${p.featured ? ' featured' : ''}" data-slug="${p.slug}">
        <div>
          <div class="project-top">
            <span class="mono-tag">${p.period}</span>
            <span class="status-badge">${p.status}</span>
          </div>
          <h3>${p.title}</h3>
          <p style="margin-top:8px">${p.summary}</p>
          <div class="chip-row">
            ${p.tags.slice(0, 4).map((t) => `<span class="chip">${t}</span>`).join('')}
          </div>
        </div>
        <div class="project-foot">
          <span>${p.role}</span>
          <span>Read case study →</span>
        </div>
      </article>`
    )
    .join('');

  $('projectsGrid').querySelectorAll('.project-card').forEach((card) => {
    card.addEventListener('click', () => {
      const proj = PROJECTS.find((p) => p.slug === card.dataset.slug);
      if (proj) openProjectModal(proj);
    });
  });
}

function openProjectModal(proj) {
  const diagramHtml = proj.hasDiagram
    ? `
      <div class="context-diagram">
        <span class="mono-tag" style="display:block;margin-bottom:10px">ARCHITECTURE: WRITE PATH → GIT SYSTEM OF RECORD → READ PATH</span>
        <svg viewBox="0 0 680 120" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="8" y="28" width="140" height="64" rx="8" fill="#1F3864" stroke="#0F8B8D" stroke-width="1.5"/>
          <text x="78" y="55" text-anchor="middle" fill="#FFF" font-size="12" font-weight="600" font-family="Inter,sans-serif">Source Systems</text>
          <text x="78" y="74" text-anchor="middle" fill="#94A3B8" font-size="10" font-family="Inter,sans-serif">Git · Jira · Docs</text>

          <line x1="148" y1="60" x2="218" y2="60" stroke="#14B8A6" stroke-width="2" stroke-dasharray="4 4"/>
          <rect x="218" y="22" width="196" height="76" rx="8" fill="#0F8B8D"/>
          <text x="316" y="53" text-anchor="middle" fill="#FFF" font-size="13" font-weight="700" font-family="Inter,sans-serif">Git System of Record</text>
          <text x="316" y="72" text-anchor="middle" fill="#E2E8F0" font-size="10.5" font-family="Inter,sans-serif">PR Reviewed · Veracity Tiers</text>

          <line x1="414" y1="60" x2="484" y2="60" stroke="#14B8A6" stroke-width="2" stroke-dasharray="4 4"/>
          <rect x="484" y="28" width="188" height="64" rx="8" fill="#1F3864" stroke="#14B8A6" stroke-width="1.5"/>
          <text x="578" y="55" text-anchor="middle" fill="#FFF" font-size="12" font-weight="600" font-family="Inter,sans-serif">Graph + Vector Index</text>
          <text x="578" y="74" text-anchor="middle" fill="#94A3B8" font-size="10" font-family="Inter,sans-serif">MCP · Cited Agent Context</text>
        </svg>
      </div>`
    : '';

  $('modalBody').innerHTML = `
    <span class="mono-tag">${proj.category} · ${proj.period} · ${proj.status}</span>
    <h2 style="margin-top:8px;font-size:28px">${proj.title}</h2>
    <p style="margin-top:6px;color:var(--teal-bright);font-weight:600;font-size:14px">${proj.role}</p>

    <div class="modal-section"><h4>The Problem</h4><p>${proj.problem}</p></div>
    <div class="modal-section"><h4>Approach</h4><p>${proj.approach}</p></div>
    <div class="modal-section"><h4>Architecture &amp; Choices</h4><p>${proj.architecture}</p></div>
    <div class="modal-section"><h4>Outcome</h4><p>${proj.outcome}</p></div>
    ${diagramHtml}

    <div class="chip-row" style="margin-top:20px">
      ${proj.tags.map((t) => `<span class="chip">${t}</span>`).join('')}
    </div>

    ${
      proj.liveUrl || proj.repoUrl
        ? `<div class="repo-links" style="margin-top:22px">
            ${proj.liveUrl ? `<a href="${proj.liveUrl}" target="_blank" rel="noopener" class="btn btn-teal btn-sm">Launch Live App ↗</a>` : ''}
            ${proj.repoUrl ? `<a href="${proj.repoUrl}" target="_blank" rel="noopener" class="btn btn-outline btn-sm">GitHub Repository ↗</a>` : ''}
          </div>`
        : ''
    }
  `;
  $('projectModal').classList.remove('hidden');
}

$('closeModalBtn').addEventListener('click', () => $('projectModal').classList.add('hidden'));
$('projectModal').addEventListener('click', (e) => {
  if (e.target === $('projectModal')) $('projectModal').classList.add('hidden');
});
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') $('projectModal').classList.add('hidden');
});

/* =========================================================================
   6. SCROLL REVEAL, PROGRESS BAR & NAV SCROLL-SPY
   ========================================================================= */
function initScrollChoreography() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );

  document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));

  const sections = ['about', 'experience', 'projects', 'skills', 'research', 'code', 'contact'];
  const navLinks = [...document.querySelectorAll('.nav-links a')];

  window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    $('scrollProgress').style.width = `${Math.min(100, (scrollTop / maxScroll) * 100)}%`;

    let current = '';
    for (const id of sections) {
      const el = $(id);
      if (el && el.getBoundingClientRect().top <= 140) current = id;
    }
    navLinks.forEach((a) => {
      a.classList.toggle('active', a.getAttribute('href') === `#${current}`);
    });
  });
}

// Boot
renderSections();
renderProjectFilters();
renderProjects();
initHeroCanvas();
initScrollChoreography();
