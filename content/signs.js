/* Pictures in place of paragraphs. Every name before a colon is a drawing in src/glyphs.js. */

/* One sign and one plain name for every piece of work */
export const SIGN = {
  'enterprise-context-platform': ['graph', 'Agent memory'], 'ai-native-sdlc': ['dna', 'AI-native delivery'], 'llm-gateway': ['gate', 'LLM gateway'], 'next-gen-cicd': ['infinity', 'Next-gen CI/CD'],
  'agentic-finops': ['scale', 'Agentic FinOps'], 'agentic-deployment': ['wheel', 'Agentic Kubernetes'], 'ai-sre': ['lens', 'AI SRE'],
  'token-economy': ['glass', 'Token economy'], 'billing-threat-models': ['maze', 'Threat models'], 'agent-benchmarking': ['peak', 'Agent benchmarks'],
  'ai-fluency': ['flame', 'AI fluency'], 'tiny-teams': ['people', 'Tiny teams'],
  'trcsl-imei': ['finger', 'National IMEI'], 'telco-solutions-portfolio': ['sprout', 'Telco solutions'], 'rag-knowledge': ['book', 'RAG knowledge'],
  'ipmpls-5g': ['path', '5G transport'], 'network-test-measurement': ['pulse', 'Network testing'], 'sdwan-ucpe': ['weave', 'SD-WAN'], 'sase-strategy': ['shield', 'SASE security'], 'cloud-native-core': ['rain', 'Cloud native core'], 'network-orchestration': ['wand', 'Orchestration'], 'gpon-programme': ['house', 'Home fibre'],
  musica: ['song', 'MUSICA'], 'lk-tax-calculator': ['pie', 'LK Tax'], 'mcp-a2a-mastery': ['crane', 'MCP & A2A'], 'autonomous-networks-atlas': ['town', 'AN Atlas'], 'autonomous-networks': ['rings', 'Nexus 3D'],
  'an-visual-atlas': ['eye', 'Visual Atlas'], 'autonomous-quiz-arena': ['arena', 'QuizAN'], 'autonomous-networks-quiz-battle': ['duel', 'NetRush'], 'context-layer': ['layers', 'Context Layer'],
};

/* How each thing works. The same shape as `flow` in work.js, one word at most per picture.  > means "then" */
export const HOW = {
  'enterprise-context-platform': 'code:Code + fork:Decisions + gear:Processes > leaf:Notes > check:Review > agent:Agent > graph:Graph + arrows:Vectors > plug:MCP + gate:REST + code:CLI',
  'agentic-finops': 'gauge:Capacity > line:Queue > scale:Rules + agent:Reasoning > fork:Decide > speech:Why',
  'ai-native-sdlc': 'people:People > flask:Trial + shield:Guard > layers:Context > dna:Delivery > pulse:Signal',
  'agentic-deployment': 'person:Ask > agent:Conductor > cube:Deploy + eye:Watch + lens:Diagnose > shield:Policy + check:Proof > wheel:Kubernetes > leaf:Trail',
  'next-gen-cicd': 'people:People + swarm:Agents > branch:Git > wheel:Cluster > sprout:Moments + cube:Sandboxes',
  'ai-sre': 'alarm:Alarm > arrows:Fragments > lens:Cause > gate:Gateway > spark:Answer',
  'llm-gateway': 'swarm:Agents > gate:Gateway > gauge:Limits + drum:Cache > chip:Models',
  'rag-knowledge': 'leaf:Pages > gear:Digest > arrows:Meaning > agent:Reason > spark:Answer',
  'token-economy': 'code:Coders + cube:Apps + cloud:SaaS > pulse:Usage + gate:Meter > coin:Ledger > people:Owners + scale:Worth',
  'billing-threat-models': 'coin:Cost + code:Agents > bars:Futures + bug:Threats > lock:Limits + shield:Borders > flag:Choice',
  'ai-fluency': 'path:Paths > flask:Labs + gear:Toil + flag:Champions > flame:Habit > pulse:Evidence',
  'agent-benchmarking': 'leaf:Rules + swarm:Agents > sprout:Start + cube:Build + bug:Fix > bars:Evidence > layers:Layers',
  'tiny-teams': 'layers:Ground > spark:Tools + wheel:Freedom > people:Team',
  'telco-solutions-portfolio': 'tower:Radio + path:Transport + chip:Core > gear:Systems + gate:APIs + speech:Voice > bridge:Design > globe:Operators + flag:Nation',
  'trcsl-imei': 'phone:Phones > finger:Identity + check:Approval > drum:Registry > tower:Networks',
  'network-test-measurement': 'leaf:Need > lens:Compare > layers:Layers + shield:Storm + tower:5G > check:Proven',
  'sdwan-ucpe': 'house:Branches > cube:One box > weave:Fabric > wand:Conduct',
  'sase-strategy': 'house:Offices + person:Anywhere > weave:Fabric > lock:Trust + shield:Shelter > globe:World + cloud:Cloud',
  'cloud-native-core': 'cube:Machines > chip:Vendor + cloud:Cloud > fork:Paths > rain:Native',
  'ipmpls-5g': 'tower:Cells > ring:Metro > path:Routes + weave:Fabric > spark:Edge + chip:Core',
  'network-orchestration': 'speech:Wish > wand:Conductor > agent:Control > tower:One + ring:Many + cloud:All',
  'gpon-programme': 'chip:Three + tower:Rival + cube:Worlds > flask:Lab > bars:Evidence > house:Home',
  'context-layer': 'code:Change > agent:Author > branch:Propose > agent:Digest > graph:Graph + arrows:Vectors > agent:Claude + wand:Cursor + code:VS Code',
};

