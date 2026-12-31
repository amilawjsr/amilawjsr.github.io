export const SITE = {
  url: 'https://amilawjsr.github.io',
  name: 'Amila Wijesooriya',
  role: 'AI Architect',
  description:
    'Amila Wijesooriya is an AI Architect at Sysco LABS Sri Lanka, with roots in telecom networks and systems integration. A journey through skills and personal projects, made of light.',
  headline: 'I design how organizations put AI to work.',
  intro:
    'Ten years of listening to networks, clouds and now machines that reason. These pages hold what I have learned and what I make in my own time. Work done for employers stays with them.',
  email: 'amila.wijesooriya@outlook.com',
  linkedin: 'https://www.linkedin.com/in/amilawijesooriya/',
  github: 'https://github.com/amilawjsr',
  music: { file: '/assets/audio/aethelgard-loop.mp3', again: 140.5, // the second at which it begins again, under its own last echo
    title: 'Aethelgard: Dawn of Humanity' },
};

export const CAREER = [
  { period: '2024 to present', org: 'Sysco LABS Sri Lanka', role: 'AI Architect, Platform Engineering', },
  { period: '2022 to 2024', org: 'Just In Time Technologies', role: 'Consultant Architect, Telco, AI and Emerging Technologies', },
  { period: '2016 to 2022', org: 'Dialog Axiata PLC', role: 'Specialist (Senior Engineer), Network Strategy and Architecture', },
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
