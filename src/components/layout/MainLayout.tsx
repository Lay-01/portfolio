import { Link, Outlet, useLocation } from 'react-router-dom'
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
            <footer className="mt-6 border-t border-border pt-4 pb-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-[12px] text-muted">
              <p>Lay Mankad — web developer in Bengaluru, India</p>
              <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-4 gap-y-1">
                <Link to="/projects" className="hover:text-primary">Web development projects</Link>
                <Link to="/skills" className="hover:text-primary">Skills</Link>
                <Link to="/experience" className="hover:text-primary">Experience</Link>
                <Link to="/contact" className="hover:text-primary">Hire me / Contact</Link>
              </nav>
            </footer>
          </div>
        </main>
      </div>

      <AssistantWidget />
      <PortfolioTour />
    </div>
  )
}
