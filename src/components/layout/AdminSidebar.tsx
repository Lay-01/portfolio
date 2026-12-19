import { Link, useLocation } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { cn } from '../../lib/utils'
import { getIcon } from '../../lib/icons'
import { ThemeToggle } from '../ui/ThemeToggle'
import { LogOut, ChevronLeft } from 'lucide-react'
import { apiCall } from '../../pages/_adminApi'
import { useNavigate } from 'react-router-dom'
import { usePortfolio } from '../../hooks/usePortfolio'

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

export const ADMIN_SIDEBAR_WIDTH = '240px'
export const ADMIN_SIDEBAR_COLLAPSED_WIDTH = '72px'

interface AdminSidebarProps {
  isMobile?: boolean
  onClose?: () => void
  collapsed?: boolean
  onCollapseChange?: (collapsed: boolean) => void
}

export function AdminSidebar({ isMobile = false, onClose, collapsed = false, onCollapseChange }: AdminSidebarProps) {
  const location = useLocation()
  const navigate = useNavigate()
  const [email, setEmail] = useState<string>('')
  const { data: portfolioData } = usePortfolio()
  const logoSrc = portfolioData?.profile?.photo || ''

  useEffect(() => {
    apiCall<{ email: string }>('/api/admin/me')
      .then((d) => setEmail(d.email))
      .catch(() => {})
  }, [])

  const handleLogout = async () => {
    try {
      await apiCall('/api/admin/logout', { method: 'POST' })
    } catch {
      // ignored
    }
    localStorage.removeItem('admin_token')
    navigate('/')
  }

  const toggleCollapse = () => {
    const newCollapsed = !collapsed
    onCollapseChange?.(newCollapsed)
  }

  const isActive = (path: string) => {
    if (path === '/admin') return location.pathname === '/admin'
    return location.pathname.startsWith(path)
  }

  return (
    <aside
      className={cn(
        'fixed left-0 top-0 h-screen overflow-hidden border-r border-border bg-bg z-40 flex flex-col transition-all duration-300',
        collapsed ? 'w-[72px]' : 'w-[240px]',
        isMobile ? 'lg:hidden' : 'hidden lg:flex'
      )}
    >
      {/* Identity / Logo */}
      <div className={cn('flex items-center gap-3 px-4 py-4 bg-bg border-b border-border', collapsed && 'justify-center gap-0')}>
        {!collapsed && (
          <div className="relative w-9 h-9 shrink-0 rounded-[8px] overflow-hidden border border-border bg-secondary">
            {logoSrc ? (
              <img src={logoSrc} alt="Lay Mankad" className="w-full h-full object-cover" />
            ) : (
              <span className="w-full h-full block bg-elevated animate-pulse" />
            )}
          </div>
        )}
        {!collapsed && (
          <div className="min-w-0">
            <div className="text-[14px] font-semibold text-primary leading-none">Admin Panel</div>
            <div className="text-[11px] text-muted leading-none mt-0.5">Lay Mankad</div>
          </div>
        )}
        <div className={cn('ml-auto flex items-center gap-1', collapsed && 'ml-0')}>
          <ThemeToggle />
          <button
            onClick={toggleCollapse}
            className={cn(
              'flex items-center justify-center w-9 h-9 rounded-[6px] border border-border text-secondary-text hover:text-primary hover:bg-active transition-colors',
              collapsed && 'rotate-180'
            )}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!collapsed}
          >
            <ChevronLeft className="w-4 h-4 stroke-[1.5]" />
          </button>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-2 py-3" aria-label="Admin navigation">
        <ul role="list" className="space-y-0.5">
          {ADMIN_NAV.map((item) => {
            const active = isActive(item.to)
            const Icon = getIcon(item.icon)
            return (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className={cn(
                    'nav-item flex items-center gap-3 w-full',
                    active ? 'nav-item-active' : '',
                    collapsed && 'justify-center px-0',
                  )}
                  onClick={onClose}
                  title={collapsed ? item.label : undefined}
                  aria-label={collapsed ? item.label : undefined}
                >
                  <Icon size={18} strokeWidth={1.5} aria-hidden="true" />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      {/* User panel / Footer */}
      <div className={cn('px-4 pb-4 pt-3 bg-bg border-t border-border', collapsed && 'px-2 text-center')}>
        {!collapsed ? (
          <>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="w-2 h-2 rounded-full bg-success" aria-hidden="true" />
              <span className="text-xs font-medium text-success uppercase tracking-wide">Admin</span>
            </div>
            <p className="text-[11px] text-muted leading-none mb-3 truncate">{email || 'Loading...'}</p>
            <button
              onClick={handleLogout}
              className={cn(
                'flex items-center gap-1.5 w-full px-3 py-1.5 rounded-[6px] text-sm font-medium text-secondary-text hover:text-primary hover:bg-active transition-colors',
                collapsed && 'justify-center px-0'
              )}
              title={collapsed ? 'Sign out' : undefined}
            >
              <LogOut className="w-4 h-4 stroke-[1.5]" />
              {!collapsed && <span>Sign out</span>}
            </button>
          </>
        ) : (
          <button
            onClick={handleLogout}
            className="flex items-center justify-center w-9 h-9 rounded-[6px] border border-border text-secondary-text hover:text-primary hover:bg-active transition-colors mx-auto"
            title="Sign out"
          >
            <LogOut className="w-4 h-4 stroke-[1.5]" />
          </button>
        )}
      </div>
    </aside>
  )
}