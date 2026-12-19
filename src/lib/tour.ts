import type { NormalizedPortfolio } from './assistant/knowledge'

export const TOUR_START_EVENT = 'pf-tour-start'
export const TOUR_CHIP = 'Portfolio tour'

export interface TourStep {
  id: string
  title: string
  description: string
  path: string
  target: string
}

export const TOUR_STEPS: TourStep[] = [
  {
    id: 'profile',
    title: 'Profile',
    description: 'This is the profile overview: Lay’s headline, location, availability, education summary, social links and quick stats.',
    path: '/',
    target: '[data-tour="profile"]',
  },
  {
    id: 'skills',
    title: 'Skills',
    description: 'The Skills page groups technical and professional skills by category, from frontend and backend to databases and tools.',
    path: '/skills',
    target: '[data-tour="page"]',
  },
  {
    id: 'projects',
    title: 'Projects',
    description: 'The Projects page shows selected work with category filters, project cards and full details for each project.',
    path: '/projects',
    target: '[data-tour="page"]',
  },
  {
    id: 'experience',
    title: 'Experience',
    description: 'The Experience page shows professional roles, internships and freelance work in a timeline.',
    path: '/experience',
    target: '[data-tour="page"]',
  },
  {
    id: 'extracurricular',
    title: 'Extracurriculars',
    description: 'The Extracurriculars page covers activities beyond code, including performance arts, public speaking and music.',
    path: '/extracurricular',
    target: '[data-tour="page"]',
  },
  {
    id: 'certificates',
    title: 'Certificates',
    description: 'The Certificates page lists technical qualifications and non-technical awards, with previews for each item.',
    path: '/certificates',
    target: '[data-tour="page"]',
  },
  {
    id: 'contact',
    title: 'Contact',
    description: 'The Contact page has direct contact links and a message form for opportunities and collaborations.',
    path: '/contact',
    target: '[data-tour="page"]',
  },
]

function shortText(text: string, max = 130): string {
  const clean = text.replace(/\s+/g, ' ').trim()
  return clean.length > max ? clean.slice(0, max - 1).trimEnd() + '…' : clean
}

export function buildTourDetails(stepId: string, p: NormalizedPortfolio): string[] {
  switch (stepId) {
    case 'profile': {
      const profile = p.profile
      const internships = p.experience.filter((e) => (e.type || '').toLowerCase().includes('intern')).length
      const details = [
        profile.headline,
        profile.location ? `Based in ${profile.location}` : '',
        profile.openToWork
          ? `Availability: ${profile.availability || 'Open to work'}${profile.availabilityDetails ? ` — ${profile.availabilityDetails}` : ''}`
          : '',
        ...p.education.slice(0, 2).map((e) =>
          [e.degree, e.field ? `(${e.field})` : '', e.institution ? `— ${e.institution}` : '', e.status ? `· ${e.status}` : '']
            .filter(Boolean)
            .join(' '),
        ),
        `${p.projects.length} projects · ${internships} internships · ${p.certificates.length} certificates`,
      ]
      return details.filter(Boolean)
    }
    case 'skills': {
      if (!p.skills.length) return ['No skills are listed yet.']
      const byCategory = new Map<string, string[]>()
      for (const skill of p.skills) {
        const list = byCategory.get(skill.category) ?? []
        list.push(skill.name)
        byCategory.set(skill.category, list)
      }
      return Array.from(byCategory.entries()).map(([category, names]) => `${category}: ${names.join(', ')}`)
    }
    case 'projects': {
      if (!p.projects.length) return ['No projects are listed yet.']
      return p.projects.map((proj) =>
        `${proj.title}${proj.category ? ` (${proj.category})` : ''} — ${shortText(proj.description || proj.overview, 140)}`,
      )
    }
    case 'experience': {
      if (!p.experience.length) return ['No experience entries are listed yet.']
      return p.experience.map((exp) => {
        const role = `${exp.title} at ${exp.company} (${exp.start} – ${exp.end || 'Present'})`
        const summary = exp.responsibilities?.[0] || exp.achievements?.[0] || ''
        return summary ? `${role} — ${shortText(summary, 110)}` : role
      })
    }
    case 'extracurricular': {
      if (!p.extracurriculars.length) return ['No extracurricular activities are listed yet.']
      return p.extracurriculars.map((ex) => `${ex.title} — ${shortText(ex.description, 120)}`)
    }
    case 'certificates': {
      if (!p.certificates.length) return ['No certificates are listed yet.']
      const technical = p.certificates.filter((c) => c.kind === 'technical')
      const other = p.certificates.filter((c) => c.kind !== 'technical')
      const details: string[] = []
      if (technical.length) {
        details.push(`Technical certificates (${technical.length}): ${technical.map((c) => c.title).join(', ')}`)
      }
      if (other.length) {
        details.push(`Awards / non-technical (${other.length}): ${other.map((c) => c.title).join(', ')}`)
      }
      return details
    }
    case 'contact': {
      const email = p.contactLinks?.email || p.profile.email || ''
      const linkedin = p.contactLinks?.linkedin || p.socialLinks.find((s) => s.id === 'linkedin')?.url || ''
      const github = p.contactLinks?.github || p.socialLinks.find((s) => s.id === 'github')?.url || ''
      return [
        email ? `Email: ${email}` : '',
        linkedin ? `LinkedIn: ${linkedin}` : '',
        github ? `GitHub: ${github}` : '',
        'The contact form asks for your name, email, subject and message.',
      ].filter(Boolean)
    }
    default:
      return []
  }
}
