// The four rides: what you pass, how far you have come, how long it took, and the few words that go with each moment.
import * as P from './phys.js';
import { stopsFor } from './basics.js';
export const KINDS = {
  'tower-4g': { n: '4G tower', c: '#ffc74d', f: 1.8, sym: '71 µs', slot: '1 ms', ant: '8' },
  'tower-5g': { n: '5G tower', c: '#ff739e', f: 3.5, sym: '36 µs', slot: '0.5 ms', ant: '64' },
  'sat-4g': { n: 'Satellite, 4G phone', c: '#ff8a4a', f: 1.91, h: 360, sym: '71 µs', slot: '1 ms', ant: 'Many' },
  'sat-5g': { n: 'Satellite, 5G NTN', c: '#ff739e', f: 2, h: 600, sym: '71 µs', slot: '1 ms', ant: 'Many' },
};
const FIB = 200, LAS = 1500, up = k => P.slant(KINDS[k].h, 60), glass = km => km * .0049;
const sup = x => '1 in 10<sup>' + Math.round(x / 10) + '</sup>';
export function legs(k) {
  const K = KINDS[k], sat = k.startsWith('sat'), las = k === 'sat-4g', f = K.f, lose = km => ['Power left', km < .0005 ? 'All of it' : sup(Math.max(1, P.fspl(Math.max(.001, km), f)))], L = [];
  let km = 0, ms = 0; const add = (r, a, b, s, h, sub, info, o = {}) => { const d = o.km || 0, dt = o.ms ?? P.delay(d); L.push({ r, a, b, s, h, sub, info, spots: o.spots || [], km: [km, km + d], ms: [ms, ms + dt], w: o.w || [0, 0], m: o.m, d0: o.d0 || 0 }); km += d; ms += dt; };
  add('chip', 0, .4, 7, 'You are data', 'Ones and zeros, inside the phone', 'bits', { m: () => ['You are', 'a bit'] });
  add('chip', .4, .58, 4.5, 'You become a wave', 'The bits bend it', 'mod', { m: () => ['One symbol lasts', K.sym], spots: ['gate'] });
  add('chip', .58, 1, 8, 'Your seat in time', 'One lane, one moment, only yours', 'seat', { m: () => ['One slot lasts', K.slot], spots: ['sync', 'seat'] });
  if (!sat) {
    const D = 2, part = [.08, .78, .14], m = i => u => lose(D * (part.slice(0, i).reduce((a, b) => a + b, 0) + part[i] * u));
    add('outside', 0, .1, 4.5, 'Let go', 'At the speed of light', 'shell', { km: D * .08, w: [0, .1], m: m(0) });
    add('outside', .1, .86, 11, 'Across the town', 'Echoes travel with you', 'bounce', { km: D * .78, w: [.1, .85], m: m(1), spots: ['bounce', 'beam', 'ring'] });
    add('outside', .86, 1, 4.5, 'Caught', k === 'tower-5g' ? '64 small antennas face you' : 'A tall antenna covers the whole town', 'beam', { km: D * .14, w: [.85, 1], m: m(2) });
    add('array', 0, .58, 6, 'Many ears, one signal', 'Each antenna adds its share', 'add', { w: [1, 1.05], m: () => ['Antennas', K.ant], spots: ['add'] });
    add('array', .58, 1, 5, 'Back to bits', 'The tower reads you', 'brain', { w: [1.05, 1.1], m: () => ['You are', 'a bit again'], spots: ['brain'] });
  } else {
    const D = up(k), part = [.02, .3, .45, .23], cum = i => part.slice(0, i).reduce((a, b) => a + b, 0), m = i => u => lose(D * (cum(i) + part[i] * u));
    add('outside', 0, .1, 5, 'Let go', 'At the speed of light', 'shell', { km: D * part[0], w: [0, .05], m: m(0) });
    add('outside', .1, .42, 9, 'Up through the sky', k === 'sat-5g' ? 'You already know where to aim' : 'The ground falls away', k === 'sat-5g' ? 'gnss' : 'gates', { km: D * part[1], w: [.05, .4], m: m(1), spots: k === 'sat-5g' ? ['gnss'] : [] });
    add('outside', .42, .78, 10, 'Getting faint', 'Same energy, spread ever wider', 'spread', { km: D * part[2], w: [.4, .8], m: m(2), spots: ['air', 'gates'] });
    add('outside', .78, 1, 6, 'The catch', 'It races past at over 27,000 km/h', 'doppler', { km: D * part[3], w: [.8, 1], m: m(3) });
    add('array', 0, .58, 6, 'Many ears, one signal', 'A whisper, added up', 'add', { w: [1, 1.02], m: () => ['Antennas', K.ant], spots: ['add'] });
    if (las) {
      add('array', .58, 1, 5, 'A tower in orbit', 'It reads every bit', 'brain', { w: [1.02, 1.05], m: () => ['You are', 'a bit again'], spots: ['brain'] });
      add('down', .0, .62, 9, 'Satellite to satellite', 'Riding a laser', 'laser', { km: LAS, w: [1.05, 2], m: () => ['You are', 'laser light'], spots: ['laser'] });
      add('down', .62, 1, 7, 'Down to Earth', 'To a dish on the ground', 'dish', { km: up(k), w: [2, 3], m: () => ['You are', 'a tight beam'], spots: ['dish'] });
    } else {
      add('array', .58, 1, 5, 'A mirror in space', 'New pitch, more power, same message', 'mirror', { w: [1.02, 1.05], m: () => ['You are', 'still a wave'], spots: ['mirror'] });
      add('down', 0, 1, 9, 'Down to Earth', 'To a dish on the ground', 'dish', { km: up(k), w: [1.05, 2], m: () => ['You are', 'a tight beam'], spots: ['dish'] });
    }
  }
  const w = sat ? (las ? 3 : 2) : 1.1, g = sat ? w + 1 : 3;
  add('fibre', 0, 1, 8, 'Into glass', 'A thread thinner than a hair', 'glass', { km: FIB, ms: glass(FIB), w: [w, g], m: () => ['Your speed', '68% of light'], spots: ['glass'] });
  add('core', 0, .74, 9, 'The network decides', 'Who you are, where you go', 'core', { w: [g, g + .6], m: () => ['You are', 'a packet'], spots: k.endsWith('5g') ? ['amf', 'smf', 'udm', 'upf'] : ['mme', 'hss', 'sgw', 'pgw'] });
  add('core', .74, 1, 5, 'Hello', 'Now the answer flies back', 'hello', { w: [g + .6, g + 1], m: () => ['You are', 'heard'] });
  const S = stopsFor(k), last = {}; L.forEach((l, i) => { if (S[l.info]) last[l.info] = i; }); for (const n in last) L[last[n]].stop = S[n];
  return L;
}
/** Flight time only, for the comparison at the end */
export const totals = () => [...Object.keys(KINDS).map(k => { const l = legs(k).at(-1); return { k, n: KINDS[k].n, c: KINDS[k].c, km: l.km[1], ms: l.ms[1] }; }), (() => { const d = P.slant(P.GEO, 60); return { n: 'A geostationary satellite', c: '#8b95a8', km: 2 * d + FIB, ms: 2 * P.delay(d) + glass(FIB) }; })()];
export const time = ms => ms < .00005 ? '0' : ms < 1 ? (ms * 1000 < 10 ? (ms * 1000).toFixed(1) : Math.round(ms * 1000)) + ' µs' : ms.toFixed(ms < 100 ? 2 : 0) + ' ms';
export const dist = km => km <= 0 ? '0' : km < 1 ? Math.round(km * 1000) + ' m' : km < 10 ? km.toFixed(1) + ' km' : Math.round(km).toLocaleString('en-US') + ' km';

