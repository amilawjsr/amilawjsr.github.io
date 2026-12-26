/* The journey. `word` and `line` are the only text a visitor must read.
   `inside` holds the artworks of a world: a case id from work.js, a repo from projects.js, or a page of its own.
   The shapes themselves live in src/worlds.js and src/sculptures.js under the same ids. */
export const JOURNEY = [
  { id: 'origin', word: 'Amila Wijesooriya', line: 'Touch the dark.' },
  { id: 'signal', word: 'Signal', line: 'It began with carrying voices.',
    inside: [['ipmpls-5g', 'Arteries'], ['network-test-measurement', 'Listening'], ['sdwan-ucpe', 'Weave'], ['sase-strategy', 'Shelter'], ['cloud-native-core', 'Rain'], ['network-orchestration', 'Orchestra'], ['gpon-programme', 'Home']] },
  { id: 'season', word: 'Season', line: 'Let go, and something grows.',
    inside: [['trcsl-imei', 'Identity'], ['telco-solutions-portfolio', 'Seeds'], ['rag-knowledge', 'Pages']] },
  { id: 'mind', word: 'Mind', line: 'What is remembered can be trusted.',
    inside: [['enterprise-context-platform', 'Memory'], ['ai-native-sdlc', 'Genesis'], ['llm-gateway', 'Threshold'], ['next-gen-cicd', 'Current']] },
  { id: 'together', word: 'Together', line: 'Many small minds. One intention.',
    inside: [['agentic-finops', 'Balance'], ['agentic-deployment', 'Release'], ['ai-sre', 'Night watch']] },
  { id: 'weight', word: 'Weight', line: 'Every decision bends the lives around it.',
    inside: [['token-economy', 'Grain'], ['billing-threat-models', 'Labyrinth'], ['agent-benchmarking', 'Ascent']] },
  { id: 'bloom', word: 'Bloom', line: 'Made only for the joy of it.',
    inside: [['musica', 'Song'], ['lk-tax-calculator', 'Share'], ['mcp-a2a-mastery', 'Harbour'], ['autonomous-networks-atlas', 'Voyage'], ['autonomous-networks', 'Self'], ['an-visual-atlas', 'Eye'], ['autonomous-quiz-arena', 'Arena'], ['autonomous-networks-quiz-battle', 'Duel'], ['context-layer', 'Strata']] },
  { id: 'human', word: 'Human', line: 'Someone, hoping it works.',
    inside: [['ai-fluency', 'Spark'], ['tiny-teams', 'Fireside'], ['road', 'Road']] },
  { id: 'dawn', word: 'Dawn', line: 'What shall we build?', contact: true },
];
