export const PROFILE = {
  name: 'Subash P',
  osName: 'SUBASH OS',
  osVersion: '1.0 (Sequoia-Inspired)',
  role: 'AI & Data Science Student | Aspiring Software Engineer | Full-Stack Developer',
  education: {
    degree: 'B.Tech Artificial Intelligence and Data Science',
    institution: 'Bannari Amman Institute of Technology (BIT)',
    expectedGraduation: '2029',
    cgpa: '8.86',
    cgpaNote: 'Latest known; verify before publishing',
  },
  bio: 'B.Tech Artificial Intelligence and Data Science student at Bannari Amman Institute of Technology (BIT), focused on building practical AI systems, civic-tech platforms, and full-stack web applications.',
  careerObjective:
    'To apply strong fundamentals in programming, full-stack web development, and AI systems to build reliable, user-centered software products.',
  links: {
    github: 'https://github.com/subashp2255-gif',
    linkedin: '[INSERT LINK]',
    email: '[INSERT EMAIL]',
    resume: '[INSERT RESUME URL]',
  },
} as const

export function isConfiguredValue(value: string): boolean {
  const trimmed = value.trim()
  return (
    trimmed.length > 0 &&
    !trimmed.startsWith('[INSERT') &&
    !trimmed.endsWith(']')
  )
}
