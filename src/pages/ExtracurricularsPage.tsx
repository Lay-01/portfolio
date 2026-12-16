import { Section } from '../components/common/Section'
import { usePortfolio } from '../hooks/usePortfolio'

export function ExtracurricularsPage() {
  const { data, loading } = usePortfolio()

  if (loading) return <p className="p-6">Loading extracurriculars…</p>

  const extracurriculars = data?.extracurriculars ?? []

  return (
    <Section title="Extracurriculars" desc="Personality beyond code — performance arts, public speaking and music.">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {extracurriculars.map((e) => (
          <ActivityCard key={e.id} activity={e} />
        ))}
      </div>
    </Section>
  )
}

function ActivityCard({ activity }: { activity: any }) {
  return (
    <article className="border border-border bg-secondary rounded-[12px] overflow-hidden flex flex-col h-full group">
      <div className="relative h-[150px] overflow-hidden bg-elevated flex items-center justify-center">
        {activity.media ? (
          <img src={activity.media} alt={activity.title} className="w-full h-full object-cover" loading="lazy" />
        ) : (
          <div className="text-center px-4">
            <span className="text-[12px] text-muted">Image coming soon</span>
          </div>
        )}
      </div>
      <div className="p-4 flex-1 flex flex-col">
        <h3 className="text-[15px] font-semibold text-primary leading-none">{activity.title}</h3>
        <p className="text-[13px] text-secondary-text leading-relaxed mt-2.5 flex-1">{activity.description}</p>
        {activity.link ? (
          <a href={activity.link} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-1 text-[12px] font-medium text-accent underline-offset-4 hover:text-accent/[0.9]">
            Learn more
          </a>
        ) : null}
      </div>
    </article>
  )
}