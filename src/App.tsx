import { lazy, Suspense, useEffect, useState } from 'react'
import { Link, Outlet, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { ContinuousProfilePage } from './pages/ContinuousProfilePage'
import { MainLayout } from './components/layout/MainLayout'
import { ThemeProvider } from './hooks/useTheme'
import seo from './data/seo.json'

// Admin pages are split into their own chunks so visitors never download
// admin code. Public secondary pages only load when opened.
const AdminLoginPage = lazy(() => import('./pages/admin/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage })))
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout').then((m) => ({ default: m.AdminLayout })))
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard').then((m) => ({ default: m.AdminDashboard })))
const AdminInquiryList = lazy(() => import('./pages/AdminInquiryList').then((m) => ({ default: m.AdminInquiryList })))
const AdminProfileEditor = lazy(() => import('./pages/admin/AdminProfileEditor').then((m) => ({ default: m.AdminProfileEditor })))
const AdminProjectsEditor = lazy(() => import('./pages/admin/AdminProjectsEditor').then((m) => ({ default: m.AdminProjectsEditor })))
const AdminSkillsEditor = lazy(() => import('./pages/admin/AdminSkillsEditor').then((m) => ({ default: m.AdminSkillsEditor })))
const AdminEducationEditor = lazy(() => import('./pages/admin/AdminEducationEditor').then((m) => ({ default: m.AdminEducationEditor })))
const AdminExperienceEditor = lazy(() => import('./pages/admin/AdminExperienceEditor').then((m) => ({ default: m.AdminExperienceEditor })))
const AdminCertificatesEditor = lazy(() => import('./pages/admin/AdminCertificatesEditor').then((m) => ({ default: m.AdminCertificatesEditor })))
const AdminExtracurricularsEditor = lazy(() => import('./pages/admin/AdminExtracurricularsEditor').then((m) => ({ default: m.AdminExtracurricularsEditor })))
const AdminSocialEditor = lazy(() => import('./pages/admin/AdminSocialEditor').then((m) => ({ default: m.AdminSocialEditor })))
const AdminResumeEditor = lazy(() => import('./pages/admin/AdminResumeEditor').then((m) => ({ default: m.AdminResumeEditor })))

const SkillsPage = lazy(() => import('./pages/SkillsPage').then((m) => ({ default: m.SkillsPage })))
const ProjectsPage = lazy(() => import('./pages/ProjectsPage').then((m) => ({ default: m.ProjectsPage })))
const ExperiencePage = lazy(() => import('./pages/ExperiencePage').then((m) => ({ default: m.ExperiencePage })))
const ExtracurricularsPage = lazy(() => import('./pages/ExtracurricularsPage').then((m) => ({ default: m.ExtracurricularsPage })))
const CertificatesPage = lazy(() => import('./pages/CertificatesPage').then((m) => ({ default: m.CertificatesPage })))
const ContactPage = lazy(() => import('./pages/ContactPage').then((m) => ({ default: m.ContactPage })))

const PAGE_META = seo.pages as Record<string, { title: string; desc: string }>

function setMeta(selector: string, attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector(selector)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function useHeadMeta() {
  const location = useLocation()
  useEffect(() => {
    const path = location.pathname.length > 1 ? location.pathname.replace(/\/+$/, '') : '/'
    const known = Object.prototype.hasOwnProperty.call(PAGE_META, path)
    const meta = known ? PAGE_META[path] : PAGE_META['/']
    const canonical = `${seo.siteUrl}${known ? path : '/'}`

    document.title = meta.title
    setMeta('meta[name="description"]', 'name', 'description', meta.desc)
    setMeta('meta[property="og:title"]', 'property', 'og:title', meta.title)
    setMeta('meta[property="og:description"]', 'property', 'og:description', meta.desc)
    setMeta('meta[property="og:url"]', 'property', 'og:url', canonical)
    setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', meta.title)
    setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', meta.desc)

    let link = document.head.querySelector('link[rel="canonical"]')
    if (!link) {
      link = document.createElement('link')
      link.setAttribute('rel', 'canonical')
      document.head.appendChild(link)
    }
    link.setAttribute('href', canonical)
  }, [location.pathname])
}

function PageFallback() {
  return (
    <div className="flex items-center justify-center py-16" role="status" aria-live="polite">
      <span className="w-6 h-6 rounded-full border-2 border-border border-t-accent animate-spin" aria-hidden="true" />
      <span className="sr-only">Loading…</span>
    </div>
  )
}

function AppShell() {
  useHeadMeta()
  return <MainLayout />
}

// 404 page for /admin — looks like a normal not-found page.
// 10 clicks anywhere on the page reveal the hidden admin login.
function AdminGate() {
  const [clicks, setClicks] = useState(0)
  const [revealed, setRevealed] = useState(false)

  useEffect(() => {
    document.title = 'Page not found — Lay Mankad'
  }, [])

  const handleClick = () => {
    if (revealed) return
    const next = clicks + 1
    setClicks(next)
    if (next >= 10) {
      setRevealed(true)
    }
  }

  // Once revealed, the login form replaces the 404 page in a normal,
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
    <div className="min-h-screen bg-background text-primary flex flex-col select-none" onClick={handleClick}>
      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-12 sm:py-16">
        <div className="w-full max-w-xl text-center">
          <p
            className="text-[96px] sm:text-[140px] font-bold leading-none tracking-tight text-[rgb(var(--accent-rgb)/0.9)]"
            aria-hidden="true"
          >
            404
          </p>
          <h1 className="mt-2 sm:mt-4 text-[22px] sm:text-[28px] font-semibold text-primary leading-snug">
            This page could not be found
          </h1>
          <p className="mt-2 sm:mt-3 text-[14px] sm:text-[15px] text-secondary-text leading-relaxed max-w-md mx-auto">
            The link may be broken, or the page may have been moved or removed. Let&apos;s get you back to something useful.
          </p>
          <div className="mt-6 sm:mt-8 flex flex-col sm:flex-row items-center justify-center gap-2.5">
            <Link to="/" className="btn-primary w-full sm:w-auto min-h-[44px] px-5">
              Back to home
            </Link>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                window.history.back()
              }}
              className="btn-secondary w-full sm:w-auto min-h-[44px] px-5"
            >
              Go back
            </button>
          </div>
          <p className="mt-8 text-[12px] text-muted">
            Error code: 404 · Page not found
          </p>
        </div>
      </main>

      <footer className="shrink-0 border-t border-border">
        <div className="mx-auto max-w-[1128px] px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-1 text-[12px] text-muted">
          <span>© {new Date().getFullYear()} Lay Mankad</span>
          <span>Portfolio</span>
        </div>
      </footer>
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
      <Suspense fallback={<PageFallback />}>
        <Routes>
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
              <Route path="resume" element={<AdminResumeEditor />} />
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
      </Suspense>
    </ThemeProvider>
  )
}
