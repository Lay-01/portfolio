import { cn } from '../../lib/utils'

interface SectionProps {
  children: React.ReactNode
  className?: string
  title?: string
  desc?: string
}

export function Section({ children, className, title, desc }: SectionProps) {
  return (
    <section className={cn('w-full', className)}>
      {title || desc ? (
        <div className="mb-8">
          {title ? <h1 className="page-title">{title}</h1> : null}
          {desc ? <p className="page-desc max-w-[680px]">{desc}</p> : null}
        </div>
      ) : null}
      {children}
    </section>
  )
}
