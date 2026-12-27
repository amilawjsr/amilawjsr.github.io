/* The places on the ring, in order. `word` and `line` are the only text a visitor must read.
   `items` are pieces of work: a case id from work.js or a repo from projects.js. What stands there is built in src/places.js under the same id. */
export const STATIONS = [
  { id: 'home', menu: 'Home', word: 'Amila Wijesooriya', line: 'I design how organizations put AI to work.', start: 'Explore the ring' },
  { id: 'networks', menu: 'Networks', word: 'Networks', line: 'Dialog Axiata, 2016 to 2022',
    items: ['ipmpls-5g', 'network-test-measurement', 'sdwan-ucpe', 'sase-strategy', 'cloud-native-core', 'network-orchestration', 'gpon-programme'] },
  { id: 'integration', menu: 'Integration', word: 'Systems, joined', line: 'Just In Time Technologies, 2022 to 2024',
    items: ['trcsl-imei', 'telco-solutions-portfolio', 'rag-knowledge'] },
  { id: 'table', menu: 'Food and scale', word: 'Field to table', line: 'Sysco LABS, 2024 to now. Software behind food.',
    items: ['agentic-finops', 'token-economy', 'next-gen-cicd', 'billing-threat-models', 'ai-fluency', 'tiny-teams'] },
  { id: 'foundry', menu: 'AI foundry', word: 'AI foundry', line: 'Sysco LABS, 2024 to now. Agents, context and platforms.',
    items: ['enterprise-context-platform', 'agentic-deployment', 'ai-sre', 'llm-gateway', 'ai-native-sdlc', 'agent-benchmarking'] },
  { id: 'arena', menu: 'Playground', word: 'Playground', line: 'Things I made. Go on, try one.',
    items: ['musica', 'lk-tax-calculator', 'mcp-a2a-mastery', 'autonomous-networks-atlas', 'autonomous-networks', 'an-visual-atlas', 'autonomous-quiz-arena', 'autonomous-networks-quiz-battle', 'context-layer'] },
  { id: 'research', menu: 'Research', word: 'Teaching cars to see', line: 'MSc research, University of Moratuwa', side: 19, near: 50 },
  { id: 'contact', menu: 'Contact', word: 'What shall we build?', line: '', contact: true },
];

/* Addresses from earlier versions of the site */
export const MOVED = { origin: 'home', signal: 'networks', tower: 'networks', nation: 'networks', season: 'integration', bridge: 'integration', weight: 'table', city: 'table', human: 'table', mind: 'foundry', together: 'foundry', forge: 'foundry', bloom: 'arena', sight: 'research', dawn: 'contact', vision: 'contact', emblem: 'home', within: 'home', time: 'home', spark: 'home', clarity: 'home', road: 'home' };
