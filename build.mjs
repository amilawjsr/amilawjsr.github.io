/* Builds the static site into dist/. No dependencies: `node build.mjs`. */
import fs from 'node:fs';
import { SITE, CAREER, RESEARCH, CREDENTIALS } from './content/site.js';
import { WORK } from './content/work.js';
import { JOURNEY } from './content/journey.js';
import { SIGN, HOW, CAN, TIME } from './content/signs.js';
import { SCULPTURES } from './src/sculptures.js';
import { place } from './src/glyphs.js';
import { CONTEXT_LAYER, APPS, LEARNING, SOURCE_NOTES } from './content/projects.js';

const OUT = 'dist';
const repos = JSON.parse(fs.readFileSync('github-repos.json', 'utf8'));
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const cases = WORK.flatMap((g) => g.items.map((i) => ({ ...i, group: g })));
const byId = Object.fromEntries(cases.map((c) => [c.id, c]));
const caseUrl = (id) => { if (!byId[id]) throw new Error(`Unknown case: ${id}`); return `/work/${id}/`; };
const repoUrl = (name) => `${SITE.github}/${name}`;
const version = Date.now().toString(36);

/* ---------- Page shell ---------- */
const sound = `<button class="sound" id="sound" type="button" hidden data-src="${SITE.music.file}" data-title="${esc(SITE.music.title)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V5.5l11-2V16"/><circle cx="6.2" cy="18" r="2.8"/><circle cx="17.2" cy="16" r="2.8"/></svg><i></i><i></i><i></i><i></i></button>`;
/* The emblem: a standing figure that is an A, its head the first spark, its heart a vibrating string shaped like a W, inside a universe left open for the light */
const mark = fs.readFileSync('assets/brand/emblem.svg', 'utf8').trim().replace('<svg ', '<svg class="mark" aria-hidden="true" ');

/* ---------- The work, seen from the journey ---------- */
const PROJECTS = Object.fromEntries([...APPS, ...LEARNING.items, CONTEXT_LAYER].map((p) => [p.repo, p]));
const PLACES = JOURNEY.map((w) => ({
  ...w, links: w.contact ? [['Email', `mailto:${SITE.email}`], ['LinkedIn', SITE.linkedin], ['GitHub', SITE.github]] : undefined,
  inside: w.inside?.map(([id, word]) => {
    if (byId[id]) return { id, word, line: byId[id].title, page: caseUrl(id) };
    if (PROJECTS[id]) return { id, word, line: PROJECTS[id].title, live: PROJECTS[id].live, source: repoUrl(id) };
    if (id === 'road') return { id, word, line: 'Three places, one direction', more: ['Walk through time', 'time'] };
    throw new Error(`Nothing is called ${id}`);
  }),
}));

