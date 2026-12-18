import { useState, useEffect } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { GraduationCap, MapPin, Mail } from 'lucide-react'
import { cn } from '../lib/utils'
import { ICON_MAP } from '../lib/icons'
import { usePortfolio } from '../hooks/usePortfolio'

function SocialIcon({ name, size = 'chip' }: { name: string; size?: 'chip' | number }) {
  const Comp = ICON_MAP[name]
  if (!Comp) return null
  const resolvedSize = typeof size === 'number' ? size : 16
  return <Comp size={resolvedSize} strokeWidth={1.5} aria-hidden="true" />
}

type TabKey = 'about' | 'education' | 'highlights' | 'resume'

export function ProfilePage() {
  const hashTab = (() => {
    const h = window.location.hash.replace('#', '')
    if (h === 'education') return 'education' as TabKey
    if (h === 'highlights') return 'highlights' as TabKey
    if (h === 'resume') return 'resume' as TabKey
    return 'about' as TabKey
  })()

  const [activeTab, setActiveTab] = useState<TabKey>(hashTab)
  const prefersReducedMotion = useReducedMotion()
  const transDuration = prefersReducedMotion ? 0 : 0.18
  const { data, loading } = usePortfolio()
  const profile = data?.profile ?? { name: 'Lay Mankad', handle: '@laymankad', headline: '', intro: '', location: '', email: null, photo: '', coverImage: null, availability: '', availabilityDetails: '', openToWork: true }
  const education = data?.education ?? []
  const socialLinks = data?.socialLinks ?? []
  const linkedInUrl =
    socialLinks.find((s) => s.id === 'linkedin')?.url ||
    data?.contactLinks?.linkedin ||
    'https://www.linkedin.com/in/lay-mankad/'
  const stats = data ? { projects: (data.projects || []).length, internships: (data.experience || []).filter((e: any) => (e.type || '').toLowerCase().includes('intern')).length, certificates: (data.certificates || []).length } : { projects: 0, internships: 0, certificates: 0 }

  useEffect(() => {
    const onHash = () => {
      const h = window.location.hash.replace('#', '')
      if (h === 'education') setActiveTab('education')
      else if (h === 'highlights') setActiveTab('highlights')
      else if (h === 'resume') setActiveTab('resume')
      else setActiveTab('about')
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  return (
    <div className="w-full flex flex-col gap-2">
      {/* Intro card */}
      <div className="card overflow-hidden">
        {/* Cover banner */}
        <div className="relative h-[140px] sm:h-[200px] bg-elevated overflow-hidden">
          {profile.coverImage ? (
            <img
              src={profile.coverImage}
              alt=""
              className="w-full h-full object-cover object-[20%_40%]"
              loading="eager"
            />
          ) : loading ? (
            <div className="w-full h-full bg-elevated animate-pulse" />
          ) : (
            <div className="w-full h-full bg-gradient-to-r from-[rgb(var(--accent-rgb)/0.2)] via-elevated to-[rgb(var(--accent-rgb)/0.1)]" />
          )}
        </div>

        <div className="px-4 sm:px-6 pb-5">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
            <div className="relative -mt-[48px] sm:-mt-[60px] w-fit">
              {profile.photo ? (
                <img
                  src={profile.photo}
                  alt="Profile photo of Lay Mankad"
                  className="w-[110px] h-[110px] sm:w-[144px] sm:h-[144px] rounded-full object-cover border-[4px] border-secondary bg-secondary"
                />
              ) : (
                <div
                  className={`w-[110px] h-[110px] sm:w-[144px] sm:h-[144px] rounded-full border-[4px] border-secondary bg-elevated ${loading ? 'animate-pulse' : ''}`}
                />
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              <a
                href={linkedInUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary"
              >
                Let&apos;s Connect
              </a>
              <a href="mailto:laymankad02@gmail.com" className="btn-secondary">
                Email
              </a>
            </div>
          </div>

          <div className="mt-4">
            <h1 className="text-[22px] sm:text-[24px] font-semibold text-primary leading-tight">{profile.name}</h1>
            <p className="mt-1 text-[15px] text-primary leading-snug">{profile.headline}</p>
            <p className="mt-1 text-[13px] text-secondary-text">{profile.handle}</p>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1.5">
              <p className="flex items-center gap-1.5 text-[13px] text-secondary-text">
                <MapPin size={14} strokeWidth={1.5} className="text-muted" aria-hidden="true" />
                {profile.location}
              </p>
              {profile.openToWork ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-[rgb(var(--success-rgb)/0.12)] px-2.5 py-0.5 text-[11px] font-semibold text-success border border-[rgb(var(--success-rgb)/0.3)]">
                  <span className="w-1.5 h-1.5 rounded-full bg-success" aria-hidden="true" />
                  {profile.availability || 'Open to Work'}
                </span>
              ) : null}
            </div>
            <p className="mt-3 text-[14px] text-secondary-text leading-relaxed max-w-[680px]">{profile.intro}</p>
          </div>

          {/* Info grid */}
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
            <div className="flex items-center gap-2">
              <GraduationCap size={16} strokeWidth={1.5} className="text-muted shrink-0" aria-hidden="true" />
              <span className="text-[13px] text-primary">
                {education.length > 0
                  ? education.map((e) => `${e.degree}${e.field ? ` (${e.field})` : ''}${e.institution ? ` · ${e.institution}` : ''}`).join('  |  ')
                  : 'MSc Computer Science (Pursuing) · GLS University, Ahmedabad (BCA)'}
              </span>
            </div>
            {profile.email ? (
              <a href={`mailto:${profile.email}`} className="flex items-center gap-2 text-[13px] text-accent hover:underline">
                <Mail size={15} strokeWidth={1.5} className="shrink-0" aria-hidden="true" />
                {profile.email}
              </a>
            ) : null}
          </div>

          {/* Socials + stats */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {socialLinks.map((s) => (
                <a
                  key={s.id}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-border bg-elevated text-secondary-text text-[12px] font-semibold hover:bg-active hover:text-primary transition-colors min-h-[34px]"
                  aria-label={s.name}
                >
                  <SocialIcon name={s.id} />
                  {s.name}
                </a>
              ))}
            </div>
            <div className="flex items-center gap-4 flex-wrap text-[13px]">
              <span className="text-secondary-text"><strong className="font-semibold text-primary">{stats.projects}+</strong> Projects</span>
              <span className="text-secondary-text"><strong className="font-semibold text-primary">{stats.internships}</strong> Internships</span>
              <span className="text-secondary-text"><strong className="font-semibold text-primary">{stats.certificates}+</strong> Certificates</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs + tab content */}
      <div className="card overflow-hidden">
        <div className="flex gap-1 border-b border-border px-2 overflow-x-auto" role="tablist">
          {(
            [
              { key: 'about' as TabKey, label: 'About' },
              { key: 'education' as TabKey, label: 'Education' },
              { key: 'highlights' as TabKey, label: 'Highlights' },
              { key: 'resume' as TabKey, label: 'Resume' },
            ] satisfies { key: TabKey; label: string }[]
          ).map((t) => (
            <button
              key={t.key}
              role="tab"
              aria-selected={activeTab === t.key}
              onClick={() => {
                setActiveTab(t.key)
                window.history.replaceState(null, '', `#${t.key}`)
              }}
              className={cn(
                'relative px-4 py-3 text-[14px] whitespace-nowrap transition-colors min-h-[44px]',
                activeTab === t.key
                  ? 'font-semibold text-primary after:absolute after:bottom-0 after:left-3 after:right-3 after:h-[2px] after:bg-primary'
                  : 'font-medium text-secondary-text hover:text-primary',
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="p-4 sm:p-6">
          <AnimatePresence mode="wait">
            {activeTab === 'about' && (
              <motion.div
                key="about"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: transDuration }}
              >
                <div id="about">
                  <h2 className="section-heading">About</h2>
                  <p className="text-[14px] text-secondary-text leading-relaxed mb-4 max-w-[680px]">
                    I’m a Computer Science postgrad specializing in Full Stack Development. I love turning ideas into
                    practical, high-quality web solutions and continuously learning new technologies to build better
                    products.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {['Web Development', 'Problem Solving', 'Team Collaboration', 'Continuous Learning'].map((l) => (
                      <span key={l} className="chip">
                        {l}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'education' && (
              <motion.div
                key="education"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: transDuration }}
              >
                <div id="education">
                  <h2 className="section-heading">Education</h2>
                  <div className="divide-y divide-border">
                    {education.map((edu) => (
                      <div key={edu.id} className="flex gap-3 py-4 first:pt-0 last:pb-0">
                        <div className="flex-shrink-0 w-[44px] h-[44px] rounded-[4px] border border-border bg-elevated flex items-center justify-center">
                          <GraduationCap size={20} strokeWidth={1.5} className="text-secondary-text" aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-[15px] font-semibold text-primary leading-snug">{edu.institution}</h3>
                          <p className="text-[14px] text-primary mt-0.5">
                            {edu.degree}
                            {edu.field ? <span> · {edu.field}</span> : null}
                          </p>
                          <p className="text-[13px] text-muted mt-0.5">
                            {edu.status}
                            {edu.dates ? ` · ${edu.dates}` : ''}
                            {edu.location ? ` · ${edu.location}` : ''}
                          </p>
                          {edu.details.length > 0 && (
                            <ul className="list-disc pl-4 mt-2 text-[13px] text-secondary-text space-y-1">
                              {edu.details.map((d) => (
                                <li key={d}>{d}</li>
                              ))}
                            </ul>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'highlights' && (
              <motion.div
                key="highlights"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: transDuration }}
              >
                <div id="highlights">
                  <h2 className="section-heading">Highlights</h2>
                  <p className="text-[14px] text-secondary-text leading-relaxed mb-4 max-w-[680px]">
                    Selected projects and milestones. See the Projects section for full details.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[
                      { title: 'Full-Stack Web Application', desc: 'HTML · CSS · JavaScript · PHP · MySQL' },
                      { title: 'AI & Automation Exploration', desc: 'Python · Data Analysis · Prompt Engineering' },
                      { title: 'Performance Arts & Elocution', desc: 'Debate · Theatre · Poetry · Guitar' },
                      { title: 'Technical Certifications', desc: `${stats.certificates} certificates and awards` },
                    ].map((h) => (
                      <div key={h.title} className="p-3 rounded-[8px] border border-border bg-elevated">
                        <h3 className="text-[14px] font-semibold text-primary mb-1">{h.title}</h3>
                        <p className="text-[12px] text-muted">{h.desc}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'resume' && (
              <motion.div
                key="resume"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: transDuration }}
              >
                <div id="resume">
                  <h2 className="section-heading">Resume</h2>
                  <p className="text-[14px] text-secondary-text mb-4">Download the latest résumé.</p>
                  <a href="mailto:laymankad02@gmail.com?subject=Resume%20Request" className="btn-primary w-fit">
                    Download Resume
                  </a>
                  <p className="mt-4 text-[12px] text-muted">Email directly for a copy while a hosted résumé is being prepared.</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
