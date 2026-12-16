import type { Location } from 'react-router-dom'
import { ThemeToggle } from '../ui/ThemeToggle'

interface MobileHeaderProps {
  mobileOpen: boolean
  setMobileOpen: (open: boolean) => void
  location: Location
}

const pageTitles: Record<string, string> = {
  '/': 'Profile',
  '/skills': 'Skills',
  '/projects': 'Projects',
  '/experience': 'Experience',
  '/extracurricular': 'Extracurriculars',
  '/certificates': 'Certificates',
  '/contact': 'Contact Me',
}

export function MobileHeader({ mobileOpen, setMobileOpen, location }: MobileHeaderProps) {
  const title = pageTitles[location.pathname] ?? 'Profile'

  return (
    <header className="lg:hidden flex items-center gap-3 px-3 py-2 border-b border-border bg-bg z-50 relative">
      <div className="flex items-center gap-2.5 shrink-0">
        <div className="relative w-[28px] h-[28px] rounded-[6px] overflow-hidden border border-border bg-secondary">
          <img src="/laymp.jpg" alt="Lay Mankad" className="w-full h-full object-cover" />
        </div>
        <span className="text-[14px] font-medium text-primary">{title}</span>
      </div>
      <div className="ml-auto flex items-center gap-2">
        <ThemeToggle />
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2.5 -mr-1 text-secondary-text hover:text-primary hover:bg-elevated rounded-[8px] min-h-[44px] min-w-[44px] flex items-center justify-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus-ring"
          aria-label="Open navigation menu"
          aria-expanded={mobileOpen}
        >
          <svg className={mobileOpen ? 'w-5 h-5 rotate-90' : 'w-5 h-5'} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={mobileOpen ? 'M6 18L18 6M6 6l12 12' : 'M3.75 6.75h16.5M3.75 12h16.5M3.75 17.25h16.5'} />
          </svg>
        </button>
      </div>
    </header>
  )
}
