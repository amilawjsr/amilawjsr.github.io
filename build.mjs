/* Builds the static site into dist/. No dependencies: `node build.mjs`. */
import fs from 'node:fs';
import { SITE, CAREER, RESEARCH, CREDENTIALS } from './content/site.js';
import { CHAPTERS, CRAFTS } from './content/craft.js';
import { STATIONS, MOVED } from './content/journey.js';
import { SKY } from './content/sky.js';
import { SIGN, HOW } from './content/signs.js';
import { strokes } from './src/glyphs.js';
import { SCULPTURES } from './src/sculptures.js';
import { CONTEXT_LAYER, APPS, LEARNING, SOURCE_NOTES } from './content/projects.js';

const OUT = 'dist';
const repos = JSON.parse(fs.readFileSync('github-repos.json', 'utf8'));
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const SKILLS = Object.fromEntries([...CHAPTERS, ...Object.values(CRAFTS).flat().map((c) => ({ ...c, kind: 'What I know' }))].map((c) => [c.id, c]));
const repoUrl = (name) => `${SITE.github}/${name}`;
const version = Date.now().toString(36);

/* ---------- Page shell ---------- */
const sound = `<button class="sound" id="sound" type="button" hidden data-src="${SITE.music.file}" data-again="${SITE.music.again}" data-title="${esc(SITE.music.title)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V5.5l11-2V16"/><circle cx="6.2" cy="18" r="2.8"/><circle cx="17.2" cy="16" r="2.8"/></svg><i></i><i></i><i></i><i></i></button>`;
/* The emblem: a standing figure that is an A, its head the first spark, its heart a vibrating string shaped like a W, inside a universe left open for the light */
const mark = fs.readFileSync('assets/brand/emblem.svg', 'utf8').trim().replace('<svg ', '<svg class="mark" aria-hidden="true" ');

