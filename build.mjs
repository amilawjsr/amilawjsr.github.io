/* Builds the static site into dist/. No dependencies: `node build.mjs`. */
import fs from 'node:fs';
import { SITE, CAREER, RESEARCH, CREDENTIALS } from './content/site.js';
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
/* A flow drawn as stars joined by dotted light */
function flow(stages) {
  const W = 360, step = 104, H = stages.length * step - 24;
  const pos = stages.map((s, i) => s.map((label, j) => ({ label, x: (W * (j + 0.5)) / s.length, y: 16 + i * step, w: W / s.length })));
  let lines = '', k = 0;
  for (let i = 0; i < pos.length - 1; i++) for (const a of pos[i]) for (const b of pos[i + 1]) {
    const y1 = a.y + 14 + wrap(a.label, Math.floor(a.w / 8)).length * 18, y2 = b.y - 13, m = (y1 + y2) / 2, d = `M${a.x} ${y1}C${a.x} ${m} ${b.x} ${m} ${b.x} ${y2}`;
    lines += `<path class="g" d="${d}"/><path class="p" pathLength="100" style="--d:${(i * 0.5 + (k++ % 3) * 0.12).toFixed(2)}s" d="${d}"/>`;
  }
  const stars = pos.flatMap((row, i) => row.map((b) => `<circle class="halo" style="--d:${(i * 0.5).toFixed(2)}s" cx="${b.x}" cy="${b.y}" r="11"/><circle class="core" cx="${b.x}" cy="${b.y}" r="3.5"/><text>${wrap(b.label, Math.floor(b.w / 8)).map((l, n) => `<tspan x="${b.x}" y="${b.y + 26 + n * 18}">${esc(l)}</tspan>`).join('')}</text>`)).join('');
  return `<figure class="flow" role="img" aria-label="Flow: ${esc(stages.map((s) => s.join(' and ')).join(', then '))}"><svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${lines}${stars}</svg></figure>`;
}

/* ---------- Page shell ---------- */
const sound = `<button class="sound" id="sound" type="button" hidden data-src="${SITE.music.file}" data-title="${esc(SITE.music.title)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V5.5l11-2V16"/><circle cx="6.2" cy="18" r="2.8"/><circle cx="17.2" cy="16" r="2.8"/></svg><i></i><i></i><i></i><i></i></button>`;
/* A small figure, holding up a star */
const mark = '<svg class="mark" viewBox="0 0 24 24" aria-hidden="true"><circle class="dot" cx="19" cy="4.5" r="2.4"/><circle class="dot" cx="9" cy="6.6" r="1.7"/><path d="M9 10v6l-2.4 5M9 16l2.4 5M9 10.8l5 .2 2.6-3.4M9 10.8l-3 4.4"/></svg>';

/* ---------- The work, seen from the journey ---------- */
const PROJECTS = Object.fromEntries([...APPS, ...LEARNING.items, CONTEXT_LAYER].map((p) => [p.repo, p]));
const PLACES = JOURNEY.map((w) => ({
  ...w, links: w.contact ? [['Email', `mailto:${SITE.email}`], ['LinkedIn', SITE.linkedin], ['GitHub', SITE.github]] : undefined,
  inside: w.inside?.map(([id, word]) => {
    if (byId[id]) return { id, word, line: byId[id].title, page: caseUrl(id), sheet: 1 };
    if (PROJECTS[id]) return { id, word, line: PROJECTS[id].title, live: PROJECTS[id].live, source: repoUrl(id) };
    if (id === 'road') return { id, word, line: 'Three places, one direction', sheet: 1 };
    throw new Error(`Nothing is called ${id}`);
  }),
}));
{ // every piece of work must have a place in the journey
  const seen = PLACES.flatMap((w) => w.inside ?? []).map((a) => a.id), missing = [...cases.map((c) => c.id), ...Object.keys(PROJECTS)].filter((id) => !seen.includes(id));
  if (missing.length) throw new Error(`Not in the journey: ${missing}`);
  const { SCULPTURES } = await import(`data:text/javascript,${encodeURIComponent(fs.readFileSync('src/clay.js', 'utf8') + fs.readFileSync('src/sculptures.js', 'utf8').replace(/^import .*$/m, ''))}`);
  const bare = seen.filter((id) => !SCULPTURES[id]);
  if (bare.length) throw new Error(`No sculpture for: ${bare}`);
}
const career = `<ol>${CAREER.map((c) => `<li><small>${esc(c.period)}</small><strong>${esc(c.org)}</strong><span>${esc(c.role)}</span></li>`).join('')}</ol>`;
const words = (c) => `<article class="words"><h2>${esc(c.title)}</h2><p class="lead">${esc(c.outcome)}</p><p class="meta">${esc(c.role)}, ${esc(c.period)}. ${esc(c.status)}.</p>${flow(c.flow)}
<details><summary>The problem</summary><p>${esc(c.problem)}</p></details><details><summary>The approach</summary><p>${esc(c.approach)}</p></details><details><summary>The architecture</summary><p>${esc(c.architecture)}</p></details></article>`;