/* What you can touch: [name, picture, words, where Learn explains it further] */
export const INFO = {
  bits: ['Ones and zeros', 'bits', 'Your voice or photo is chopped into bits. Spare bits are mixed in, so mistakes on the way can be repaired.', 'bits/fec'],
  mod: ['Bits bend a wave', 'mod', 'Each group of bits sets the height and shift of the wave for one short moment. That moment is a symbol.', 'bits/iq'],
  gate: ['The modulator', 'mod', 'Before this ring you are numbers. After it you are a wave.', 'bits/qam'],
  seat: ['Your seat', 'grid', 'Everyone shares the air like seats in a hall. Rows are frequency, columns are time. The network gives you some squares.', 'grid/rb'],
  sync: ['The lighthouse', 'grid', 'This repeating flash lets every phone find the cell and lock on to its clock.', 'grid/ssb'],
  shell: ['You leave in every direction', 'shell', 'You are one spark on a growing ball of light. Almost all the others will miss the antenna.', 'spread/fspl'],
  bounce: ['Echoes', 'bounce', 'Some of you bounces off walls and arrives a little late. A safety gap before each symbol absorbs the echoes.', 'ofdm/cp'],
  beam: ['The tower’s reach', 'beam', '4G lights up a whole district at once. 5G can swing a narrow beam to you.', 'array/beam'],
  gates: ['Rings of time', 'gates', 'Every ring is the same slice of time, about a tenth of a millisecond.', 'delay/d_leo'],
  ring: ['Rings of time', 'gates', 'Every ring is the same slice of time: about one microsecond here on the ground.', 'delay/d_tower'],
  spread: ['Spreading', 'shell', 'Nothing in space eats your energy. It only spreads over a bigger and bigger ball.', 'spread/open'],
  air: ['Glowing gas', 'twist', 'High up, thin charged gas slowly twists the wave. Satellites use a turning wave, so the twist does not matter.', 'fields/efield'],
  gnss: ['Three clocks in the sky', 'gnss', 'A 5G NTN phone listens to GPS and to the satellite’s own orbit data. So it knows when to speak, and at what pitch.', 'access/gnss'],
  doppler: ['Racing past', 'doppler', 'The satellite moves about 7.6 km every second, so your pitch shifts. Someone must correct it, or you cannot be read.', 'doppler/squeeze'],
  add: ['Adding up', 'add', 'Each small antenna hears almost nothing. Line their whispers up in time and they become one clear voice.', 'array/phase'],
  brain: ['Read and repair', 'brain', 'The base station turns the wave back into bits and fixes the errors. Noise stops here.', 'payload/regen'],
  mirror: ['The mirror', 'mirror', 'It never reads you. It shifts your pitch, makes you louder and sends you on. The base station is on the ground.', 'payload/transparent'],
  laser: ['Laser link', 'laser', 'No ground station below? Hand over to the next satellite by laser, in empty space.', 'fleet/isl'],
  dish: ['The gateway', 'dish', 'A large dish follows the satellite across the sky and joins space to the ground network.', 'link/gateway'],
  glass: ['Light in glass', 'glass', 'The light stays in a core thinner than a hair, because the glass around it is slightly different. It moves at about two thirds of light speed.', 'link/core'],
  core: ['The core', 'core', 'One part checks who you are. One part sets the rules. One part carries you. Satellites plug into the same core.', 'link/core'],
  amf: ['AMF', 'core', 'The front desk of 5G. It knows you are here and keeps track as you move.', 'stack/nas'], smf: ['SMF', 'core', 'The planner. It sets up your session and picks the route.', 'link/core'], udm: ['UDM', 'core', 'The address book. It holds your subscription.', 'link/core'], upf: ['UPF', 'core', 'The road itself. All your data passes through this ring.', 'link/core'],
  mme: ['MME', 'core', 'The front desk of 4G. It knows you are here and keeps track as you move.', 'stack/nas'], hss: ['HSS', 'core', 'The address book. It holds your subscription.', 'link/core'], sgw: ['SGW', 'core', 'It holds your path steady while you change cells.', 'link/core'], pgw: ['PGW', 'core', 'The door to the internet. All your data passes through this ring.', 'link/core'],
  hello: ['Arrived', 'hello', 'You were bits, a wave, light, and bits again. The answer now makes the same trip back.', 'delay/rtt'],
};
export const NAMES = { gate: 'Bits in, wave out', sync: 'Lighthouse', seat: 'Your seat', bounce: 'Echo', beam: 'Beam', gates: 'Ring of time', ring: 'Ring of time', air: 'Glowing gas', gnss: 'GPS', add: 'Adding up', brain: 'Reading', mirror: 'Mirror', laser: 'Laser', dish: 'Gateway', glass: 'Glass' };

