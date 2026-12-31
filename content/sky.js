/* The sky of technologies: one constellation for each field, in the order they were learned. Names only.
   Each star is [name, the craft or project it leads to]. Like craft.js, this holds skills, never an employer's projects or systems. */
export const SKY = [
  { name: 'Foundations', when: 'until 2016', stars: [['Circuits', 'engineer'], ['Signals', 'engineer'], ['Electronics', 'engineer'], ['Power', 'engineer'], ['Machines', 'engineer']] },
  { name: 'Networks', when: '2016 to 2022', stars: [['IP/MPLS', 'transport'], ['Segment routing', 'transport'], ['SRv6', 'transport'], ['EVPN', 'transport'], ['5G transport', 'transport'], ['Timing', 'transport'], ['SD-WAN', 'fabric'], ['GPON', 'light'], ['Load testing', 'proof'], ['Edge computing', 'transport']] },
  { name: 'Cloud and automation', when: '2016 to 2022', stars: [['NFV', 'telco-cloud'], ['Containers', 'telco-cloud'], ['Kubernetes', 'telco-cloud'], ['Data centre SDN', 'telco-cloud'], ['Open fabrics', 'telco-cloud'], ['Intent', 'conductor'], ['Orchestration', 'conductor'], ['MEF LSO', 'conductor'], ['TM Forum', 'conductor']] },
  { name: 'Security', when: '2016 to now', stars: [['Zero trust', 'trust'], ['ZTNA', 'trust'], ['SASE', 'trust'], ['SSE', 'trust'], ['Digital identity', 'identity'], ['Privacy', 'identity'], ['STRIDE', 'threats'], ['Guardrails', 'threats']] },
  { name: 'Integration and data', when: '2022 to 2024', stars: [['APIs', 'events'], ['Events', 'events'], ['Queues', 'events'], ['Idempotency', 'events'], ['Data quality', 'identity'], ['Embeddings', 'recall'], ['Vector search', 'recall'], ['RAG', 'recall'], ['Citations', 'recall']] },
  { name: 'Economics and delivery', when: '2024 to now', stars: [['FinOps', 'finops'], ['Unit economics', 'worth'], ['Token economics', 'worth'], ['GitOps', 'flow'], ['CI/CD', 'flow'], ['Platform design', 'flow'], ['Developer experience', 'tools'], ['Coding tools', 'tools'], ['Observability', 'reliability'], ['SRE', 'reliability']] },
  { name: 'AI', when: '2024 to now', stars: [['Context engineering', 'context'], ['Knowledge graphs', 'context'], ['GraphRAG', 'context-atlas'], ['MCP', 'agents'], ['A2A', 'agents'], ['Multi-agent', 'agents'], ['Policy as code', 'agents'], ['Model routing', 'gateway'], ['Agent evaluation', 'evaluation'], ['AI governance', 'evolution']] },
  { name: 'Research', when: 'now', stars: [['Computer vision', 'research'], ['YOLO', 'research'], ['State space models', 'research'], ['Mamba', 'research'], ['Autonomous driving', 'research']] },
];

/* Where one field turned out to be another in disguise. Drawn as arcs over the globe once every star is lit */
export const TIES = [
  ['Signals', '5G transport'], ['Circuits', 'Edge computing'], ['Machines', 'Autonomous driving'], ['Timing', 'Events'], ['SD-WAN', 'Zero trust'], ['Segment routing', 'Intent'], ['Intent', 'Multi-agent'], ['Orchestration', 'Agent evaluation'],
  ['Kubernetes', 'GitOps'], ['Coding tools', 'Agent evaluation'], ['Containers', 'Platform design'], ['Digital identity', 'MCP'], ['STRIDE', 'Policy as code'], ['Guardrails', 'AI governance'], ['Queues', 'A2A'], ['APIs', 'MCP'], ['Vector search', 'Context engineering'], ['RAG', 'GraphRAG'],
  ['Unit economics', 'Model routing'], ['Load testing', 'SRE'], ['Embeddings', 'State space models'], ['Edge computing', 'Computer vision'], ['Data quality', 'Knowledge graphs'], ['Observability', 'TM Forum'], ['FinOps', 'NFV'],
];
