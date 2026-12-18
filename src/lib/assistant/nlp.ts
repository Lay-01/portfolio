// Small, dependency-free text helpers for the portfolio assistant.
// No AI model and no network: plain tokenizing, word reduction and synonyms.

export const STOP_WORDS = new Set([
  'a', 'an', 'the', 'is', 'are', 'am', 'was', 'were', 'be', 'been', 'being',
  'do', 'does', 'did', 'have', 'has', 'had', 'i', 'me', 'my', 'mine', 'we',
  'our', 'you', 'your', 'yours', 'he', 'she', 'it', 'its', 'they', 'their',
  'them', 'this', 'that', 'these', 'those', 'what', 'which', 'whom', 'how',
  'when', 'where', 'why', 'can', 'could', 'would', 'should', 'will', 'shall',
  'may', 'might', 'must', 'to', 'of', 'in', 'on', 'at', 'for', 'with', 'from',
  'by', 'about', 'as', 'into', 'and', 'or', 'but', 'if', 'then', 'than', 'so',
  'such', 'tell', 'give', 'show', 'please', 'list', 'some', 'any', 'there',
  'here', 'let', 'us', 'also', 'just', 'very', 'really', 'actually', 'want',
  'need', 'like', 'more', 'most', 'all', 'anyone', 'someone', 'anything',
])

// Words that point to a topic (card type). Values are canonical type tokens.
const SYNONYMS: Record<string, string[]> = {
  // experience
  work: ['experience'], works: ['experience'], job: ['experience'], jobs: ['experience'],
  internship: ['experience'], internships: ['experience'], company: ['experience'],
  companies: ['experience'], employer: ['experience'], career: ['experience'],
  role: ['experience'], roles: ['experience'], worked: ['experience'],
  // extracurricular
  hobby: ['extracurricular'], hobbies: ['extracurricular'], activity: ['extracurricular'],
  activities: ['extracurricular'], extracurricular: ['extracurricular'],
  extracurriculars: ['extracurricular'], theatre: ['extracurricular'], theater: ['extracurricular'],
  guitar: ['extracurricular'], poetry: ['extracurricular'], debate: ['extracurricular'],
  elocution: ['extracurricular'], music: ['extracurricular'], performance: ['extracurricular'],
  // certificates
  award: ['certificate'], awards: ['certificate'], certificate: ['certificate'],
  certificates: ['certificate'], certification: ['certificate'], certifications: ['certificate'],
  course: ['certificate'], courses: ['certificate'], achievement: ['certificate'],
  achievements: ['certificate'],
  // contact / social
  contact: ['contact'], contacts: ['contact'], hire: ['contact'], reach: ['contact'],
  email: ['contact'], mail: ['contact'], phone: ['contact'], number: ['contact'],
  message: ['contact'], contactme: ['contact'],
  linkedin: ['social'], github: ['social'], social: ['social'], socials: ['social'],
  website: ['social'],
  // education
  study: ['education'], studies: ['education'], studied: ['education'],
  college: ['education'], degree: ['education'], degrees: ['education'],
  university: ['education'], school: ['education'], education: ['education'],
  qualification: ['education'], qualifications: ['education'],
  // skills
  skill: ['skill'], skills: ['skill'], technology: ['skill'], technologies: ['skill'],
  tech: ['skill'], stack: ['skill'], language: ['skill'], languages: ['skill'],
  tool: ['skill'], tools: ['skill'], know: ['skill'],
  // profile
  bio: ['profile'], photo: ['profile'], picture: ['profile'], profile: ['profile'],
  background: ['profile'], introduction: ['profile'], intro: ['profile'],
  who: ['profile'], yourself: ['profile'],
  // projects
  project: ['project'], projects: ['project'], portfolio: ['project'],
  built: ['project'], build: ['project'], made: ['project'], apps: ['project'],
}

export const CARD_TYPES = [
  'profile', 'education', 'project', 'skill', 'experience',
  'certificate', 'extracurricular', 'contact', 'social',
] as const

const CARD_TYPE_SET = new Set<string>(CARD_TYPES)

