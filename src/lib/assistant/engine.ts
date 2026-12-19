// Tiny retrieval engine: BM25-style keyword scoring + simple intent rules.
// Runs fully in the browser. No AI model, no API calls, no database.

import { CARD_TYPES, expandQuery, getContentTerms, normalizeText, stem, tokenize } from './nlp'
import type { KnowledgeBase, KnowledgeCard } from './knowledge'
import { TOUR_CHIP } from '../tour'

export interface ReplyAction {
  label: string
  to?: string
  href?: string
  tour?: boolean
}

export interface AssistantReply {
  text: string
  chips?: string[]
  actions?: ReplyAction[]
}

export interface AssistantEngine {
  answer: (query: string) => AssistantReply
}

export const WELCOME_MESSAGE =
  "Hi! I'm Lay's assistant. Ask me about projects, skills, education, experience, certificates, extracurriculars or contact details. Or click Portfolio tour for a guided walkthrough."

export const WELCOME_CHIPS = [TOUR_CHIP, 'Projects', 'Skills', 'Education', 'Experience', 'Contact']

const MORE_CHIPS = ['Projects', 'Skills', 'Contact']
const CHIP_LIST_LIMIT = 4

interface IndexedDoc {
  card: KnowledgeCard
  tf: Map<string, number>
  titleTerms: Set<string>
  len: number
}

const K1 = 1.2
const B = 0.75
const TYPE_SET = new Set<string>(CARD_TYPES)
const TYPE_PRIORITY = ['project', 'skill', 'education', 'experience', 'certificate', 'extracurricular', 'profile', 'contact', 'social']

function shortText(text: string, max = 150): string {
  const clean = text.replace(/\s+/g, ' ').trim()
  return clean.length > max ? clean.slice(0, max - 1).trimEnd() + '…' : clean
}

function bullets(lines: string[]): string {
  return lines.map((l) => `• ${l}`).join('\n')
}

