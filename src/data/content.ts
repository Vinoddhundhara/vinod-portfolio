/** Every fact on the site lives here. Sources: the resume, the brief, and the CareLoop repository. */
export const person = {
  name: 'Vinod Dhundhara',
  role: 'Full Stack Developer',
  tagline: 'Building Digital Experiences Through Code, Creativity & Technology.',
  email: 'vinoddhundhara77@gmail.com',
  place: 'Sirsa, Haryana, India',
}

export const links = [
  { id: 'github', label: 'GitHub', handle: 'Vinoddhundhara', href: 'https://github.com/Vinoddhundhara' },
  { id: 'linkedin', label: 'LinkedIn', handle: 'vinod-392073204', href: 'https://linkedin.com/in/vinod-392073204' },
  { id: 'leetcode', label: 'LeetCode', handle: 'vinod_dhundhara', href: 'https://leetcode.com/u/vinod_dhundhara' },
] as const

export const about = [
  {
    title: 'I build both sides of the screen.',
    body: 'I’m Vinod Dhundhara, a full stack developer from Sirsa, Haryana. I’ve spent over a year building and deploying production web apps with MongoDB, Express, React and Node.',
    facts: [
      ['Now', 'Full Stack Developer, Evnevo Technologies'],
      ['Studied', 'B.Tech in Computer Science, UIET Kurukshetra University'],
    ],
  },
  {
    title: 'Logic comes before polish.',
    body: 'If the data is wrong, a beautiful interface only hides it. I start with secure REST APIs, JWT authentication and server-side validation, then build the interface on top.',
    facts: [['In practice', '40+ secure REST APIs built with Node.js and Express']],
  },
  {
    title: 'Then ship it, often.',
    body: 'I put frontends on AWS S3 and CloudFront, and let CI/CD pipelines do the repetitive work. Small releases are easier to trust than big ones.',
    facts: [['In practice', 'Release time cut from about 30 minutes to about 5']],
  },
]

export type TechId = 'js' | 'react' | 'node' | 'ts' | 'mongo' | 'rest' | 'git' | 'frontend' | 'backend' | 'ai' | 'webapps' | 'deploy'
export const tech: { id: TechId; name: string; line: string; links: TechId[] }[] = [
  { id: 'js', name: 'JavaScript', line: 'The language under nearly everything here. ES6+ on both the client and the server.', links: ['ts', 'react', 'node'] },
  { id: 'react', name: 'React.js', line: 'My main tool for interfaces, from client production apps to the CareLoop portals.', links: ['js', 'frontend'] },
  { id: 'node', name: 'Node.js', line: 'Runs the servers behind my apps, usually with Express on top.', links: ['js', 'backend', 'rest'] },
  { id: 'ts', name: 'TypeScript', line: 'Typed JavaScript, used across the CareLoop frontend and backend.', links: ['js'] },
  { id: 'mongo', name: 'MongoDB', line: 'The database in my MERN work, including the healthcare appointment system.', links: ['backend'] },
  { id: 'rest', name: 'REST APIs', line: '40+ secure endpoints with JWT authentication and request validation.', links: ['node', 'backend', 'ai'] },
  { id: 'git', name: 'Git and GitHub', line: 'Version control, collaboration, and the trigger for every deployment.', links: ['deploy'] },
  { id: 'frontend', name: 'Frontend Development', line: 'React, Next.js, Tailwind CSS, HTML and CSS.', links: ['react', 'webapps'] },
  { id: 'backend', name: 'Backend Development', line: 'Node.js, Express, MongoDB and PostgreSQL behind secure APIs.', links: ['node', 'mongo', 'rest', 'webapps'] },
  { id: 'ai', name: 'AI Integrations', line: 'OpenAI and Claude APIs built into production features with prompt engineering.', links: ['rest'] },
  { id: 'webapps', name: 'Web Applications', line: 'Full products: features for 6+ client production apps serving 500+ users.', links: ['frontend', 'backend', 'deploy'] },
  { id: 'deploy', name: 'Application Deployment', line: 'AWS S3 and CloudFront, Vercel, Netlify, and CI/CD pipelines.', links: ['git', 'webapps'] },
]

