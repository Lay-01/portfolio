import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import type { LucideIcon } from 'lucide-react'
import {
  Award,
  Briefcase,
  ChevronDown,
  Folder,
  Home,
  Layers,
  Search,
  Send,
  Trophy,
} from 'lucide-react'
import { cn } from '../../lib/utils'
import { SECTION_CHANGE_EVENT } from '../../lib/sectionEvents'
import { ThemeToggle } from '../ui/ThemeToggle'
import { usePortfolio } from '../../hooks/usePortfolio'

interface NavItem {
  to: string
  label: string
  icon: LucideIcon
  section: string
}

const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Home', icon: Home, section: 'profile' },
  { to: '/skills', label: 'Skills', icon: Layers, section: 'skills' },
  { to: '/projects', label: 'Projects', icon: Folder, section: 'projects' },
  { to: '/experience', label: 'Experience', icon: Briefcase, section: 'experience' },
  { to: '/extracurricular', label: 'Extracurriculars', icon: Trophy, section: 'extracurricular' },
  { to: '/certificates', label: 'Certificates', icon: Award, section: 'certificates' },
  { to: '/contact', label: 'Contact', icon: Send, section: 'contact' },
]

function Logo({ src }: { src: string }) {
  return (
    <Link to="/" aria-label="Lay Mankad — Home" className="shrink-0">
      <img
        src={src}
        alt="Lay Mankad"
        className="h-[34px] w-[34px] rounded-[4px] object-cover border border-border bg-elevated"
      />
    </Link>
  )
}

function isActivePath(pathname: string, item: NavItem, activeSection: string | null) {
  if (pathname === item.to) return true
  return pathname === '/' && activeSection === item.section
}

export function TopNav() {
  const location = useLocation()
  const navigate = useNavigate()
  const [activeSection, setActiveSection] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const { data } = usePortfolio()
  const logoSrc = data?.profile?.photo || '/laymp.jpg'

  useEffect(() => {
    const onSectionChange = (e: Event) =>
      setActiveSection((e as CustomEvent<string>).detail)
    window.addEventListener(SECTION_CHANGE_EVENT, onSectionChange)
    return () => window.removeEventListener(SECTION_CHANGE_EVENT, onSectionChange)
  }, [])

  useEffect(() => {
    if (location.pathname === '/') setActiveSection(null)
  }, [location.pathname])

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const q = query.trim()
    navigate(q ? `/projects?q=${encodeURIComponent(q)}` : '/projects')
  }

  return (
    <>
      {/* Top bar */}
      <header className="shrink-0 z-50 bg-secondary border-b border-border">
        <div className="mx-auto flex h-[52px] max-w-[1128px] items-center gap-2 sm:gap-3 px-3">
          <Logo src={logoSrc} />

          <form onSubmit={submitSearch} className="flex-1 min-w-0 max-w-[280px]" role="search">
            <label className="flex items-center gap-2 h-[34px] rounded-[4px] bg-[var(--search-bg)] px-3">
              <Search size={16} strokeWidth={1.5} className="shrink-0 text-secondary-text" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search projects, skills…"
                aria-label="Search"
                className="w-full bg-transparent text-[14px] text-primary placeholder:text-muted focus:outline-none"
              />
            </label>
          </form>

          <nav className="hidden md:flex items-stretch h-full ml-2" aria-label="Main navigation">
            {NAV_ITEMS.map((item) => {
              const active = isActivePath(location.pathname, item, activeSection)
              const Icon = item.icon
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'relative flex flex-col items-center justify-center gap-0.5 min-w-[64px] xl:min-w-[80px] px-1 h-full text-[11px] leading-none transition-colors',
                    active
                      ? 'text-primary font-semibold after:absolute after:bottom-0 after:left-2 after:right-2 after:h-[2px] after:bg-primary'
                      : 'text-secondary-text font-medium hover:text-primary',
                  )}
                >
                  <Icon size={22} strokeWidth={1.5} aria-hidden="true" />
                  <span className="whitespace-nowrap">{item.label}</span>
                </Link>
              )
            })}

            <div className="flex flex-col items-center justify-center gap-0.5 min-w-[64px] xl:min-w-[80px] h-full text-[11px] font-medium text-secondary-text">
              <ThemeToggle />
            </div>

            <Link
              to="/"
              className="flex flex-col items-center justify-center gap-0.5 min-w-[64px] xl:min-w-[80px] px-1 h-full text-[11px] font-medium text-secondary-text hover:text-primary"
            >
              <span className="flex items-center gap-0.5">
                <img
                  src={logoSrc}
                  alt=""
                  className="w-[24px] h-[24px] rounded-full object-cover border border-border"
                />
                <ChevronDown size={14} strokeWidth={1.5} aria-hidden="true" />
              </span>
              <span>Me</span>
            </Link>
          </nav>

          <div className="ml-auto md:hidden flex items-center gap-1">
            <ThemeToggle />
            <Link to="/" aria-label="Profile" className="p-1">
              <img
                src={logoSrc}
                alt=""
                className="w-[26px] h-[26px] rounded-full object-cover border border-border"
              />
            </Link>
          </div>
        </div>
      </header>

      {/* Mobile bottom navigation */}
      <nav
        className="md:hidden fixed bottom-0 inset-x-0 z-50 bg-secondary border-t border-border overflow-x-auto"
        aria-label="Mobile navigation"
      >
        <ul className="flex items-stretch min-w-max">
          {NAV_ITEMS.map((item) => {
            const active = isActivePath(location.pathname, item, activeSection)
            const Icon = item.icon
            return (
              <li key={item.to} className="flex-1">
                <Link
                  to={item.to}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'relative flex flex-col items-center justify-center gap-0.5 min-w-[68px] px-2 py-2 text-[10px] leading-none transition-colors min-h-[52px]',
                    active
                      ? 'text-primary font-semibold'
                      : 'text-secondary-text font-medium hover:text-primary',
                  )}
                >
                  <Icon size={22} strokeWidth={1.5} aria-hidden="true" />
                  <span className="whitespace-nowrap">{item.label}</span>
                  {active ? (
                    <span className="absolute bottom-0 left-2 right-2 h-[2px] bg-primary" aria-hidden="true" />
                  ) : null}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>
    </>
  )
}
