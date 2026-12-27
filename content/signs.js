/* Pictures in place of paragraphs. Every name before a colon is a drawing in src/glyphs.js. */

/* One sign and one plain name for every piece of work */
export const SIGN = {
  'enterprise-context-platform': ['graph', 'Agent memory'], 'ai-native-sdlc': ['dna', 'AI-native delivery'], 'llm-gateway': ['gate', 'LLM gateway'], 'next-gen-cicd': ['infinity', 'Next-gen CI/CD'],
  'agentic-finops': ['scale', 'Agentic FinOps'], 'agentic-deployment': ['wheel', 'Agentic Kubernetes'], 'ai-sre': ['lens', 'AI SRE'],
  'token-economy': ['glass', 'Token economy'], 'billing-threat-models': ['maze', 'Threat models'], 'agent-benchmarking': ['peak', 'Agent benchmarks'],
  'ai-fluency': ['flame', 'AI fluency'], 'tiny-teams': ['people', 'Tiny teams'],
  'trcsl-imei': ['finger', 'National IMEI'], 'telco-solutions-portfolio': ['sprout', 'Telco solutions'], 'rag-knowledge': ['book', 'RAG knowledge'],
  'ipmpls-5g': ['path', '5G transport'], 'network-test-measurement': ['pulse', 'Testing'], 'sdwan-ucpe': ['weave', 'SD-WAN'], 'sase-strategy': ['shield', 'SASE security'], 'cloud-native-core': ['rain', 'Cloud native core'], 'network-orchestration': ['wand', 'Orchestration'], 'gpon-programme': ['house', 'Home fibre'],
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