/* Every place as one flat list: what is above it, inside it, beside it and after it. Pictures of signs carry their graph */
const shade = (c, k) => `#${[1, 3, 5].map((i) => Math.round(parseInt(c.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('')}`;
const signs = (ids) => ids.map((id) => { if (!SIGN[id]) throw new Error(`No sign for ${id}`); return { g: SIGN[id][0], word: SIGN[id][1], to: id, c: SCULPTURES[id].colours[2] }; });
const around = (v, ids) => ({ kind: 'cap', colours: [shade(v.c, 0.16), shade(v.c, 0.5), v.c, '#ffffff'], nodes: [{ g: v.g, word: '' }, ...signs(ids)] });
const how = (id) => ({ kind: 'flow', colours: SCULPTURES[id].colours, nodes: HOW[id].split(' > ').flatMap((stage, s) => stage.split(' + ').map((x) => { const [g, word] = x.split(':'); return { g, word, s }; })) });
const row1 = (list, o) => list.map((p, i) => ({ ...p, ...o, next: list[i + 1]?.id ?? o.last, prev: list[i - 1]?.id ?? o.up, beside: list.map((q) => q.id) }));
const MAP = [
  ...PLACES.flatMap((w, i) => {
    const at = (k) => PLACES[(k + PLACES.length) % PLACES.length].id, all = w.inside ?? [];
    return [{ id: w.id, word: w.word, line: w.line, links: w.links, next: at(i + 1), prev: at(i - 1), down: all[0]?.id, more: all.length ? ['Go closer', all[0].id] : undefined, beside: PLACES.map((p) => p.id) },
      ...row1(all, { up: w.id, last: at(i + 1), deep: 1 }).flatMap((a) => HOW[a.id] ? [{ ...a, down: `how-${a.id}`, more: ['See inside', `how-${a.id}`] }, { id: `how-${a.id}`, word: a.word, line: a.line, up: a.id, prev: a.id, next: a.next, graph: how(a.id) }] : [a])];
  }),
  { id: 'within', word: 'Everything is connected', line: '', next: 'time', prev: 'origin', self: 1, down: 'time', more: ['Walk through time', 'time'],
    graph: { kind: 'self', colours: ['#0a0f2e', '#4350a8', '#ffcf94', '#fff1dc'], nodes: CAN.map((v) => ({ g: v.g, c: v.c, word: v.word, to: `can-${v.id}`, n: Math.min(5, v.of.length) })) } },
  ...row1(CAN.map((v) => ({ id: `can-${v.id}`, word: v.word, line: '', graph: around(v, v.of) })), { up: 'within', last: 'within', self: 1, deep: 1 }),
  { id: 'time', word: 'One thread became many', line: '', up: 'within', prev: 'within', next: TIME[0].id, down: TIME[0].id, self: 1, graph: { kind: 'time', colours: ['#0a1238', '#3f58b8', '#ffcf94', '#ffffff'], nodes: TIME.filter((v) => !v.then).map((v) => ({ g: v.g, c: v.c, word: v.word, to: v.id })) } },
  ...row1(TIME, { up: 'time', last: 'within', self: 1, deep: 1 }).flatMap(({ g, c, grew, then, ...v }) => then && TIME.find((o) => o.id === then).grew ? [{ ...v, down: `grew-${then}`, more: ['See what grew', `grew-${then}`] }] : grew ? [{ ...v, down: `grew-${v.id}`, more: ['See what grew', `grew-${v.id}`] }, { id: `grew-${v.id}`, word: v.word, line: v.line, up: v.id, prev: v.id, next: TIME.find((o) => o.then === v.id) ? TIME[TIME.findIndex((o) => o.then === v.id) + 1].id : v.next, self: 1, graph: around({ g, c }, grew) }] : [v]),
];
{ // every piece of work must have a place, a sculpture, a sign, an ability and, if it has a flow, a picture of the same shape
  const ids = MAP.map((p) => p.id), fail = (why, list) => { if (list.length) throw new Error(`${why}: ${list}`); }, work = [...cases.map((c) => c.id), ...Object.keys(PROJECTS)];
  fail('Not in the journey', work.filter((id) => !ids.includes(id)));
  fail('Two places share a name', ids.filter((id, i) => ids.indexOf(id) !== i));
  fail('No sculpture', [...PLACES.flatMap((w) => w.inside ?? []), ...TIME].map((a) => a.id).filter((id) => !SCULPTURES[id]));
  fail('No ability uses', work.filter((id) => !CAN.some((v) => v.of.includes(id))));
  fail('Not in any year', cases.map((c) => c.id).filter((id) => !TIME.some((v) => v.grew?.includes(id))));
  fail('Leads nowhere', MAP.flatMap((p) => [p.next, p.prev, p.up, p.down, p.more?.[1], ...(p.graph?.nodes.map((v) => v.to) ?? [])]).filter((id) => id && !ids.includes(id)));
  const form = (list) => list.map((s) => s.length).join();
  fail('Picture and flow differ', [...cases, { ...CONTEXT_LAYER, id: CONTEXT_LAYER.repo }].filter((c) => form(c.flow) !== form(HOW[c.id].split(' > ').map((s) => s.split(' + ')))).map((c) => c.id));
  for (const p of MAP) if (p.graph) for (const a of [0.5, 1.6]) place(p.graph, p.graph.colours, a); // throws when a drawing is missing
}
const words = (c) => `<article class="words"><h2>${esc(c.title)}</h2><p class="lead">${esc(c.outcome)}</p><p class="meta">${esc(c.role)}, ${esc(c.period)}. ${esc(c.status)}.</p><p>${esc(c.problem)}</p><p>${esc(c.approach)}</p><p>${esc(c.architecture)}</p></article>`;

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
<meta property="og:url" content="${SITE.url}${path}"><meta property="og:image" content="${SITE.url}/assets/og.jpg?v=2"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#03050d">
<link rel="icon" type="image/svg+xml" href="/favicon.svg?v=2"><link rel="apple-touch-icon" href="/assets/brand/icon-180.png">
<link rel="preload" href="/assets/fonts/mona-sans.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/styles.css?v=${version}">
${script ? `<script type="module" src="/${script}?v=${version}"></script>` : ''}
${path === '/' || path === '/read/' ? jsonld : ''}
</head>`;

/* ---------- The journey, which can begin at any piece of work ---------- */
const journey = ({ title, description, path, start }) => `${head({ title, description, path, script: 'journey.js' })}
<body class="journey">
<a class="skip" href="${start ? '#words' : '/read/'}">In words</a>
<header class="bar"><a class="name" href="/" aria-label="Back to the beginning">${mark}</a><button id="orb" type="button" aria-label="Everything, connected" title="Everything, connected"><svg viewBox="-50 -50 100 100" aria-hidden="true">${[0, 1, 2, 3, 4, 5, 6].map((i) => `<g style="--i:${i}"><ellipse rx="${40 - (i % 3) * 5}" ry="${9 + (i % 4) * 5}" transform="rotate(${i * 26})"/></g>`).join('')}<circle r="8"/></svg></button>${sound}</header>
<main>
<canvas id="space" role="img" aria-label="Particles that form a new picture for every idea and move with the music. Click to travel, hold to bend space."></canvas>
<div id="nodes"></div>
<div id="text" aria-live="polite"><h1 id="word"></h1><p id="line"></p><div id="acts"></div></div>
</main>
<nav id="stars" aria-label="Places"></nav>
${start ? `<div id="words" tabindex="-1">${words(start)}</div>` : ''}
<script type="application/json" id="scenes">${JSON.stringify(MAP).replace(/</g, '\\u003c')}</script>
<noscript><style>.journey{position:static!important;overflow:visible!important}.bar,#stars,#nodes,#text,#space{display:none!important}#words{position:static!important;width:auto!important;height:auto!important;clip-path:none!important}</style><p style="padding:24px">${esc(SITE.description)} <a href="/read/" style="text-decoration:underline">Read about the work</a></p></noscript>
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
// Finished sites served from their own folder: sites/dlb is published at /dlb/.
fs.cpSync('sites', OUT, { recursive: true });
for (const f of fs.readdirSync('src').filter((n) => n.endsWith('.js'))) fs.writeFileSync(`${OUT}/${f}`, fs.readFileSync(`${OUT}/${f}`, 'utf8').replace(/from '(\.\/[a-z]+\.js)'/g, `from '$1?v=${version}'`));
console.log(`Built ${cases.length + 3} pages, ${others.length} extra repositories listed.`);
