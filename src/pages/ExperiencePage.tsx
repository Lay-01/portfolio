import { Building2 } from 'lucide-react'
import { Section } from '../components/common/Section'
import { usePortfolio } from '../hooks/usePortfolio'

export function ExperiencePage() {
  const { data, loading } = usePortfolio()

  if (loading) return <p className="p-6">Loading experience…</p>

  const experience = data?.experience ?? []

  return (
    <Section title="Experience" desc="Professional timeline — internships, full-time roles and freelance work.">
      {(experience?.length ?? 0) === 0 ? (
        <div className="border border-border rounded-[8px] bg-elevated p-10 text-center space-y-2">
          <Building2 size={32} strokeWidth={1.5} className="mx-auto text-muted" aria-hidden="true" />
          <h3 className="text-[16px] font-semibold text-primary">No experience entries yet</h3>
          <p className="text-[13px] text-muted max-w-xs mx-auto">
            Add professional experience entries in the admin panel to populate this timeline.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-border">
          {experience!.map((exp) => (
            <ExperienceItem key={exp.id} exp={exp} />
          ))}
        </div>
      )}
    </Section>
  )
}

function ExperienceItem({ exp }: { exp: any }) {
  return (
    <div className="flex gap-3 py-4 first:pt-0 last:pb-0">
      <div className="flex-shrink-0">
        {exp.logo ? (
          <img src={exp.logo} alt={`${exp.company} logo`} className="w-[48px] h-[48px] rounded-[4px] object-cover border border-border" loading="lazy" decoding="async" />
        ) : (
          <div className="w-[48px] h-[48px] rounded-[4px] border border-border bg-elevated flex items-center justify-center">
            <Building2 size={22} strokeWidth={1.5} className="text-secondary-text" aria-hidden="true" />
          </div>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <h4 className="text-[16px] font-semibold text-primary leading-snug">{exp.title}</h4>
          <span className="hidden sm:block shrink-0 text-[13px] text-muted">
            {exp.start} – {exp.end || 'Present'}
          </span>
        </div>
        <p className="text-[14px] text-primary mt-0.5">
          {exp.company} · {exp.type}
        </p>
        <p className="text-[13px] text-muted mt-0.5">
          {exp.location} · <span className="sm:hidden">{exp.start} – {exp.end || 'Present'}</span>
        </p>
        {exp.responsibilities.length ? (
          <div className="mt-2">
            <p className="text-[13px] font-semibold text-primary mb-1">Responsibilities</p>
            <ul className="text-[13px] text-secondary-text space-y-1 list-disc pl-4">
              {exp.responsibilities.map((r: string) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </div>
        ) : null}
        {exp.achievements.length ? (
          <div className="mt-2">
            <p className="text-[13px] font-semibold text-primary mb-1">Achievements</p>
            <ul className="text-[13px] text-secondary-text space-y-1 list-disc pl-4">
              {exp.achievements.map((a: string) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </div>
  )
}