export function createEngine(kb: KnowledgeBase): AssistantEngine {
  const { data, cards, stats } = kb

  // ---- Build the index once ----
  const docs: IndexedDoc[] = []
  const df = new Map<string, number>()
  let totalLen = 0

  for (const card of cards) {
    const tokens = tokenize(
      `${card.title} ${card.title} ${card.text} ${card.keywords.join(' ')} ${card.type} ${card.type}`
    )
    const tf = new Map<string, number>()
    for (const t of tokens) tf.set(t, (tf.get(t) ?? 0) + 1)
    for (const term of tf.keys()) df.set(term, (df.get(term) ?? 0) + 1)
    totalLen += tokens.length
    const titleTerms = new Set(tokenize(`${card.title} ${card.type}`))
    docs.push({ card, tf, titleTerms, len: tokens.length })
  }

  const vocabulary = new Set(df.keys())
  const avgdl = Math.max(1, totalLen / Math.max(1, docs.length))

  const idf = (term: string): number => {
    const n = df.get(term) ?? 0
    return Math.log(1 + (docs.length - n + 0.5) / (n + 0.5))
  }

  const scoreDoc = (doc: IndexedDoc, terms: string[]): number => {
    let score = 0
    for (const term of terms) {
      const f = doc.tf.get(term)
      if (!f) continue
      score += idf(term) * (f * (K1 + 1)) / (f + K1 * (1 - B + B * (doc.len / avgdl)))
      // Bonus when a subject word is in the card title (e.g. "python", "theatre").
      if (doc.titleTerms.has(term)) score += 1.5
    }
    return score
  }

  // ---- Answer builders ----
  const profile = data.profile

  const contactReply = (): AssistantReply => {
    const email = data.contactLinks?.email || profile.email || 'laymankad02@gmail.com'
    const linkedin = data.contactLinks?.linkedin || data.socialLinks.find((s) => s.id === 'linkedin')?.url || ''
    const github = data.contactLinks?.github || data.socialLinks.find((s) => s.id === 'github')?.url || ''
    const lines = [`You can reach Lay by email at ${email}.`]
    if (linkedin) lines.push(`LinkedIn: ${linkedin}`)
    if (github) lines.push(`GitHub: ${github}`)
    lines.push('You can also use the contact form on the site.')
    const actions: ReplyAction[] = [
      { label: 'Email', href: `mailto:${email}` },
      { label: 'Contact form', to: '/contact' },
    ]
    return { text: lines.join('\n'), chips: ['Availability', 'Projects', 'Skills'], actions }
  }

  const profileReply = (): AssistantReply => ({
    text: `${profile.name} — ${profile.headline}. ${profile.intro} Based in ${profile.location}.${profile.openToWork ? ` ${profile.availability}${profile.availabilityDetails ? ` (${profile.availabilityDetails})` : ''}.` : ''}`,
    chips: MORE_CHIPS,
    actions: [{ label: 'View profile', to: '/' }],
  })

  const projectReply = (card: KnowledgeCard): AssistantReply => {
    const id = card.id.replace(/^proj-/, '')
    const proj = data.projects.find((p) => p.id === id)
    if (!proj) return { text: card.text, chips: MORE_CHIPS }
    const lines = [`${proj.title} — ${proj.category}`, proj.description || proj.overview]
    if (proj.stack?.length) lines.push(`Stack: ${proj.stack.join(', ')}`)
    if (proj.features?.length) lines.push(bullets(proj.features.slice(0, 4)))
    if (proj.liveDemo) lines.push(`Live demo: ${proj.liveDemo}`)
    const actions: ReplyAction[] = [{ label: 'View projects', to: '/projects' }]
    if (proj.liveDemo) actions.unshift({ label: 'Open live demo', href: proj.liveDemo })
    return { text: lines.join('\n'), chips: ['All projects', 'Skills', 'Contact'], actions }
  }

  const skillReply = (card: KnowledgeCard): AssistantReply => {
    const id = card.id.replace(/^skill-/, '')
    const skill = data.skills.find((s) => s.id === id)
    if (!skill) return { text: card.text, chips: MORE_CHIPS }
    return {
      text: `Yes — ${skill.name} is one of Lay's skills, under ${skill.category}.`,
      chips: ['All skills', 'Projects', 'Contact'],
      actions: [{ label: 'View skills', to: '/skills' }],
    }
  }

  const educationReply = (card: KnowledgeCard): AssistantReply => {
    const id = card.id.replace(/^edu-/, '')
    const edu = data.education.find((e) => e.id === id)
    if (!edu) return { text: card.text, chips: MORE_CHIPS }
    const lines = [`${edu.degree}${edu.field ? ` (${edu.field})` : ''} — ${edu.institution}${edu.location ? `, ${edu.location}` : ''}.`]
    if (edu.status || edu.dates) lines.push(`Status: ${[edu.status, edu.dates].filter(Boolean).join(' · ')}`)
    if (edu.details?.length) lines.push(bullets(edu.details))
    return { text: lines.join('\n'), chips: ['Projects', 'Skills', 'Contact'], actions: [{ label: 'View profile', to: '/' }] }
  }

  const experienceReply = (card: KnowledgeCard): AssistantReply => {
    const id = card.id.replace(/^exp-/, '')
    const exp = data.experience.find((e) => e.id === id)
    if (!exp) return { text: card.text, chips: MORE_CHIPS }
    const lines = [
      `${exp.title} at ${exp.company}${exp.type ? ` (${exp.type})` : ''}`,
      `${exp.start} – ${exp.end || 'Present'}${exp.location ? ` · ${exp.location}` : ''}`,
    ]
    if (exp.responsibilities?.length) lines.push(bullets(exp.responsibilities.slice(0, 3)))
    return { text: lines.join('\n'), chips: MORE_CHIPS, actions: [{ label: 'View experience', to: '/experience' }] }
  }

  const certificateReply = (card: KnowledgeCard): AssistantReply => {
    const id = card.id.replace(/^cert-/, '')
    const cert = data.certificates.find((c) => c.id === id)
    if (!cert) return { text: card.text, chips: MORE_CHIPS }
    const lines = [`${cert.title} — ${cert.kind === 'technical' ? 'Technical certificate' : 'Non-technical award'}.`]
    if (cert.issuer) lines.push(`Issuer: ${cert.issuer}`)
    if (cert.issueDate) lines.push(`Issued: ${cert.issueDate}`)
    return {
      text: lines.join('\n'),
      chips: ['All certificates', 'Projects', 'Contact'],
      actions: [{ label: 'View certificates', to: '/certificates' }],
    }
  }

  const extracurricularReply = (card: KnowledgeCard): AssistantReply => {
    const id = card.id.replace(/^ex-/, '')
    const ex = data.extracurriculars.find((e) => e.id === id)
    if (!ex) return { text: card.text, chips: MORE_CHIPS }
    const actions: ReplyAction[] = [{ label: 'View extracurriculars', to: '/extracurricular' }]
    if (ex.link) actions.unshift({ label: 'Learn more', href: ex.link })
    return { text: `${ex.title}: ${ex.description}`, chips: ['All activities', 'Projects', 'Contact'], actions }
  }

  const socialReply = (card: KnowledgeCard): AssistantReply => {
    const id = card.id.replace(/^social-/, '')
    const social = data.socialLinks.find((s) => s.id === id)
    if (!social) return { text: card.text, chips: MORE_CHIPS }
    return {
      text: `${social.name}: ${social.url}`,
      chips: ['Contact', 'Projects'],
      actions: [{ label: `Open ${social.name}`, href: social.url }],
    }
  }

  const answerCard = (card: KnowledgeCard): AssistantReply => {
    switch (card.type) {
      case 'profile': return profileReply()
      case 'project': return projectReply(card)
      case 'skill': return skillReply(card)
      case 'education': return educationReply(card)
      case 'experience': return experienceReply(card)
      case 'certificate': return certificateReply(card)
      case 'extracurricular': return extracurricularReply(card)
      case 'contact': return contactReply()
      case 'social': return socialReply(card)
      default: return { text: card.text, chips: MORE_CHIPS }
    }
  }

  // ---- Topic list answers ----
  const projectListReply = (): AssistantReply => {
    if (!data.projects.length) return { text: 'No projects are listed yet.', chips: MORE_CHIPS }
    const lines = data.projects.map((p) => `${p.title} — ${p.category}: ${shortText(p.description, 110)}`)
    return {
      text: `Lay has ${data.projects.length} project${data.projects.length === 1 ? '' : 's'}:\n${bullets(lines)}`,
      chips: ['Skills', 'Contact', 'Experience'],
      actions: [{ label: 'View projects', to: '/projects' }],
    }
  }

  const skillListReply = (): AssistantReply => {
    if (!data.skills.length) return { text: 'No skills are listed yet.', chips: MORE_CHIPS }
    const byCategory = new Map<string, string[]>()
    for (const s of data.skills) {
      const list = byCategory.get(s.category) ?? []
      list.push(s.name)
      byCategory.set(s.category, list)
    }
    const lines: string[] = []
    byCategory.forEach((names, category) => lines.push(`${category}: ${names.join(', ')}`))
    return {
      text: `Lay has ${data.skills.length} skills:\n${bullets(lines)}`,
      chips: ['Projects', 'Education', 'Contact'],
      actions: [{ label: 'View skills', to: '/skills' }],
    }
  }

  const educationListReply = (): AssistantReply => {
    if (!data.education.length) return { text: 'No education details are listed yet.', chips: MORE_CHIPS }
    const lines = data.education.map((e) => {
      const parts = [e.degree, e.field, e.institution, e.status || e.dates].filter(Boolean)
      return parts.join(' · ')
    })
    return { text: `Education:\n${bullets(lines)}`, chips: ['Skills', 'Projects', 'Contact'], actions: [{ label: 'View profile', to: '/' }] }
  }

  const experienceListReply = (): AssistantReply => {
    if (!data.experience.length) {
      return {
        text: 'No experience entries are listed yet. You can reach Lay by email or the contact form for details.',
        chips: ['Contact', 'Projects', 'Education'],
        actions: [{ label: 'Contact form', to: '/contact' }],
      }
    }
    const lines = data.experience.map((e) => `${e.title} at ${e.company} (${e.start} – ${e.end || 'Present'})`)
    return { text: `Experience:\n${bullets(lines)}`, chips: MORE_CHIPS, actions: [{ label: 'View experience', to: '/experience' }] }
  }

  const certificateListReply = (): AssistantReply => {
    if (!data.certificates.length) return { text: 'No certificates are listed yet.', chips: MORE_CHIPS }
    const tech = data.certificates.filter((c) => c.kind === 'technical')
    const other = data.certificates.filter((c) => c.kind !== 'technical')
    const lines: string[] = []
    if (tech.length) lines.push(`Technical certificates (${tech.length}): ${tech.map((c) => c.title).join(', ')}`)
    if (other.length) lines.push(`Awards / non-technical (${other.length}): ${other.map((c) => c.title).join(', ')}`)
    return {
      text: `Lay has ${data.certificates.length} certificates and awards.\n${bullets(lines)}`,
      chips: ['Projects', 'Skills', 'Contact'],
      actions: [{ label: 'View certificates', to: '/certificates' }],
    }
  }

  const extracurricularListReply = (): AssistantReply => {
    if (!data.extracurriculars.length) return { text: 'No extracurricular activities are listed yet.', chips: MORE_CHIPS }
    const lines = data.extracurriculars.map((e) => `${e.title} — ${shortText(e.description, 90)}`)
    return {
      text: `Extracurricular activities:\n${bullets(lines)}`,
      chips: MORE_CHIPS,
      actions: [{ label: 'View extracurriculars', to: '/extracurricular' }],
    }
  }

  const listForType = (type: string): AssistantReply | null => {
    switch (type) {
      case 'project': return projectListReply()
      case 'skill': return skillListReply()
      case 'education': return educationListReply()
      case 'experience': return experienceListReply()
      case 'certificate': return certificateListReply()
      case 'extracurricular': return extracurricularListReply()
      case 'profile': return profileReply()
      case 'contact': return contactReply()
      default: return null
    }
  }

  const availabilityReply = (): AssistantReply => {
    if (!profile.openToWork) {
      return { text: `${profile.name} is not marked as open to work right now. You can still reach out by email.`, chips: ['Contact', 'Projects'], actions: [{ label: 'Contact form', to: '/contact' }] }
    }
    return {
      text: `${profile.name} is ${profile.availability || 'open to work'}${profile.availabilityDetails ? ` — ${profile.availabilityDetails}` : ''}. Reach out by email or the contact form.`,
      chips: ['Contact', 'Projects', 'Skills'],
      actions: [{ label: 'Email', href: `mailto:${data.contactLinks?.email || profile.email || 'laymankad02@gmail.com'}` }, { label: 'Contact form', to: '/contact' }],
    }
  }

  const resumeReply = (): AssistantReply => {
    const email = data.contactLinks?.email || profile.email || 'laymankad02@gmail.com'
    return {
      text: `There is no hosted résumé file yet. Email ${email} to request a copy.`,
      chips: ['Contact', 'Education', 'Experience'],
      actions: [{ label: 'Request by email', href: `mailto:${email}?subject=Resume%20Request` }, { label: 'Contact form', to: '/contact' }],
    }
  }

  const statsReply = (tokens: string[], raw: string): AssistantReply => {
    if (tokens.includes('project')) {
      return { text: `Lay has ${stats.projects} project${stats.projects === 1 ? '' : 's'} listed.`, chips: ['Projects', 'Skills', 'Contact'] }
    }
    if (tokens.includes('certificate')) {
      return { text: `Lay has ${stats.certificates} certificates and awards listed.`, chips: ['Certificates', 'Projects', 'Contact'] }
    }
    if (tokens.includes('experience')) {
      if (raw.includes('intern')) {
        return { text: `Lay has ${stats.internships} internship${stats.internships === 1 ? '' : 's'} listed.`, chips: ['Experience', 'Projects', 'Contact'] }
      }
      return { text: `Lay has ${data.experience.length} experience entr${data.experience.length === 1 ? 'y' : 'ies'} listed.`, chips: ['Experience', 'Projects', 'Contact'] }
    }
    if (tokens.includes('skill')) {
      return { text: `Lay has ${stats.skills} skills listed.`, chips: ['Skills', 'Projects', 'Contact'] }
    }
    if (tokens.includes('extracurricular')) {
      return { text: `Lay has ${stats.extracurriculars} extracurricular activities listed.`, chips: ['Extracurriculars', 'Projects', 'Contact'] }
    }
    return profileReply()
  }

  const tourReply = (): AssistantReply => ({
    text: "I can give you a guided tour of Lay's portfolio — profile, skills, projects, experience, extracurriculars, certificates and contact.",
    chips: ['Projects', 'Skills', 'Contact'],
    actions: [{ label: 'Start portfolio tour', tour: true }],
  })

  const fallbackReply = (): AssistantReply => ({
    text: "I couldn't find an answer for that. Try asking about projects, skills, education, experience, certificates, extracurriculars or contact details.",
    chips: ['Projects', 'Skills', 'Education', 'Experience', 'Contact', 'Certificates'],
  })

  // ---- Main entry ----
  function answer(query: string): AssistantReply {
    const raw = normalizeText(query)
    if (!raw) return fallbackReply()

    // Small talk (only when the query has no topic words).
    if (/^(hi+|hello+|hey+|yo+|good (morning|afternoon|evening)|namaste)\b/.test(raw)) {
      return { text: "Hello! I'm Lay's assistant. Ask me anything about Lay's projects, skills, education, experience, certificates, extracurriculars or contact details.", chips: WELCOME_CHIPS }
    }
    if (/^(thanks|thank you|thankyou|thx|ok thanks|great thanks)\b/.test(raw)) {
      return { text: "You're welcome! Ask me anything else about Lay.", chips: WELCOME_CHIPS }
    }

    // Portfolio tour
    if (/\b(tour|walkthrough|walk through|show me around|guided tour)\b/.test(raw)) {
      return tourReply()
    }

    const tokens = expandQuery(raw, vocabulary)
    const presentTypes = Array.from(new Set(tokens.filter((t) => TYPE_SET.has(t))))
    const contentTerms = getContentTerms(raw, vocabulary)

    // Stats question ("how many projects")
    if (/\b(how many|count|total|number of)\b/.test(raw)) {
      return statsReply(tokens, raw)
    }

    // Résumé request
    if (/\b(resume|cv|curriculum vitae)\b/.test(raw)) return resumeReply()

    // Availability
    if (/\b(available|availability|open to work|freelance|hiring|hire you|opportunit)\b/.test(raw)) {
      return availabilityReply()
    }

    // Contact (email, phone, LinkedIn, GitHub, hire, message)
    if (tokens.includes('contact') || /\b(email|e mail|phone|mobile|whatsapp|linkedin|github)\b/.test(raw)) {
      return contactReply()
    }

    // A specific card may match the subject words (e.g. "python", "AI project").
    if (presentTypes.length > 0) {
      // Look only inside the asked topic, then pick a clear winner.
      const candidates = contentTerms.length
        ? docs
            .filter((d) => presentTypes.includes(d.card.type))
            .map((doc) => ({ doc, contentScore: scoreDoc(doc, contentTerms) }))
            .filter((c) => c.contentScore > 0)
            .sort((a, b) => b.contentScore - a.contentScore)
        : []
      const top = candidates[0]
      const second = candidates[1]
      if (
        top &&
        top.contentScore >= 0.8 &&
        (!second || top.contentScore >= second.contentScore * 1.25)
      ) {
        return answerCard(top.doc.card)
      }

      const ordered = TYPE_PRIORITY.filter((t) => presentTypes.includes(t))
      if (ordered.length === 1) {
        const reply = listForType(ordered[0])
        if (reply) return reply
      }
      // Multiple topics in one question ("projects and skills")
      const parts: AssistantReply[] = []
      for (const t of ordered) {
        const reply = listForType(t)
        if (reply) parts.push(reply)
      }
      if (parts.length) {
        const actions = parts.flatMap((p) => p.actions ?? []).slice(0, 3)
        return {
          text: parts.map((p) => p.text).join('\n\n'),
          chips: MORE_CHIPS,
          actions,
        }
      }
    }

    // Plain keyword search across all cards (no topic word in the question).
    if (contentTerms.length) {
      let best: { doc: IndexedDoc; score: number } | null = null
      for (const doc of docs) {
        const score = scoreDoc(doc, contentTerms)
        if (score <= 0) continue
        if (!best || score > best.score) best = { doc, score }
      }
      if (best && best.score >= 0.8) {
        return answerCard(best.doc.card)
      }
    }

    return fallbackReply()
  }

  return { answer }
}

// Exposed for small helpers if needed elsewhere.
export { stem, CHIP_LIST_LIMIT }
