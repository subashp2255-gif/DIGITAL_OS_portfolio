import type { SkillCategory, SkillItem } from '../types/os'

export const SKILL_CATEGORIES: SkillCategory[] = [
  'Frontend',
  'Programming',
  'Backend',
  'Database',
  'AI/ML',
  'Tools',
]

export const SKILLS: SkillItem[] = [
  // Frontend
  {
    id: 'html',
    name: 'HTML',
    category: 'Frontend',
    description: 'Semantic markup and accessible document structure for web applications.',
    projectIds: ['sri-bhagavathi-silvers', 'connect', 'hacktrack', 'nagarakural'],
    verifiedSource: 'Core Skill',
  },
  {
    id: 'css',
    name: 'CSS',
    category: 'Frontend',
    description: 'Responsive layouts, visual styling, and modern UI polish.',
    projectIds: ['sri-bhagavathi-silvers', 'connect', 'hacktrack', 'nagarakural'],
    verifiedSource: 'Core Skill',
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    category: 'Frontend',
    description: 'Interactive client-side logic, DOM handling, and modern ES workflows.',
    projectIds: ['sri-bhagavathi-silvers', 'connect', 'hacktrack'],
    verifiedSource: 'Core Skill',
  },
  {
    id: 'react',
    name: 'React',
    category: 'Frontend',
    description: 'Component-driven user interfaces and state-managed web applications.',
    projectIds: ['sri-bhagavathi-silvers'],
    verifiedSource: 'Core Skill',
  },
  {
    id: 'nextjs',
    name: 'Next.js',
    category: 'Frontend',
    description: 'Full-featured React framework used for the Sri Bhagavathi Silvers website.',
    projectIds: ['sri-bhagavathi-silvers'],
    verifiedSource: 'Project Stack',
  },
  {
    id: 'typescript',
    name: 'TypeScript',
    category: 'Frontend',
    description: 'Strongly typed JavaScript used in Sri Bhagavathi Silvers.',
    projectIds: ['sri-bhagavathi-silvers'],
    verifiedSource: 'Project Stack',
  },
  {
    id: 'tailwind',
    name: 'Tailwind CSS',
    category: 'Frontend',
    description: 'Utility-first styling system used in Sri Bhagavathi Silvers.',
    projectIds: ['sri-bhagavathi-silvers'],
    verifiedSource: 'Project Stack',
  },
  {
    id: 'motion',
    name: 'Motion',
    category: 'Frontend',
    description: 'UI animation library used in Sri Bhagavathi Silvers.',
    projectIds: ['sri-bhagavathi-silvers'],
    verifiedSource: 'Project Stack',
  },

  // Programming
  {
    id: 'c',
    name: 'C',
    category: 'Programming',
    description: 'Core procedural programming, memory fundamentals, and problem solving.',
    projectIds: [],
    verifiedSource: 'Core Skill',
  },
  {
    id: 'python',
    name: 'Python',
    category: 'Programming',
    description: 'Primary language for AI systems, backend APIs, and automation.',
    projectIds: ['jarvis', 'retinoscan', 'sri-bhagavathi-silvers'],
    verifiedSource: 'Core Skill',
  },

  // Backend
  {
    id: 'fastapi',
    name: 'FastAPI',
    category: 'Backend',
    description: 'Python web framework powering the backend of Sri Bhagavathi Silvers.',
    projectIds: ['sri-bhagavathi-silvers'],
    verifiedSource: 'Project Stack',
  },

  // Database
  {
    id: 'mysql',
    name: 'MySQL',
    category: 'Database',
    description: 'Relational database querying, schema design, and structured persistence.',
    projectIds: ['sri-bhagavathi-silvers'],
    verifiedSource: 'Core Skill',
  },

  // AI/ML
  {
    id: 'pipecat',
    name: 'Pipecat',
    category: 'AI/ML',
    description: 'Voice and multi-modal AI pipeline framework used in JARVIS.',
    projectIds: ['jarvis'],
    verifiedSource: 'Project Stack',
  },
  {
    id: 'ai-ds-foundations',
    name: 'AI & Data Science Foundations',
    category: 'AI/ML',
    description:
      'Academic and project work in B.Tech AI & Data Science, including agentic workflows and screening prototypes.',
    projectIds: ['jarvis', 'resolveloop', 'retinoscan'],
    verifiedSource: 'Core Skill',
  },

  // Tools
  {
    id: 'git',
    name: 'Git',
    category: 'Tools',
    description: 'Version control, branching, and collaborative development workflows.',
    projectIds: ['jarvis', 'sri-bhagavathi-silvers'],
    verifiedSource: 'Core Skill',
  },
  {
    id: 'github',
    name: 'GitHub',
    category: 'Tools',
    description: 'Code hosting, repository management, and project collaboration.',
    projectIds: ['jarvis', 'sri-bhagavathi-silvers'],
    verifiedSource: 'Core Skill',
  },
  {
    id: 'vscode',
    name: 'VS Code',
    category: 'Tools',
    description: 'Primary code editor and debugging environment.',
    projectIds: ['jarvis', 'sri-bhagavathi-silvers'],
    verifiedSource: 'Core Skill',
  },
  {
    id: 'figma',
    name: 'Figma',
    category: 'Tools',
    description: 'Interface design, wireframing, and visual prototyping.',
    projectIds: ['sri-bhagavathi-silvers', 'connect', 'hacktrack'],
    verifiedSource: 'Core Skill',
  },
]