/* ---------- Page shell ---------- */
const jsonld = `<script type="application/ld+json">${JSON.stringify({
  '@context': 'https://schema.org', '@type': 'Person', name: SITE.name, jobTitle: SITE.role, url: SITE.url, image: `${SITE.url}/assets/profile.jpg`,
  email: SITE.email, sameAs: [SITE.linkedin, SITE.github], worksFor: { '@type': 'Organization', name: 'Sysco LABS Sri Lanka' },
  address: { '@type': 'PostalAddress', addressLocality: 'Colombo', addressCountry: 'LK' },
  knowsAbout: ['AI architecture', 'Enterprise architecture', 'Agentic AI', 'Context engineering', 'Model Context Protocol', 'AI governance', 'FinOps', 'Telecommunications'],
}).replace(/</g, '\\u003c')}</script>`;

const head = ({ title, description, path, script }) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${SITE.url}${path}">
<meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(path === '/' ? 'Touch the dark.' : description)}">
<meta property="og:url" content="${SITE.url}${path}"><meta property="og:image" content="${SITE.url}/assets/og.jpg"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#03050d">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="preload" href="/assets/fonts/mona-sans.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/styles.css?v=${version}">
${script ? `<script type="module" src="/${script}?v=${version}"></script>` : ''}
${path === '/' || path === '/read/' ? jsonld : ''}
</head>`;

/* ---------- The journey, which can begin at any piece of work ---------- */
const journey = ({ title, description, path, start }) => `${head({ title, description, path, script: 'journey.js' })}
<body class="journey">
<header class="bar"><a class="name" href="/" aria-label="Back to the beginning">${mark}</a><a class="quiet" href="/read/">In words</a>${sound}</header>
<main>
<canvas id="space" role="img" aria-label="Particles that form a new picture for every idea and move with the music. Click to travel, hold to bend space."></canvas>
<div id="text" aria-live="polite"><h1 id="word"></h1><p id="line"></p><div id="acts"></div></div>
</main>
<nav id="stars" aria-label="Places"></nav>
<dialog id="sheet" aria-label="In words"><button id="close" type="button">Close</button><div id="sheet-body">${start ? words(start) : ''}</div></dialog>
<template id="for-road"><article class="words"><h2>Road</h2>${career}</article></template>
<script type="application/json" id="scenes">${JSON.stringify(PLACES.map(({ contact, ...w }) => w)).replace(/</g, '\\u003c')}</script>
<noscript><style>#sheet{display:block;position:static;width:auto;height:auto;margin:80px auto 0;transform:none;opacity:1}#close{display:none}.journey{position:static;overflow:visible}</style><p style="padding:24px">${esc(SITE.description)} <a href="/read/" style="text-decoration:underline">Read about the work</a></p></noscript>
</body>
</html>`;

/* ---------- The page in words ---------- */
const row = (a) => a.live || a.source ? `<li><div class="row" data-art="${a.id}"><b>${esc(a.word)}</b><span>${esc(a.line)}</span><span class="links">${a.live ? `<a href="${a.live}" aria-label="Try ${esc(a.line)}">Try it</a>` : ''}<a href="${a.source}" aria-label="${esc(a.line)} source">Source</a></span></div></li>`
  : `<li><a class="row" data-art="${a.id}" href="${a.page}"><b>${esc(a.word)}</b><span>${esc(a.line)}</span><small>${esc(byId[a.id].period)}</small></a></li>`;
const part = (id, anchor = '') => { const w = PLACES.find((p) => p.id === id); return `<section data-world="${id}"${anchor && ` id="${anchor}"`}><h2>${esc(w.word)}</h2><p class="lead">${esc(w.line)}</p><ul class="list">${w.inside.filter((a) => a.id !== 'road').map(row).join('')}</ul></section>`; };
const others = repos.filter((r) => !r.fork && !PROJECTS[r.name] && new Date(r.pushed_at).getUTCFullYear() >= 2020);
const read = `<main id="main">
<section class="first" data-world="origin"><h1>${SITE.name}</h1><p class="lead">${esc(SITE.intro)}</p></section>
${part('mind', 'work')}${part('together')}${part('weight')}${part('season')}${part('signal')}${part('human')}${part('bloom', 'projects').replace('</section>', `<ul class="quietly say-list">${others.map((r) => `<li><a href="${esc(r.html_url)}">${esc(r.name)}</a> ${esc(SOURCE_NOTES[r.name] ?? r.description ?? '')}</li>`).join('')}<li><a href="${SITE.github}?tab=repositories">Everything on GitHub</a></li></ul></section>`)}
<section data-world="road" id="path"><h2>Road</h2><div class="list words-list"><ul class="list">${CAREER.map((c) => `<li><div class="row"><b>${esc(c.period)}</b><span>${esc(c.org)}<br><small>${esc(c.role)}</small></span></div></li>`).join('')}</ul></div>
<ul class="quietly"><li>${esc(RESEARCH.title)}. ${esc(RESEARCH.meta)}.</li>${CREDENTIALS.map((c) => `<li>${esc(c.title)}, ${esc(c.place)}. ${esc(c.when)}.</li>`).join('')}</ul></section>
<section data-world="dawn" id="contact"><h2>Dawn</h2><p class="lead">What shall we build?</p><a class="mail" href="mailto:${SITE.email}">${SITE.email.replace('@', '<wbr>@')}</a><p class="say"><a href="${SITE.linkedin}">LinkedIn</a><a href="${SITE.github}">GitHub</a></p></section>
</main>`;
const page = ({ body, ...o }) => `${head({ ...o, script: 'read.js' })}
<body class="read"><canvas id="space" aria-hidden="true"></canvas>
<header class="bar"><a class="name" href="/" aria-label="Back to the journey">${mark}</a><a class="quiet" href="/">In light</a>${sound}</header>
${body}
</body>
</html>`;

/* ---------- Write ---------- */
const write = (p, s) => { const f = `${OUT}/${p}`; fs.mkdirSync(f.slice(0, f.lastIndexOf('/')), { recursive: true }); fs.writeFileSync(f, s); };
fs.rmSync(OUT, { recursive: true, force: true });
write('index.html', journey({ title: SITE.name, description: SITE.description, path: '/' }));
write('read/index.html', page({ title: `${SITE.name}, in words`, description: SITE.description, path: '/read/', body: read }));
for (const c of cases) write(`work/${c.id}/index.html`, journey({ title: `${c.title} | ${SITE.name}`, description: c.outcome, path: caseUrl(c.id), start: c }));
write('404.html', page({ title: `Lost in space | ${SITE.name}`, description: 'This page does not exist.', path: '/404.html', body: '<main id="main"><section class="first" data-world="weight"><h1>Lost in space</h1><p class="lead">This page does not exist.</p><p><a class="home-link" href="/">Return to the light</a></p></section></main>' }));
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['/', '/read/', ...cases.map((c) => caseUrl(c.id))].map((u) => `<url><loc>${SITE.url}${u}</loc></url>`).join('')}</urlset>`);
write('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE.url}/sitemap.xml\n`);
fs.cpSync('src', OUT, { recursive: true });
fs.cpSync('assets', `${OUT}/assets`, { recursive: true });
fs.copyFileSync('favicon.svg', `${OUT}/favicon.svg`);
// Firebase sign-in helper for the Autonomous Networks Atlas, see auth-helper/README.md.
for (const d of ['auth', 'firebase']) fs.cpSync(`auth-helper/${d}`, `${OUT}/__/${d}`, { recursive: true });
for (const f of fs.readdirSync('src').filter((n) => n.endsWith('.js'))) fs.writeFileSync(`${OUT}/${f}`, fs.readFileSync(`${OUT}/${f}`, 'utf8').replace(/from '(\.\/[a-z]+\.js)'/g, `from '$1?v=${version}'`));
console.log(`Built ${cases.length + 3} pages, ${others.length} extra repositories listed.`);