/* ---------- Small moving pictures for the cards ---------- */
const { sin, cos, PI, abs, min, max, floor, hypot } = Math, TAU = PI * 2, OR = '#ff8a4a', GR = '#4debb8', GO = '#ffc74d', PK = '#ff739e', BL = '#7fa6ff', DIM = '#ffffff30', INK = '#f6f1e6', fr = x => x - floor(x);
const wave = (c, x0, x1, y, a, l, p, col, w = 2.5) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let x = x0; x <= x1; x += 2) { const v = y - (typeof a === 'function' ? a(x) : a) * sin((x - x0) / (typeof l === 'function' ? l(x) : l) * TAU - p); x === x0 ? c.moveTo(x, v) : c.lineTo(x, v); } c.stroke(); };
const dot = (c, x, y, r, col, a = 1) => { c.globalAlpha = a; c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.globalAlpha = 1; }, ln = (c, x, y, X, Y, col = DIM, w = 1.5) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.lineTo(X, Y); c.stroke(); }, BITS = [1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 1, 0], txt = (c, s, x, y, col = INK, z = 13, al = 'center') => { c.fillStyle = col; c.font = `600 ${z}px Instrument, sans-serif`; c.textAlign = al; c.fillText(s, x, y); };
const sat = (c, x, y, col = OR) => { c.fillStyle = BL; c.fillRect(x - 25, y - 4, 16, 8); c.fillRect(x + 9, y - 4, 16, 8); c.fillStyle = col; c.fillRect(x - 7, y - 6, 14, 12); }, ph = (c, x, y, col = GR) => { c.fillStyle = '#26313f'; c.beginPath(); c.roundRect(x - 8, y - 15, 16, 30, 4); c.fill(); c.fillStyle = col; c.globalAlpha = .75; c.fillRect(x - 5.5, y - 11, 11, 21); c.globalAlpha = 1; };
export const VIZ = {
  bits(c, w, h, t) { const n = 10, s = w / n, o = fr(t * .6) * s, k = floor(t * .6); for (let i = -1; i <= n; i++) { const b = BITS[((i - k) % 12 + 12) % 12], x = i * s + o; c.fillStyle = b ? GR : BL; c.globalAlpha = b ? .9 : .45; const H = b ? h * .5 : h * .16; c.beginPath(); c.roundRect(x + 4, h * .72 - H, s - 8, H, 5); c.fill(); c.globalAlpha = 1; txt(c, b, x + s / 2, h * .9, b ? GR : BL, 15); } },
  mod(c, w, h, t) { const s = w / 6, o = fr(t * .35) * s, k = floor(t * .35); for (let i = -1; i < 7; i++) { const j = ((i - k) % 6 + 6) % 6, b = [BITS[j * 2], BITS[j * 2 + 1]], x = i * s + o; txt(c, b.join(''), x + s / 2, 24, GR, 16); ln(c, x, 34, x, h - 8); wave(c, x, x + s, h * .62, b[0] ? h * .26 : h * .1, s / 2, b[1] ? PI : 0, OR, 3); } },
  grid(c, w, h, t) { const nx = 14, ny = 6, a = w / nx, b = h / ny, now = floor(t * 3) % nx; for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const me = j === 3 && i > 3 && i < 11, sy = i > 1 && i < 6 && j < 2, ct = i < 2; c.fillStyle = me ? GR : sy ? GO : ct ? PK : BL; c.globalAlpha = (me ? .95 : sy ? .75 : ct ? .5 : .16) * (i === now ? 1 : .7); c.beginPath(); c.roundRect(i * a + 2, j * b + 2, a - 4, b - 4, 3); c.fill(); } c.globalAlpha = 1; ln(c, (now + .5) * a, 0, (now + .5) * a, h, INK, 2); },
  shell(c, w, h, t) { const x = w * .12, y = h * .75; ph(c, x, y); for (let k = 0; k < 4; k++) { const r = fr(t * .16 + k / 4) * w * .95; for (let i = 0; i < 26; i++) { const a = -PI * .62 + i / 25 * PI * .72; dot(c, x + cos(a) * r, y + sin(a) * r, 2.6, GR, max(0, 1 - r / w)); } } c.strokeStyle = GO; c.lineWidth = 3; c.strokeRect(w * .88, h * .2, 5, 26); },
  bounce(c, w, h, t) { const A = [w * .1, h * .75], B = [w * .9, h * .3], M = [[w * .5, h * .06], [w * .62, h * .94]]; c.fillStyle = '#1b2636'; c.fillRect(w * .42, 0, w * .16, h * .06); c.fillRect(w * .54, h * .94, w * .16, h * .06); const go = (p, col, d) => { const L = p.slice(1).map((q, i) => hypot(q[0] - p[i][0], q[1] - p[i][1])), tot = L.reduce((a, b) => a + b, 0); p.slice(1).forEach((q, i) => ln(c, ...p[i], ...q)); let s = fr(t * .3) * w * 1.25; if (s < tot) for (let i = 0; i < L.length; i++) { if (s <= L[i]) { const u = s / L[i]; dot(c, p[i][0] + (p[i + 1][0] - p[i][0]) * u, p[i][1] + (p[i + 1][1] - p[i][1]) * u, 6, col); break; } s -= L[i]; } }; go([A, B], GR); go([A, M[0], B], BL); go([A, M[1], B], PK); ph(c, ...A); ln(c, B[0], B[1], B[0], h, GO, 3); },
  beam(c, w, h, t) { [[.25, 1, '4G', GO], [.75, 0, '5G', PK]].forEach(([x, wide, n, col]) => { const X = w * x, a = sin(t * .8) * .5, s = wide ? .62 : .1, k = wide ? 0 : a, R = h * .82; c.fillStyle = col; c.globalAlpha = wide ? .2 : .5; c.beginPath(); c.moveTo(X, 24); c.arc(X, 24, R, PI / 2 - s - k, PI / 2 + s - k); c.fill(); c.globalAlpha = 1; dot(c, X, 24, 5, col); ph(c, X + sin(a) * R * .86, 24 + cos(a) * R * .86, GR); txt(c, n, X - w * .17, 28, col, 16); }); },
  gates(c, w, h, t) { for (let i = 0; i < 9; i++) { const x = (i + .5) * w / 9; c.strokeStyle = GO; c.lineWidth = 2; c.globalAlpha = .7; c.beginPath(); c.ellipse(x, h / 2, 7, h * .34, 0, 0, TAU); c.stroke(); } c.globalAlpha = 1; const x = fr(t * .2) * w; wave(c, max(0, x - 90), x, h / 2, 12, 30, -t * 0, GR, 3); dot(c, x, h / 2, 6, INK); },
  twist(c, w, h, t) { for (let i = 0; i < 26; i++) { const x = (i + .5) / 26 * w, a = i * .16 + sin(t * .5) * .3, l = h * .36 * sin(i * .9 - t * 2.4); ln(c, x, h / 2, x + sin(a) * l * .7, h / 2 - cos(a) * l, i > 12 ? GR : OR, 3); } ln(c, 0, h / 2, w, h / 2); },
  gnss(c, w, h, t) { const p = [w * .5, h * .8]; [[.16, .16], [.5, .1], [.84, .2]].forEach(([x, y], i) => { const X = x * w, Y = y * h + 6, D = hypot(p[0] - X, p[1] - Y), u = fr(t * .4); dot(c, X, Y, 6, BL); c.strokeStyle = BL; c.globalAlpha = .7; c.lineWidth = 2; const a = Math.atan2(p[1] - Y, p[0] - X); c.beginPath(); c.arc(X, Y, D * u, a - .35, a + .35); c.stroke(); c.globalAlpha = 1; ln(c, X, Y, ...p); }); dot(c, ...p, 14 + 4 * sin(t * 5), GR, .3); ph(c, ...p); },
  doppler(c, w, h, t) { const x = w * (.2 + .6 * fr(t * .12)); for (let k = 0; k < 9; k++) { const a = (k + fr(t * 1.5)) * .055, X = x - a * w * .55; c.strokeStyle = OR; c.globalAlpha = 1 - k / 9; c.lineWidth = 2; c.beginPath(); c.arc(X, h * .3, a * w * .95, 0, TAU); c.stroke(); } c.globalAlpha = 1; sat(c, x, h * .3); ph(c, w * .9, h * .8); },
  add(c, w, h, t) { const f = w * .62; for (let i = 0; i < 4; i++) { const y = h * (.16 + i * .226); wave(c, 0, f - 16, y, 6, 34, t * 4, GR, 2); dot(c, f - 10, y, 4, GO); ln(c, f - 6, y, f + 26, h / 2, GO); } wave(c, f + 26, w, h / 2, h * .36, 34, t * 4, OR, 4); },
  brain(c, w, h, t) { c.strokeStyle = GR; c.lineWidth = 2; c.beginPath(); for (let x = 0; x < w * .42; x += 2) c.lineTo(x, h / 2 - sin(x / 14 - t * 4) * 22 - sin(x * 1.7 + t * 9) * 7 - sin(x * .73 - t * 13) * 5); c.stroke(); c.fillStyle = '#1b2636'; c.beginPath(); c.roundRect(w * .43, h * .18, w * .14, h * .64, 8); c.fill(); for (let i = 0; i < 12; i++) dot(c, w * (.46 + i % 3 * .04), h * (.32 + floor(i / 3) * .12), 3, GR, .3 + .7 * abs(sin(t * 3 + i * 2))); const s = 22, o = fr(t * .9) * s, k = floor(t * .9); c.save(); c.beginPath(); c.rect(w * .58, 0, w, h); c.clip(); for (let i = -1; i < 9; i++) { const b = BITS[((i - k) % 12 + 12) % 12]; c.fillStyle = b ? GR : BL; c.fillRect(w * .58 + i * s + o, b ? h * .28 : h * .58, s - 5, b ? h * .42 : h * .12); } c.restore(); },
  mirror(c, w, h, t) { wave(c, 0, w * .45, h / 2, 9, 44, t * 4, GR, 2.5); c.fillStyle = PK; c.globalAlpha = .85; c.beginPath(); c.roundRect(w * .47, h * .16, w * .06, h * .68, 8); c.fill(); c.globalAlpha = 1; wave(c, w * .55, w, h / 2, h * .32, 17, t * 6, PK, 3); },
  laser(c, w, h, t) { const A = [w * .16, h * .35], B = [w * .84, h * .35]; c.strokeStyle = BL; c.lineWidth = 2; c.globalAlpha = .6; c.beginPath(); c.arc(w / 2, h * 3.2, h * 2.45, PI * 1.2, PI * 1.8); c.stroke(); c.globalAlpha = 1; ln(c, ...A, ...B, GR, 2); for (let i = 0; i < 7; i++) dot(c, A[0] + (B[0] - A[0]) * fr(i / 7 + t * .5), A[1], 4, GR); sat(c, ...A); sat(c, ...B); },
  dish(c, w, h, t) { const a = sin(t * .5) * .55, X = w / 2 + sin(a) * h * .8, Y = h * .95 - cos(a) * h * .78, g = [w / 2, h * .8]; for (let i = 0; i < 6; i++) { const u = fr(i / 6 + t * .6); dot(c, X + (g[0] - X) * u, Y + (g[1] - Y) * u, 3.5, PK); } sat(c, X, Y); c.save(); c.translate(...g); c.rotate(a); c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.arc(0, -26, 28, PI * .18, PI * .82); c.stroke(); c.restore(); ln(c, w / 2, h * .84, w / 2, h, INK, 4); },
  glass(c, w, h, t) { const m = h / 2; c.fillStyle = '#7fa6ff1c'; c.fillRect(0, h * .14, w, h * .72); c.fillStyle = '#7fa6ff30'; c.fillRect(0, h * .4, w, h * .2); for (const y of [.14, .86]) ln(c, 0, h * y, w, h * y, BL, 2); for (const y of [.4, .6]) ln(c, 0, h * y, w, h * y, '#ff739e90', 1.5); for (let i = 0; i < 8; i++) { if (!BITS[i]) continue; const x = fr(i / 8 + t * .12) * (w + 60) - 30, g = c.createRadialGradient(x, m, 0, x, m, 24); g.addColorStop(0, '#ffe6ee'); g.addColorStop(.35, PK); g.addColorStop(1, '#ff739e00'); c.fillStyle = g; c.fillRect(x - 26, m - 26, 52, 52); } },
  core(c, w, h, t) { const y = h * .72, N = [[.22, GO], [.5, PK], [.78, BL]]; ln(c, 0, y, w, y, GR, 2); N.forEach(([x, col], i) => { ln(c, x * w, h * .26, x * w, y); dot(c, x * w, h * .26, 12 + 2 * sin(t * 3 + i * 2), col); dot(c, x * w, h * .26 + fr(t * .7 + i / 3) * (y - h * .26), 3, col); }); for (let i = 0; i < 6; i++) dot(c, fr(i / 6 + t * .2) * w, y, 5, GR); },
  hello(c, w, h, t) { const u = fr(t * .25), A = w * .14, B = w * .86, b = u < .5, x = b ? A + (B - A) * u * 2 : B - (B - A) * (u - .5) * 2, k = b ? u * 2 : (u - .5) * 2; ph(c, A, h * .7); ph(c, B, h * .7); c.strokeStyle = DIM; c.lineWidth = 1.5; c.beginPath(); for (let i = 0; i <= 30; i++) c.lineTo(A + (B - A) * i / 30, h * .55 - sin(i / 30 * PI) * h * .4); c.stroke(); dot(c, x, h * .55 - sin(k * PI) * h * .4, 7, b ? GR : OR); },
};