export type Project = {
  id: string
  name: string
  kind: string
  short: string
  stack: string[]
  stackLabel?: string
  features: { title: string; body: string }[]
  links: { label: string; href: string }[]
}
export const projects: Project[] = [
  {
    id: 'easyboard',
    name: 'Easyboard',
    kind: 'Digital signage platform',
    short: 'Apps that turn Samsung and LG commercial screens into managed digital signage.',
    stack: ['Samsung Tizen', 'LG webOS'],
    stackLabel: 'Platforms',
    features: [
      { title: 'Two TV platforms', body: 'Applications for Samsung Tizen and LG webOS displays.' },
      { title: 'Content playback', body: 'Digital content and video playback, right on the screen.' },
      { title: 'Device management', body: 'Screens are integrated with the platform and managed from it.' },
      { title: 'Playlists and media', body: 'Media is organised into playlists that decide what plays.' },
    ],
    links: [],
  },
  {
    id: 'careloop',
    name: 'CareLoop',
    kind: 'Healthcare SaaS platform',
    short: 'One platform that runs many hospitals, each inside its own isolated workspace.',
    stack: ['React', 'TypeScript', 'Node.js', 'Express', 'PostgreSQL', 'Prisma', 'Socket.IO', 'Tailwind CSS'],
    features: [
      { title: 'Multi-tenant hospitals', body: 'Every hospital has its own workspace, and its data stays there.' },
      { title: 'Patient and doctor dashboards', body: 'Each side sees the appointments and records it needs.' },
      { title: 'Role-based access', body: 'Permissions follow the role, for hospital administration and staff alike.' },
      { title: 'Domain-based routing', body: 'The address a visitor arrives on decides which hospital they reach.' },
    ],
    links: [],
  },
  {
    id: 'healthcare',
    name: 'Smart Healthcare',
    kind: 'Appointment system',
    short: 'Patients book the right doctor, and no slot is ever given away twice.',
    stack: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'JWT', 'OpenAI API'],
    features: [
      { title: 'Three roles', body: 'Separate workflows for admins, doctors and patients.' },
      { title: 'Symptom to specialty', body: 'An AI feature suggests the right kind of doctor from what the patient describes.' },
      { title: 'Slot booking', body: 'Server-side validation blocks double bookings and invalid entries.' },
      { title: 'Secured APIs', body: 'JWT authentication sits in front of every role’s data.' },
    ],
    links: [
      { label: 'Live demo', href: 'https://book-bymedcare.netlify.app' },
      { label: 'GitHub', href: 'https://github.com/Vinoddhundhara/medcare' },
    ],
  },
  {
    id: 'ott',
    name: 'OTT Streaming',
    kind: 'Streaming platform',
    short: 'A platform for streaming video and exploring what to watch.',
    stack: ['Video streaming', 'Web application'],
    stackLabel: 'Focus',
    features: [
      { title: 'Video streaming', body: 'Playback sits at the centre of the platform.' },
      { title: 'Content experience', body: 'Titles are laid out to be browsed and explored.' },
    ],
    links: [],
  },
  {
    id: 'intentguard',
    name: 'IntentGuard',
    kind: 'AI code security auditor',
    short: 'Checks AI-generated code against what the business actually asked for.',
    stack: ['React.js', 'Node.js', 'Express.js', 'PostgreSQL', 'OpenAI API'],
    features: [
      { title: 'Intent extraction', body: 'Structured prompts parse the requirements and pull out what the developer meant.' },
      { title: 'Semantic analysis', body: 'The code is scanned for mismatches and vulnerabilities.' },
      { title: 'Trust Score', body: 'Findings add up to one score, each backed by evidence.' },
      { title: 'Risk engine', body: 'Every audit ends as PASS, REVIEW or BLOCK, with findings to act on.' },
    ],
    links: [],
  },
]

export const journey = [
  { year: '2020', title: 'Diploma, Computer Science', where: 'Govt. Polytechnic College', when: '2020 – 2023', points: ['Finished with a CGPA of 8.1.'] },
  { year: '2023', title: 'B.Tech, Computer Science', where: 'UIET, Kurukshetra University', when: '2023 – 2026', points: ['CGPA of 7.3.'] },
  {
    year: '2025', title: 'Full Stack Developer', where: 'Evnevo Technologies Pvt. Ltd.', when: 'December 2025 – present',
    points: ['Features for 6+ client production apps serving 500+ users.', '40+ secure REST APIs with JWT authentication.', 'OpenAI and Claude built into production features.', 'CI/CD that took releases from about 30 minutes to about 5.'],
  },
  { year: '200+', title: 'Problems solved', where: 'LeetCode and freeCodeCamp', when: 'Alongside all of it', points: ['Arrays, trees, graphs and dynamic programming.', 'freeCodeCamp certified in JavaScript Algorithms and Data Structures.'] },
]
