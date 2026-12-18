import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import type { LucideIcon } from 'lucide-react'
import {
  Award,
  Briefcase,
  Folder,
  Home,
  Layers,
  Menu,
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

const MOBILE_VISIBLE_COUNT = 3

function Logo({ src }: { src: string }) {
  return (
    <Link to="/" aria-label="Lay Mankad — Home" className="shrink-0">
      {src ? (
        <img
          src={src}
          alt="Lay Mankad"
          className="h-[34px] w-[34px] rounded-[4px] object-cover border border-border bg-elevated"
        />
      ) : (
        <span className="h-[34px] w-[34px] rounded-[4px] border border-border bg-elevated block animate-pulse" />
      )}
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
  const logoSrc = data?.profile?.photo || ''
  const [showMore, setShowMore] = useState(false)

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

  const mobileItems = showMore
    ? NAV_ITEMS
    : NAV_ITEMS.slice(0, MOBILE_VISIBLE_COUNT)
  const hasHiddenItems = NAV_ITEMS.length > MOBILE_VISIBLE_COUNT

  return (
    <>
      {/* Top bar — in flow, single theme/profile block */}
      <header className="shrink-0 z-50 bg-bg border-b border-border">
        <div className="mx-auto flex h-[52px] max-w-[1128px] items-center gap-2 sm:gap-3 px-3">
          <Logo src={logoSrc} />

          <form
            onSubmit={submitSearch}
            className="flex-1 min-w-0 max-w-[280px] md:max-w-full rounded-[4px] bg-[var(--search-bg)] px-3"
            role="search"
          >
            <label className="flex items-center gap-2 h-[34px]">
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

          {/* Desktop navigation */}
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
                    'relative flex flex-col items-center justify-center gap-0.5 px-2 py-1 rounded text-[11px] font-medium text-secondary-text hover:text-primary transition-colors',
                    active ? 'text-primary font-semibold' : ''
                  )}
                >
                  <Icon size={20} strokeWidth={1.5} aria-hidden="true" />
                  <span className="whitespace-nowrap">{item.label}</span>
                  {active && (
                    <span className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-2 h-0.5 bg-primary rounded-full" />
                  )}
                </Link>
              )
            })}
          </nav>

          <div className="ml-auto flex items-center gap-1 sm:gap-2">
            <ThemeToggle />
            <Link
              to="/"
              aria-label="Profile"
              className="flex items-center gap-1.5 px-1.5 py-1 rounded hover:bg-elevated"
            >
              {logoSrc ? (
                <img
                  src={logoSrc}
                  alt=""
                  className="w-[28px] h-[28px] rounded-full object-cover border border-border"
                />
              ) : (
                <span className="w-[28px] h-[28px] rounded-full border border-border bg-elevated block animate-pulse" />
              )}
              <span className="hidden md:inline text-[12px] font-medium text-secondary-text">Me</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Mobile bottom navigation — 3 icons + 3-line "More" */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-bg border-t border-border"
        aria-label="Mobile navigation"
      >
        <ul className="flex items-stretch justify-between px-2 py-1.5">
          {mobileItems.map((item) => {
            const active = isActivePath(location.pathname, item, activeSection)
            const Icon = item.icon
            return (
              <li key={item.to} className="flex-1 min-w-0">
                <Link
                  to={item.to}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'relative flex flex-col items-center justify-center gap-0.5 px-1 py-1.5 rounded text-[10px] text-secondary-text',
                    active ? 'text-primary font-semibold' : 'font-medium hover:text-primary'
                  )}
                >
                  <Icon size={20} strokeWidth={1.5} aria-hidden="true" />
                  <span className="truncate max-w-full">{item.label}</span>
                  {active && (
                    <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-4 h-0.5 bg-primary rounded-full" />
                  )}
                </Link>
              </li>
            )
          })}

          {hasHiddenItems && (
            <li className="flex-1 min-w-0">
              <button
                type="button"
                onClick={() => setShowMore((v) => !v)}
                aria-expanded={showMore}
                aria-label={showMore ? 'Show fewer links' : 'Show more links'}
                className="w-full flex flex-col items-center justify-center gap-0.5 px-1 py-1.5 rounded text-[10px] font-medium text-secondary-text hover:text-primary"
              >
                <Menu size={20} strokeWidth={1.5} aria-hidden="true" />
                <span>{showMore ? 'Less' : 'More'}</span>
              </button>
            </li>
          )}
        </ul>
      </nav>
    </>
  )
}