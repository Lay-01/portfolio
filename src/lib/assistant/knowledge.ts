// Builds the assistant knowledge base from the portfolio data that the site
// already loads. No database and no server calls are added.

import { FALLBACK } from '../../hooks/usePortfolio'
import type {
  PortfolioData, Profile, Education, Project, Skill, Experience,
  Certificate, Extracurricular, SocialLink, ContactLinks,
} from '../../hooks/usePortfolio'

export type KnowledgeType =
  | 'profile' | 'education' | 'project' | 'skill' | 'experience'
  | 'certificate' | 'extracurricular' | 'contact' | 'social'

export interface KnowledgeCard {
  id: string
  type: KnowledgeType
  title: string
  text: string
  keywords: string[]
}

export interface NormalizedPortfolio {
  profile: Profile
  education: Education[]
  projects: Project[]
  skills: Skill[]
  experience: Experience[]
  certificates: Certificate[]
  extracurriculars: Extracurricular[]
  socialLinks: SocialLink[]
  contactLinks: ContactLinks | null
}

export interface KnowledgeBase {
  data: NormalizedPortfolio
  cards: KnowledgeCard[]
  stats: {
    projects: number
    certificates: number
    internships: number
    skills: number
    extracurriculars: number
  }
}

export function normalizePortfolio(data: PortfolioData | null | undefined): NormalizedPortfolio {
  return {
    profile: data?.profile ?? FALLBACK.profile!,
    education: data?.education ?? FALLBACK.education ?? [],
    projects: data?.projects ?? FALLBACK.projects ?? [],
    skills: data?.skills ?? FALLBACK.skills ?? [],
    experience: data?.experience ?? FALLBACK.experience ?? [],
    certificates: data?.certificates ?? FALLBACK.certificates ?? [],
    extracurriculars: data?.extracurriculars ?? FALLBACK.extracurriculars ?? [],
    socialLinks: data?.socialLinks ?? FALLBACK.socialLinks ?? [],
    contactLinks: data?.contactLinks ?? FALLBACK.contactLinks ?? null,
  }
}

export function buildKnowledge(data: PortfolioData | null | undefined): KnowledgeBase {
  const p = normalizePortfolio(data)
  const cards: KnowledgeCard[] = []

  // Profile
  cards.push({
    id: 'profile',
    type: 'profile',
    title: p.profile.name,
    text: [
      p.profile.name,
      p.profile.handle,
      p.profile.headline,
      p.profile.intro,
      p.profile.location,
      p.profile.availability,
      p.profile.availabilityDetails,
    ].join(' '),
    keywords: ['profile', 'bio', 'intro', 'about'],
  })

  // Education
  for (const edu of p.education) {
    cards.push({
      id: `edu-${edu.id}`,
      type: 'education',
      title: edu.degree + (edu.field ? ` (${edu.field})` : ''),
      text: [
        edu.degree, edu.field, edu.institution, edu.location, edu.dates,
        edu.status, ...(edu.details ?? []),
      ].join(' '),
      keywords: ['education', 'study', 'degree'],
    })
  }

  // Projects
  for (const proj of p.projects) {
    cards.push({
      id: `proj-${proj.id}`,
      type: 'project',
      title: proj.title,
      text: [
        proj.title, proj.title, proj.category, proj.description, proj.overview,
        proj.problem, ...(proj.features ?? []), ...(proj.stack ?? []), proj.approach,
      ].join(' '),
      keywords: ['project', proj.category, ...(proj.stack ?? [])].filter(Boolean),
    })
  }

  // Skills (one card per skill so "do you know python" works)
  for (const skill of p.skills) {
    cards.push({
      id: `skill-${skill.id}`,
      type: 'skill',
      title: skill.name,
      text: [skill.name, skill.name, skill.category].join(' '),
      keywords: ['skill', skill.category].filter(Boolean),
    })
  }

  // Experience
  for (const exp of p.experience) {
    cards.push({
      id: `exp-${exp.id}`,
      type: 'experience',
      title: `${exp.title} · ${exp.company}`,
      text: [
        exp.title, exp.company, exp.type, exp.start, exp.end, exp.location,
        ...(exp.responsibilities ?? []), ...(exp.achievements ?? []),
        ...(exp.technologies ?? []),
      ].join(' '),
      keywords: ['experience', 'work', exp.company].filter(Boolean),
    })
  }

  // Certificates
  for (const cert of p.certificates) {
    const isTechnical = cert.kind === 'technical'
    cards.push({
      id: `cert-${cert.id}`,
      type: 'certificate',
      title: cert.title,
      text: [
        cert.title, isTechnical ? 'technical certificate certification' : 'non-technical award achievement',
        cert.issuer ?? '', cert.issueDate ?? '', cert.credentialId ?? '',
      ].join(' '),
      keywords: ['certificate', isTechnical ? 'technical' : 'award'],
    })
  }

  // Extracurriculars
  for (const ex of p.extracurriculars) {
    cards.push({
      id: `ex-${ex.id}`,
      type: 'extracurricular',
      title: ex.title,
      text: [
        ex.title, ex.description,
      ].join(' '),
      keywords: ['extracurricular', 'hobby', 'activity'],
    })
  }

  // Contact info
  const contactEmail = p.contactLinks?.email || p.profile.email || ''
  const linkedin = p.contactLinks?.linkedin || p.socialLinks.find((s) => s.id === 'linkedin')?.url || ''
  const github = p.contactLinks?.github || p.socialLinks.find((s) => s.id === 'github')?.url || ''
  cards.push({
    id: 'contact',
    type: 'contact',
    title: 'Contact',
    text: [contactEmail, linkedin, github, 'contact email mail reach hire message linkedin github'].join(' '),
    keywords: ['contact', 'email', 'hire'],
  })

  // Social links
  for (const social of p.socialLinks) {
    cards.push({
      id: `social-${social.id}`,
      type: 'social',
      title: social.name,
      text: [social.name, social.name, social.label, social.url, 'social link profile'].join(' '),
      keywords: ['social', social.id],
    })
  }

  return {
    data: p,
    cards,
    stats: {
      projects: p.projects.length,
      certificates: p.certificates.length,
      internships: p.experience.filter((e) => (e.type || '').toLowerCase().includes('intern')).length,
      skills: p.skills.length,
      extracurriculars: p.extracurriculars.length,
    },
  }
}
