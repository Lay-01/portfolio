import { useState, useEffect } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { GraduationCap } from 'lucide-react'
import { cn } from '../lib/utils'
import { ICON_MAP } from '../lib/icons'
import { usePortfolio } from '../hooks/usePortfolio'

function SocialIcon({ name, size = 'chip' }: { name: string; size?: 'chip' | number }) {
  const Comp = ICON_MAP[name]
  if (!Comp) return null
  const resolvedSize = typeof size === 'number' ? size : 14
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
  const { data } = usePortfolio()
  const profile = data.profile ?? { name: 'Lay Mankad', handle: '@laymankad', headline: '', intro: '', location: '', email: null, photo: '/laymp.jpg', coverImage: null, availability: '', availabilityDetails: '', openToWork: true }
  const education = data.education ?? []
  const socialLinks = data.socialLinks ?? []
  const stats = { projects: (data.projects || []).length, internships: (data.experience || []).filter((e: any) => (e.type || '').toLowerCase().includes('intern')).length, certificates: (data.certificates || []).length }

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
    <div className="w-full">
      {/* Cover banner */}
      <div className="relative h-[180px] sm:h-[232px] lg:h-[264px] rounded-[14px] overflow-hidden border border-border bg-secondary">
        <img src="/images/db550c7e-668f-451d-9476-963f6293821b.png" alt="" className="w-full h-full object-cover object-[20%_40%] opacity-60" loading="eager" />
        <div className="absolute inset-0 bg-gradient-to-r from-[rgba(var(--bg-rgb),0.4)] via-transparent to-[rgba(var(--bg-rgb),0.2)]" aria-hidden="true" />
      </div>

      {/* Profile photo + actions */}
      <div className="relative px-0">
        <div className="relative -mt-[64px] sm:-mt-[72px] lg:-mt-[88px] ml-5">
          <div className="relative inline-block">
            <img
              src={profile.photo}
              alt="Profile photo of Lay Mankad"
              className="w-[132px] h-[132px] sm:w-[148px] sm:h-[148px] lg:w-[156px] lg:h-[156px] rounded-[24px] border border-border bg-secondary object-cover"
            />
            <div className="absolute -bottom-2.5 left-2 flex items-center gap-1.5 bg-secondary border border-border px-2.5 py-1 rounded-full">
              <span className="w-2 h-2 rounded-full bg-success animate-pulse" aria-hidden="true" />
              <span className="text-[11px] font-medium text-primary">{profile.availability}</span>
            </div>
          </div>
        </div>

        <div className="absolute right-0 flex flex-wrap gap-2">
          <a href="mailto:laymankad02@gmail.com" className="btn-primary">
            Let's Connect
          </a>
          <a href="mailto:laymankad02@gmail.com" className="btn-secondary">
            Email
          </a>
        </div>
      </div>

      {/* Name / handle */}
      <div className="mt-2">
        <h1 className="page-title">{profile.name}</h1>
        <p className="text-[15px] font-medium text-secondary-text mt-0.5">{profile.handle}</p>
        <p className="mt-2.5 text-[15px] text-primary leading-relaxed">{profile.headline}</p>
        <p className="mt-3 text-[15px] text-secondary-text leading-relaxed text-balance max-w-[680px]">{profile.intro}</p>

        {/* Info grid */}
        <div className="mt-6 grid grid-cols-2 gap-4 lg:gap-6 max-w-[720px]">
          <div className="flex flex-col gap-2">
            <div className="flex items-start gap-2">
              <GraduationCap size={15} strokeWidth={1.5} className="mt-[2px] flex-shrink-0 text-muted" />
              <span className="text-[13px] text-primary leading-relaxed">
                <span className="font-semibold text-primary">MSc Computer Science (Pursuing)</span>
              </span>
            </div>
            <div className="flex items-start gap-2">
              <svg className="w-[15px] h-[15px] flex-shrink-0 text-muted mt-[2px]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 10h18M3 14h18m-9-4v8m-4 3h14a2 2 0 002-2v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2z" />
              </svg>
              <span className="text-[13px] text-primary leading-relaxed">GLS University, Ahmedabad (BCA)</span>
            </div>
          </div>
          <div className="flex flex-col gap-2 border-l border-border pl-4 lg:pl-5">
            <div className="flex items-start gap-2">
              <svg className="w-[15px] h-[15px] flex-shrink-0 text-muted mt-[2px]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span className="text-[13px] text-primary leading-relaxed">{profile.location}</span>
            </div>
            <a href={`mailto:${profile.email ?? ''}`} className="flex items-start gap-2 group">
              <svg className="w-[15px] h-[15px] flex-shrink-0 text-muted mt-[2px] group-hover:text-primary transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V4z" />
              </svg>
              <span className="text-[13px] text-primary leading-relaxed group-hover:text-primary transition-colors">{profile.email ?? '—'}</span>
            </a>
          </div>
        </div>

        {/* Socials */}
        <div className="flex flex-wrap gap-2 mt-4">
          {socialLinks.map((s) => (
            <a
              key={s.id}
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-2 rounded-[8px] border border-border bg-secondary text-secondary-text text-[12px] font-medium hover:bg-active hover:text-primary transition-colors min-h-[36px]"
              aria-label={s.name}
            >
              <SocialIcon name={s.id} />
            </a>
          ))}
        </div>

        {/* Stats */}
        <div className="flex items-center gap-8 flex-wrap mt-5">
          <div className="flex items-baseline gap-1.5">
            <span className="text-[15px] font-semibold text-primary">{stats.projects}+</span>
            <span className="text-[14px] text-secondary-text">Projects</span>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-[15px] font-semibold text-primary">{stats.internships}</span>
            <span className="text-[14px] text-secondary-text">Internships</span>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-[15px] font-semibold text-primary">{stats.certificates}+</span>
            <span className="text-[14px] text-secondary-text">Certificates</span>
          </div>
        </div>

        {/* Tabs */}
        <div className="mt-6 flex gap-1 border border-border bg-secondary rounded-[12px] overflow-x-auto">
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
              onClick={() => {
                setActiveTab(t.key)
                window.history.replaceState(null, '', `#${t.key}`)
              }}
              className={cn(
                'flex-1 min-w-[92px] py-2.5 text-[13px] font-medium transition-colors rounded-[10px] whitespace-nowrap text-center',
                activeTab === t.key ? 'bg-active text-primary' : 'text-secondary-text hover:text-primary',
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <AnimatePresence mode="wait">
          {activeTab === 'about' && (
            <motion.div
              key="about"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: transDuration }}
              className="mt-7"
            >
              <div id="about">
                <h2 className="section-heading">About Me</h2>
                <p className="text-[15px] text-secondary-text leading-relaxed mb-5 max-w-[680px]">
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
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: transDuration }}
              className="mt-7"
            >
              <div id="education">
                <h2 className="section-heading">Education</h2>
                {education.map((edu) => (
                  <div key={edu.id} className="flex gap-3 mb-6">
                    <div className="flex-shrink-0 w-[44px] h-[44px] rounded-[10px] border border-border bg-secondary flex items-center justify-center">
                      <GraduationCap size={18} strokeWidth={1.5} className="text-muted" />
                    </div>
                    <div>
                      <h3 className="text-[14px] font-semibold text-primary leading-snug">
                        {edu.degree}
                        {edu.field ? <span className="text-secondary-text font-normal"> ({edu.field})</span> : null}
                      </h3>
                      <p className="text-[13px] text-secondary-text mt-0.5">{edu.institution}</p>
                      <p className="text-[12px] text-muted mt-0.5">
                        {edu.status}
                        {edu.dates ? ` · ${edu.dates}` : ''}
                        {edu.location ? ` · ${edu.location}` : ''}
                      </p>
                      {edu.details.length > 0 && (
                        <ul className="list-disc pl-4 mt-2 text-[13px] text-muted space-y-1">
                          {edu.details.map((d) => (
                            <li key={d}>{d}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === 'highlights' && (
            <motion.div
              key="highlights"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: transDuration }}
              className="mt-7"
            >
              <div id="highlights">
                <h2 className="section-heading">Highlights</h2>
                <p className="text-[15px] text-secondary-text leading-relaxed mb-4 max-w-[680px]">
                  Selected projects and milestones. See the Projects section for full details.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    { title: 'Full-Stack Web Application', desc: 'HTML · CSS · JavaScript · PHP · MySQL' },
                    { title: 'AI & Automation Exploration', desc: 'Python · Data Analysis · Prompt Engineering' },
                    { title: 'Performance Arts & Elocution', desc: 'Debate · Theatre · Poetry · Guitar' },
                    { title: 'Technical Certifications', desc: `${stats.certificates} certificates and awards` },
                  ].map((h) => (
                    <div key={h.title} className="p-3 rounded-[10px] border border-border bg-secondary">
                      <h3 className="text-[13px] font-medium text-primary mb-1">{h.title}</h3>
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
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: transDuration }}
              className="mt-7"
            >
              <div id="resume">
                <h2 className="section-heading">Resume</h2>
                <p className="text-[15px] text-secondary-text mb-4">Download the latest résumé.</p>
                <a
                  href="mailto:laymankad02@gmail.com?subject=Resume%20Request"
                  className="btn-primary w-fit"
                >
                  Download Resume
                </a>
                <p className="mt-4 text-[11px] text-muted">Email directly for a copy while a hosted résumé is being prepared.</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
