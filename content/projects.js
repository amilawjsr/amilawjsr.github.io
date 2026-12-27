/* Curated GitHub projects. Any other original repository in github-repos.json is listed automatically. */
const live = (repo) => `https://amilawjsr.github.io/${repo}/`;

export const CONTEXT_LAYER = {
  repo: 'context-layer', title: 'Context Layer',
  text: 'A personal knowledge server for AI coding tools. It watches my repositories, writes short notes about what changed, proposes them as pull requests and serves the result over MCP. It is designed to run on free tiers.',
  stack: 'TypeScript, Cloudflare Workers, Supabase, pgvector, Gemini, MCP',
};

export const APPS = [
  { repo: 'lkeconomy', title: 'LKEconomy', live: live('lkeconomy'),
    text: 'The economy of Sri Lanka as an illustrated town. Each place begins with one simple idea, then shows what happened and how the neighbours did. In English, Sinhala and Tamil.',
    stack: 'JavaScript, SVG, three languages' },
  { repo: 'musica', title: 'MUSICA', live: live('musica'),
    text: 'Turn a song into a finished music video. It finds the tempo, key and best moments, offers 572 looks and renders the video in your browser. Nothing is uploaded.',
    stack: 'JavaScript, Web Audio, Canvas' },
  { repo: 'lk-tax-calculator', title: 'LK Tax', live: live('lk-tax-calculator'),
    text: 'See where a Sri Lankan salary goes, dot by dot: tax, EPF and ETF, what a raise is worth and what Budget 2027 would change.',
    stack: 'TypeScript, Next.js' },
  { repo: 'mcp-a2a-mastery', title: 'MCP & A2A Mastery', live: live('mcp-a2a-mastery'),
    text: 'Learn how AI agents reach tools and each other by walking through a harbour: 14 places, 125 ideas, works offline. Unofficial.',
    stack: 'JavaScript, no framework' },
];

export const LEARNING = {
  title: 'Five ways to learn Autonomous Networks',
  text: 'The TM Forum specifications are long and abstract. I built the same subject five times, each around a different way of remembering. Unofficial study guides, free to use.',
  items: [
    { repo: 'autonomous-networks-atlas', title: 'Atlas', live: live('autonomous-networks-atlas'), text: 'One town, sixteen places, 229 ideas, each with a small animated story. Works offline.' },
    { repo: 'autonomous-networks', title: 'Autonomous Nexus', live: live('autonomous-networks'), text: 'Eight 3D realms to explore, from Level 0 to Level 5.' },
    { repo: 'an-visual-atlas', title: 'Visual Atlas', live: live('an-visual-atlas'), text: 'Ten stages, ten interactive labs and a three day memory palace.' },
    { repo: 'autonomous-quiz-arena', title: 'QuizAN', live: live('autonomous-quiz-arena'), text: 'Timed duels against AI rivals, or no clock at all, with a diagram for every answer.' },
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