/* What they can do. Threads run from the heart to each of these, and on to everything made with it */
export const CAN = [
  { id: 'agents', word: 'Agents', g: 'swarm', c: '#ff9ad5', of: ['agentic-finops', 'agentic-deployment', 'ai-sre', 'agent-benchmarking', 'mcp-a2a-mastery'] },
  { id: 'knowledge', word: 'Knowledge', g: 'graph', c: '#b59aff', of: ['enterprise-context-platform', 'rag-knowledge', 'context-layer', 'mcp-a2a-mastery'] },
  { id: 'platforms', word: 'Platforms', g: 'cloud', c: '#7fb0ff', of: ['next-gen-cicd', 'llm-gateway', 'ai-native-sdlc', 'agentic-deployment', 'cloud-native-core'] },
  { id: 'networks', word: 'Networks', g: 'tower', c: '#5fe0ff', of: ['ipmpls-5g', 'gpon-programme', 'sdwan-ucpe', 'cloud-native-core', 'network-orchestration', 'network-test-measurement', 'autonomous-networks-atlas'] },
  { id: 'trust', word: 'Trust', g: 'shield', c: '#6cf0b4', of: ['trcsl-imei', 'sase-strategy', 'billing-threat-models', 'agent-benchmarking'] },
  { id: 'value', word: 'Value', g: 'scale', c: '#ffe07a', of: ['token-economy', 'agentic-finops', 'telco-solutions-portfolio', 'billing-threat-models', 'lk-tax-calculator'] },
  { id: 'people', word: 'People', g: 'people', c: '#ffb46a', of: ['ai-fluency', 'tiny-teams', 'ai-native-sdlc'] },
  { id: 'craft', word: 'Craft', g: 'spark', c: '#ff8a7a', of: ['musica', 'lk-tax-calculator', 'mcp-a2a-mastery', 'autonomous-networks-atlas', 'autonomous-networks', 'an-visual-atlas', 'autonomous-quiz-arena', 'autonomous-networks-quiz-battle', 'context-layer'] },
];

/* A life as light: one thread, then many. `grew` is what was made in those years, `then` marks a second scene of the same years */
export const TIME = [
  { id: 'spark', word: 'Spark', line: '2016, University of Peradeniya', g: 'spark', c: '#9fc4ff' },
  { id: 'tower', word: 'Networks', line: '2016 to 2022, Dialog Axiata', g: 'tower', c: '#5fd4ff', grew: ['ipmpls-5g', 'network-test-measurement', 'sdwan-ucpe', 'sase-strategy', 'cloud-native-core', 'network-orchestration', 'gpon-programme'] },
  { id: 'nation', word: 'One island', line: '2016 to 2022, Dialog Axiata', then: 'tower' },
  { id: 'bridge', word: 'In tune', line: '2022 to 2024, Just In Time Technologies', g: 'plug', c: '#ffb060', grew: ['trcsl-imei', 'telco-solutions-portfolio', 'rag-knowledge'] },
  { id: 'city', word: 'Field to table', line: '2024 to now, Sysco LABS', g: 'swarm', c: '#74f0c0', grew: ['enterprise-context-platform', 'agentic-finops', 'agentic-deployment', 'ai-sre', 'llm-gateway', 'next-gen-cicd', 'ai-native-sdlc', 'token-economy', 'billing-threat-models', 'agent-benchmarking', 'ai-fluency', 'tiny-teams'] },
  { id: 'forge', word: 'Minds at work', line: '2024 to now, Sysco LABS', then: 'city' },
  { id: 'sight', word: 'Sight', line: 'Now, MSc at University of Moratuwa', g: 'eye', c: '#c7a4ff' },
  { id: 'clarity', word: 'Clarity', line: 'How I think', g: 'lens', c: '#e8eeff' },
  { id: 'vision', word: 'Together', line: 'What I hope for', g: 'globe', c: '#ffd48a' },
  { id: 'emblem', word: 'One spark, one string', line: 'Amila Wijesooriya', then: 'vision' },
];
