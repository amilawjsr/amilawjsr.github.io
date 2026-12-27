/* The places of the journey, in order. `word` and `line` are the only text a visitor must read.
   `items` are chapters and crafts from craft.js or repositories from projects.js. What stands there is set in SCENE in src/world.js. */
import { CHAPTERS, CRAFTS } from './craft.js';
const ids = (list) => list.map((c) => c.id);
export const STATIONS = [
  { id: 'home', menu: 'Home', word: 'Amila Wijesooriya', line: 'I design how organizations put AI to work.', start: 'Begin the journey' },
  { id: 'journey', menu: 'Journey', word: 'The climb', line: 'From a first spark to machines that reason.', items: ids(CHAPTERS) },
  { id: 'networks', menu: 'Networks', word: 'Networks', line: 'The craft of carrying every voice.', items: ids(CRAFTS.networks) },
  { id: 'integration', menu: 'Integration', word: 'Systems, joined', line: 'The craft of helping strangers understand each other.', items: ids(CRAFTS.integration) },
  { id: 'table', menu: 'Food and scale', word: 'Field to table', line: 'The craft of software that must be ready before breakfast.', items: ids(CRAFTS.table) },
  { id: 'foundry', menu: 'AI', word: 'Minds, made', line: 'The craft of giving machines memory, purpose and limits.', items: ids(CRAFTS.foundry) },
  { id: 'arena', menu: 'My projects', word: 'Made by me', line: 'Made for the joy of it. Go on, try one.',
    items: ['musica', 'lkeconomy', 'lk-tax-calculator', 'mcp-a2a-mastery', 'context-layer', 'autonomous-networks-atlas', 'autonomous-networks', 'an-visual-atlas', 'autonomous-quiz-arena', 'autonomous-networks-quiz-battle'] },
  { id: 'research', menu: 'Research', word: 'Teaching cars to see', line: 'MSc research, University of Moratuwa' },
  { id: 'contact', menu: 'Contact', word: 'What shall we build?', line: '', contact: true },
];

/* Addresses from earlier versions of the site */
export const MOVED = { origin: 'home', signal: 'networks', tower: 'networks', nation: 'networks', season: 'integration', bridge: 'integration', weight: 'table', city: 'table', human: 'table', mind: 'foundry', together: 'foundry', forge: 'foundry', bloom: 'arena', sight: 'research', dawn: 'contact', vision: 'contact', emblem: 'home', within: 'home', time: 'journey', spark: 'journey', clarity: 'home', road: 'journey' };
