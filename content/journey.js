/* The places of the journey, in order. `word` and `line` are the only text a visitor must read.
   `items` are chapters and crafts from craft.js or repositories from projects.js. What stands there is set in SCENE in src/world.js. */
import { CHAPTERS, CRAFTS } from './craft.js';
import { SKY, TIES } from './sky.js';
const ids = (list) => list.map((c) => c.id);
export const STATIONS = [
  { id: 'home', menu: 'Home', word: 'Amila Wijesooriya', line: 'I design how organizations put AI to work.', start: 'Begin the journey' },
  { id: 'journey', menu: 'Journey', word: 'The climb', items: ids(CHAPTERS) },
  { id: 'sky', menu: 'Technologies', word: 'What I have learned', stars: SKY, ties: TIES },
  { id: 'networks', menu: 'Networks', word: 'Networks', items: ids(CRAFTS.networks) },
  { id: 'integration', menu: 'Integration', word: 'Systems, joined', items: ids(CRAFTS.integration) },
  { id: 'table', menu: 'Food and scale', word: 'Field to table', items: ids(CRAFTS.table) },
  { id: 'foundry', menu: 'AI', word: 'Minds, made', items: ids(CRAFTS.foundry) },
  { id: 'arena', menu: 'My projects', word: 'Made by me',
    items: ['taut', 'relay', 'midula', 'context-atlas', 'mila', 'direct2cell', 'segment-routing-atlas', 'transformer-atlas', 'lkeconomy', 'musica', 'lk-tax-calculator', 'mcp-a2a-mastery', 'context-layer', 'autonomous-networks-atlas', 'autonomous-networks', 'an-visual-atlas', 'autonomous-quiz-arena', 'autonomous-networks-quiz-battle'] },
  { id: 'research', menu: 'Research', word: 'Teaching cars to see', line: 'University of Moratuwa' },
  { id: 'contact', menu: 'Contact', word: 'What shall we build?', line: '', contact: true },
];

/* Addresses from earlier versions of the site */
export const MOVED = { origin: 'home', signal: 'networks', tower: 'networks', nation: 'networks', season: 'integration', bridge: 'integration', weight: 'table', city: 'table', human: 'table', mind: 'foundry', together: 'foundry', forge: 'foundry', bloom: 'arena', sight: 'research', dawn: 'contact', vision: 'contact', emblem: 'home', within: 'home', time: 'journey', spark: 'journey', clarity: 'home', road: 'journey' };
