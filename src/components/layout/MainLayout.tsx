import { Outlet, useLocation } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { MobileHeader } from './MobileHeader'
import { MobileDrawer } from './MobileDrawer'
import { useState } from 'react'

export const SIDEBAR_WIDTH = '240px'

export function MainLayout() {
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className="relative h-screen flex flex-col overflow-hidden">
      <MobileHeader mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} location={location} />

      <div className="flex-1 min-h-0 overflow-hidden relative flex">
        <Sidebar />

        <MobileDrawer isOpen={mobileOpen} onClose={() => setMobileOpen(false)} />

        <main className="flex-1 min-w-0 overflow-y-auto overflow-x-hidden bg-bg relative z-10 lg:ml-[240px]">
          <div className="max-w-[1000px] mx-auto px-5 py-6 sm:px-6 lg:px-8">
            <Outlet context={{ location }} />
          </div>
        </main>
      </div>
    </div>
  )
}