// Topic words that are also specific subjects. They stay in content search
// so "theatre" finds the Theatre card, not every extracurricular card.
const SPECIFIC_CONTENT_WORDS = new Set([
  'theatre', 'theater', 'guitar', 'poetry', 'debate', 'elocution', 'music',
])

// Words that only point to a topic. They must not count as content matches.
const GENERIC_TOPIC_STEMS = new Set<string>()
for (const key of Object.keys(SYNONYMS)) {
  if (!SPECIFIC_CONTENT_WORDS.has(key)) GENERIC_TOPIC_STEMS.add(stem(key))
}

export function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/\bwhat's\b/g, 'what is')
    .replace(/\bwho's\b/g, 'who is')
    .replace(/\bwhere's\b/g, 'where is')
    .replace(/\byou're\b/g, 'you are')
    .replace(/\bi'm\b/g, 'i am')
    .replace(/\bdon't\b/g, 'do not')
    .replace(/\bcan't\b/g, 'can not')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function stem(word: string): string {
  let w = word
  if (w.length <= 2) return w
  if (w.endsWith('ies') && w.length > 4) return w.slice(0, -3) + 'y'
  if (w.endsWith('sses')) return w.slice(0, -2)
  if (w.endsWith('ing') && w.length > 5) return w.slice(0, -3)
  if (w.endsWith('ed') && w.length > 4) return w.slice(0, -2)
  if (w.endsWith('es') && w.length > 4) return w.slice(0, -2)
  if (w.endsWith('s') && !w.endsWith('ss')) return w.slice(0, -1)
  return w
}

export function tokenize(input: string): string[] {
  return normalizeText(input)
    .split(' ')
    .filter((w) => w.length > 0 && !STOP_WORDS.has(w))
}

/** Levenshtein distance, used only for small typo fixes. */
export function editDistance(a: string, b: string): number {
  if (a === b) return 0
  if (Math.abs(a.length - b.length) > 2) return 3
  const rows = a.length + 1
  const cols = b.length + 1
  let prev = new Array<number>(cols)
  let curr = new Array<number>(cols)
  for (let j = 0; j < cols; j++) prev[j] = j
  for (let i = 1; i < rows; i++) {
    curr[0] = i
    for (let j = 1; j < cols; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost)
    }
    const tmp = prev
    prev = curr
    curr = tmp
  }
  return prev[cols - 1]
}

/**
 * Turn raw query words into search terms:
 * - stem every word
 * - add synonym topics ("job" -> "experience")
 * - fix small typos against known vocabulary
 */
/** Only the subject words of a query (no filler and no topic words). */
export function getContentTerms(rawQuery: string, vocabulary: Set<string>): string[] {
  return expandQuery(rawQuery, vocabulary).filter(
    (t) => !CARD_TYPE_SET.has(t) && !GENERIC_TOPIC_STEMS.has(t)
  )
}

export function expandQuery(rawQuery: string, vocabulary: Set<string>): string[] {
  const rawWords = normalizeText(rawQuery)
    .split(' ')
    .filter((w) => w.length > 0 && !STOP_WORDS.has(w))
  const out: string[] = []
  const add = (w: string) => {
    if (w && !out.includes(w)) out.push(w)
  }

  for (const word of rawWords) {
    const syn = SYNONYMS[word] ?? SYNONYMS[stem(word)]
    const base = stem(word)
    if (syn) {
      if (base.length > 1) add(base)
      for (const s of syn) add(s)
      continue
    }
    // Known word: use as-is.
    if (vocabulary.has(base)) {
      add(base)
      continue
    }
    // Try a small typo fix against the vocabulary.
    let best: string | null = null
    let bestDist = 3
    const maxDist = base.length >= 6 ? 2 : base.length >= 4 ? 1 : 0
    if (maxDist > 0) {
      for (const v of vocabulary) {
        if (Math.abs(v.length - base.length) > maxDist) continue
        const d = editDistance(base, v)
        if (d < bestDist) {
          bestDist = d
          best = v
          if (d === 1) break
        }
      }
    }
    if (best && bestDist <= maxDist) {
      add(best)
    } else {
      add(base)
    }
  }
  return out
}
