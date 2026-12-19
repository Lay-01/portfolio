import { Outlet, useLocation } from 'react-router-dom'
import { TopNav } from './TopNav'
import { AssistantWidget } from '../assistant/AssistantWidget'
import { PortfolioTour } from '../tour/PortfolioTour'

export const SIDEBAR_WIDTH = '240px'

export function MainLayout() {
  const location = useLocation()

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-bg">
      <TopNav />

      <div className="flex-1 min-h-0 overflow-hidden relative">
        <main className="h-full overflow-y-auto overflow-x-hidden bg-bg relative">
          <div className="mx-auto w-full max-w-[1128px] px-3 sm:px-6 py-4 pb-24 md:pb-10">
            <Outlet context={{ location }} />
          </div>
        </main>
      </div>

      <AssistantWidget />
      <PortfolioTour />
    </div>
  )
}
