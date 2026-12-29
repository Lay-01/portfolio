import { useEffect, useState } from 'react'

export interface Profile {
  name: string
  handle: string
  headline: string
  intro: string
  location: string
  email: string | null
  photo: string
  coverImage: string | null
  availability: string
  availabilityDetails: string
  openToWork: boolean
}

export interface Education {
  id: string
  degree: string
  field: string
  institution: string
  location: string
  dates: string
  status: string
  details: string[]
}

export interface Project {
  id: string
  title: string
  category: string
  description: string
  overview: string
  problem: string
  features: string[]
  stack: string[]
  approach: string
  image: string | null
  liveDemo: string | null
  sourceCode: string | null
}

export interface Skill {
  id: string
  name: string
  category: string
  icon: string
}

export interface Experience {
  id: string
  company: string
  logo: string | null
  title: string
  type: string
  start: string
  end: string
  location: string
  responsibilities: string[]
  achievements: string[]
  technologies: string[]
}

export type CertificateKind = 'technical' | 'non-technical'

export interface Certificate {
  id: string
  title: string
  kind: CertificateKind
  image: string | null
  issuer: string | null
  issueDate: string | null
  credentialId: string | null
  verifyUrl: string | null
}

export interface Extracurricular {
  id: string
  title: string
  description: string
  media: string | null
  mediaType: 'image' | 'icon'
  iconName: string | null
  link: string | null
}

export interface SocialLink {
  id: string
  name: string
  url: string
  label: string
}

export interface ContactLinks {
  email: string
  linkedin: string
  github: string
}

export interface Resume {
  url: string
}

export interface PortfolioData {
  profile: Profile | null
  education: Education[] | null
  projects: Project[] | null
  projectCategories: string[] | null
  skills: Skill[] | null
  skillCategories: string[] | null
  experience: Experience[] | null
  certificates: Certificate[] | null
  extracurriculars: Extracurricular[] | null
  socialLinks: SocialLink[] | null
  contactLinks: ContactLinks | null
  resume: Resume | null
}

