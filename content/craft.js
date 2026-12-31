/* What years of work leave behind: chapters of a career and the crafts of each domain. They are shown, not explained:
   the sculptures and the flows in signs.js tell each one. `line` is a place and its years, `know` is a list of names that light up around the sculpture.
   Only skills belong here. Never describe an employer's or a client's projects, systems, vendors, numbers or results. */
export const CHAPTERS = [
  { id: 'engineer', line: 'University of Peradeniya, until 2016', know: 'Circuits, signals, electronics, power, machines' },
  { id: 'telecom', line: 'Dialog Axiata, 2016 to 2022', know: 'IP/MPLS, 5G transport, SD-WAN, NFV, zero trust, automation' },
  { id: 'integrator', line: 'Just In Time Technologies, 2022 to 2024', know: 'Solution design, APIs, identity, data quality, RAG, telecom' },
  { id: 'architect', line: 'Sysco LABS Sri Lanka, 2024 to now', know: 'Agents, context engineering, developer productivity, FinOps, governance, evaluation, platforms' },
  { id: 'breadth', line: 'Ten years', know: '' },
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
    { id: 'tools', know: 'AI coding tools, tool evaluation, developer productivity, developer experience, adoption, measurement' },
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
