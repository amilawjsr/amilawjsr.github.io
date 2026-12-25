export const SITE = {
  url: 'https://amilawjsr.github.io',
  name: 'Amila Wijesooriya',
  role: 'AI Architect',
  description:
    'Amila Wijesooriya is an AI Architect at Sysco LABS Sri Lanka, working on agentic systems, enterprise context platforms, AI governance and enterprise architecture.',
  headline: 'I design how organizations put AI to work.',
  intro:
    'AI Architect in Platform Engineering at Sysco LABS Sri Lanka. Ten years across carrier networks, cloud platforms and agentic AI.',
  email: 'amila.wijesooriya@outlook.com',
  linkedin: 'https://www.linkedin.com/in/amilawijesooriya/',
  github: 'https://github.com/amilawjsr',
  music: { file: '/assets/audio/aethelgard.mp3', title: 'Aethelgard: Dawn of Humanity' },
};

/* The five layers of the 3D model, top to bottom. `work` lists case ids from work.js. */
export const LAYERS = [
  { id: 'governance', name: 'Governance', title: 'Governance comes first',
    text: 'Who can act, what it costs and how we know it works. Identity, spend, threat models and adoption belong in the first design.',
    work: ['token-economy', 'billing-threat-models', 'ai-fluency'] },
  { id: 'agents', name: 'Agents', title: 'Agents with clear jobs',
    text: 'Small groups of agents, each with one job, the least access it needs and a trail that people can audit.',
    work: ['agentic-finops', 'agentic-deployment', 'ai-sre'] },
  { id: 'context', name: 'Context', title: 'Context they can trust',
    text: 'Agents make avoidable mistakes without good knowledge. Reviewed notes live in Git, and the graph and index can always be rebuilt.',
    work: ['enterprise-context-platform', 'rag-knowledge'] },
  { id: 'platform', name: 'Platform', title: 'A platform that holds',
    text: 'Kubernetes, GitOps and an LLM gateway, prepared for change that arrives at AI pace and not only at human pace.',
    work: ['next-gen-cicd', 'llm-gateway', 'ai-native-sdlc'] },
  { id: 'network', name: 'Network', title: 'The network beneath',
    text: 'Where I started. Eight years of transport, 5G and national systems taught me to design for failure and to test every claim.',
    work: ['ipmpls-5g', 'trcsl-imei', 'network-test-measurement'] },
];

export const CAREER = [
  { period: '2024 to present', org: 'Sysco LABS Sri Lanka', role: 'AI Architect, Platform Engineering',
    text: 'AI architecture and strategy for Cloud Platform Engineering: context platforms, agentic FinOps, AI SRE, next generation CI/CD and the AI Fluency programme.' },
  { period: '2022 to 2024', org: 'Just In Time Technologies', role: 'Consultant Architect, Telco, AI and Emerging Technologies',
    text: 'Built the telecom practice and presales function, led the winning response for the national IMEI system and founded the internal AI engineering team.' },
  { period: '2016 to 2022', org: 'Dialog Axiata PLC', role: 'Specialist (Senior Engineer), Network Strategy and Architecture',
    text: 'Transport strategy, GPON, segment routing, 5G core testing, enterprise SD-WAN and telco cloud for a national operator.' },
];

export const RESEARCH = {
  title: 'Mamba-YOLO: real-time object detection for autonomous driving',
  meta: 'MSc research in progress, University of Moratuwa',
  text: 'Can detectors built on selective state space models improve real-time detection, and how well do they generalize to roads they were never trained on? I train YOLO baselines and Mamba-YOLO on public driving datasets such as KITTI, then test them on unseen ones.',
};

export const CREDENTIALS = [
  { title: 'MSc in Data Science and Artificial Intelligence', place: 'University of Moratuwa', when: '2024 to 2027 (expected)' },
  { title: 'BSc Engineering (Hons), Electrical and Electronic Engineering', place: 'University of Peradeniya', when: '2016' },
  { title: 'Associate Member', place: 'Institution of Engineers Sri Lanka', when: 'Since 2017' },
  { title: 'HCIP, Huawei Certified Internetworking Professional', place: 'Hangzhou, China', when: '2019' },
  { title: 'Speaker and trainer, AI strategy for business leaders', place: 'Wisdom Training Academy', when: '2024' },
];

export const PRINCIPLES = [
  ['Start from first principles', 'Define the problem plainly before choosing any technology.'],
  ['Evidence before opinion', 'Proofs of concept, benchmarks and data come before recommendations.'],
  ['Count the total cost', 'Compare alternatives and commercial impact before choosing a vendor or tool.'],
  ['Keep decisions reversible', 'Hold one clear system of record and treat indexes and caches as rebuildable.'],
  ['Govern by design', 'Identity, permissions, audit trails and provenance belong in the first design.'],
  ['Simple beats heavy', 'As models improve, a few good tools and trusted context beat heavy scaffolding.'],
  ['Design for adoption', 'An architecture creates value only once people rely on it in daily work.'],
  ['Make it clear', 'Executives and engineers should both understand a diagram at a glance.'],
];
