/* Symbols drawn with light, and the threads of energy that join them.
   c x y r [from to]: circle or arc. e x y rx ry [from to]: ellipse. l x y x y ...: line. d x y r: dot. w x y r n: spokes. */
import { TAU, R, G, hex, mix, ramp, pal, fill, out, string } from './clay.js';
const { sin, cos, sqrt, abs, PI, max, min, floor, hypot, pow } = Math;
const GLYPHS = {
  person: 'c 0 .5 .3;e 0 -.8 .65 .75 0 180;l -.65 -.8 .65 -.8',
  people: 'c 0 .55 .25;c -.65 .25 .2;c .65 .25 .2;e 0 -.7 .45 .75 0 180;e -.75 -.7 .35 .55 60 180;e .75 -.7 .35 .55 0 120',
  agent: 'l 0 .8 .72 .4 .72 -.42 0 -.84 -.72 -.42 -.72 .4 0 .8;d -.27 .06 .1;d .27 .06 .1;c 0 -.18 .26 205 335;l 0 .8 0 1.02;d 0 1.08 .07',
  swarm: 'c 0 .6 .28;c -.62 -.45 .28;c .62 -.45 .28;d 0 .6 .09;d -.62 -.45 .09;d .62 -.45 .09;l -.15 .35 -.47 -.2;l .15 .35 .47 -.2;l -.33 -.45 .33 -.45',
  code: 'l -.42 .6 -.95 0 -.42 -.6;l .42 .6 .95 0 .42 -.6;l .18 .8 -.18 -.8',
  leaf: 'l -.55 .9 .25 .9 .6 .55 .6 -.9 -.55 -.9 -.55 .9;l .25 .9 .25 .55 .6 .55;l -.28 .25 .32 .25;l -.28 -.1 .32 -.1;l -.28 -.45 .08 -.45',
  branch: 'c -.45 .68 .2;c -.45 -.68 .2;c .55 .3 .2;l -.45 .48 -.45 -.48;l .52 .1 .3 -.25 -.3 -.5',
  check: 'c 0 0 .85;l -.42 0 -.1 -.34 .46 .36',
  graph: 'c 0 .72 .17;c -.75 .05 .17;c .75 .2 .17;c -.38 -.78 .17;c .5 -.7 .17;d 0 -.05 .13;l 0 .55 0 .05;l -.58 .03 -.1 -.04;l .58 .16 .1 0;l -.3 -.63 -.05 -.14;l .4 -.55 .07 -.14;l -.62 .17 -.13 .62;l .62 .3 .14 .63',
  arrows: 'l -.8 .9 -.8 -.8 .9 -.8;l -.8 -.8 .35 .5;l .35 .5 .1 .42;l .35 .5 .33 .22;d .55 .62 .09;d .1 .75 .06;d .7 .1 .07;d -.35 .4 .06;d .3 -.35 .06',
  plug: 'l -.3 .95 -.3 .42;l .3 .95 .3 .42;l -.6 .42 .6 .42 .6 .05;l -.6 .42 -.6 .05;c 0 .05 .6 180 360;l 0 -.55 0 -1',
  line: 'l -.95 .3 -.45 .3 -.45 -.3 -.95 -.3 -.95 .3;l -.25 .3 .25 .3 .25 -.3 -.25 -.3 -.25 .3;l .45 .3 .95 .3 .95 -.3 .45 -.3 .45 .3',
  scale: 'l -.75 .55 .75 .55;l 0 .85 0 -.85;l -.35 -.85 .35 -.85;c -.75 -.05 .32 180 360;c .75 -.05 .32 180 360;l -1.07 -.05 -.75 .55 -.43 -.05 -1.07 -.05;l .43 -.05 .75 .55 1.07 -.05 .43 -.05',
  spark: 'l 0 1 .2 .2 1 0 .2 -.2 0 -1 -.2 -.2 -1 0 -.2 .2 0 1;d .72 .72 .09;d -.7 -.7 .06',
  fork: 'l 0 -.95 0 -.15;l 0 -.15 -.7 .55;l 0 -.15 .7 .55;l 0 -.15 0 .6;c -.78 .68 .17;c .78 .68 .17;c 0 .78 .17',
  shield: 'l 0 .98 .78 .66 .78 0 .48 -.58 0 -.98 -.48 -.58 -.78 0 -.78 .66 0 .98;l -.32 .02 -.06 -.28 .38 .32',
  lock: 'c 0 .3 .42 0 180;l -.64 .3 .64 .3 .64 -.8 -.64 -.8 -.64 .3;d 0 -.15 .12;l 0 -.2 0 -.5',
  gate: 'l -.85 -.95 -.85 .1;c 0 .1 .85 0 180;l .85 .1 .85 -.95;l -.5 -.95 -.5 .1;c 0 .1 .5 0 180;l .5 .1 .5 -.95',
  cube: 'l 0 .95 .82 .48 .82 -.48 0 -.95 -.82 -.48 -.82 .48 0 .95;l -.82 .48 0 0 .82 .48;l 0 0 0 -.95',
  wheel: 'c 0 0 .72;c 0 0 .2;w 0 0 .98 7',
  gear: 'c 0 0 .65;c 0 0 .26;c 0 0 .92 -10 10;c 0 0 .92 35 55;c 0 0 .92 80 100;c 0 0 .92 125 145;c 0 0 .92 170 190;c 0 0 .92 215 235;c 0 0 .92 260 280;c 0 0 .92 305 325',
  cloud: 'c -.5 -.12 .4 95 270;c -.02 .2 .5 15 168;c .52 -.12 .4 -90 72;l -.5 -.52 .52 -.52',
  pulse: 'l -1 0 -.5 0 -.3 .65 0 -.8 .25 .4 .42 0 1 0',
  alarm: 'l 0 .9 .95 -.75 -.95 -.75 0 .9;l 0 .38 0 -.2;d 0 -.48 .1',
  lens: 'c -.15 .17 .62;l .3 -.3 .92 -.92;c -.15 .17 .36 100 170',
  gauge: 'c 0 -.3 .9 0 180;l 0 -.3 .48 .34;d 0 -.3 .11;l -.9 -.3 .9 -.3;l 0 .42 0 .6;l -.5 .2 -.62 .32',
  layers: 'l 0 .9 .92 .48 0 .06 -.92 .48 0 .9;l -.92 .06 0 -.36 .92 .06;l -.92 -.36 0 -.78 .92 -.36',
  drum: 'e 0 .62 .72 .25;l -.72 .62 -.72 -.62;l .72 .62 .72 -.62;e 0 -.62 .72 .25 180 360;e 0 0 .72 .25 180 360',
  coin: 'e 0 .5 .72 .26;l -.72 .5 -.72 -.55;l .72 .5 .72 -.55;e 0 .15 .72 .26 180 360;e 0 -.2 .72 .26 180 360;e 0 -.55 .72 .26 180 360;e 0 .5 .36 .12',
  bars: 'l -.8 -.8 -.8 -.15 -.45 -.15 -.45 -.8;l -.18 -.8 -.18 .3 .18 .3 .18 -.8;l .45 -.8 .45 .8 .8 .8 .8 -.8;l -.95 -.8 .95 -.8',
  pie: 'c 0 0 .88;l 0 0 0 .88;l 0 0 .76 -.44;l 0 0 -.76 -.44',
  house: 'l -.9 .05 0 .85 .9 .05;l -.66 .22 -.66 -.8 .66 -.8 .66 .22;l -.18 -.8 -.18 -.25 .18 -.25 .18 -.8',
  tower: 'l -.45 -.95 0 .4 .45 -.95;l -.3 -.5 .3 -.5;l -.18 -.13 .18 -.13;l -.3 -.5 .18 -.13;d 0 .42 .1;c 0 .42 .38 -45 45;c 0 .42 .68 -45 45;c 0 .42 .38 135 225;c 0 .42 .68 135 225',
  phone: 'l -.42 .9 .42 .9 .42 -.9 -.42 -.9 -.42 .9;l -.12 -.7 .12 -.7;d 0 .2 .12;c 0 .2 .28',
  path: 'c -.75 -.65 .18;c .75 .65 .18;l -.57 -.65 .1 -.65;c .1 -.32 .33 -90 90;l .1 .01 -.15 .01;c -.15 .33 .32 90 270;l -.15 .65 .57 .65',
  ring: 'c 0 0 .74;d 0 .74 .13;d .7 .23 .13;d .43 -.6 .13;d -.43 -.6 .13;d -.7 .23 .13',
  chip: 'l -.55 .55 .55 .55 .55 -.55 -.55 -.55 -.55 .55;l -.25 .25 .25 .25 .25 -.25 -.25 -.25 -.25 .25;l -.3 .55 -.3 .9;l .3 .55 .3 .9;l -.3 -.55 -.3 -.9;l .3 -.55 .3 -.9;l .55 .3 .9 .3;l .55 -.3 .9 -.3;l -.55 .3 -.9 .3;l -.55 -.3 -.9 -.3',
  globe: 'c 0 0 .86;e 0 0 .38 .86;l -.86 0 .86 0;l -.72 .46 .72 .46;l -.72 -.46 .72 -.46',
  flag: 'l -.55 -.95 -.55 .92 .75 .5 -.55 .08;c -.55 -.95 .3 0 180',
  loop: 'c 0 0 .74 25 320;l .4 -.68 .57 -.48 .3 -.36',
  sprout: 'l 0 -.95 0 .1;e -.42 .32 .42 .24;e .42 .55 .42 .24;l 0 .1 0 .5;c 0 -.95 .5 20 160',
  flask: 'l -.3 .92 .3 .92;l -.18 .92 -.18 .25 -.75 -.8 .75 -.8 .18 .25 .18 .92;l -.48 -.3 .48 -.3;d .1 -.52 .08;d -.2 -.6 .06',
  bug: 'e 0 -.15 .4 .58;c 0 .55 .22 0 180;l 0 .4 0 -.7;l -.4 .1 -.85 .35;l .4 .1 .85 .35;l -.42 -.2 -.9 -.2;l .42 -.2 .9 -.2;l -.36 -.45 -.8 -.8;l .36 -.45 .8 -.8',
  book: 'l 0 .5 0 -.65;l 0 .5 -.45 .68 -.98 .55 -.98 -.58 -.45 -.45 0 -.65;l 0 .5 .45 .68 .98 .55 .98 -.58 .45 -.45 0 -.65',
  clock: 'c 0 0 .86;l 0 .52 0 0 .36 -.22',
  speech: 'l -.85 .7 .85 .7 .85 -.4 -.1 -.4 -.5 -.85 -.45 -.4 -.85 -.4 -.85 .7;d -.4 .15 .09;d 0 .15 .09;d .4 .15 .09',
  song: 'c -.5 -.62 .26;c .5 -.42 .26;l -.24 -.62 -.24 .68 .76 .88 .76 -.42;l -.24 .4 .76 .6',
  eye: 'l -.98 0 -.55 .42 0 .58 .55 .42 .98 0 .55 -.42 0 -.58 -.55 -.42 -.98 0;c 0 0 .32;d 0 0 .12',
  finger: 'e 0 -.05 .2 .4 -20 200;e 0 -.05 .4 .62 -30 210;e 0 -.05 .62 .86 -20 200;l 0 -.05 0 -.75',
  weave: 'l -.9 .5 .9 .5;l -.9 0 .9 0;l -.9 -.5 .9 -.5;l -.5 .9 -.5 -.9;l 0 .9 0 -.9;l .5 .9 .5 -.9',
  wand: 'l -.8 -.8 .25 .25;d .4 .4 .13;l .4 .72 .4 .95;l .72 .4 .95 .4;l .62 .62 .8 .8;c -.1 -.1 .7 -60 -10;c -.1 -.1 .7 100 150',
  dna: 'l -.5 .95 .4 .55 .5 .1 -.4 -.3 -.5 -.95;l .5 .95 -.4 .55 -.5 .1 .4 -.3 .5 -.95;l -.4 .55 .4 .55;l -.5 .1 .5 .1;l -.4 -.72 .4 -.72',
  infinity: 'c -.48 0 .42 40 320;c .48 0 .42 -140 140;l -.16 .27 .16 -.27;l -.16 -.27 .16 .27',
  bird: 'l -1 .35 -.5 .55 0 -.05 .5 .55 1 .35;l -.5 .55 -.15 .3;l .5 .55 .15 .3;l 0 -.05 0 -.4',
  beacon: 'l -.28 -.9 -.16 .35 .16 .35 .28 -.9 -.28 -.9;l -.22 .35 0 .7 .22 .35;l .2 .5 .98 .75;l .2 .45 .98 .3;l -.2 .5 -.98 .75;l -.2 .45 -.98 .3',
  glass: 'l -.6 .9 .6 .9 0 0 .6 -.9 -.6 -.9 0 0 -.6 .9;l -.32 -.55 .32 -.55;d 0 -.25 .06',
  maze: 'c 0 0 .9 20 350;c 0 0 .62 100 430;c 0 0 .34 200 520;d 0 0 .1',
  peak: 'l -.95 -.7 -.2 .65 .1 .15 .35 .5 .95 -.7 -.95 -.7;l -.2 .65 -.2 .95 .1 .85 -.2 .75',
  flame: 'l 0 .95 .35 .4 .55 -.15 .4 -.65 0 -.88 -.4 -.65 -.55 -.15 -.3 .25 -.15 .1 0 .95;l 0 .05 .2 -.35 0 -.65 -.2 -.35 0 .05',
  crane: 'l -.3 -.9 -.3 .75;l -.75 .55 .9 .55;l -.3 .85 .9 .55;l -.3 .85 -.75 .55;l .6 .55 .6 .1;l .4 .1 .8 .1 .8 -.25 .4 -.25 .4 .1;l -.6 -.9 0 -.9',
  town: 'l -.95 -.7 -.95 0 -.65 .3 -.35 0 -.35 -.7;l -.35 -.7 -.35 .5 0 .9 .35 .5 .35 -.7;l .35 -.2 .65 .15 .95 -.2 .95 -.7;l -.98 -.7 .98 -.7;d 0 .25 .1',
  arena: 'e 0 .35 .92 .32;e 0 -.4 .92 .32 180 360;l -.92 .35 -.92 -.4;l .92 .35 .92 -.4;e 0 .35 .5 .15;l -.5 .08 -.5 -.66;l 0 .02 0 -.72;l .5 .08 .5 -.66',
  duel: 'c 0 0 .85 -80 90;c 0 0 .85 100 270;d 0 .85 .14;d 0 -.85 .14;c 0 .42 .42 90 270;c 0 -.42 .42 -90 90',
  rings: 'c 0 0 .2;e 0 0 .95 .3;e 0 0 .3 .95;c 0 0 .65',
  frame: 'l -.9 .4 -.9 .8 -.5 .8;l .5 .8 .9 .8 .9 .4;l .9 -.4 .9 -.8 .5 -.8;l -.5 -.8 -.9 -.8 -.9 -.4;l -.5 -.3 -.5 0 -.25 .3 .25 .3 .5 0 .5 -.3 -.5 -.3',
  bridge: 'l -1 -.4 1 -.4;l -.5 -.8 -.5 .75;l .5 -.8 .5 .75;c 0 .95 .72 225 315;l -1 -.35 -.5 .75;l 1 -.35 .5 .75;l -.2 .25 -.2 -.4;l .2 .25 .2 -.4',
  seed: 'e 0 0 .3 .5;w 0 .5 1 5;d 0 0 .1', star: 'd 0 0 .2;w 0 0 .9 8', rain: 'c -.45 .3 .32 95 270;c 0 .5 .4 15 168;c .45 .3 .32 -90 72;l -.45 -.02 .45 -.02;l -.4 -.3 -.5 -.6;l 0 -.3 -.1 -.6;l .4 -.3 .3 -.6;l -.15 -.7 -.22 -.9;l .25 -.7 .18 -.9',
};
const shapes = {};
function strokes(name) { // short straight pieces: [x, y, x, y, length]
  if (shapes[name]) return shapes[name];
  if (!GLYPHS[name]) throw new Error(`No glyph called ${name}`);
  const s = [], put = (a, b, c, d) => s.push([a, b, c, d, hypot(a - c, b - d)]);
  for (const part of GLYPHS[name].split(';')) {
    const [k, ...t] = part.trim().split(/\s+/), v = t.map(Number);
    if (k === 'l') for (let i = 0; i + 3 < v.length; i += 2) put(v[i], v[i + 1], v[i + 2], v[i + 3]);
    else if (k === 'w') for (let i = 0; i < v[3]; i++) { const a = PI / 2 + i / v[3] * TAU; put(v[0] + cos(a) * v[2] * 0.25, v[1] + sin(a) * v[2] * 0.25, v[0] + cos(a) * v[2], v[1] + sin(a) * v[2]); }
    else if (k === 'd') for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, b = a + PI; put(v[0] + cos(a) * v[2], v[1] + sin(a) * v[2], v[0] + cos(b) * v[2], v[1] + sin(b) * v[2]); }
    else { const [x, y, rx] = v, e = k === 'e', ry = e ? v[3] : rx, a0 = (v[e ? 4 : 3] ?? 0) * PI / 180, a1 = (v[e ? 5 : 4] ?? 360) * PI / 180, m = 30; for (let i = 0; i < m; i++) { const a = a0 + (a1 - a0) * i / m, b = a0 + (a1 - a0) * (i + 1) / m; put(x + cos(a) * rx, y + sin(a) * ry, x + cos(b) * rx, y + sin(b) * ry); } }
  }
  return (shapes[name] = s);
}
/* One symbol as a cloud of points, for use inside a sculpture */
export function sign(name) { const S = strokes(name); let sum = 0; const cum = S.map((s) => (sum += s[4])); return () => { const q = R() * sum, [a, b, c, d] = S[cum.findIndex((v) => v >= q)], t = R(); return [a + (c - a) * t, b + (d - b) * t]; }; }
const wrap = (v) => min(0.998, max(0, v - floor(v)));

