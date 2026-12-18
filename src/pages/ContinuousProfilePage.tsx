import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import type { ReactNode } from 'react'
import { SECTION_CHANGE_EVENT } from '../lib/sectionEvents'
import { HomeRail } from '../components/common/HomeRail'

import { ProfilePage } from './ProfilePage'
import { SkillsPage } from './SkillsPage'
import { ProjectsPage } from './ProjectsPage'
import { ExperiencePage } from './ExperiencePage'
import { ExtracurricularsPage } from './ExtracurricularsPage'
import { CertificatesPage } from './CertificatesPage'
import { ContactPage } from './ContactPage'

interface StackSection {
  id: string
  render: () => ReactNode
}

const SECTIONS: StackSection[] = [
  { id: 'profile', render: () => <ProfilePage /> },
  { id: 'skills', render: () => <SkillsPage /> },
  { id: 'projects', render: () => <ProjectsPage /> },
  { id: 'experience', render: () => <ExperiencePage /> },
  { id: 'extracurricular', render: () => <ExtracurricularsPage /> },
  { id: 'certificates', render: () => <CertificatesPage stacked /> },
  { id: 'contact', render: () => <ContactPage /> },
]

export function ContinuousProfilePage() {
  const [visibleCount, setVisibleCount] = useState(1)
  const prefersReducedMotion = useReducedMotion()

  // 1. Progressive loading — when the last mounted section's bottom nears the
  //    viewport (600px ahead), mount the next section so it appears seamlessly.
  useEffect(() => {
    if (visibleCount >= SECTIONS.length) return
    const lastId = SECTIONS[visibleCount - 1].id
    const el = document.getElementById(`section-${lastId}`)
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisibleCount((c) => Math.min(c + 1, SECTIONS.length))
        }
      },
      { rootMargin: '600px 0px' }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [visibleCount])

  // 2. Scrollspy — announce which section is in the middle of the viewport so
  //    the sidebar can highlight the active navigation item.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            window.dispatchEvent(
              new CustomEvent(SECTION_CHANGE_EVENT, {
                detail: entry.target.id.replace('section-', ''),
              })
            )
          }
        }
      },
      { rootMargin: '-45% 0px -50% 0px', threshold: 0 }
    )
    for (let i = 0; i < visibleCount; i++) {
      const el = document.getElementById(`section-${SECTIONS[i].id}`)
      if (el) observer.observe(el)
    }
    return () => observer.disconnect()
  }, [visibleCount])

  const scrollToTop = () => {
    document.querySelector('main')?.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    })
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_300px] gap-4 items-start">
      <div className="pb-4 flex flex-col gap-2 min-w-0">
      {SECTIONS.slice(0, visibleCount).map((s) => (
        <motion.section
          key={s.id}
          id={`section-${s.id}`}
          initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '0px 0px -5% 0px' }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.35, ease: 'easeOut' }}
        >
          {s.render()}
        </motion.section>
      ))}
      {visibleCount >= SECTIONS.length ? (
        <div className="mt-4 flex flex-col items-center gap-2">
          <span className="text-[12px] text-muted">
            You&apos;ve reached the end
          </span>
          <button type="button" onClick={scrollToTop} className="btn-secondary">
            Back to top
          </button>
        </div>
      ) : null}
      </div>
      <HomeRail />
    </div>
  )
}
