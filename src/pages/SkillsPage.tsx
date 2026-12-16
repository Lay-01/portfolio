import { Section } from '../components/common/Section'
import { usePortfolio } from '../hooks/usePortfolio'

const CATEGORY_ICONS: Record<string, string> = {
  'Frontend Development': 'code',
  'Backend Development': 'cpu',
  'Databases': 'database',
  'Programming Languages': 'terminal',
  'Development Tools': 'bar-chart-3',
  'UI/UX and Design': 'image',
  'Professional Skills': 'user',
}

export function SkillsPage() {
  const { data, loading } = usePortfolio()

  if (loading) return <p className="p-6">Loading skills…</p>

  const skills = data?.skills ?? []
  const skillCategories = data?.skillCategories ?? []

  return (
    <Section title="Skills" desc="A structured directory of technical and professional capabilities.">
      <div className="space-y-6">
        {skillCategories.map((category) => {
          const categorySkills = skills.filter((s) => s.category === category)
          return (
            <div key={category} className="border border-border bg-secondary rounded-[12px] p-4">
              <div className="flex items-center gap-3 mb-3">
                <span className="w-9 h-9 rounded-[8px] border border-border bg-elevated flex items-center justify-center">
                  <span className="text-[13px] text-muted">{CATEGORY_ICONS[category] ?? 'code'}</span>
                </span>
                <h2 className="text-[15px] font-semibold text-primary">{category}</h2>
                <span className="ml-auto text-[11px] text-muted">{categorySkills.length} skills</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {categorySkills.map((s) => (
                  <span
                    key={s.id}
                    className="inline-flex items-center gap-2 bg-elevated border border-border rounded-[8px] px-3 py-2 text-[13px] text-primary hover:bg-active transition-colors"
                  >
                    {s.icon ? (
                      <img src={s.icon} alt={s.name} className="w-4 h-4" />
                    ) : (
                      <span className="text-muted" />
                    )}
                    {s.name}
                  </span>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </Section>
  )
}