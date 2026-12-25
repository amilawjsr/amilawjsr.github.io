/* Builds the static site into dist/. No dependencies: `node build.mjs`. */
import fs from 'node:fs';
import { SITE, LAYERS, CAREER, RESEARCH, CREDENTIALS, PRINCIPLES } from './content/site.js';
import { WORK } from './content/work.js';
import { JOURNEY } from './content/journey.js';
import { CONTEXT_LAYER, APPS, LEARNING, SOURCE_NOTES } from './content/projects.js';

const OUT = 'dist';
const repos = JSON.parse(fs.readFileSync('github-repos.json', 'utf8'));
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const cases = WORK.flatMap((g) => g.items.map((i) => ({ ...i, group: g })));
const byId = Object.fromEntries(cases.map((c) => [c.id, c]));
const caseUrl = (id) => { if (!byId[id]) throw new Error(`Unknown case: ${id}`); return `/work/${id}/`; };
const repoUrl = (name) => `${SITE.github}/${name}`;
const version = Date.now().toString(36);

/* ---------- Flow diagrams ---------- */
function wrap(text, max) {
  const lines = [''];
  for (const w of text.split(' ')) {
    const last = lines.at(-1);
    if (last && (last + ' ' + w).length > max) lines.push(w); else lines[lines.length - 1] = last ? `${last} ${w}` : w;
  }
  return lines;
}
function flowSvg(stages, wide) {
  const n = stages.length, tall = Math.max(...stages.map((s) => s.length));
  const W = wide ? 1120 : 360, bh = wide ? 68 : 62, font = wide ? 15 : 13.5;
  const gapX = wide ? 54 : 10, bw = wide ? Math.min(210, (W - gapX * (n - 1)) / n) : 0;
  const stepX = wide ? (n > 1 ? (W - bw) / (n - 1) : 0) : 0;
  const H = wide ? tall * (bh + 22) - 22 + 4 : n * (bh + 40) - 40 + 4;
  const pos = stages.map((s, i) => s.map((label, j) => {
    if (wide) return { label, x: i * stepX, w: bw, y: 2 + (H - 4 - (s.length * (bh + 22) - 22)) / 2 + j * (bh + 22) };
    const w = s.length === 1 ? 230 : (W - gapX * (s.length - 1)) / s.length;
    return { label, w, x: s.length === 1 ? (W - w) / 2 : j * (w + gapX), y: 2 + i * (bh + 40) };
  }));
  let edges = '', k = 0;
  for (let i = 0; i < n - 1; i++) for (const a of pos[i]) for (const b of pos[i + 1]) {
    const [x1, y1, x2, y2] = wide ? [a.x + a.w, a.y + bh / 2, b.x, b.y + bh / 2] : [a.x + a.w / 2, a.y + bh, b.x + b.w / 2, b.y];
    const d = wide ? `M${x1} ${y1}C${(x1 + x2) / 2} ${y1} ${(x1 + x2) / 2} ${y2} ${x2} ${y2}` : `M${x1} ${y1}C${x1} ${(y1 + y2) / 2} ${x2} ${(y1 + y2) / 2} ${x2} ${y2}`;
    edges += `<path class="e" d="${d}"/><path class="p" pathLength="100" style="--d:${(i * 0.55 + (k++ % 3) * 0.12).toFixed(2)}s" d="${d}"/>`;
  }
  const boxes = pos.flat().map((b) => {
    const lines = wrap(b.label, Math.floor((b.w - 16) / (font * 0.54)));
    const y0 = b.y + bh / 2 - ((lines.length - 1) * font * 1.2) / 2 + font * 0.35;
    return `<rect x="${b.x + 1}" y="${b.y}" width="${b.w - 2}" height="${bh}" rx="10"/><text text-anchor="middle" font-size="${font}">${lines.map((l, i) => `<tspan x="${b.x + b.w / 2}" y="${(y0 + i * font * 1.2).toFixed(1)}">${esc(l)}</tspan>`).join('')}</text>`;
  }).join('');
  return `<svg class="${wide ? 'wide' : 'tall'}" viewBox="0 0 ${W} ${H}" aria-hidden="true">${edges}${boxes}</svg>`;
}
const flow = (stages) => `<figure class="flow" role="img" aria-label="Flow: ${esc(stages.map((s) => s.join(' and ')).join(', then '))}">${flowSvg(stages, true)}${flowSvg(stages, false)}</figure>`;