/* The body, woven from threads. Height 1, feet at zero. Returns x, y, z and how far along a thread. */
export function body() {
  const q = R(), u = R(), g = () => G() * 0.004;
  if (q < 0.17) { const i = floor(R() * 9) / 9 * PI, a = R() * TAU, r = 0.068; return [cos(i) * sin(a) * r, 0.93 + cos(a) * r * 1.2, sin(i) * sin(a) * r, wrap(u)]; }
  const strand = floor(R() * 13) / 12 * 2 - 1, depth = (R() < 0.5 ? -1 : 1) * sqrt(max(0, 1 - strand * strand));
  if (q < 0.55) { const y = 0.85 - u * 0.42, w = (u < 0.1 ? 0.03 + u * 0.9 : 0.12 - sin((u - 0.1) * PI * 0.9) * 0.035); return [strand * w + g(), y, depth * w * 0.55, u]; }
  const side = R() < 0.5 ? -1 : 1;
  if (q < 0.8) { const w = 0.045 - u * 0.022; return [side * (0.05 + u * 0.03) + strand * w + g(), 0.43 - u * 0.43, depth * w, u]; }
  const w = 0.022 - u * 0.009, x = 0.11 + sin(u * PI * 0.55) * 0.17, y = 0.81 - u * 0.36; return [side * x + strand * w * 0.8 + g(), y + strand * w * 0.5, depth * w + u * 0.06, u];
}

