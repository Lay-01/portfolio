import { useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Section } from '../components/common/Section'
import { usePortfolio } from '../hooks/usePortfolio'
import { cn } from '../lib/utils'
import { Modal } from '../components/ui/Modal'
import { Icon } from '../lib/icons'

export function ProjectsPage({ carousel = false }: { carousel?: boolean } = {}) {
  const trackRef = useRef<HTMLDivElement>(null)
  const slide = (dir: 1 | -1) => {
    const el = trackRef.current
    if (!el) return
    el.scrollBy({ left: dir * (el.clientWidth * 0.9), behavior: 'smooth' })
  }
  const [searchParams] = useSearchParams()
  const query = (searchParams.get('q') ?? '').trim().toLowerCase()
  const [filter, setFilter] = useState('All')
  const [selected, setSelected] = useState<any>(null)
  const { data, loading } = usePortfolio()

  if (loading) return <p className="p-6">Loading projects…</p>

  const projects = data?.projects ?? []
  const projectCategories = data?.projectCategories ?? ['All', 'Web Applications', 'AI & Automation']

  const byCategory = filter === 'All' ? projects : projects.filter((p) => p.category === filter)
  const filtered = query
    ? byCategory.filter((p) =>
        [p.title, p.description, p.category, ...(p.stack ?? [])]
          .join(' ')
          .toLowerCase()
          .includes(query),
      )
    : byCategory

  return (
    <Section title="Projects" desc="Selected work — responsive web development and AI exploration.">
      <div className="flex flex-wrap gap-2 mb-5">
        {projectCategories.map((c) => (
          <button
            key={c}
            onClick={() => setFilter(c)}
            className={cn(
              'px-4 py-1.5 rounded-full text-[13px] font-semibold border transition-colors min-h-[32px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus-ring',
              filter === c
                ? 'bg-[rgb(var(--accent-rgb)/0.12)] border-accent text-accent'
                : 'bg-transparent border-border text-secondary-text hover:bg-elevated hover:text-primary',
            )}
          >
            {c}
          </button>
        ))}
      </div>

      {query ? (
        <p className="text-[13px] text-secondary-text mb-4">
          Search results for “{searchParams.get('q')}” — {filtered.length} found
        </p>
      ) : null}

      {carousel ? (
        <div className="relative">
          {filtered.length > 3 ? (
            <div className="flex justify-end gap-2 mb-2">
              <button
                type="button"
                onClick={() => slide(-1)}
                aria-label="Previous projects"
                className="w-8 h-8 rounded-full border border-border bg-elevated text-secondary-text hover:text-primary hover:bg-active flex items-center justify-center"
              >
                <Icon name="chevron-left" size={16} />
              </button>
              <button
                type="button"
                onClick={() => slide(1)}
                aria-label="Next projects"
                className="w-8 h-8 rounded-full border border-border bg-elevated text-secondary-text hover:text-primary hover:bg-active flex items-center justify-center"
              >
                <Icon name="chevron-right" size={16} />
              </button>
            </div>
          ) : null}
          <div
            ref={trackRef}
            className="flex gap-2.5 sm:gap-3 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {filtered.map((p) => (
              <div
                key={p.id}
                className="snap-start shrink-0 w-full sm:w-[calc(50%-6px)] lg:w-[calc(33.333%-8px)]"
              >
                <ProjectCard project={p} onView={() => setSelected(p)} />
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-3">
          {filtered.map((p) => (
            <ProjectCard key={p.id} project={p} onView={() => setSelected(p)} />
          ))}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="border border-border rounded-[8px] bg-elevated p-8 text-center text-sm text-muted">
          No projects found.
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
    <div className="border border-border bg-secondary rounded-[8px] overflow-hidden hover:border-accent/50 transition-colors flex flex-col">
      <div className="h-[110px] sm:h-auto sm:aspect-[16/9] bg-elevated relative overflow-hidden flex items-center justify-center">
        {project.image ? (
          <img src={project.image} alt={project.title} className="w-full h-full object-cover" loading="lazy" decoding="async" />
        ) : (
          <div className="text-center px-4">
            <div className="text-[13px] font-medium text-muted mb-1">Screenshot coming soon</div>
            <div className="text-[11px] text-muted">Add a project image in admin panel</div>
          </div>
        )}
      </div>
      <div className="p-3 flex-1 flex flex-col">
        <span className="text-[10px] font-semibold tracking-wider uppercase text-muted">{project.category}</span>
        <h3 className="text-[14px] font-semibold text-primary mt-1 mb-1">{project.title}</h3>
        <p className="text-[12px] text-secondary-text leading-snug mb-2.5 flex-1 line-clamp-3">{project.description}</p>
        <div className="flex flex-wrap gap-1 mb-3">
          {project.stack.slice(0, 3).map((s: string) => (
            <span key={s} className="text-[10px] font-medium px-1.5 py-0.5 rounded-[4px] bg-elevated border border-border text-secondary-text">
              {s}
            </span>
          ))}
        </div>
        <div className="flex flex-col sm:flex-row gap-1.5">
          {project.liveDemo ? (
            <a href={project.liveDemo} target="_blank" rel="noopener noreferrer" className="btn-secondary w-full sm:flex-1 justify-center text-[12px] py-1.5 px-2">
              Live Demo <Icon name="external-link" size="chip" />
            </a>
          ) : (
            <span className="btn-secondary w-full sm:flex-1 justify-center opacity-60 text-center text-[12px] py-1.5 px-2">
              <Icon name="shield-alert" size="chip" className="mr-1 shrink-0" /> Code coming soon
            </span>
          )}
          <button onClick={onView} className="btn-primary w-full sm:flex-1 justify-center text-[12px] py-1.5 px-2">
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
        <h4 className="text-[13px] font-semibold text-primary mb-1">Overview</h4>
        <p className="text-[14px] text-secondary-text leading-relaxed">{project.overview}</p>
      </div>
      <div>
        <h4 className="text-[13px] font-semibold text-primary mb-1">Problem</h4>
        <p className="text-[14px] text-secondary-text leading-relaxed">{project.problem}</p>
      </div>
      <div>
        <h4 className="text-[13px] font-semibold text-primary mb-1.5">Key Features</h4>
        <ul className="text-[13px] text-secondary-text space-y-1 list-disc pl-4">
          {project.features.map((f: string) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
      </div>
      <div>
        <h4 className="text-[13px] font-semibold text-primary mb-1.5">Technology Stack</h4>
        <div className="flex flex-wrap gap-1.5">
          {project.stack.map((s: string) => (
            <span key={s} className="text-[11px] font-medium px-2 py-1 rounded-[4px] bg-elevated border border-border text-secondary-text">{s}</span>
          ))}
        </div>
      </div>
      <div>
        <h4 className="text-[13px] font-semibold text-primary mb-1">Development Approach</h4>
        <p className="text-[13px] text-secondary-text leading-relaxed">{project.approach}</p>
      </div>
      {project.liveDemo ? (
        <a href={project.liveDemo} target="_blank" rel="noopener noreferrer" className="btn-primary w-full">
          View Live Project <Icon name="external-link" size="chip" />
        </a>
      ) : (
        <div className="bg-elevated border border-border rounded-[8px] p-3 text-[13px] text-secondary-text">
          Live deployment link coming soon — contact via email for a walkthrough.
        </div>
      )}
      <div className="flex justify-end pt-3 border-t border-border">
        <button onClick={onClose} className="btn-secondary">
          Close
        </button>
      </div>
    </div>
  )
}
