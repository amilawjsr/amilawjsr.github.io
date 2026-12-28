// The voice that travels with you, and the quiet music under it.
// Every line is recorded ahead of time by scripts/voice.mjs and scripts/voice.py. A file is named after its words, so changed words need a new recording.
const sat4 = k => k === 'sat-4g';
/** What you hear on the way. It adds to the few words on the screen. */
const WAY = {
  'You are data': 'You are now a message, just ones and zeros, deep inside the phone. Let us see how a voice becomes a signal, and follow it all the way to a friend.',
  'You become a wave': 'Bits cannot fly. So the phone bends a radio wave, moment by moment, and each new shape carries a few of your bits.',
  'Your seat in time': 'The air is shared with everyone around you. So the network gives you a seat: a few narrow lanes, for one short moment.',
  'Let go': 'And you are out. From the antenna you spread in every direction, at the speed of light.',
  'Across the town': 'You cross the town in a few millionths of a second. Some of you bounces off walls, and arrives a little later than the rest.',
  Caught: k => k === 'tower-5g' ? 'Here is the tower. Sixty-four small antennas listen for you together, like one large ear.' : 'Here is the tower. Its tall antenna listens to a whole district at once.',
  'Many ears, one signal': k => k.startsWith('sat') ? 'After hundreds of kilometres, only a whisper is left. Each small antenna hears almost nothing. Together, they hear you.' : 'What arrives is very weak. Each antenna hears a little, and together they hear you clearly.',
  'Back to bits': 'The base station reads the wave, repairs the mistakes, and turns you back into clean bits.',
  'Up through the sky': k => sat4(k) ? 'The ground falls away. An ordinary 4G phone does not know that it is talking to space. The network hides that from it.' : 'The ground falls away. This phone knows where it is from GPS, and it knows the path of the satellite. So it knows exactly when to speak.',
  'Getting faint': 'Nothing here eats your energy. It only spreads over a bigger and bigger ball, so every patch of it gets less and less.',
  'The catch': 'The satellite races past at more than 27,000 kilometres an hour. Its large antenna has to catch you as it flies.',
  'A tower in orbit': 'This satellite carries a base station on board. It reads every bit, right here in space.',
  'Satellite to satellite': 'There may be no ground station in view. So a laser carries you to the next satellite, through empty space.',
  'A mirror in space': 'This satellite does not read you. It works like a mirror. It shifts your pitch, makes you stronger, and sends you on.',
  'Down to Earth': 'A tight beam takes you back down, to a large dish that follows the satellite across the sky.',
  'Into glass': 'Now you travel as light, through a glass thread. Its core is thinner than a hair, and you move at about two thirds of your speed in the air.',
  'The network decides': 'This is the core, the brain of the network. It knows who you are, where your friend is, and which road to take.',
  Hello: 'You have arrived. You were bits, then a wave, then light, and then bits again. And now the answer flies back.',
};
/** One more sentence for the explanations: what engineers call it, or why it matters. */
const MORE = {
  'Measure it, very often': 'Engineers call this sampling.', 'Every height becomes a number': 'That is the job of the voice codec.', 'So add a few spare bits': 'This is called error correction.', 'The mistake gives itself away': '4G uses turbo codes for this, and 5G uses LDPC codes.',
  'Three things can change': 'Changing a wave to carry a message is called modulation.', 'Bits become a wave': 'The map is called a constellation, and each dot lasts for one symbol.', 'You travel in many lanes': 'This method is called OFDM.', 'Lanes that never collide': 'Engineers say that the lanes are orthogonal.',
  'So speak slowly': 'That spare moment is called the cyclic prefix.', 'Why you fade': 'This is called path loss.', 'Speak early': 'This is called timing advance.', 'Racing changes your pitch': 'It is the Doppler effect, the same one you hear when an ambulance passes.', 'Line them up': 'So the antenna can listen in one direction without moving at all.',
  'A mirror in space': 'The standards call this a transparent payload.', 'A tower in orbit': 'The standards call this a regenerative payload.', 'Now you are light': 'This is called an inter-satellite link.', 'A thread of glass': 'This is called total internal reflection.', 'You are a parcel now': 'That is why a call can survive a moving train.',
  'The network decides': 'Engineers call the top row the control plane, and the road the user plane.', 'The trick inside 3G': 'This is called CDMA.',
};
/** Said once, before the choices of an explanation that compares networks. */
const FIRST = { 'Wide and short, or narrow and long': 'The choice of lane width is called numerology.', 'Time, cut into pieces': 'This rhythm is called the frame structure.', 'The shape of a reach': 'Shaping energy like this is called beamforming.', 'Your seat in the air': 'Each row is a lane, and each column is a moment.', 'More dots, more bits, more risk': 'Your phone and the network keep choosing the best map for the signal they have.' };
export const DONE = 'You made it. The whole flight was faster than the blink of an eye. Now try another way up, or see the big picture.';
const dot = s => /[.?!]$/.test(s) ? s : s + '.', NET = { '2g': '2G', '3g': '3G', '4g': '4G', '5g': '5G', sat: 'Satellite' };
export const wayLine = (l, kind) => { const w = WAY[l.h]; return typeof w === 'function' ? w(kind) : w; };
/** An explanation as one or two recordings: its title, then its words. Choosing another network only needs the second. */
export function stopLines(h, p, net) {
  if (!net) return [[dot(h), p, MORE[h]].filter(Boolean).join(' ')];
  const n = NET[net]; return [[dot(h), FIRST[h]].filter(Boolean).join(' '), n && !p.startsWith(n) && !/^From (space|the satellite)/.test(p) ? `${n}. ${p}` : /^\d+$/.test(net) && net < 300 && !/^\d/.test(p) ? `${net} dots. ${p}` : p];
}
export const fileOf = s => { let a = 0x811c9dc5, b = 5381; for (const c of s) { const v = c.codePointAt(0); a = Math.imul(a ^ v, 16777619) >>> 0; b = (Math.imul(b, 33) + v) >>> 0; } return a.toString(36) + b.toString(36); };

