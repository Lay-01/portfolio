import { Link, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { cn } from '../../lib/utils'
import { getIcon } from '../../lib/icons'

const ADMIN_NAV = [
  { to: '/admin', label: 'Dashboard', icon: 'bar-chart-3' },
  { to: '/admin/inquiries', label: 'Inquiries', icon: 'mail' },
  { to: '/admin/profile', label: 'Profile', icon: 'user' },
  { to: '/admin/projects', label: 'Projects', icon: 'folder' },
  { to: '/admin/skills', label: 'Skills', icon: 'wrench' },
  { to: '/admin/education', label: 'Education', icon: 'graduation-cap' },
  { to: '/admin/experience', label: 'Experience', icon: 'briefcase' },
  { to: '/admin/certificates', label: 'Certificates', icon: 'award' },
  { to: '/admin/extracurriculars', label: 'Extracurriculars', icon: 'users' },
  { to: '/admin/social', label: 'Social', icon: 'share-2' },
  { to: '/admin/resume', label: 'Resume', icon: 'file-text' },
]

interface AdminMobileDrawerProps {
  isOpen: boolean
  onClose: () => void
}

export function AdminMobileDrawer({ isOpen, onClose }: AdminMobileDrawerProps) {
  const location = useLocation()

  return (
    <AnimatePresence>
      {isOpen ? (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 z-[60] lg:hidden"
            onClick={onClose}
          />
          <motion.div
            initial={{ translateX: '-100%' }}
            animate={{ translateX: 0 }}
            exit={{ translateX: '-100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed left-0 top-[60px] bottom-0 w-[280px] max-w-[85vw] z-[70] bg-elevated border-r border-border lg:hidden overflow-y-auto"
          >
            <div className="px-4 py-3">
              <div className="flex items-center justify-between mb-4">
                <span className="text-[14px] font-semibold text-primary">Admin Panel</span>
                <button
                  onClick={onClose}
                  className="p-2 text-secondary-text hover:text-primary hover:bg-elevated rounded-[6px]"
                  aria-label="Close navigation menu"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M18 6L6 18M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <nav role="navigation" aria-label="Admin mobile navigation">
                <ul className="space-y-0.5">
                  {ADMIN_NAV.map((item) => {
                    const active = location.pathname === item.to || (item.to !== '/admin' && location.pathname.startsWith(item.to))
                    const Icon = getIcon(item.icon)
                    return (
                      <li key={item.to} className="mb-0.5">
                        <Link
                          to={item.to}
                          onClick={onClose}
                          className={cn(
                            'flex items-center gap-3 px-3 py-2.5 rounded-[8px] text-secondary-text text-[14px] font-medium min-h-[44px]',
                            active ? 'bg-active text-primary' : 'hover:bg-elevated hover:text-primary',
                          )}
                        >
                          <Icon size={18} strokeWidth={1.5} aria-hidden="true" />
                          {item.label}
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              </nav>
              <div className="mt-6 pt-4 border-t border-border">
                <button
                  onClick={onClose}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-[8px] text-secondary-text text-[14px] font-medium min-h-[44px] w-full hover:bg-elevated hover:text-primary"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                    <polyline points="16 17 21 12 16 7" />
                    <line x1="21" y1="12" x2="9" y2="12" />
                  </svg>
                  Sign out
                </button>
              </div>
            </div>
          </motion.div>
        </>
      ) : null}
    </AnimatePresence>
  )
}