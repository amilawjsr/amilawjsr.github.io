/* The nine worlds, in order. `word` and `line` are the only text a visitor must read.
   `sky` is the nebula: deep, body and light. `work` lists case ids from work.js. */
export const JOURNEY = [
  { id: 'origin', word: 'Amila Wijesooriya', line: 'AI Architect. Touch the dark to begin.', sky: ['#04061a', '#2440c4', '#c05a9e'] },
  { id: 'signal', word: 'Signal', line: 'It began with carrying voices across an island.', sky: ['#010812', '#0b4f8c', '#46c8e6'],
    label: 'Networks I shaped', work: ['ipmpls-5g', 'network-test-measurement', 'sdwan-ucpe', 'sase-strategy', 'cloud-native-core', 'network-orchestration', 'gpon-programme'] },
  { id: 'season', word: 'Season', line: 'Then I let go of what I knew, so something new could grow.', sky: ['#120604', '#8f3010', '#f0a040'],
    label: 'What grew', work: ['trcsl-imei', 'telco-solutions-portfolio', 'rag-knowledge'] },
  { id: 'mind', word: 'Mind', line: 'Scattered knowledge becomes a memory you can trust.', sky: ['#010e0d', '#08705c', '#6ff0c4'],
    label: 'Context and platforms', work: ['enterprise-context-platform', 'ai-native-sdlc', 'llm-gateway', 'next-gen-cicd'] },
  { id: 'together', word: 'Together', line: 'Many small minds. One intention.', sky: ['#010c14', '#127a56', '#4a9cff'],
    label: 'Agents at work', work: ['agentic-finops', 'agentic-deployment', 'ai-sre'] },
  { id: 'weight', word: 'Weight', line: 'Every decision bends the lives around it.', sky: ['#020102', '#4a1606', '#ff9a40'],
    label: 'Governance and cost', work: ['token-economy', 'billing-threat-models', 'agent-benchmarking'] },
  { id: 'bloom', word: 'Bloom', line: 'Some things I make only for the joy of it.', sky: ['#0d0418', '#7a2a90', '#ff86a8'],
    label: 'Things to play with', projects: true },
  { id: 'human', word: 'Human', line: 'Behind every system, someone hoping it works.', sky: ['#05070d', '#26385c', '#d79a68'],
    label: 'People and practice', work: ['ai-fluency', 'tiny-teams'], path: true },
  { id: 'dawn', word: 'Dawn', line: 'What shall we build?', sky: ['#050a1e', '#3450b4', '#ffb27a'],
    label: 'Say hello', contact: true },
];
