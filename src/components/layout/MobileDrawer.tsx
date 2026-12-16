import { Link, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { cn } from '../../lib/utils'
import { getIcon } from '../../lib/icons'

const navItems: { label: string; icon: string; to: string }[] = [
  { label: 'Profile', icon: 'user', to: '/' },
  { label: 'Skills', icon: 'layers', to: '/skills' },
  { label: 'Projects', icon: 'folder', to: '/projects' },
  { label: 'Experience', icon: 'briefcase', to: '/experience' },
  { label: 'Extracurriculars', icon: 'trophy', to: '/extracurricular' },
  { label: 'Certificates', icon: 'award', to: '/certificates' },
  { label: 'Contact Me', icon: 'send', to: '/contact' },
]

interface MobileDrawerProps {
  isOpen: boolean
  onClose: () => void
}

export function MobileDrawer({ isOpen, onClose }: MobileDrawerProps) {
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
            initial={{ translateY: '100%' }}
            animate={{ translateY: 0 }}
            exit={{ translateY: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed left-0 right-0 top-[48px] bottom-0 z-[70] bg-elevated border-t border-border lg:hidden overflow-y-auto transform"
          >
            <div className="px-4 py-3">
              <nav role="navigation" aria-label="Mobile navigation">
                <ul className="space-y-0.5">
                  {navItems.map((item) => {
                    const active = location.pathname === item.to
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
            </div>
          </motion.div>
        </>
      ) : null}
    </AnimatePresence>
  )
}