/* ---------- Where things stand ---------- */
// Points at equal distances around an ellipse, leaving the very top free
function around(m, a, b) {
  const step = TAU / 720, L = [0]; for (let i = 1; i <= 720; i++) L.push(L[i - 1] + hypot(a * (cos(i * step + PI / 2) - cos((i - 1) * step + PI / 2)), b * (sin(i * step + PI / 2) - sin((i - 1) * step + PI / 2))));
  return Array.from({ length: m }, (_, i) => { const w = L[720] * (i + 0.5) / m, k = L.findIndex((v) => v >= w) * step + PI / 2; return [cos(k) * a, sin(k) * b]; });
}
const SIDE = [[3.05, -0.55], [2.98, 0.68], [2.05, 1.5], [0.86, 1.72]];
export function layout(graph, aspect) {
  const tall = aspect < 0.95, wide = min(3.55, aspect * 2.95 - 0.55), n = graph.nodes.length;
  if (graph.kind === 'flow') {
    const last = max(...graph.nodes.map((v) => v.s));
    return graph.nodes.map((v) => {
      const row = graph.nodes.filter((o) => o.s === v.s), j = row.indexOf(v) - (row.length - 1) / 2, k = last ? v.s / last : 0.5;
      return tall ? { ...v, x: j * 0.98 + (row.length === 1 ? sin(v.s * 2.1) * 0.35 : 0), y: 2.25 - k * 3.05, z: 0, r: last > 4 ? 0.2 : 0.23 } : { ...v, x: -wide + k * 2 * wide, y: 0.62 - j * (row.length > 2 ? 1.08 : 1.25) + (row.length === 1 ? sin(v.s * 1.9) * 0.3 : 0), z: cos(v.s * 1.7) * 0.2, r: row.length > 2 ? 0.265 : 0.33 };
    });
  }
  if (graph.kind === 'self') return graph.nodes.map((v, i) => {
    if (tall) return { ...v, x: (i % 2 ? 1 : -1) * (i > 1 && i < 6 ? 1.08 : 0.92), y: 2.2 - floor(i / 2) * 0.86, z: 0, r: 0.22 };
    const [x, y] = SIDE[i < 4 ? i : 7 - i]; return { ...v, x: x * (i < 4 ? -1 : 1) * min(1, wide / 3.1), y, z: 0.2, r: 0.31 };
  });
  if (graph.kind === 'cap') return graph.nodes.map((v, i) => {
    if (!i) return { ...v, x: 0, y: 0.62, z: 0, r: tall ? 0.32 : 0.42, heart: true };
    const [x, y] = around(n - 1, tall ? 1.05 : min(n > 9 ? 3.3 : 2.8, wide), tall ? 1.5 : 1.27)[i - 1]; return tall ? { ...v, x, y: 0.68 + y, z: 0, r: n > 9 ? 0.165 : 0.21 } : { ...v, x, y: 0.58 + y, z: sin(i * 2) * 0.3, r: n > 9 ? 0.24 : 0.29 };
  });
  return graph.nodes.map((v, i) => { const k = i / (n - 1); return tall ? { ...v, x: (i % 2 ? 0.55 : -0.55), y: -0.75 + k * 2.95, z: 0, r: 0.27, k } : { ...v, x: -wide + k * 2 * wide, y: 0.45 + sin(i * 1.9 + 0.4) * 0.5, z: 0, r: 0.34, k }; });
}

