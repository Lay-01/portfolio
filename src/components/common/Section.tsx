import { cn } from '../../lib/utils'

interface SectionProps {
  children: React.ReactNode
  className?: string
  title?: string
  desc?: string
}

export function Section({ children, className, title, desc }: SectionProps) {
  return (
    <section data-tour="page" className={cn('card w-full overflow-hidden', className)}>
      {title || desc ? (
        <div className="px-4 sm:px-6 pt-4 sm:pt-5 pb-3 border-b border-border">
          {title ? <h1 className="page-title">{title}</h1> : null}
          {desc ? <p className="page-desc">{desc}</p> : null}
        </div>
      ) : null}
      <div className="p-4 sm:p-6">{children}</div>
    </section>
  )
}