/* ---------- Everything, placed in the universe ---------- */
const PROJECTS = Object.fromEntries([...APPS, ...LEARNING.items, CONTEXT_LAYER].map((p) => [p.repo, p]));
const machine = (id) => HOW[id]?.split(' > ').map((stage) => stage.split(' + ').map((x) => { const [g, word] = x.split(':'); return { g, word }; }));
const tech = (s) => (s ?? '').split(', ').filter(Boolean).slice(0, 7).map((t) => t[0].toUpperCase() + t.slice(1)); // names that light up around a sculpture
const about = (id) => {
  if (!SIGN[id]) throw new Error(`No sign for ${id}`);
  const [g, word] = SIGN[id], c = SKILLS[id], p = PROJECTS[id];
  if (c) return { g, word, line: c.line, tech: tech(c.know), flow: machine(id) };
  if (p) return { g, word, live: p.live, source: p.source ?? repoUrl(id), tech: tech(p.stack), flow: machine(id) };
  throw new Error(`Nothing is called ${id}`);
};
const WORLD = {
  stations: STATIONS.map((s) => ({ ...s, links: s.contact ? [['Email', `mailto:${SITE.email}`], ['LinkedIn', SITE.linkedin], ['GitHub', SITE.github]] : undefined })),
  items: Object.fromEntries(STATIONS.flatMap((s) => s.items ?? []).map((id) => [id, about(id)])), moved: MOVED,
};
{ // every piece of work must have one place, a sign and, if it has a flow, a machine of the same shape
  const ids = STATIONS.flatMap((s) => s.items ?? []), fail = (why, list) => { if (list.length) throw new Error(`${why}: ${list}`); };
  fail('Has no place', [...Object.keys(SKILLS), ...Object.keys(PROJECTS)].filter((id) => !ids.includes(id)));
  fail('Has no shape', ids.filter((id) => !SCULPTURES[id]));
  fail('In two places', ids.filter((id, i) => ids.indexOf(id) !== i));
  fail('Tie to an unknown star', STATIONS.flatMap((s) => s.ties ?? []).flat().filter((n) => !SKY.some((f) => f.stars.some(([m]) => m === n))));
  fail('Star leads nowhere', STATIONS.flatMap((s) => s.stars ?? []).flatMap((f) => f.stars).filter(([, to]) => !ids.includes(to) && !STATIONS.some((s) => s.id === to)));
  fail('Has no flow', ids.filter((id) => !HOW[id]));
  for (const v of Object.values(WORLD.items)) for (const g of [v.g, ...(v.flow ?? []).flat().map((n) => n.g)]) strokes(g); // throws when a drawing is missing
}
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
<meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${SITE.url}${path}"><meta property="og:image" content="${SITE.url}/assets/og.jpg?v=4"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#04040e">
<link rel="icon" type="image/svg+xml" href="/favicon.svg?v=2"><link rel="apple-touch-icon" href="/assets/brand/icon-180.png">
<link rel="preload" href="/assets/fonts/mona-sans.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/styles.css?v=${version}">
${script ? `<script type="module" src="/${script}?v=${version}"></script>` : ''}
${path === '/' || path === '/read/' ? jsonld : ''}
</head>`;

/* ---------- The journey ---------- */
const journey = ({ title, description, path }) => `${head({ title, description, path, script: 'journey.js' })}
<body class="journey">
<a class="skip" href="/read/">In words</a>
<canvas id="space" role="img" aria-label="A universe made of particles of light. A living sculpture stands at each place. Click to go on, scroll or pinch to zoom, drag to look around."></canvas>
<header class="bar"><a class="name" href="/" aria-label="Home">${mark}</a><button id="back" type="button" hidden></button><div class="zoom"><button id="out" type="button" aria-label="Zoom out"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg></button><button id="in" type="button" aria-label="Zoom in"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M12 5v14"/></svg></button></div>${sound}</header>
<main>
<div id="text" aria-live="polite"><h1 id="word"></h1><p id="line"></p><div id="acts"></div></div>
<div id="nodes"></div>
</main>
<nav id="map" aria-label="Places"><button id="prev" type="button" ><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg><span></span></button><div class="mid"><button id="play" type="button" aria-pressed="false" aria-label="Play the whole journey"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="go" d="M9 6.5v11l9-5.5z"/><path class="stop" d="M9 7v10M15 7v10"/></svg></button><button id="all" type="button" aria-expanded="false" aria-controls="places">Places</button></div><button id="next" type="button"><span></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button></nav>
<div id="places" hidden><ol></ol></div>
<button id="enter" type="button" hidden>Enter</button>
<script type="application/json" id="scenes">${JSON.stringify(WORLD).replace(/</g, '\\u003c')}</script>
<noscript><style>.journey{position:static!important;overflow:visible!important}.bar,#map,#places,#nodes,#text,#space{display:none!important}#words{position:static!important;width:auto!important;height:auto!important;clip-path:none!important}</style><p style="padding:24px">${esc(SITE.description)} <a href="/read/" style="text-decoration:underline">Read it in words</a></p></noscript>
</body>
</html>`;

/* ---------- The page in words ---------- */
const row = (id) => { const a = WORLD.items[id]; return SKILLS[id] ? `<li><a class="row" href="/#${id}"><b>${esc(a.word)}</b><span>${esc(SKILLS[id].know)}</span></a></li>`
  : `<li><div class="row"><b>${esc(a.word)}</b><span>${esc(PROJECTS[id].text)}</span><span class="links">${a.live ? `<a href="${a.live}" aria-label="Try ${esc(a.word)}">Try it</a>` : ''}<a href="${a.source}" aria-label="${esc(a.word)} source">Source</a></span></div></li>`; };
const part = (id, anchor = '') => { const s = STATIONS.find((p) => p.id === id); return `<section${anchor && ` id="${anchor}"`}><h2>${esc(s.word)}</h2>${s.line ? `<p class="lead">${esc(s.line)}</p>` : ''}<ul class="list">${s.items.map(row).join('')}</ul></section>`; };
const others = repos.filter((r) => !r.fork && !PROJECTS[r.name] && new Date(r.pushed_at).getUTCFullYear() >= 2020);
const read = `<main id="main">
<section class="first"><h1>${SITE.name}</h1><p class="lead">${esc(SITE.intro)}</p></section>
${part('arena', 'projects').replace('</section>', `<ul class="quietly say-list">${others.map((r) => `<li><a href="${esc(r.html_url)}">${esc(r.name)}</a> ${esc(SOURCE_NOTES[r.name] ?? r.description ?? '')}</li>`).join('')}<li><a href="${SITE.github}?tab=repositories">Everything on GitHub</a></li></ul></section>`)}
${part('foundry', 'work')}${part('table')}${part('integration')}${part('networks')}
<section id="sky"><h2>What I have learned</h2><ul class="list">${SKY.map((f) => `<li><div class="row"><b>${esc(f.name)}</b><span>${esc(f.stars.map(([n]) => n).join(', '))}<br><small>${esc(f.when)}</small></span></div></li>`).join('')}</ul></section>
<section id="path"><h2>Path</h2><div class="list words-list"><ul class="list">${CAREER.map((c) => `<li><div class="row"><b>${esc(c.period)}</b><span>${esc(c.org)}<br><small>${esc(c.role)}</small></span></div></li>`).join('')}</ul></div>
<ul class="quietly"><li>${esc(RESEARCH.title)}. ${esc(RESEARCH.meta)}.</li>${CREDENTIALS.map((c) => `<li>${esc(c.title)}, ${esc(c.place)}. ${esc(c.when)}.</li>`).join('')}</ul></section>
<section id="contact"><h2>What shall we build?</h2><a class="mail" href="mailto:${SITE.email}">${SITE.email.replace('@', '<wbr>@')}</a><p class="say"><a href="${SITE.linkedin}">LinkedIn</a><a href="${SITE.github}">GitHub</a></p></section>
</main>`;
const page = ({ body, ...o }) => `${head({ ...o, script: 'read.js' })}
<body class="read">
<header class="bar"><a class="name" href="/" aria-label="Back to the journey">${mark}</a><a class="quiet" href="/">Enter the journey</a>${sound}</header>
${body}
</body>
</html>`;

/* ---------- Write ---------- */
const write = (p, s) => { const f = `${OUT}/${p}`; fs.mkdirSync(f.slice(0, f.lastIndexOf('/')), { recursive: true }); fs.writeFileSync(f, s); };
fs.rmSync(OUT, { recursive: true, force: true });
write('index.html', journey({ title: SITE.name, description: SITE.description, path: '/' }));
write('read/index.html', page({ title: `${SITE.name}, in words`, description: SITE.description, path: '/read/', body: read }));
write('404.html', page({ title: `Lost in space | ${SITE.name}`, description: 'This page does not exist.', path: '/404.html', body: '<script>if(location.pathname.startsWith("/work/"))location.replace("/")</script><main id="main"><section class="first"><h1>Lost in space</h1><p class="lead">This page does not exist.</p><p><a class="home-link" href="/">Return to the journey</a></p></section></main>' }));
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['/', '/read/'].map((u) => `<url><loc>${SITE.url}${u}</loc></url>`).join('')}</urlset>`);
write('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE.url}/sitemap.xml\n`);
fs.cpSync('src', OUT, { recursive: true });
fs.cpSync('assets', `${OUT}/assets`, { recursive: true });
fs.copyFileSync('favicon.svg', `${OUT}/favicon.svg`);
// Firebase sign-in helper for the Autonomous Networks Atlas, see auth-helper/README.md.
for (const d of ['auth', 'firebase']) fs.cpSync(`auth-helper/${d}`, `${OUT}/__/${d}`, { recursive: true });
// Finished sites served from their own folder: sites/dlb is published at /dlb/.
fs.cpSync('sites', OUT, { recursive: true });
for (const f of fs.readdirSync('src').filter((n) => n.endsWith('.js'))) fs.writeFileSync(`${OUT}/${f}`, fs.readFileSync(`${OUT}/${f}`, 'utf8').replace(/from '(\.\/[a-z]+\.js)'/g, `from '$1?v=${version}'`));
console.log(`Built 3 pages, ${Object.keys(WORLD.items).length} worlds, ${others.length} extra repositories listed.`);
