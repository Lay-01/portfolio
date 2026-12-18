import { Outlet, useLocation } from 'react-router-dom'
import { useState } from 'react'
import { AdminSidebar } from '../../components/layout/AdminSidebar'
import { AdminMobileHeader } from '../../components/layout/AdminMobileHeader'
import { AdminMobileDrawer } from '../../components/layout/AdminMobileDrawer'
import { cn } from '../../lib/utils'

export function AdminLayout() {
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  return (
    <div className="relative h-screen flex flex-col overflow-hidden">
      <AdminMobileHeader mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} location={location} />

      <div className="flex-1 min-h-0 overflow-hidden relative flex">
        <AdminSidebar
          isMobile={false}
          collapsed={sidebarCollapsed}
          onCollapseChange={setSidebarCollapsed}
        />

        <AdminMobileDrawer isOpen={mobileOpen} onClose={() => setMobileOpen(false)} />

        <main
          className={cn(
            'flex-1 min-w-0 overflow-y-auto overflow-x-hidden bg-background relative z-10 ml-0',
            sidebarCollapsed ? 'lg:ml-[72px]' : 'lg:ml-[240px]'
          )}
        >
          <div className="max-w-[1400px] mx-auto px-3 py-4 sm:px-6 sm:py-6 lg:px-8">
            <Outlet context={{ location }} />
          </div>
        </main>
      </div>
    </div>
  )
}