export const FALLBACK: PortfolioData = {
  profile: {
    name: 'Lay Mankad',
    handle: '@laymankad',
    headline: 'MSc Computer Science (Full Stack Development) | Web Developer',
    intro: 'Web developer based in Bengaluru, Karnataka, India. I build responsive websites and full-stack web applications with JavaScript, React, Node.js, PHP, MySQL and Python. I take freelance and full-time work across India.',
    location: 'Bengaluru, Karnataka',
    email: 'laymankad02@gmail.com',
    photo: '/laymp.jpg',
    coverImage: null,
    availability: 'Open to Work',
    availabilityDetails: 'Full Stack · Frontend · Freelance',
    openToWork: true,
  },
  education: [
    { id: 'edu_1', degree: 'MSc Computer Science', field: 'Full Stack Development', institution: 'SRM University, Chennai', location: 'Chennai', dates: 'Present', status: 'Pursuing', details: ['Specializing in Full Stack Development'] },
    { id: 'edu_2', degree: 'Bachelor of Computer Applications (BCA)', field: '', institution: 'GLS University, Ahmedabad', location: 'Ahmedabad', dates: '', status: 'Completed', details: [] },
  ],
  projects: [
    { id: 'proj_1', title: 'Full-Stack Web Development', category: 'Web Applications', description: 'Building responsive, high-performance web interfaces and dynamic server scripting using HTML, CSS, JavaScript, PHP, and MySQL databases.', overview: 'Building responsive, high-performance web interfaces and dynamic server scripting using HTML, CSS, JavaScript, PHP, and MySQL databases.', problem: 'Need for scalable web applications with clean UI, robust functionality and real-world impact.', features: ['Responsive layouts with Flexbox and Grid', 'Dynamic server scripting with PHP', 'MySQL database integration', 'Cross-browser compatible interfaces'], stack: ['HTML5', 'CSS Grid', 'JavaScript', 'PHP', 'MySQL'], approach: 'Semantic HTML, responsive CSS, and JavaScript for interactive functionality.', image: null, liveDemo: null, sourceCode: null },
    { id: 'proj_2', title: 'Artificial Intelligence Solutions', category: 'AI & Automation', description: 'Exploring machine learning frameworks, Python automation scripts, object-oriented data structures, and advanced prompt engineering.', overview: 'Exploring machine learning frameworks, Python automation scripts, object-oriented data structures, and advanced prompt engineering.', problem: 'Automating repetitive tasks and exploring data-driven decision making with Python.', features: ['Python automation scripts', 'Data analysis workflows', 'Prompt engineering'], stack: ['Python', 'AI Systems', 'Data Analysis', 'GPT Models'], approach: 'Python scripting and object-oriented data structures for practical AI solutions.', image: null, liveDemo: null, sourceCode: null },
  ],
  projectCategories: ['All', 'Web Applications', 'AI & Automation'],
  skills: [
    { id: 'sk_1', name: 'HTML5', category: 'Frontend Development', icon: 'layout' },
    { id: 'sk_2', name: 'CSS3', category: 'Frontend Development', icon: 'palette' },
    { id: 'sk_3', name: 'JavaScript', category: 'Frontend Development', icon: 'braces' },
    { id: 'sk_4', name: 'Responsive Design', category: 'Frontend Development', icon: 'smartphone' },
    { id: 'sk_5', name: 'PHP', category: 'Backend Development', icon: 'server' },
    { id: 'sk_6', name: 'MySQL', category: 'Databases', icon: 'database' },
    { id: 'sk_7', name: 'Python', category: 'Programming Languages', icon: 'terminal' },
    { id: 'sk_8', name: 'Java', category: 'Programming Languages', icon: 'coffee' },
    { id: 'sk_9', name: 'Prompt Engineering', category: 'Professional Skills', icon: 'sparkles' },
    { id: 'sk_10', name: 'Canva Design', category: 'UI/UX and Design', icon: 'pen-tool' },
  ],
  skillCategories: ['Frontend Development', 'Backend Development', 'Databases', 'Programming Languages', 'Development Tools', 'UI/UX and Design', 'Professional Skills'],
  experience: [],
  certificates: [
    { id: 'cert_1', title: 'HTML Certificate', kind: 'technical', image: '/images/htmlcert.jpg.jpeg', issuer: null, issueDate: null, credentialId: null, verifyUrl: null },
    { id: 'cert_2', title: 'JavaScript Certificate', kind: 'technical', image: '/images/javascript.jpg.jpeg', issuer: null, issueDate: null, credentialId: null, verifyUrl: null },
    { id: 'cert_3', title: 'GPT Certificate', kind: 'technical', image: '/images/gpt.jpg.jpeg', issuer: null, issueDate: null, credentialId: null, verifyUrl: null },
    { id: 'cert_4', title: 'Prompt Engineering', kind: 'technical', image: '/images/prompt.jpg.jpeg', issuer: null, issueDate: null, credentialId: null, verifyUrl: null },
    { id: 'cert_5', title: 'Canva Design', kind: 'technical', image: '/images/canva.jpg.jpeg', issuer: null, issueDate: null, credentialId: null, verifyUrl: null },
    { id: 'cert_6', title: 'Swami Elocution Award', kind: 'non-technical', image: '/images/swamieloc.jfif', issuer: null, issueDate: null, credentialId: null, verifyUrl: null },
    { id: 'cert_7', title: 'Skit Performance Award', kind: 'non-technical', image: '/images/skity.jfif', issuer: null, issueDate: null, credentialId: null, verifyUrl: null },
    { id: 'cert_8', title: 'Poetry Award', kind: 'non-technical', image: '/images/poetry.jfif', issuer: null, issueDate: null, credentialId: null, verifyUrl: null },
    { id: 'cert_9', title: 'NIMCJ Award 1', kind: 'non-technical', image: '/images/nimcj1.jfif', issuer: null, issueDate: null, credentialId: null, verifyUrl: null },
    { id: 'cert_10', title: 'NIMCJ Award 2', kind: 'non-technical', image: '/images/nimcj2.jfif', issuer: null, issueDate: null, credentialId: null, verifyUrl: null },
    { id: 'cert_11', title: 'NCC Achievement', kind: 'non-technical', image: '/images/ncc.jfif', issuer: null, issueDate: null, credentialId: null, verifyUrl: null },
    { id: 'cert_12', title: 'Marginals Award', kind: 'non-technical', image: '/images/mrgls.jfif', issuer: null, issueDate: null, credentialId: null, verifyUrl: null },
    { id: 'cert_13', title: 'Monologue Award', kind: 'non-technical', image: '/images/monoy.jfif', issuer: null, issueDate: null, credentialId: null, verifyUrl: null },
    { id: 'cert_14', title: 'Mime Performance Award', kind: 'non-technical', image: '/images/mimey.jfif', issuer: null, issueDate: null, credentialId: null, verifyUrl: null },
    { id: 'cert_15', title: 'Leadership Award', kind: 'non-technical', image: '/images/lead.jfif', issuer: null, issueDate: null, credentialId: null, verifyUrl: null },
    { id: 'cert_16', title: 'Elocution Award', kind: 'non-technical', image: '/images/elocy.jfif', issuer: null, issueDate: null, credentialId: null, verifyUrl: null },
    { id: 'cert_17', title: 'Debate Shadow Award', kind: 'non-technical', image: '/images/debshad.jfif', issuer: null, issueDate: null, credentialId: null, verifyUrl: null },
    { id: 'cert_18', title: 'AU Debate Award', kind: 'non-technical', image: '/images/AUDebate.jfif', issuer: null, issueDate: null, credentialId: null, verifyUrl: null },
  ],
  extracurriculars: [
    { id: 'ex_1', title: 'Elocution', description: 'Confident public speaking with clear diction and persuasive delivery; regularly perform prepared speeches and extemporaneous talks that engage listeners.', media: '/images/elocution.jfif', mediaType: 'image', iconName: null, link: null },
    { id: 'ex_2', title: 'Debate', description: 'Skilled in research, quick rebuttals, and structured argument-building, with experience in competitive and friendly debate formats.', media: '/images/debate.jfif', mediaType: 'image', iconName: null, link: null },
    { id: 'ex_3', title: 'Theatre', description: 'Collaborative actor and stage contributor with practice in character work, stagecraft, and improvisation to bring stories to life.', media: '/images/theatre.jfif', mediaType: 'image', iconName: null, link: null },
    { id: 'ex_4', title: 'Guitar', description: 'Self-taught guitarist who enjoys composing, accompanying vocals, and exploring different musical styles.', media: null, mediaType: 'icon', iconName: 'guitar', link: null },
    { id: 'ex_5', title: 'Poetry Recitation', description: 'Expressive recitations that emphasize rhythm and emotional nuance to connect with audiences.', media: '/images/poetry.jfif', mediaType: 'image', iconName: null, link: null },
  ],
  socialLinks: [
    { id: 'linkedin', name: 'LinkedIn', url: 'https://www.linkedin.com/in/lay-mankad/', label: 'linkedin.com/in/lay-mankad' },
    { id: 'github', name: 'GitHub', url: 'https://github.com/laymankad', label: 'github.com/laymankad' },
    { id: 'echai', name: 'eChai', url: 'https://echai.ventures/founders/lay-mankad', label: 'echai.ventures/founders/lay-mankad' },
    { id: 'website', name: 'Website', url: 'https://thesocialdev.co.in/', label: 'Social dev' },
  ],
  contactLinks: { email: 'laymankad02@gmail.com', linkedin: 'https://www.linkedin.com/in/lay-mankad/', github: 'https://github.com/laymankad' },
  resume: { url: 'https://drive.google.com/file/d/1i-f2E86Y2Ysx-c6xyBC9mASkRnpljQ7q/view?usp=drivesdk' },
}

