/* What years of work leave behind: chapters of a career and the crafts of each domain. They are shown, not explained:
   the sculptures and the flows in signs.js tell each one. `line` is a year at most, `know` appears only on the page in words.
   Only skills belong here. Never describe an employer's or a client's projects, systems, vendors, numbers or results. */
export const CHAPTERS = [
  { id: 'engineer', line: 'Until 2016', know: 'Electrical and electronic engineering, University of Peradeniya' },
  { id: 'telecom', line: '2016 to 2022', know: 'Network strategy and architecture, Dialog Axiata' },
  { id: 'integrator', line: '2022 to 2024', know: 'Solution architecture, Just In Time Technologies' },
  { id: 'architect', line: '2024 to now', know: 'AI and enterprise architecture, Sysco LABS Sri Lanka' },
  { id: 'breadth', know: 'Telecom, cloud, integration, security, economics, AI, people' },
];

export const CRAFTS = {
  networks: [
    { id: 'transport', know: 'IP/MPLS, segment routing, SRv6, EVPN, 5G transport, timing, edge computing' },
    { id: 'proof', know: 'Layer 2 to 7 testing, load, resilience, security testing, 5G core emulation' },
    { id: 'fabric', know: 'SD-WAN, virtual edge devices, overlays, service orchestration' },
    { id: 'trust', know: 'Zero trust, SASE, SSE, ZTNA, cloud-native protection' },
    { id: 'telco-cloud', know: 'NFV, containers, Kubernetes, disaggregated fabrics, data centre SDN' },
    { id: 'conductor', know: 'Intent, orchestration, autonomous networks, MEF LSO, IETF ACTN, TM Forum' },
    { id: 'light', know: 'GPON, optical access, interoperability, evaluation' },
  ],
  integration: [
    { id: 'listening', know: 'Requirements, solution architecture, option analysis, telecom business systems' },
    { id: 'events', know: 'APIs, events, queues, idempotency, contracts, legacy systems' },
    { id: 'identity', know: 'Digital identity, registries, data quality, audit, privacy' },
    { id: 'recall', know: 'RAG, embeddings, vector search, chunking, grounding, citations' },
  ],
  table: [
    { id: 'finops', know: 'FinOps, cloud economics, capacity thinking, explainable decisions' },
    { id: 'worth', know: 'Token economics, unit economics, usage metering, value measurement' },
    { id: 'flow', know: 'Platform engineering, GitOps, Kubernetes, CI/CD, sandboxes' },
    { id: 'threats', know: 'Threat modelling, STRIDE, trust boundaries, guardrails' },
    { id: 'fluency', know: 'Teaching, enablement, change leadership, public speaking' },
    { id: 'teams', know: 'Operating models, platform maturity, technology strategy' },
  ],
  foundry: [
    { id: 'context', know: 'Context engineering, knowledge graphs, vector search, provenance, MCP' },
    { id: 'agents', know: 'Multi-agent design, MCP, A2A, delegated identity, policy as code' },
    { id: 'reliability', know: 'SRE, observability, root cause analysis, AI for operations' },
    { id: 'gateway', know: 'Model routing, limits, caching, observability, governance' },
    { id: 'evolution', know: 'AI-native engineering, developer experience, governance, measurement' },
    { id: 'evaluation', know: 'Benchmarks, agent evaluation, rulesets, evidence' },
  ],
};
