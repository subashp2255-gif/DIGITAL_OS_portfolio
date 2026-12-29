export interface ArchNode {
  id: string
  label: string
  role: string
  layer: 'Input / UI' | 'Core Pipeline' | 'AI / Logic' | 'Data / Output'
  tech?: string
  description: string
  x: number
  y: number
}

export interface ArchEdge {
  from: string
  to: string
  label?: string
}

export interface ProjectArchitecture {
  projectId: string
  projectName: string
  verifiedDetailLevel: 'Detailed' | 'High-Level Overview'
  summary: string
  nodes: ArchNode[]
  edges: ArchEdge[]
}

export const ARCHITECTURES: ProjectArchitecture[] = [
  {
    projectId: 'jarvis',
    projectName: 'JARVIS',
    verifiedDetailLevel: 'Detailed',
    summary:
      'Personal AI assistant supporting Voice Mode, Text Mode, and Text-to-Voice Mode using Python and Pipecat pipelines.',
    nodes: [
      {
        id: 'input',
        label: 'Voice / Text Input',
        role: 'Multi-Modal Entry',
        layer: 'Input / UI',
        tech: 'Voice Mode · Text Mode',
        description: 'Accepts spoken audio streams or keyboard text input depending on active interaction mode.',
        x: 40,
        y: 120,
      },
      {
        id: 'stt',
        label: 'Speech Recognition',
        role: 'Audio-to-Text',
        layer: 'Core Pipeline',
        tech: 'Pipecat STT',
        description: 'Transcribes user speech into structured text for downstream AI processing.',
        x: 240,
        y: 50,
      },
      {
        id: 'pipecat',
        label: 'Pipecat Orchestrator',
        role: 'Python Pipeline',
        layer: 'Core Pipeline',
        tech: 'Python · Pipecat',
        description: 'Coordinates real-time streaming between speech recognition, LLM inference, memory, tools, and TTS.',
        x: 240,
        y: 195,
      },
      {
        id: 'llm',
        label: 'AI / LLM Integration',
        role: 'Reasoning & Response',
        layer: 'AI / Logic',
        tech: 'Configured Provider',
        description: 'Generates contextual responses and decides when to invoke tools or desktop automation.',
        x: 470,
        y: 50,
      },
      {
        id: 'tools',
        label: 'Tools & Desktop Auto',
        role: 'Action Execution',
        layer: 'AI / Logic',
        tech: 'Python Automation',
        description: 'Executes tool calls, memory lookups, and desktop automation tasks.',
        x: 470,
        y: 195,
      },
      {
        id: 'memory',
        label: 'Memory Store',
        role: 'Context Retention',
        layer: 'Data / Output',
        description: 'Maintains conversation context and assistant memory across interactions.',
        x: 470,
        y: 325,
      },
      {
        id: 'tts',
        label: 'Text-to-Speech Output',
        role: 'Voice & Text Reply',
        layer: 'Data / Output',
        tech: 'Text-to-Voice Mode',
        description: 'Synthesizes spoken audio responses or returns text output to the user.',
        x: 700,
        y: 120,
      },
    ],
    edges: [
      { from: 'input', to: 'stt', label: 'Audio' },
      { from: 'input', to: 'pipecat', label: 'Text' },
      { from: 'stt', to: 'pipecat', label: 'Transcript' },
      { from: 'pipecat', to: 'llm', label: 'Prompt' },
      { from: 'pipecat', to: 'tools', label: 'Tool Call' },
      { from: 'pipecat', to: 'memory', label: 'Context' },
      { from: 'llm', to: 'tts', label: 'Reply' },
      { from: 'tools', to: 'tts', label: 'Result' },
    ],
  },
  {
    projectId: 'sri-bhagavathi-silvers',
    projectName: 'Sri Bhagavathi Silvers',
    verifiedDetailLevel: 'Detailed',
    summary:
      'Jewellery website built with Next.js, TypeScript, Tailwind CSS, Motion, FastAPI, and database-backed functionality.',
    nodes: [
      {
        id: 'ui',
        label: 'Next.js Storefront',
        role: 'Frontend Application',
        layer: 'Input / UI',
        tech: 'Next.js · TypeScript',
        description: 'Server-rendered and client-interactive jewellery storefront pages.',
        x: 60,
        y: 140,
      },
      {
        id: 'style',
        label: 'Tailwind CSS & Motion',
        role: 'UI & Animation Layer',
        layer: 'Core Pipeline',
        tech: 'Tailwind CSS · Motion',
        description: 'Responsive styling and smooth motion transitions across product views.',
        x: 280,
        y: 140,
      },
      {
        id: 'api',
        label: 'FastAPI Backend',
        role: 'REST API Service',
        layer: 'AI / Logic',
        tech: 'FastAPI · Python',
        description: 'Handles application endpoints, business logic, and data validation.',
        x: 500,
        y: 140,
      },
      {
        id: 'db',
        label: 'Database Layer',
        role: 'Persistent Storage',
        layer: 'Data / Output',
        tech: 'Database-Backed',
        description: 'Stores structured application and product records.',
        x: 710,
        y: 140,
      },
    ],
    edges: [
      { from: 'ui', to: 'style', label: 'Renders' },
      { from: 'style', to: 'api', label: 'HTTP/JSON' },
      { from: 'api', to: 'db', label: 'Queries' },
    ],
  },
  {
    projectId: 'retinoscan',
    projectName: 'RETINOSCAN',
    verifiedDetailLevel: 'High-Level Overview',
    summary:
      'Diabetic retinopathy screening project prototype (Prototype/Demo only — not clinically validated).',
    nodes: [
      {
        id: 'img',
        label: 'Screening Input',
        role: 'Prototype Input',
        layer: 'Input / UI',
        description: 'Accepts sample retinal screening input for prototype demonstration.',
        x: 80,
        y: 140,
      },
      {
        id: 'py',
        label: 'Python Prototype Pipeline',
        role: 'Screening Logic',
        layer: 'AI / Logic',
        tech: 'Python',
        description: 'Processes prototype screening workflow.',
        x: 360,
        y: 140,
      },
      {
        id: 'out',
        label: 'Prototype Output',
        role: 'Demo Result',
        layer: 'Data / Output',
        description: 'Displays demonstration screening output (non-clinical).',
        x: 640,
        y: 140,
      },
    ],
    edges: [
      { from: 'img', to: 'py', label: 'Input' },
      { from: 'py', to: 'out', label: 'Demo Output' },
    ],
  },
  {
    projectId: 'resolveloop',
    projectName: 'ResolveLoop',
    verifiedDetailLevel: 'High-Level Overview',
    summary: 'Agentic AI civic issue resolution system (detailed internal stack not yet published).',
    nodes: [
      {
        id: 'report',
        label: 'Civic Issue Input',
        role: 'Citizen / System Entry',
        layer: 'Input / UI',
        description: 'Captures civic issue reports for resolution.',
        x: 100,
        y: 140,
      },
      {
        id: 'agent',
        label: 'Agentic Resolution Flow',
        role: 'AI Workflow',
        layer: 'AI / Logic',
        description: 'Structured agentic AI workflow for civic issue resolution.',
        x: 380,
        y: 140,
      },
      {
        id: 'res',
        label: 'Resolution Tracking',
        role: 'Status Output',
        layer: 'Data / Output',
        description: 'Tracks issue resolution state.',
        x: 660,
        y: 140,
      },
    ],
    edges: [
      { from: 'report', to: 'agent', label: 'Issue' },
      { from: 'agent', to: 'res', label: 'Workflow' },
    ],
  },
  {
    projectId: 'connect',
    projectName: 'CoNnEcT',
    verifiedDetailLevel: 'High-Level Overview',
    summary: 'Mentorship platform connecting mentors and mentees (detailed internal stack not yet published).',
    nodes: [
      {
        id: 'users',
        label: 'Mentors & Mentees',
        role: 'Platform Users',
        layer: 'Input / UI',
        description: 'Entry point for mentors and mentees.',
        x: 120,
        y: 140,
      },
      {
        id: 'platform',
        label: 'CoNnEcT Platform',
        role: 'Mentorship Flow',
        layer: 'Core Pipeline',
        description: 'Core mentorship connection experience.',
        x: 400,
        y: 140,
      },
      {
        id: 'match',
        label: 'Mentorship Sessions',
        role: 'Outcome',
        layer: 'Data / Output',
        description: 'Facilitates mentorship connections.',
        x: 660,
        y: 140,
      },
    ],
    edges: [
      { from: 'users', to: 'platform' },
      { from: 'platform', to: 'match' },
    ],
  },
  {
    projectId: 'hacktrack',
    projectName: 'HackTrack',
    verifiedDetailLevel: 'High-Level Overview',
    summary: 'Hackathon discovery platform for builders (detailed internal stack not yet published).',
    nodes: [
      {
        id: 'builder',
        label: 'Builder / Explorer',
        role: 'User Interface',
        layer: 'Input / UI',
        description: 'Builders browsing upcoming hackathons.',
        x: 120,
        y: 140,
      },
      {
        id: 'discover',
        label: 'Hackathon Discovery',
        role: 'Core Experience',
        layer: 'Core Pipeline',
        description: 'Helps builders discover and track hackathons.',
        x: 400,
        y: 140,
      },
      {
        id: 'track',
        label: 'Tracked Events',
        role: 'Output',
        layer: 'Data / Output',
        description: 'Organized hackathon discovery view.',
        x: 660,
        y: 140,
      },
    ],
    edges: [
      { from: 'builder', to: 'discover' },
      { from: 'discover', to: 'track' },
    ],
  },
  {
    projectId: 'nagarakural',
    projectName: 'Nagarakural',
    verifiedDetailLevel: 'High-Level Overview',
    summary: 'Tamil civic issue reporting platform (detailed internal stack not yet published).',
    nodes: [
      {
        id: 'citizen',
        label: 'Tamil Citizen Input',
        role: 'Reporting Interface',
        layer: 'Input / UI',
        description: 'Enables citizens to report local civic issues in Tamil.',
        x: 120,
        y: 140,
      },
      {
        id: 'core',
        label: 'Nagarakural Platform',
        role: 'Civic Reporting',
        layer: 'Core Pipeline',
        description: 'Processes civic issue submissions.',
        x: 400,
        y: 140,
      },
      {
        id: 'status',
        label: 'Reported Issues',
        role: 'Civic Record',
        layer: 'Data / Output',
        description: 'Structured civic issue records.',
        x: 660,
        y: 140,
      },
    ],
    edges: [
      { from: 'citizen', to: 'core' },
      { from: 'core', to: 'status' },
    ],
  },
]