const read = k => { try { return localStorage.getItem('d2c-' + k) !== 'off'; } catch { return true; } }, keep = (k, v) => { try { localStorage.setItem('d2c-' + k, v ? 'on' : 'off'); } catch { /* private mode */ } };
const LOOP = 76.8, PAD = .5;
/** Plays the voice and the music. Nothing can sound until the first touch, so until then the ride runs without it. */
export class Sound {
  constructor() { this.voice = read('voice'); this.music = read('music'); this.bank = new Map(); this.q = []; this.id = 0; this.state = 'idle'; this.want = false; const wake = () => this.unlock(); addEventListener('pointerup', wake); addEventListener('keydown', wake); document.addEventListener('visibilitychange', () => { const c = this.c; if (!c) return; clearTimeout(this.nap); if (document.hidden) { this.out.gain.setTargetAtTime(0, c.currentTime, .04); this.nap = setTimeout(() => c.suspend(), 260); } else c.resume().then(() => this.out.gain.setTargetAtTime(1, c.currentTime, .25)); }); }
  get ready() { return this.c?.state === 'running'; }
  /** The first touch only wakes the sound */
  get asleep() { return (this.voice || this.music) && !this.c && !!(window.AudioContext || window.webkitAudioContext); }
  /** Still speaking, or about to */
  get busy() { return this.voice && this.ready && !this.held && (this.state === 'load' || this.state === 'talk'); }
  /** Seconds of speech left */
  get left() { return !this.busy ? 0 : this.state === 'load' ? 3 : Math.max(0, this.node.buffer.duration - this.off - (this.c.currentTime - this.t0)) + (this.q.length ? 3 : 0); }
  unlock() {
    if (!this.voice && !this.music) return; if (!this.c) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; if (navigator.audioSession) navigator.audioSession.type = 'playback'; const c = this.c = new A(); this.vg = c.createGain(); this.mg = c.createGain(); this.mg.gain.value = 0; this.out = c.createGain(); this.vg.connect(this.out); this.mg.connect(this.out); this.out.connect(c.destination); }
    const go = () => { if (this.ready && this.words && this.state === 'wait') this.say(this.words); this.tune(); }; if (this.ready) go(); else if (!document.hidden) this.c.resume().then(go);
  }
  get(f) { if (!this.bank.has(f)) { if (this.bank.size > 24) this.bank.delete(this.bank.keys().next().value); const p = fetch(new URL(`../audio/${f}.mp3`, import.meta.url)).then(r => { if (!r.ok) throw r.status; return r.arrayBuffer(); }).then(b => new Promise((y, n) => this.c.decodeAudioData(b, y, n))); p.catch(() => this.bank.delete(f)); this.bank.set(f, p); } return this.bank.get(f); }
  /** Speak these lines one after another, in place of whatever was being said */
  say(lines) { this.hush(); this.words = lines; this.held = false; if (!this.voice || !lines?.length) return; if (!this.ready) { this.state = 'wait'; return; } this.q = lines.slice(); this.state = 'load'; const id = this.id; setTimeout(() => id === this.id && this.next(), 140); }
  next() {
    const s = this.q.shift(), id = this.id; if (!s) { this.state = 'done'; this.duck(); return; } this.state = 'load'; const slow = setTimeout(() => { if (id === this.id && this.state === 'load') { this.id++; this.state = 'fail'; this.duck(); } }, 6000);
    this.get(fileOf(s)).then(b => { clearTimeout(slow); if (id !== this.id) return; if (this.q[0]) this.get(fileOf(this.q[0])).catch(() => {}); this.play(b, 0); if (this.held) { this.held = false; this.hold(true); } }, () => { clearTimeout(slow); if (id === this.id) { this.state = 'fail'; this.duck(); } });
  }
  play(b, off) { const n = this.node = this.c.createBufferSource(), id = this.id, g = n.fade = this.c.createGain(), now = this.c.currentTime; n.buffer = b; g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(1, now + (off ? .12 : .015)); n.connect(g).connect(this.vg); n.onended = () => { if (this.node === n && id === this.id && !this.held) this.next(); }; this.off = off; this.t0 = this.c.currentTime; n.start(0, off); this.state = 'talk'; this.duck(); }
  /** Never cut a sound: let it fall away first */
  soft(n) { const t = this.c.currentTime, g = n.fade.gain; if (g.cancelAndHoldAtTime) g.cancelAndHoldAtTime(t); else { g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); } g.linearRampToValueAtTime(0, t + .09); try { n.stop(t + .1); } catch { /* already over */ } }
  hush() { this.id++; this.q = []; this.words = null; this.state = 'idle'; const n = this.node; this.node = null; if (n) this.soft(n); this.duck(); }
  /** Pause mid-sentence, and carry on from the same place */
  hold(v) { if (!!this.held === v) return; if (this.state === 'talk') { if (v) { this.off = Math.min(this.node.buffer.duration, this.off + this.c.currentTime - this.t0); this.held = true; this.soft(this.node); this.duck(); return; } this.held = false; this.play(this.node.buffer, Math.max(0, this.off - .25)); return; } this.held = v; }
  /** Fetch what comes next, so that there is no gap */
  ahead(lines) { if (this.voice && this.ready) for (const s of lines || []) this.get(fileOf(s)).catch(() => {}); }
  setVoice(v) { this.voice = v; keep('voice', v); if (v) { this.unlock(); return; } this.hush(); }
  setMusic(v) { this.music = v; keep('music', v); if (v) this.unlock(); this.tune(); }
  /** The music is only there while you travel */
  travel(v) { this.want = v; if (!v) this.hush(); this.tune(); }
  tune() {
    if (!this.c) return; if (this.music && this.want && !this.tape && this.ready) { this.tape = true; this.get('music').then(b => { this.bank.delete('music'); const n = this.c.createBufferSource(); n.buffer = b; n.loop = true; n.loopStart = PAD; n.loopEnd = PAD + LOOP; n.connect(this.mg); n.start(0, PAD); this.duck(); }, () => { this.tape = false; }); } this.duck();
  }
  duck() {
    if (!this.mg) return; const on = this.music && this.want, quiet = this.voice && this.state !== 'idle' && this.state !== 'fail' && !this.held, v = on ? quiet ? .2 : .34 : 0; if (v === this.level) return; this.level = v;
    this.mg.gain.setTargetAtTime(v, this.c.currentTime, !on ? .3 : quiet ? .6 : 1.4);
  }
}
