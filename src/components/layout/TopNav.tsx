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

  const NAV_ITEMS_VISIBLE = 3
  const visibleItems = showMore
    ? NAV_ITEMS
    : NAV_ITEMS.slice(0, NAV_ITEMS_VISIBLE)

  return (
    <>

      {/* Top bar */}
      <header className="shrink-0 z-50 bg-secondary border-b border-border">
        <div className="mx-auto flex h-[52px] max-w-[1128px] items-center gap-2 sm:gap-3 px-3 relative">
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

          {/* Mobile menu button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className={cn(
              'md:hidden p-2 rounded-[6px] hover:bg-elevated',
              'absolute left-3 top-1/2 -translate-y-1/2'
            )}
            aria-label="Open menu"
          >
            <svg className="w-5 h-5 stroke-[1.5]" strokeWidth={1.5} viewBox="0 0 24 24" aria-hidden="true">
              <path d="M3 6h18M3 12h18M3 18h18"/>
            </svg>
          </button>

          <nav
            className={cn('md:hidden fixed bottom-0 inset-x-0 z-50 bg-secondary border-t border-border overflow-x-auto', mobileMenuOpen ? '' : 'opacity-0 pointer-events-none')}
            aria-label="Mobile navigation"
          >
            <ul className="flex items-stretch min-w-max">
              {visibleItems.map((item) => {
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
                      {active && (
                        <span className="absolute bottom-0 left-2 right-2 h-[2px] bg-primary" aria-hidden="true" />
                      )}
                    </Link>
                  </li>
                )
              })}
              {showMore ? null : (
                <li key="more" className="flex-1">
                  <Link
                    to="/"
                    onClick={() => setShowMore(!showMore)}
                    className="flex items-center justify-center gap-1 px-2 py-1 rounded hover:bg-elevated text-secondary-text text-[10px]"
                  >
                    <span className="w-3 h-3 stroke-[1.5]">{showMore ? '▲' : '▼'}</span>
                    <span>Show more</span>
                  </Link>
                </li>
              )}
            </ul>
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

      {/* Mobile bottom navigation overlay */}
      <nav
        className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm hidden md:block"
        onClick={() => setMobileMenuOpen(false)}
        aria-label="Mobile navigation overlay"
      >
      </nav>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 bg-bg overflow-y-auto">
          <div className="flex min-h-screen flex-col items-center justify-center pt-8">
            <nav className="flex flex-col w-full gap-4">
              {visibleItems.map((item) => {
                const active = isActivePath(location.pathname, item, activeSection)
                const Icon = item.icon
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={cn(
                      'flex items-center gap-3 px-4 py-2 rounded text-[14px] font-medium text-secondary-text hover:text-primary transition-colors',
                      active ? 'text-primary font-semibold' : ''
                    )}
                    aria-current={active ? 'page' : undefined}
                  >
                    <Icon size={20} strokeWidth={1.5} aria-hidden="true" />
                    <span>{item.label}</span>
                  </Link>
                )
              })}
              {showMore ? null : (
                <Link
                  to="/"
                  onClick={() => setShowMore(!showMore)}
                  className="flex items-center justify-center gap-1 px-4 py-2 rounded text-[11px] text-secondary-text hover:text-primary"
                >
                  <span className="w-3 h-3 stroke-[1.5]">{showMore ? '▲' : '▼'}</span>
                  <span>Show less</span>
                </Link>
              )}
            </nav>
          </div>
        </div>
      )}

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
    </>
  )
}