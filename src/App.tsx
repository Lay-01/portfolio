import { useEffect, useState } from 'react'
import { Outlet, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { ContinuousProfilePage } from './pages/ContinuousProfilePage'
import { SkillsPage } from './pages/SkillsPage'
import { ProjectsPage } from './pages/ProjectsPage'
import { ExperiencePage } from './pages/ExperiencePage'
import { ExtracurricularsPage } from './pages/ExtracurricularsPage'
import { CertificatesPage } from './pages/CertificatesPage'
import { ContactPage } from './pages/ContactPage'
import { AdminLoginPage } from './pages/admin/AdminLoginPage'
import { AdminLayout, AdminDashboard } from './pages/admin'
import { AdminInquiryList } from './pages/AdminInquiryList'
import { AdminProfileEditor } from './pages/admin/AdminProfileEditor'
import { AdminProjectsEditor } from './pages/admin/AdminProjectsEditor'
import { AdminSkillsEditor } from './pages/admin/AdminSkillsEditor'
import { AdminEducationEditor } from './pages/admin/AdminEducationEditor'
import { AdminExperienceEditor } from './pages/admin/AdminExperienceEditor'
import { AdminCertificatesEditor } from './pages/admin/AdminCertificatesEditor'
import { AdminExtracurricularsEditor } from './pages/admin/AdminExtracurricularsEditor'
import { AdminSocialEditor } from './pages/admin/AdminSocialEditor'
import { MainLayout } from './components/layout/MainLayout'
import { ThemeProvider } from './hooks/useTheme'

const PAGE_META: Record<string, { title: string; desc: string }> = {
  '/': {
    title: 'Lay Mankad — Profile',
    desc: 'MSc Computer Science (Full Stack Development) | Web Developer | UI/UX Enthusiast. Building scalable, user-centric web applications.',
  },
  '/skills': { title: 'Skills — Lay Mankad', desc: 'Frontend, backend, databases and professional skills of Lay Mankad.' },
  '/projects': { title: 'Projects — Lay Mankad', desc: 'Selected web development and AI projects by Lay Mankad.' },
  '/experience': { title: 'Experience — Lay Mankad', desc: 'Professional experience and internships of Lay Mankad.' },
  '/extracurricular': { title: 'Extracurriculars — Lay Mankad', desc: 'Elocution, debate, theatre, guitar and poetry by Lay Mankad.' },
  '/certificates': { title: 'Certificates — Lay Mankad', desc: 'Technical and non-technical certificates and awards of Lay Mankad.' },
  '/contact': { title: 'Contact — Lay Mankad', desc: 'Get in touch with Lay Mankad for opportunities and collaborations.' },
}

function useHeadMeta() {
  const location = useLocation()
  useEffect(() => {
    const meta = PAGE_META[location.pathname] ?? PAGE_META['/']
    document.title = meta.title
    let el = document.querySelector('meta[name="description"]')
    if (!el) {
      el = document.createElement('meta')
      el.setAttribute('name', 'description')
      document.head.appendChild(el)
    }
    el.setAttribute('content', meta.desc)
  }, [location.pathname])
}

function PublicShell() {
  useHeadMeta()
  return null
}

function AppShell() {
  useHeadMeta()
  return <MainLayout />
}

// 404 page component for /admin — requires 10 clicks anywhere to reveal login.
// Rendered by AdminAuthRoute when no token is present.
function AdminGate() {
  console.log(404)
  const [clicks, setClicks] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const handleClick = () => {
    if (revealed) return
    const next = clicks + 1
    setClicks(next)
    if (next >= 10) {
      setRevealed(true)
    }
  }

  // Once revealed, the login form replaces the 404 card in a normal,
  // fully interactive layout (no click hijacking, text stays selectable).
  if (revealed) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <AdminLoginPage />
        </div>
      </div>
    )
  }

  return (
    <div
      className="min-h-screen bg-background flex items-center justify-center p-6 text-center select-none cursor-pointer"
      onClick={handleClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') handleClick()
      }}
      role="button"
      tabIndex={0}
    >
      <div className="rounded-[10px] border border-border bg-elevated p-8 max-w-md">
        <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center mb-4">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M6 15l-3-3m3 3l3-3m-3 3v6m0 0l-3 3m3-3l3 3" />
            <path d="M3 9h18M3 15h18" />
            <path d="M5 5h14" />
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-primary mb-2">404 — Not Found</h2>
        <p className="text-muted text-sm mb-6">The page you are looking for does not exist.</p>
        <p className="text-xs text-secondary-text" aria-hidden="true">{' '}</p>
      </div>
    </div>
  )
}

function AdminAuthRoute() {
  const token = localStorage.getItem('admin_token')
  if (token) return <Outlet />
  return <AdminGate />
}

export default function App() {
  return (
    <ThemeProvider>
      <Routes>
        <Route element={<PublicShell />}>
          {/* Login page only rendered from AdminGate after 10 clicks */}
        </Route>
        <Route element={<AdminAuthRoute />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="inquiries" element={<AdminInquiryList />} />
            <Route path="profile" element={<AdminProfileEditor />} />
            <Route path="projects" element={<AdminProjectsEditor />} />
            <Route path="skills" element={<AdminSkillsEditor />} />
            <Route path="education" element={<AdminEducationEditor />} />
            <Route path="experience" element={<AdminExperienceEditor />} />
            <Route path="certificates" element={<AdminCertificatesEditor />} />
            <Route path="extracurriculars" element={<AdminExtracurricularsEditor />} />
            <Route path="social" element={<AdminSocialEditor />} />
          </Route>
        </Route>
        <Route element={<AppShell />}>
          <Route index element={<ContinuousProfilePage />} />
          <Route path="/skills" element={<SkillsPage />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/experience" element={<ExperiencePage />} />
          <Route path="/extracurricular" element={<ExtracurricularsPage />} />
          <Route path="/certificates" element={<CertificatesPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </ThemeProvider>
  )
}
