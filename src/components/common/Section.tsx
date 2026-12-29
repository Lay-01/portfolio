import { useLocation } from 'react-router-dom'
import { cn } from '../../lib/utils'

interface SectionProps {
  children: React.ReactNode
  className?: string
  title?: string
  desc?: string
}

export function Section({ children, className, title, desc }: SectionProps) {
  const { pathname } = useLocation()
  // The home page already has one h1 (the owner's name in the profile card),
  // so section titles there are h2. Sub-pages use their section title as the
  // single h1.
  const Heading = pathname === '/' ? 'h2' : 'h1'

  return (
    <section data-tour="page" className={cn('card w-full overflow-hidden', className)}>
      {title || desc ? (
        <div className="px-4 sm:px-6 pt-4 sm:pt-5 pb-3 border-b border-border">
          {title ? <Heading className="page-title">{title}</Heading> : null}
          {desc ? <p className="page-desc">{desc}</p> : null}
        </div>
      ) : null}
      <div className="p-4 sm:p-6">{children}</div>
    </section>
  )
}
