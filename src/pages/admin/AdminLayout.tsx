import { Outlet, useLocation } from 'react-router-dom'
import { useState } from 'react'
import { AdminSidebar } from '../../components/layout/AdminSidebar'
import { AdminMobileHeader } from '../../components/layout/AdminMobileHeader'
import { AdminMobileDrawer } from '../../components/layout/AdminMobileDrawer'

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
          className="flex-1 min-w-0 overflow-y-auto overflow-x-hidden bg-background relative z-10 lg:ml-[240px]"
          style={{ marginLeft: sidebarCollapsed ? '72px' : '240px' }}
        >
          <div className="max-w-[1400px] mx-auto px-5 py-6 sm:px-6 lg:px-8">
            <Outlet context={{ location }} />
          </div>
        </main>
      </div>
    </div>
  )
}