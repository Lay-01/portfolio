import { useState } from 'react'
import { Section } from '../components/common/Section'
import { usePortfolio } from '../hooks/usePortfolio'
import { cn } from '../lib/utils'
import { Modal } from '../components/ui/Modal'
import { Icon } from '../lib/icons'

export function ProjectsPage() {
  const [filter, setFilter] = useState('All')
  const [selected, setSelected] = useState<any>(null)
  const { data, loading } = usePortfolio()

  if (loading) return <p className="p-6">Loading projects…</p>

  const projects = data?.projects ?? []
  const projectCategories = data?.projectCategories ?? ['All', 'Web Applications', 'AI & Automation']

  const filtered = filter === 'All' ? projects : projects.filter((p) => p.category === filter)

  return (
    <Section title="Projects" desc="Selected work — responsive web development and AI exploration.">
      <div className="flex flex-wrap gap-2 mb-6">
        {projectCategories.map((c) => (
          <button
            key={c}
            onClick={() => setFilter(c)}
            className={cn(
              'px-4 py-2 rounded-full text-[13px] font-medium border transition-colors min-h-[36px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus-ring',
              filter === c
                ? 'bg-active border-border text-primary'
                : 'bg-secondary border-border text-secondary-text hover:text-primary hover:bg-elevated',
            )}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {filtered.map((p) => (
          <ProjectCard key={p.id} project={p} onView={() => setSelected(p)} />
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="border border-border rounded-[12px] bg-secondary p-8 text-center text-sm text-muted">
          No projects in this category yet.
        </div>
      ) : null}

      <Modal isOpen={!!selected} onClose={() => setSelected(null)} title={selected?.title}>
        {selected ? <ProjectDetails project={selected} onClose={() => setSelected(null)} /> : null}
      </Modal>
    </Section>
  )
}

function ProjectCard({ project, onView }: { project: any; onView: () => void }) {
  return (
    <div className="border border-border bg-secondary rounded-[12px] overflow-hidden hover:border-active transition-colors">
      <div className="aspect-[16/10] bg-elevated relative overflow-hidden flex items-center justify-center">
        {project.image ? (
          <img src={project.image} alt={project.title} className="w-full h-full object-cover" loading="lazy" />
        ) : (
          <div className="text-center px-4">
            <div className="text-[13px] font-medium text-muted mb-1">Screenshot coming soon</div>
            <div className="text-[11px] text-muted">Add a project image in admin panel</div>
          </div>
        )}
      </div>
      <div className="p-4">
        <span className="text-[11px] font-semibold tracking-wider uppercase text-muted">{project.category}</span>
        <h3 className="text-[16px] font-semibold text-primary mt-1 mb-1.5">{project.title}</h3>
        <p className="text-[13px] text-secondary-text leading-relaxed mb-3">{project.description}</p>
        <div className="flex flex-wrap gap-1.5 mb-4">
          {project.stack.map((s: string) => (
            <span key={s} className="text-[11px] px-2 py-1 rounded-[6px] bg-elevated border border-border text-secondary-text">
              {s}
            </span>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {project.liveDemo ? (
            <a href={project.liveDemo} target="_blank" rel="noopener noreferrer" className="btn-secondary flex-1 justify-center">
              Live Demo <Icon name="external-link" size="chip" />
            </a>
          ) : (
            <span className="btn-secondary flex-1 justify-center">
              <Icon name="shield-alert" size="chip" className="mr-1.5 text-muted" /> Code link coming soon
            </span>
          )}
          <button onClick={onView} className="btn-primary flex-1 justify-center">
            View Details
          </button>
        </div>
      </div>
    </div>
  )
}

function ProjectDetails({ project, onClose }: { project: any; onClose: () => void }) {
  return (
    <div className="p-4 sm:p-5 space-y-5">
      <div>
        <h4 className="text-[12px] font-medium text-muted uppercase tracking-wide mb-1">Overview</h4>
        <p className="text-[14px] text-primary leading-relaxed">{project.overview}</p>
      </div>
      <div>
        <h4 className="text-[12px] font-medium text-muted uppercase tracking-wide mb-1">Problem</h4>
        <p className="text-[14px] text-secondary-text leading-relaxed">{project.problem}</p>
      </div>
      <div>
        <h4 className="text-[12px] font-medium text-muted uppercase tracking-wide mb-1.5">Key Features</h4>
        <ul className="text-[13px] text-secondary-text space-y-1 list-disc pl-4">
          {project.features.map((f: string) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
      </div>
      <div>
        <h4 className="text-[12px] font-medium text-muted uppercase tracking-wide mb-1.5">Technology Stack</h4>
        <div className="flex flex-wrap gap-1.5">
          {project.stack.map((s: string) => (
            <span key={s} className="text-[11px] px-2 py-1 rounded-[6px] bg-elevated border border-border text-secondary-text">{s}</span>
          ))}
        </div>
      </div>
      <div>
        <h4 className="text-[12px] font-medium text-muted uppercase tracking-wide mb-1">Development Approach</h4>
        <p className="text-[13px] text-secondary-text leading-relaxed">{project.approach}</p>
      </div>
      {project.liveDemo ? (
        <a href={project.liveDemo} target="_blank" rel="noopener noreferrer" className="btn-primary w-full">
          View Live Project <Icon name="external-link" size="chip" />
        </a>
      ) : (
        <div className="bg-secondary border border-border rounded-[10px] p-3 text-[13px] text-secondary-text">
          Live deployment link coming soon — contact via email for a walkthrough.
        </div>
      )}
      <div className="flex justify-end pt-2 border-t border-border">
        <button onClick={onClose} className="btn-secondary">
          Close
        </button>
      </div>
    </div>
  )
}