// Shared module-level cache: every component that calls usePortfolio()
// reuses one fetch instead of each firing its own request.
const CACHE_TTL = 15_000
let cachedData: PortfolioData | null = null
let cachedAt = 0
let inflight: Promise<PortfolioData> | null = null

function loadPortfolio(): Promise<PortfolioData> {
  if (cachedData && Date.now() - cachedAt < CACHE_TTL) {
    return Promise.resolve(cachedData)
  }
  if (!inflight) {
    inflight = fetch('/api/portfolio')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return res.json()
      })
      .then((json) => {
        const raw = json as Partial<PortfolioData>
        cachedData = {
          ...FALLBACK,
          ...raw,
          resume: raw.resume?.url ? raw.resume : FALLBACK.resume,
        }
        cachedAt = Date.now()
        return cachedData
      })
      .finally(() => {
        inflight = null
      })
  }
  return inflight
}

export function invalidatePortfolioCache() {
  cachedData = null
  cachedAt = 0
}

export function usePortfolio() {
  const [data, setData] = useState<PortfolioData | null>(cachedData)
  const [loading, setLoading] = useState(!cachedData)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    if (cachedData) {
      setData(cachedData)
      setLoading(false)
    }
    loadPortfolio()
      .then((json) => {
        if (!cancelled) {
          setData(json)
          setLoading(false)
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message || 'Failed to load')
          setLoading(false)
        }
      })
    return () => { cancelled = true }
  }, [])

  return { data, loading, error }
}

export function preloadPortfolio() {
  return loadPortfolio().catch(() => null)
}

export async function savePortfolio(key: string, value: unknown) {
  const token = localStorage.getItem('admin_token')
  const res = await fetch(`/api/admin/portfolio/${key}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(value),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.error || `HTTP ${res.status}`)
  }
  invalidatePortfolioCache()
}