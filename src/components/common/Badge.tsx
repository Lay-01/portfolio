import { cn } from '../../lib/utils'

interface BadgeProps {
  children: React.ReactNode
  className?: string
  dot?: boolean
}

export function Badge({ children, className, dot }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 bg-elevated border border-border rounded-full px-3 py-1 text-[12px] font-medium text-primary',
        className,
      )}
    >
      {dot ? <span className="w-2 h-2 rounded-full bg-success" aria-hidden="true" /> : null}
      {children}
    </span>
  )
}
