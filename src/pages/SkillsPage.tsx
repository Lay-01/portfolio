import { Section } from '../components/common/Section'
import { usePortfolio } from '../hooks/usePortfolio'
import { Icon } from '../lib/icons'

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
      <div className="divide-y divide-border">
        {skillCategories.map((category) => {
          const categorySkills = skills.filter((s) => s.category === category)
          return (
            <div key={category} className="py-4 first:pt-0 last:pb-0">
              <div className="flex items-center gap-2 mb-3">
                <Icon name={CATEGORY_ICONS[category] ?? 'code'} size="inline" className="text-muted" />
                <h2 className="text-[15px] font-semibold text-primary">{category}</h2>
                <span className="ml-auto text-[12px] text-muted">{categorySkills.length} skills</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {categorySkills.map((s) => (
                  <span key={s.id} className="chip">
                    {s.icon ? (
                      <img src={s.icon} alt="" className="w-4 h-4" loading="lazy" decoding="async" />
                    ) : null}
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
