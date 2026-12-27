export const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const root = document.documentElement, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
export const money = (n) => 'Rs. ' + Math.floor(n).toLocaleString('en-US');
export const dow = (d) => (new Date(d + 'T00:00Z').getUTCDay() + 6) % 7;
export const nice = (d) => new Date(d + 'T00:00Z').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
export const tone = (g, d) => { const [t, i] = g.days[dow(d)]; return `--t:${t};--ti:${i};`; };
export const parts = (x) => [x.sign && ['sign', x.sign], x.letter && ['letter', x.letter], ...x.nums.map((n) => ['', n]), x.special && ['super', x.special]].filter(Boolean);
export const balls = (x) => `<span class="balls">${parts(x).map(([c, v], i) => `<b class="ball ${c}" style="--i:${i}">${v}</b>`).join('')}</span>`;
export const gname = (g) => g[root.lang] || g.name;