/* ---------- Giving it light ---------- */
const HEART = (tall) => (tall ? { s: 2.3, y: -0.75 } : { s: 2.15, y: -0.95 });
const ERAS = pal('#ffffff', '#58b4ff', '#ffa04a', '#5cf0b0', '#ffd48a');
export function place(graph, colours, aspect) {
  const P = colours.map(hex), nodes = layout(graph, aspect), tall = aspect < 0.95, steps = max(1, ...graph.nodes.map((v) => v.s ?? 0)), tint = (v) => (v.c ? hex(v.c) : v.s === undefined ? P[2] : ramp([mix(P[1], P[2], 0.35), P[2], P[3]], v.s / steps));
  const lines = nodes.flatMap((v) => strokes(v.g).map((s) => [v, s])); let sum = 0; const cum = lines.map(([v, s]) => (sum += s[4] * v.r * (v.heart ? 1.2 : 1)));
  const pick = (c, total) => { const q = R() * total; let a = 0, b = c.length - 1; while (a < b) { const m = (a + b) >> 1; if (c[m] < q) a = m + 1; else b = m; } return a; };
  const symbol = () => { const [v, [a, b, c, d]] = lines[pick(cum, sum)], t = R(), k = v.r, col = mix(tint(v), [1, 1, 1], 0.35), j = 0.006; return out(v.x + (a + (c - a) * t) * k + G() * j, v.y + (b + (d - b) * t) * k + G() * j, v.z + G() * 0.012, 0.12, col, 0.72, 0.14 + R() * 0.16); };
  const halo = () => { const v = nodes[floor(R() * nodes.length)], a = R() * TAU, ring = R() < 0.7, r = v.r * (ring ? 1.52 + G() * 0.015 : 1.5 * sqrt(R())); return out(v.x + cos(a) * r, v.y + sin(a) * r, v.z - 0.03, ring ? 1 + wrap(a / TAU) : 0.4, tint(v), ring ? 0.5 : 0.1, ring ? 0.16 : R() * 0.4); };
  // A thread is really a bundle of filaments, twisting around each other
  const thread = (a, b, bow, strands, wide, ca, cb) => () => {
    const t = R(), s = floor(R() * strands), f = s / strands * TAU + t * (4 + (s % 3) * 2.2), w = wide * pow(sin(PI * t), 0.8) * (0.5 + (s % 4) / 4), dx = b[0] - a[0], dy = b[1] - a[1], l = hypot(dx, dy) || 1, m = sin(PI * t) * bow;
    return out(a[0] + dx * t - dy / l * (m + cos(f) * w) + G() * 0.004, a[1] + dy * t + dx / l * (m + cos(f) * w) + G() * 0.004, a[2] + (b[2] - a[2]) * t + sin(f) * w, string(1 + s % 5, t), mix(ca, cb, t), 0.5, R() * 0.24);
  };
  const edge = (v, w, i = 0) => { const dx = w.x - v.x, dy = w.y - v.y, l = hypot(dx, dy) || 1, a = v.r * 1.55, b = w.r * 1.55; return thread([v.x + dx / l * a, v.y + dy / l * a, v.z], [w.x - dx / l * b, w.y - dy / l * b, w.z], (i % 2 ? -1 : 1) * 0.09 * l, 9, 0.11, tint(v), tint(w)); };
  const list = [[4.6, symbol], [2.2, halo]];
  if (graph.kind === 'flow') { const E = []; for (const v of nodes) for (const w of nodes) if (w.s === v.s + 1) E.push(edge(v, w, E.length)); if (E.length) list.push([4.4, () => E[floor(R() * E.length)]()]);
    // It arrives as noise from the dark, and leaves as rays of light
    const first = nodes.filter((v) => v.s === 0), end = nodes.filter((v) => v.s === steps);
    list.push([2.6, () => { const v = first[floor(R() * first.length)], f = R(), s = floor(R() * 16), q = s * 2.3 + f * (9 + s % 4 * 4), w = (1 - f) * (0.2 + (s % 5) * 0.12), a = sin(q) * w, b = cos(q * 1.3) * w; return tall ? out(v.x * f + a, v.y + v.r * 1.5 + (1 - f) * 1.5, b, 1 + wrap(f), P[1], 0.5 * f, 0.18) : out(v.x - v.r * 1.5 - (1 - f) * 3, v.y + a, b, 1 + wrap(f), P[1], 0.6 * f, 0.18); }],
      [1.8, () => { const v = end[floor(R() * end.length)], s = floor(R() * 22), t = pow(R(), 1.6), a = tall ? s / 22 * TAU : (s / 21 - 0.5) * 2.2, m = v.r * 1.6 + t * (tall ? 0.8 : 2.6); return out(v.x + cos(a) * m, v.y + sin(a) * m, v.z, 1 + wrap(t), mix(P[3], [1, 1, 1], 0.4), 0.6 * (1 - t), 0.2); }]); }
  if (graph.kind === 'cap') { const E = nodes.slice(1).map((v, i) => edge(nodes[0], v, i)); list.push([4.4, () => E[floor(R() * E.length)]()], [2.2, () => { const s = floor(R() * 60), a = s / 60 * TAU, t = R(), m = 0.95 + t * (1.4 + (s * 7 % 5) * 0.7); return out(nodes[0].x + cos(a) * m, nodes[0].y + sin(a) * m, -0.4, 1 + wrap(t + s * 0.13), P[2], 0.3 * (1 - t), 0.14); }]); }
  if (graph.kind === 'self') {
    const h = HEART(tall), heart = [0, h.y + 0.67 * h.s, 0.05], E = nodes.flatMap((v) => { const dx = v.x - heart[0], dy = v.y - heart[1], l = hypot(dx, dy) || 1; const e = thread(heart, [v.x - dx / l * v.r * 1.55, v.y - dy / l * v.r * 1.55, v.z], (v.x < 0 ? -1 : 1) * 0.16 * l, 4 + v.n, 0.05 + v.n * 0.014, [1, 0.9, 0.7], tint(v)); return Array(2 + v.n).fill(e); });
    list.push([4.4, () => { const [x, y, z, t] = body(); return out(x * h.s, h.y + y * h.s, z * h.s, 1 + wrap(t * 0.5 + 0.2), mix(P[3], P[2], abs(y - 0.67) * 1.6), 0.5, 0.12 + R() * 0.12); }], [5.4, () => E[floor(R() * E.length)]()],
      // every ability ends in the works made with it: small stars at the tips
      [1.7, () => { const v = nodes[floor(R() * nodes.length)], i = floor(R() * v.n), a = Math.atan2(v.y - heart[1], v.x - heart[0]) + (i - (v.n - 1) / 2) * 0.42, t = R() < 0.35 ? 1 : R(), m = v.r * 1.58 + t * (tall ? 0.16 : 0.42 + (i % 2) * 0.14), j = t === 1 ? 0.018 : 0.003; return out(v.x + cos(a) * m + G() * j, v.y + sin(a) * m + G() * j, v.z, t === 1 ? 6.04 : 1 + wrap(t), tint(v), 0.8, t === 1 ? 0.36 : 0.15); }],
      [1.6, () => { const s = floor(R() * 72), a = s / 72 * TAU, t = R(), m = 0.3 + t * (1.2 + (s * 7 % 5) * 0.55); return out(heart[0] + cos(a) * m, heart[1] + sin(a) * m, -0.5, 1 + wrap(t + s * 0.13), P[2], 0.26 * (1 - t), 0.14); }],
      [0.5, () => { const m = abs(G()) * 0.07, a = R() * TAU; return out(heart[0] + cos(a) * m, heart[1] + sin(a) * m, 0.08, 0.3, [1, 0.88, 0.66], 0.85, R() * 0.6); }], [1, () => { const a = R() * TAU, r = 0.5 + floor(R() * 4) * 0.22; return out(cos(a) * r, h.y, sin(a) * r, 1 + wrap(a / TAU), P[1], 0.4, 0.15); }]);
  }
  if (graph.kind === 'time') { // one thread at first, then many. Complexity grows, the direction holds
    const at = (k) => { const f = min(nodes.length - 1.001, max(0, k * (nodes.length - 1))), i = floor(f), t = f - i, e = t * t * (3 - 2 * t), a = nodes[i], b = nodes[i + 1]; return [a.x + (b.x - a.x) * (tall ? e : t), a.y + (b.y - a.y) * (tall ? t : e)]; };
    list[0][0] = 3; list[1][0] = 1.6;
    list.push([11, () => {
      const s = floor(R() * 54), born = pow(s / 54, 0.8) * 0.72, k = born + (1.16 - born) * pow(R(), 0.8), p = at(k), o = max(0, k - 1), grow = 0.03 + pow(k, 1.5) * 0.62, f = s * 2.4 + k * (7 + (s % 5) * 2), w = grow * (0.25 + (s % 7) / 9) * min(1, (k - born) * 5 + 0.05), y = cos(f) * w, z = sin(f) * w;
      return out(p[0] + (tall ? y * 0.8 : o * 7) + G() * 0.004, p[1] + (tall ? o * 6 : y) + G() * 0.004, z, string(3 + s % 6, k / 1.17), ramp(ERAS, k * 0.9 + (s % 3) * 0.05), 0.42 * (1 - o * 5), R() * 0.26);
    }], [0.5, () => { const m = abs(G()) * 0.05, a = R() * TAU, p = at(0); return out(p[0] + cos(a) * m, p[1] + sin(a) * m, 0, 0.2, [1, 1, 1], 0.7, R() * 0.5); }]);
  }
  let all = 0; const share = list.map(([w]) => (all += w));
  return {
    art: true, sky: colours.slice(0, 3), far: 0, cam: [0, 0.03, tall ? 7 : 6.4, tall ? -0.23 : 0.02, tall ? 0.1 : 0.13], nodes,
    fig: graph.kind === 'self' ? { y: -60, still: true } : tall ? { x: -1.22, y: -1.12, s: 0.36, to: [nodes[0].x, nodes[0].y - nodes[0].r * 1.6, 0] } : graph.kind === 'cap' ? { x: -3.1, y: -1.3, s: 0.44, to: [-0.6, nodes[0].y - 0.35, 0] } : { x: nodes[0].x - 0.75, y: -1.3, s: 0.44, to: [nodes[0].x - 0.35, nodes[0].y - 0.42, 0] },
    make: (n) => fill(n, () => { const q = R() * all; return list[share.findIndex((c) => q <= c)][1](); }, 0.07),
  };
}