/* ---------- Page shell ---------- */
const sound = `<button class="sound" id="sound" type="button" hidden data-src="${SITE.music.file}" data-title="${esc(SITE.music.title)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V5.5l11-2V16"/><circle cx="6.2" cy="18" r="2.8"/><circle cx="17.2" cy="16" r="2.8"/></svg><i></i><i></i><i></i><i></i></button>`;
const mark = '<svg class="mark" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 22 8 12 13 2 8Z"/><path d="m2 12 10 5 10-5M2 16l10 5 10-5"/></svg>';
function page({ title, description, path, body, cls = '', jsonld = '' }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${SITE.url}${path}">
<meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${SITE.url}${path}"><meta property="og:image" content="${SITE.url}/assets/og.jpg"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#1b34c8">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="preload" href="/assets/fonts/mona-sans.woff2" as="font" type="font/woff2" crossorigin>
<script>try{var t=localStorage.getItem('gem')}catch(e){}document.documentElement.dataset.gem=/^(sapphire|padparadscha|moonstone)$/.test(t)?t:matchMedia('(prefers-color-scheme:dark)').matches?'moonstone':'sapphire'</script>
<link rel="stylesheet" href="/styles.css?v=${version}">
<script type="module" src="/main.js?v=${version}"></script>
${jsonld}
</head>
<body class="${cls}">
<a class="skip" href="#main">Skip to content</a>
<header class="nav">
  <a class="brand" href="/">${mark}<span>${SITE.name}</span></a>
  <nav aria-label="Main"><a href="/read/#work">Work</a><a href="/read/#projects">Projects</a><a class="extra" href="/read/#path">Path</a><a href="/read/#contact">Contact</a></nav>
  ${sound}
  <button class="gem" id="gem" type="button" aria-label="Change colour theme" title="Change colour theme"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10l5 6-10 11L2 10Z"/><path d="M2 10h20M7 4l5 6 5-6M12 10v11"/></svg></button>
</header>
${body}
<footer class="sea contact" id="contact">
  <h2>Let’s talk.</h2>
  <p>About AI architecture, enterprise strategy or anything on this page.</p>
  <a class="mail" href="mailto:${SITE.email}">${SITE.email.replace('@', '<wbr>@')}</a>
  <ul class="links"><li><a href="${SITE.linkedin}">LinkedIn</a></li><li><a href="${SITE.github}">GitHub</a></li></ul>
  <p class="end">${SITE.name}, Colombo, Sri Lanka</p>
</footer>
</body>
</html>`;
}

/* ---------- Home ---------- */
const flagship = (id, line) => {
  const c = byId[id];
  return `<article class="flag"><div class="flag-head"><h3><a href="${caseUrl(id)}">${esc(c.title)}</a></h3><p>${line}</p></div>${flow(c.flow)}</article>`;
};
const shot = (repo, w, h, alt) => `<img src="/assets/projects/${repo}.webp" width="${w}" height="${h}" loading="lazy" decoding="async" alt="${esc(alt)}">`;
const curated = new Set([CONTEXT_LAYER, ...APPS, ...LEARNING.items].map((p) => p.repo));
const years = (r) => new Date(r.pushed_at).getUTCFullYear();
const others = repos.filter((r) => !r.fork && !curated.has(r.name) && years(r) >= 2020);

const home = `
<main id="main">
<div class="sea stage" id="stage">
  <div class="stick"><canvas id="stack" aria-hidden="true"></canvas><div class="tags" aria-hidden="true">${LAYERS.map((l) => `<a href="#${l.id}" tabindex="-1">${l.name}</a>`).join('')}</div></div>
  <section class="hero">
    <h1>${SITE.headline.split(' ').map((w, i) => `<span class="w"><span style="--i:${i}">${esc(w)}</span></span>`).join(' ')}</h1>
    <p>${esc(SITE.intro)}</p>
    <div class="cta"><a class="btn" href="#work">See the work</a><a class="text" href="#governance">Explore the layers</a></div>
  </section>
  ${LAYERS.map((l) => `<section class="layer" id="${l.id}"><div>
    <h2>${esc(l.title)}</h2><p>${esc(l.text)}</p>
    <ul>${l.work.map((id) => `<li><a href="${caseUrl(id)}">${esc(byId[id].title)}</a></li>`).join('')}</ul></div></section>`).join('\n  ')}
</div>

<section class="band" id="work">
  <h2 class="big">Selected work</h2>
  ${flagship('enterprise-context-platform', 'A governed source of truth for AI agents. In production, now onboarding several business units.')}
</section>

<section class="sea band hours">
  <div><h3><a href="${caseUrl('agentic-finops')}">Three weeks of checking, done in about three hours</a></h3>
  <p>Cloud reserved capacity recommendations took slow manual review. Fixed rules now decide, an LLM explains each decision, and analysts can audit both.</p></div>
  <figure><div class="dots" role="img" aria-label="504 dots, one for each hour in three weeks. Three stay lit."><i></i><b></b></div><figcaption>Each dot is one hour in three weeks. The three bright ones are what the review takes now.</figcaption></figure>
</section>

<section class="band">
  ${flagship('token-economy', 'One view of what AI costs, who uses it and what it returns. Phase 1 covers developer agents.')}
  <h2 class="mid">All architecture work</h2>
  ${WORK.map((g) => `<section class="group"><header><h3>${esc(g.title)}</h3><p>${esc(g.summary)}</p></header><ul>${g.items.map((i) => `<li><a href="${caseUrl(i.id)}"><span>${esc(i.title)}</span><small>${esc(i.period)}</small></a></li>`).join('')}</ul></section>`).join('')}
</section>

<section class="tint band" id="projects">
  <h2 class="big">Things I build myself</h2>
  <p class="lead">Personal projects on GitHub. Open one and try it, or read how it works.</p>
  <article class="flag"><div class="flag-head"><h3>${CONTEXT_LAYER.title}</h3><p>${esc(CONTEXT_LAYER.text)}</p></div>${flow(CONTEXT_LAYER.flow)}
    <p class="acts"><a class="btn" href="${repoUrl(CONTEXT_LAYER.repo)}">Read the source</a><small>${esc(CONTEXT_LAYER.stack)}</small></p></article>
  <div class="apps">${APPS.map((a) => `<article><a class="frame" href="${a.live}" tabindex="-1" aria-hidden="true">${shot(a.repo, 1920, 1200, '')}</a>
    <h3>${esc(a.title)}</h3><p>${esc(a.text)}</p><p class="acts"><a class="btn" href="${a.live}">Open ${esc(a.title)}</a><a class="text" href="${repoUrl(a.repo)}">Source</a></p><small>${esc(a.stack)}</small></article>`).join('')}</div>
  <div class="learn"><header><h3>${esc(LEARNING.title)}</h3><p>${esc(LEARNING.text)}</p></header>
    <ul class="phones" tabindex="0" aria-label="Autonomous Networks apps">${LEARNING.items.map((a) => `<li><a class="frame" href="${a.live}" tabindex="-1" aria-hidden="true">${shot(a.repo, 624, 1248, '')}</a><h4>${esc(a.title)}</h4><p>${esc(a.text)}</p><p class="acts"><a class="text" href="${a.live}" aria-label="Open ${esc(a.title)}">Open</a><a class="text" href="${repoUrl(a.repo)}" aria-label="${esc(a.title)} source">Source</a></p></li>`).join('')}</ul></div>
  <div class="group"><header><h3>More source code</h3><p><a class="text" href="${SITE.github}?tab=repositories">Everything on GitHub</a></p></header>
    <ul>${others.map((r) => `<li><a href="${esc(r.html_url)}"><span>${esc(r.name)}<em>${esc(SOURCE_NOTES[r.name] ?? r.description ?? '')}</em></span><small>${years(r)}</small></a></li>`).join('')}</ul></div>
</section>

<section class="band" id="path">
  <div class="who"><img src="/assets/profile.webp" width="800" height="800" loading="lazy" alt="Portrait of ${SITE.name}">
    <div><h2 class="big">Networks first, then platforms, then AI</h2>
    <p class="lead">I trained as an electrical engineer and began with carrier networks, where a wrong decision reaches a whole country. The habit stayed: test the claim, count the cost, then decide.</p></div></div>
  <ol class="career">${CAREER.map((c) => `<li><small>${esc(c.period)}</small><h3>${esc(c.org)}</h3><p class="role">${esc(c.role)}</p><p>${esc(c.text)}</p></li>`).join('')}</ol>
  <div class="study"><article><small>${esc(RESEARCH.meta)}</small><h3>${esc(RESEARCH.title)}</h3><p>${esc(RESEARCH.text)}</p></article>
    <ul>${CREDENTIALS.map((c) => `<li><strong>${esc(c.title)}</strong><span>${esc(c.place)}</span><small>${esc(c.when)}</small></li>`).join('')}</ul></div>
</section>

<section class="tint band">
  <h2 class="big">How I decide</h2>
  <ul class="rules">${PRINCIPLES.map(([t, d]) => `<li><h3>${esc(t)}</h3><p>${esc(d)}</p></li>`).join('')}</ul>
</section>
</main>`;

const jsonld = `<script type="application/ld+json">${JSON.stringify({
  '@context': 'https://schema.org', '@type': 'Person', name: SITE.name, jobTitle: SITE.role, url: SITE.url, image: `${SITE.url}/assets/profile.jpg`,
  email: SITE.email, sameAs: [SITE.linkedin, SITE.github], worksFor: { '@type': 'Organization', name: 'Sysco LABS Sri Lanka' },
  address: { '@type': 'PostalAddress', addressLocality: 'Colombo', addressCountry: 'LK' },
  knowsAbout: ['AI architecture', 'Enterprise architecture', 'Agentic AI', 'Context engineering', 'Model Context Protocol', 'AI governance', 'FinOps', 'Telecommunications'],
}).replace(/</g, '\\u003c')}</script>`;

/* ---------- The journey ---------- */
const link = (href, title, text, src) => `<li><a href="${href}"${href.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}><strong>${esc(title)}</strong><span>${esc(text)}</span></a>${src ? `<a class="src" href="${src}" target="_blank" rel="noopener" aria-label="${esc(title)} source">Source</a>` : ''}</li>`;
function sheetFor(s) {
  let h = `<section><h2>${esc(s.label)}</h2>`;
  if (s.contact) h += `<p>About AI architecture, enterprise strategy or anything you felt on the way here.</p><a class="mail" href="mailto:${SITE.email}">${SITE.email}</a><ul class="links"><li><a href="${SITE.linkedin}">LinkedIn</a></li><li><a href="${SITE.github}">GitHub</a></li><li><a href="/read/">All my work</a></li></ul>`;
  if (s.work) h += `<ul class="items">${s.work.map((id) => link(caseUrl(id), byId[id].title, byId[id].outcome)).join('')}</ul>`;
  if (s.path) h += `</section><section><h2>The path here</h2><ul class="items">${CAREER.map((c) => `<li><a href="/read/#path"><strong>${esc(c.org)}, ${esc(c.period)}</strong><span>${esc(c.role)}</span></a></li>`).join('')}</ul>`;
  if (s.projects) h += `<ul class="items">${[...APPS, ...LEARNING.items].map((a) => link(a.live, a.title, a.text, repoUrl(a.repo))).join('')}${link(repoUrl(CONTEXT_LAYER.repo), CONTEXT_LAYER.title, CONTEXT_LAYER.text)}${link(`${SITE.github}?tab=repositories`, 'Everything on GitHub', 'All my public repositories.')}</ul>`;
  return `<template id="for-${s.id}">${h}</section></template>`;
}
{ // every piece of work must be reachable from the journey
  const seen = JOURNEY.flatMap((s) => s.work ?? []), missing = cases.filter((c) => !seen.includes(c.id));
  if (missing.length) throw new Error(`Not in the journey: ${missing.map((c) => c.id)}`);
}
const journeyPage = () => `<!doctype html>
<html lang="en" data-gem="moonstone">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${SITE.name}, ${SITE.role}</title>
<meta name="description" content="${esc(SITE.description)}">
<link rel="canonical" href="${SITE.url}/">
<meta property="og:type" content="website"><meta property="og:title" content="${SITE.name}, ${SITE.role}"><meta property="og:description" content="A journey through nine worlds of particles and music.">
<meta property="og:url" content="${SITE.url}/"><meta property="og:image" content="${SITE.url}/assets/og.jpg"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#04061a">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="preload" href="/assets/fonts/mona-sans.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/styles.css?v=${version}"><link rel="stylesheet" href="/journey.css?v=${version}">
<script type="module" src="/journey.js?v=${version}"></script>
${jsonld}
</head>
<body class="space">
<header class="bar"><a class="name" href="/" aria-label="Back to the beginning">${mark}</a><a class="read" href="/read/">Read instead</a>${sound}</header>
<main>
<canvas id="space" role="img" aria-label="A field of particles that changes with the music. Click to travel, hold to bend space."></canvas>
<div id="text" aria-live="polite"><h1 id="word"></h1><p id="line"></p><button id="more" type="button" hidden></button></div>
<noscript><p style="position:fixed;inset:40% 20px auto;text-align:center">${esc(SITE.description)} <a href="/read/" style="text-decoration:underline">Read about the work</a></p></noscript>
</main>
<nav id="stars" aria-label="Worlds">${JOURNEY.map((s) => `<a href="#${s.id}" aria-label="${esc(s.word)}" title="${esc(s.word)}"></a>`).join('')}<button id="next" type="button" aria-label="Travel to the next world"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></nav>
<dialog id="sheet" aria-label="Details"><div class="tools"><button id="back" type="button" hidden>Back</button><button id="close" type="button">Close</button></div><div id="sheet-body"></div></dialog>
${JOURNEY.filter((s) => s.label).map(sheetFor).join('\n')}
<script type="application/json" id="scenes">${JSON.stringify(JOURNEY.map(({ id, word, line, sky, label }) => ({ id, word, line, sky, label })))}</script>
</body>
</html>`;

/* ---------- Case pages ---------- */
const casePage = (c, i) => {
  const next = cases[(i + 1) % cases.length];
  return `<main id="main" class="case">
<section class="sea case-head"><p class="crumb"><a href="/read/#work">${esc(c.group.title)}</a></p><h1>${esc(c.title)}</h1><p>${esc(c.outcome)}</p>
<dl><div><dt>Role</dt><dd>${esc(c.role)}</dd></div><div><dt>When</dt><dd>${esc(c.period)}</dd></div><div><dt>Status</dt><dd>${esc(c.status)}</dd></div></dl></section>
<section class="band">${flow(c.flow)}
<div class="story"><h2>The problem</h2><p>${esc(c.problem)}</p><h2>The approach</h2><p>${esc(c.approach)}</p><h2>The architecture</h2><p>${esc(c.architecture)}</p></div>
<p class="topics">${c.tags.map(esc).join(', ')}</p></section>
<a class="tint next" href="${caseUrl(next.id)}"><small>Next</small><span>${esc(next.title)}</span></a>
</main>`;
};

/* ---------- Write ---------- */
const write = (p, s) => { const f = `${OUT}/${p}`; fs.mkdirSync(f.slice(0, f.lastIndexOf('/')), { recursive: true }); fs.writeFileSync(f, s); };
fs.rmSync(OUT, { recursive: true, force: true });
write('index.html', journeyPage());
write('read/index.html', page({ title: `${SITE.name}, ${SITE.role}: work and projects`, description: SITE.description, path: '/read/', body: home, cls: 'home', jsonld }));
cases.forEach((c, i) => write(`work/${c.id}/index.html`, page({ title: `${c.title} | ${SITE.name}`, description: c.outcome, path: caseUrl(c.id), body: casePage(c, i) })));
write('404.html', page({ title: `Page not found | ${SITE.name}`, description: 'This page does not exist.', path: '/404.html', body: '<main id="main" class="case"><section class="sea case-head"><h1>This page does not exist.</h1><p><a class="btn" href="/">Go to the home page</a></p></section></main>' }));
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['/', '/read/', ...cases.map((c) => caseUrl(c.id))].map((u) => `<url><loc>${SITE.url}${u}</loc></url>`).join('')}</urlset>`);
write('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE.url}/sitemap.xml\n`);
fs.cpSync('src', OUT, { recursive: true });
fs.cpSync('assets', `${OUT}/assets`, { recursive: true });
fs.copyFileSync('favicon.svg', `${OUT}/favicon.svg`);
// Firebase sign-in helper for the Autonomous Networks Atlas, see auth-helper/README.md.
for (const d of ['auth', 'firebase']) fs.cpSync(`auth-helper/${d}`, `${OUT}/__/${d}`, { recursive: true });
for (const f of ['main.js', 'journey.js']) fs.writeFileSync(`${OUT}/${f}`, fs.readFileSync(`${OUT}/${f}`, 'utf8').replace(/from '(\.\/[a-z]+\.js)'/g, `from '$1?v=${version}'`));
console.log(`Built ${cases.length + 3} pages, ${others.length} extra repositories listed.`);
