import { cn } from '../../lib/utils'

interface StatRowProps {
  stats: { value: string; label: string }[]
  className?: string
}

export function StatRow({ stats, className }: StatRowProps) {
  return (
    <div className={cn('flex items-center gap-8 flex-wrap', className)}>
      {stats.map((s) => (
        <div key={s.label} className="flex items-baseline gap-1.5">
          <span className="text-[15px] font-semibold text-primary">{s.value}</span>
          <span className="text-[14px] text-secondary-text">{s.label}</span>
        </div>
      ))}
    </div>
  )
}
