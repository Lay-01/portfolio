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

export const certificates: Certificate[] = [
  // Technical
  { id: 'cert_1', title: 'HTML Certificate', kind: 'technical', image: '/images/htmlcert.jpg.jpeg', issuer: null, issueDate: null, credentialId: null, verifyUrl: null },
  { id: 'cert_2', title: 'JavaScript Certificate', kind: 'technical', image: '/images/javascript.jpg.jpeg', issuer: null, issueDate: null, credentialId: null, verifyUrl: null },
  { id: 'cert_3', title: 'GPT Certificate', kind: 'technical', image: '/images/gpt.jpg.jpeg', issuer: null, issueDate: null, credentialId: null, verifyUrl: null },
  { id: 'cert_4', title: 'Prompt Engineering', kind: 'technical', image: '/images/prompt.jpg.jpeg', issuer: null, issueDate: null, credentialId: null, verifyUrl: null },
  { id: 'cert_5', title: 'Canva Design', kind: 'technical', image: '/images/canva.jpg.jpeg', issuer: null, issueDate: null, credentialId: null, verifyUrl: null },
  // Non-technical / Awards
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
]

export const technicalCertificates = certificates.filter((c) => c.kind === 'technical')
export const nonTechnicalCertificates = certificates.filter((c) => c.kind === 'non-technical')
