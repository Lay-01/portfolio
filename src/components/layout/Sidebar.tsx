import { Link, useLocation } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { cn } from '../../lib/utils'
import { getIcon } from '../../lib/icons'
import { ThemeToggle } from '../ui/ThemeToggle'
import { SECTION_CHANGE_EVENT } from '../../lib/sectionEvents'

interface NavItem {
  to: string
  label: string
  icon: string
}

const navItems: NavItem[] = [
  { to: '/', label: 'Profile', icon: 'user' },
  { to: '/skills', label: 'Skills', icon: 'layers' },
  { to: '/projects', label: 'Projects', icon: 'folder' },
  { to: '/experience', label: 'Experience', icon: 'briefcase' },
  { to: '/extracurricular', label: 'Extracurriculars', icon: 'trophy' },
  { to: '/certificates', label: 'Certificates', icon: 'award' },
  { to: '/contact', label: 'Contact Me', icon: 'send' },
]

interface SidebarProps {
  isMobile?: boolean
  toggleMobile?: () => void
}

export function Sidebar({ toggleMobile }: SidebarProps) {
  const location = useLocation()
  const [activeSection, setActiveSection] = useState<string | null>(null)

  useEffect(() => {
    const onSectionChange = (e: Event) =>
      setActiveSection((e as CustomEvent<string>).detail)
    window.addEventListener(SECTION_CHANGE_EVENT, onSectionChange)
    return () => window.removeEventListener(SECTION_CHANGE_EVENT, onSectionChange)
  }, [])

  return (
    <aside className="hidden lg:flex fixed left-0 top-0 h-screen w-sidebar overflow-hidden border-r border-border bg-bg z-40 flex flex-col transition-transform duration-300">
      {/* Identity */}
      <div className="flex items-center gap-3 px-4 py-4 bg-bg border-b border-border">
        <div className="relative w-9 h-9 shrink-0 rounded-[8px] overflow-hidden border border-border bg-secondary">
          <img src="/laymp.jpg" alt="Lay Mankad" className="w-full h-full object-cover" />
        </div>
        <div className="min-w-0">
          <div className="text-[14px] font-semibold text-primary leading-none">Lay Mankad</div>
          <div className="text-[11px] text-muted leading-none mt-0.5">@laymankad</div>
        </div>
        <div className="ml-auto">
          <ThemeToggle />
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-2 py-3">
        <ul role="navigation" aria-label="Main navigation">
          {navItems.map((item) => {
            const active =
              location.pathname === item.to ||
              (location.pathname === '/' && activeSection === item.to.replace(/^\//, ''))
            const Icon = getIcon(item.icon)
            return (
              <li key={item.to} className="mb-0.5">
                <Link
                  to={item.to}
                  className={cn(
                    'nav-item flex items-center gap-3 w-full',
                    active ? 'nav-item-active' : '',
                  )}
                  onClick={() => toggleMobile && toggleMobile()}
                >
                  <Icon size={18} strokeWidth={1.5} aria-hidden="true" />
                  {item.label}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      {/* Availability panel */}
      <div className="px-4 pb-4 pt-3 bg-bg border-t border-border">
        <div className="flex items-center gap-2 mb-1.5">
          <span className="w-2 h-2 rounded-full bg-success" aria-hidden="true" />
          <span className="text-xs font-medium text-success uppercase tracking-wide">Open to opportunities</span>
        </div>
        <p className="text-[11px] text-muted leading-none mb-3">Full Stack · Frontend · Freelance</p>
        <a href="mailto:laymankad02@gmail.com" className="btn-primary w-full">
          Download Resume
        </a>
      </div>
    </aside>
  )
}
