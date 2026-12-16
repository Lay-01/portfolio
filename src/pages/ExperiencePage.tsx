import { Section } from '../components/common/Section'
import { usePortfolio } from '../hooks/usePortfolio'

export function ExperiencePage() {
  const { data, loading } = usePortfolio()

  if (loading) return <p className="p-6">Loading experience…</p>

  const experience = data?.experience ?? []

  return (
    <Section title="Experience" desc="Professional timeline — internships, full-time roles and freelance work.">
      {(experience?.length ?? 0) === 0 ? (
        <div className="border border-border rounded-[12px] bg-secondary p-10 text-center space-y-2">
          <svg className="mx-auto w-10 h-10 text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
          </svg>
          <h3 className="text-[16px] font-semibold text-primary">No experience entries yet</h3>
          <p className="text-[13px] text-muted max-w-xs mx-auto">
            Add professional experience entries in the admin panel to populate this timeline.
          </p>
        </div>
      ) : (
        <div className="relative pl-8">
          <div className="absolute left-[10px] top-0 bottom-0 w-[1.5px] bg-border" aria-hidden="true" />
          {experience!.map((exp) => (
            <TimelineItem key={exp.id} exp={exp} />
          ))}
        </div>
      )}
    </Section>
  )
}

function TimelineItem({ exp }: { exp: any }) {
  const start = new Date(exp.start)
  const end = exp.end ? new Date(exp.end) : null
  const duration =
    exp.end && end
      ? `${end.getFullYear() - start.getFullYear()} yr${end.getFullYear() - start.getFullYear() !== 1 ? 's' : ''}`
      : `${start.getFullYear()} – Present`

  return (
    <div key={exp.id} className="relative mb-8 pl-8">
      <div className="absolute left-[8px] top-2 w-2 h-2 rounded-full bg-border" aria-hidden="true" />
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-shrink-0 w-[110px] md:w-auto flex items-center gap-2 text-xs text-muted md:text-left">
          <svg className="w-4 h-4 flex-shrink-0 text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span>{duration}</span>
        </div>
        <div className="flex-1 flex flex-col md:flex-row gap-4">
          <div className="flex-shrink-0">
            {exp.logo ? (
              <img src={exp.logo} alt={`${exp.company} logo`} className="w-8 h-8 rounded object-cover" />
            ) : (
              <div className="w-8 h-8 rounded-[6px] border border-border bg-elevated flex items-center justify-center">
                <svg className="w-5 h-5 text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 10h18M3 14h18m-9-4v8m-4 3h14a2 2 0 002-2v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2z" />
                </svg>
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-baseline gap-1.5">
              <h4 className="text-[15px] font-semibold text-primary">{exp.title}</h4>
              <span className="text-[12px] px-2 py-0.5 rounded-full border border-border bg-elevated text-secondary-text">
                {exp.type}
              </span>
            </div>
            <h5 className="text-[14px] text-secondary-text">{exp.company}</h5>
            <div className="flex items-center gap-1.5 text-[12px] text-muted mt-0.5">
              <svg className="w-4 h-4 text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              </svg>
              <span>{exp.location}</span>
              <span className="mx-0.5">·</span>
              <span>{exp.start} – {exp.end || 'Present'}</span>
            </div>
            {exp.responsibilities.length ? (
              <div className="mt-3">
                <p className="text-[12px] text-muted font-medium mb-1 uppercase tracking-wider">Responsibilities</p>
                <ul className="text-[13px] text-secondary-text space-y-1 list-disc pl-4">
                  {exp.responsibilities.map((r: string) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
              </div>
            ) : null}
            {exp.achievements.length ? (
              <div className="mt-3">
                <p className="text-[12px] text-muted font-medium mb-1 uppercase tracking-wider">Achievements</p>
                <ul className="text-[13px] text-secondary-text space-y-1 list-disc pl-4">
                  {exp.achievements.map((a: string) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  )
}