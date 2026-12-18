import { Section } from '../components/common/Section'
import { usePortfolio } from '../hooks/usePortfolio'
import { Icon } from '../lib/icons'

export function ExtracurricularsPage() {
  const { data, loading } = usePortfolio()

  if (loading) return <p className="p-6">Loading extracurriculars…</p>

  const extracurriculars = data?.extracurriculars ?? []

  return (
    <Section title="Extracurriculars" desc="Personality beyond code — performance arts, public speaking and music.">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {extracurriculars.map((e) => (
          <ActivityCard key={e.id} activity={e} />
        ))}
      </div>
    </Section>
  )
}

function ActivityCard({ activity }: { activity: any }) {
  return (
    <article className="border border-border bg-elevated rounded-[8px] overflow-hidden flex flex-col h-full group">
      <div className="relative h-[150px] overflow-hidden bg-secondary flex items-center justify-center">
        {activity.media ? (
          <img src={activity.media} alt={activity.title} className="w-full h-full object-cover" loading="lazy" />
        ) : activity.iconName ? (
          <Icon name={activity.iconName} size="display" className="text-muted" />
        ) : (
          <span className="text-[12px] text-muted">Image coming soon</span>
        )}
      </div>
      <div className="p-4 flex-1 flex flex-col">
        <h3 className="text-[15px] font-semibold text-primary leading-snug">{activity.title}</h3>
        <p className="text-[13px] text-secondary-text leading-relaxed mt-2 flex-1">{activity.description}</p>
        {activity.link ? (
          <a href={activity.link} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1 text-[13px] font-semibold text-accent hover:underline">
            Learn more
          </a>
        ) : null}
      </div>
    </article>
  )
}
