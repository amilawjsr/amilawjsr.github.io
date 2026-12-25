/* Curated GitHub projects. Any other original repository in github-repos.json is listed automatically. */
const live = (repo) => `https://amilawjsr.github.io/${repo}/`;

export const CONTEXT_LAYER = {
  repo: 'context-layer', title: 'Context Layer',
  text: 'A personal knowledge server for AI coding tools. It watches my repositories, writes short notes about what changed, proposes them as pull requests and serves the result over MCP. It is designed to run on free tiers.',
  stack: 'TypeScript, Cloudflare Workers, Supabase, pgvector, Gemini, MCP',
  flow: [['GitHub activity'], ['Authoring agent'], ['Pull request to the knowledge repo'], ['Ingestion agent'], ['Graph', 'Vectors'], ['Claude Code', 'Cursor', 'VS Code']],
};

export const APPS = [
  { repo: 'musica', title: 'MUSICA', live: live('musica'),
    text: 'A music visualization studio. Drop in a song, connect its beat, pitch and vocals to visual elements, then export a video for social media. Everything runs on your own device.',
    stack: 'JavaScript, Web Audio, Canvas' },
  { repo: 'lk-tax-calculator', title: 'LK Tax Calculator', live: live('lk-tax-calculator'),
    text: 'Sri Lankan salary and income tax made visible. Compare current rules with the Budget 2027 proposal, EPF and ETF, and foreign income.',
    stack: 'TypeScript, Next.js' },
];

export const LEARNING = {
  title: 'Five ways to learn Autonomous Networks',
  text: 'The TM Forum specifications are long and abstract. I built the same subject five times, each around a different way of remembering. Unofficial study guides, free to use.',
  items: [
    { repo: 'autonomous-networks-atlas', title: 'Atlas', live: live('autonomous-networks-atlas'), text: 'Walk through one town, sixteen places and the whole story. Works offline.' },
    { repo: 'autonomous-networks', title: 'Autonomous Nexus', live: live('autonomous-networks'), text: 'A 3D world to explore, from Level 0 to Level 5.' },
    { repo: 'an-visual-atlas', title: 'Visual Atlas', live: live('an-visual-atlas'), text: 'Ten interactive labs and a three day memory palace.' },
    { repo: 'autonomous-quiz-arena', title: 'QuizAN', live: live('autonomous-quiz-arena'), text: 'Timed duels against AI rivals, with a diagram for every answer.' },
    { repo: 'autonomous-networks-quiz-battle', title: 'NetRush', live: live('autonomous-networks-quiz-battle'), text: 'A fast quiz battle with twelve modes and short lessons.' },
  ],
};

/* Plain descriptions for the source list. */
export const SOURCE_NOTES = {
  'knowledge-repo': 'The notes that Context Layer writes and maintains.',
  'homebrew-musica': 'Install MUSICA on macOS with Homebrew.',
  'scoop-musica': 'Install MUSICA on Windows with Scoop.',
  'lk-books': 'Early design for a Sri Lankan book marketplace.',
  'amilawjsr.github.io': 'The source of this site.',
};
