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

// Desktop: fixed top navigation bar (LinkedIn style)
// Mobile: bottom navigation bar with 3 visible icons + "Show more" toggle
export function TopNav() {
  const location = useLocation()
  const navigate = useNavigate()
  const [activeSection, setActiveSection] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const { data } = usePortfolio()
  const logoSrc = data?.profile?.photo || '/laymp.jpg'
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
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

  // Desktop: show all items in top nav
  // Mobile: show first 3 items, rest hidden until "more" clicked
  const NAV_ITEMS_VISIBLE_MOBILE = 3
  const visibleMobileItems = showMore
    ? NAV_ITEMS
    : NAV_ITEMS.slice(0, NAV_ITEMS_VISIBLE_MOBILE)

  return (
    <>
      {/* Desktop: fixed top navigation bar */}
      <header
        className="md:fixed top-0 left-0 right-0 z-50 bg-bg border-b border-border"
        aria-label="Main navigation"
      >
        <div className="mx-auto flex h-[52px] max-w-[1128px] items-center gap-2 sm:gap-3 px-3">
          <Logo src={logoSrc} />

          <form
            onSubmit={submitSearch}
            className="flex-1 min-w-0 max-w-[280px] md:max-w-full rounded-[4px] bg-[var(--search-bg)] px-3"
            role="search"
          >
            <label className="flex items-center gap-2 h-[34px] rounded-[4px]">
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

          <nav className="hidden md:flex items-stretch h-full ml-2">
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
                    <span className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-2 h-0.5 bg-primary rounded-2D"/>
                  )}
                </Link>
              )
            })}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <ThemeToggle />
            <Link
              to="/"
              aria-label="Profile"
              className="relative flex items-center gap-2 px-3 py-1.5 rounded text-[12px] font-medium text-secondary-text hover:text-primary"
            >
              <img
                src={logoSrc}
                alt=""
                className="w-[28px] h-[28px] rounded-full object-cover border border-border"
              />
              <span>Me</span>
              <ChevronDown size={10} strokeWidth={1.5} className="ml-1 text-xs text-secondary-text" />
            </Link>
          </div>
        </div>
      </header>

      {/* Mobile: bottom navigation bar with 3 visible icons */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-bg border-t border-border"
        aria-label="Mobile navigation"
      >
        <ul className="flex items-stretch justify-between px-4 py-2">
          {visibleMobileItems.map((item) => {
            const active = isActivePath(location.pathname, item, activeSection)
            const Icon = item.icon
            return (
              <li key={item.to} className="flex flex-col items-center gap-1 text-[10px]">
                <Link
                  to={item.to}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'relative flex flex-col items-center justify-center gap-0.5 px-2 py-1.5 rounded hover:bg-electric-50 text-secondary-text',
                    active ? 'text-primary font-semibold' : ''
                  )}
                >
                  <Icon size={20} strokeWidth={1.5} aria-hidden="true" />
                  <span className="whitespace-nowrap">{item.label}</span>
                  {active && (
                    <span className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-2 h-0.5 bg-primary rounded-2D"/>
                  )}
                </Link>
              </li>
            )
          })}
          {/* "Show more" toggle */}
          {NAV_ITEMS.length > NAV_ITEMS_VISIBLE_MOBILE && (
            <li key="more" className="flex flex-col items-center gap-1 text-[10px]">
              <Link
                to="/"
                onClick={() => setShowMore(!showMore)}
                className="flex flex-col items-center justify-center gap-0.5 px-2 py-1.5 rounded hover:bg-electric-50 text-secondary-text"
              >
                <span className="w-3 h-3 stroke-[1.5]">{showMore ? '▲' : '▼'}</span>
                <span>{showMore ? 'Show less' : 'Show more'}</span>
              </Link>
            </li>
          )}
        </ul>
      </nav>

      {/* Mobile drawer for all items when menu open */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 overflow-y-auto">
          <div className="p-6 pt-12">
            <nav className="flex flex-col w-full gap-4">
              {NAV_ITEMS.map((item) => {
                const active = isActivePath(location.pathname, item, activeSection)
                const Icon = item.icon
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={cn(
                      'flex items-center gap-3 px-4 py-2 rounded text-[14px] font-medium text-secondary-text hover:text-primary',
                      active ? 'text-primary font-semibold' : ''
                    )}
                    aria-current={active ? 'page' : undefined}
                  >
                    <Icon size={20} strokeWidth={1.5} aria-hidden="true" />
                    <span>{item.label}</span>
                  </Link>
                )
              })}
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="mt-auto w-full py-2 rounded text-[12px] font-medium text-primary bg-electric-50"
              >
                Close
              </button>
            </nav>
          </div>
        </div>
      )}

      {/* Hamburger menu to open drawer */}
      <button
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        className="md:hidden p-2 rounded-[6px] hover:bg-elevated"
        aria-label="Open menu"
      >
        <svg className="w-5 h-5 stroke-[1.5]" strokeWidth={1.5} viewBox="0 0 24 24" aria-hidden="true">
          <path d="M3 6h18M3 12h18M3 18h18"/>
        </svg>
      </button>

      {/* Profile image on right of desktop header */}
      <div className="md:ml-auto flex items-center gap-2">
        <ThemeToggle />
        <Link
          to="/"
          aria-label="Profile"
          className="relative flex items-center gap-2 px-3 py-1.5 rounded text-[12px] font-medium text-secondary-text hover:text-primary"
        >
          <img
            src={logoSrc}
            alt=""
            className="w-[28px] h-[28px] rounded-full object-cover border border-border"
          />
          <span>Me</span>
          <ChevronDown size={10} strokeWidth={1.5} className="ml-1 text-xs text-secondary-text" />
        </Link>
      </div>
    </>
  )
}