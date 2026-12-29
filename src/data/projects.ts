import type { ProjectItem } from '../types/os'

export const PROJECTS: ProjectItem[] = [
  {
    id: 'jarvis',
    name: 'JARVIS',
    tagline: 'Personal AI Assistant with Multi-Modal Interaction',
    category: 'AI & Agents',
    summary:
      'A personal AI assistant supporting Voice Mode, Text Mode, and Text-to-Voice Mode. Designed with AI integration, speech recognition, text-to-speech, tool execution, memory, and desktop automation.',
    features: [
      'Voice Mode for real-time spoken interaction',
      'Text Mode for keyboard-driven conversations',
      'Text-to-Voice Mode for spoken assistant responses',
      'AI integration with speech recognition and text-to-speech',
      'Tool execution, memory, and desktop automation capabilities',
    ],
    techStack: ['Python', 'Pipecat'],
    architecture:
      'Built around Python and Pipecat pipelines connecting speech recognition, LLM provider integrations, text-to-speech synthesis, memory, and desktop tool execution.',
    githubUrl: 'https://github.com/subashp2255-gif',
  },
  {
    id: 'resolveloop',
    name: 'ResolveLoop',
    tagline: 'Agentic AI Civic Issue Resolution System',
    category: 'AI & Agents',
    summary:
      'An agentic AI civic issue resolution system focused on structured handling and resolution workflows for civic issues.',
    features: [
      'Agentic AI workflow for civic issue resolution',
    ],
    techStack: [],
    statusNote: 'Repository & detailed technical stack can be linked when published.',
    githubUrl: 'https://github.com/subashp2255-gif',
  },
  {
    id: 'connect',
    name: 'CoNnEcT',
    tagline: 'Mentorship Platform',
    category: 'Full-Stack Web',
    summary:
      'A mentorship platform built to connect mentors and mentees.',
    features: [
      'Mentorship platform concept and user experience',
    ],
    techStack: [],
    statusNote: 'Additional stack details and live deployment link can be added when published.',
    githubUrl: 'https://github.com/subashp2255-gif',
  },
  {
    id: 'hacktrack',
    name: 'HackTrack',
    tagline: 'Hackathon Discovery Platform',
    category: 'Full-Stack Web',
    summary:
      'A hackathon discovery platform designed to help builders find and track hackathons.',
    features: [
      'Hackathon discovery experience',
    ],
    techStack: [],
    statusNote: 'Additional stack details and live deployment link can be added when published.',
    githubUrl: 'https://github.com/subashp2255-gif',
  },
  {
    id: 'nagarakural',
    name: 'Nagarakural',
    tagline: 'Tamil Civic Issue Reporting Platform',
    category: 'Civic Tech',
    summary:
      'A Tamil civic issue reporting platform enabling citizens to report local civic issues.',
    features: [
      'Tamil civic issue reporting experience',
    ],
    techStack: [],
    statusNote: 'Additional stack details and live deployment link can be added when published.',
    githubUrl: 'https://github.com/subashp2255-gif',
  },
  {
    id: 'retinoscan',
    name: 'RETINOSCAN',
    tagline: 'Diabetic Retinopathy Screening Prototype',
    category: 'Healthcare Prototype',
    summary:
      'A diabetic retinopathy screening project prototype exploring automated screening workflows.',
    features: [
      'Diabetic retinopathy screening prototype workflow',
    ],
    techStack: ['Python'],
    isPrototype: true,
    statusNote:
      'Prototype / Demo only — not clinically validated and not intended for medical diagnosis.',
    githubUrl: 'https://github.com/subashp2255-gif',
  },
  {
    id: 'sri-bhagavathi-silvers',
    name: 'Sri Bhagavathi Silvers',
    tagline: 'Modern Jewellery Website & Backend',
    category: 'Full-Stack Web',
    summary:
      'A jewellery website built with Next.js, TypeScript, Tailwind CSS, Motion, FastAPI, and database-backed functionality.',
    features: [
      'Responsive storefront UI built with Next.js, TypeScript, and Tailwind CSS',
      'Interactive motion transitions using Motion',
      'FastAPI backend with database-backed functionality',
    ],
    techStack: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Motion', 'FastAPI'],
    architecture:
      'Next.js & TypeScript frontend styled with Tailwind CSS and Motion animations, connected to a FastAPI backend with database persistence.',
    githubUrl: 'https://github.com/subashp2255-gif',
  },
]
