import { useEffect, useState } from 'react'
import { apiCall, savePortfolio } from '../_adminApi'
import {
  EditorPage, inputClass, Field, ImageField, ItemCard, LoadingBlock, ErrorBlock,
  useSavedFlag, moveItem,
} from './ui'

interface ProjectItem {
  id: string
  title: string
  category: string
  description: string
  overview: string
  problem: string
  approach: string
  stack: string
  features: string
  image: string | null
  liveDemo: string | null
  sourceCode: string | null
}

const splitList = (value: string | string[] | null | undefined): string[] => {
  if (Array.isArray(value)) return value.map((s) => String(s).trim()).filter(Boolean)
  return String(value || '').split(',').map((s) => s.trim()).filter(Boolean)
}

export function AdminProjectsEditor() {
  const [items, setItems] = useState<ProjectItem[]>([])
  const [categories, setCategories] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, flashSaved] = useSavedFlag()
  const [error, setError] = useState<string | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)

  useEffect(() => {
    Promise.all([
      apiCall<{ projects: any[] }>('/api/portfolio/projects'),
      apiCall<{ projectCategories: string[] | null }>('/api/portfolio/projectCategories').catch(() => ({ projectCategories: null })),
    ])
      .then(([projectsRes, catsRes]) => {
        const mapped: ProjectItem[] = (projectsRes.projects || []).map((p: any) => ({
          id: p.id || `new_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          title: p.title || '',
          category: p.category || '',
          description: p.description || '',
          overview: p.overview || '',
          problem: p.problem || '',
          approach: p.approach || '',
          stack: Array.isArray(p.stack) ? p.stack.join(', ') : String(p.stack || ''),
          features: Array.isArray(p.features) ? p.features.join(', ') : String(p.features || ''),
          image: p.image ?? null,
          liveDemo: p.liveDemo ?? null,
          sourceCode: p.sourceCode ?? null,
        }))
        setItems(mapped)
        const loadedCats = Array.isArray(catsRes.projectCategories)
          ? catsRes.projectCategories.filter((c) => c && c !== 'All')
          : []
        setCategories(loadedCats)
        setLoading(false)
      })
      .catch((err: unknown) => { setError((err as Error).message || 'Failed to load'); setLoading(false) })
  }, [])

  const change = (idx: number, field: keyof ProjectItem, value: string | null) =>
    setItems((prev) => prev.map((i, j) => (j === idx ? { ...i, [field]: value } : i)))

  const removeItem = (idx: number) => {
    if (!window.confirm(`Delete project "${items[idx].title || 'Untitled'}"?`)) return
    setItems((prev) => prev.filter((_, j) => j !== idx))
  }

  const save = async () => {
    setSaveError(null)
    if (items.some((i) => !i.title.trim())) {
      setSaveError('Give every project a title before saving.')
      return
    }
    setSaving(true)
    try {
      const payload = items.map((i) => ({
        ...i,
        title: i.title.trim(),
        category: (i.category || '').trim() || 'Web Applications',
        description: i.description.trim(),
        overview: i.overview.trim(),
        problem: i.problem.trim(),
        approach: i.approach.trim(),
        stack: splitList(i.stack),
        features: splitList(i.features),
        liveDemo: i.liveDemo?.trim() || null,
        sourceCode: i.sourceCode?.trim() || null,
      }))
      await savePortfolio('projects', payload)
      setItems((prev) => prev.map((i) => ({ ...i, category: (i.category || '').trim() || 'Web Applications' })))
      flashSaved()
    } catch (err: unknown) { setSaveError((err as Error).message || 'Save failed') }
    finally { setSaving(false) }
  }

  const addProject = () =>
    setItems((prev) => [
      ...prev,
      {
        id: `new_${Date.now()}`,
        title: '',
        category: categories[0] || 'Web Applications',
        description: '',
        overview: '',
        problem: '',
        approach: '',
        stack: '',
        features: '',
        image: null,
        liveDemo: null,
        sourceCode: null,
      },
    ])

  if (loading) return <LoadingBlock label="Loading projects…" />
  if (error) return <ErrorBlock message={error} />

  const categoryOptions = Array.from(new Set([
    ...categories,
    'Web Applications',
    'AI & Automation',
    ...items.map((i) => i.category).filter(Boolean),
  ]))

  return (
    <EditorPage
      title="Edit Projects"
      subtitle="Add, edit, reorder or remove portfolio projects."
      saving={saving}
      onSave={save}
      saved={saved}
      saveError={saveError}
      onAdd={addProject}
      addLabel="Add project"
    >
      {items.length === 0 ? (
        <p className="text-sm text-muted">No projects yet. Use &quot;Add project&quot; to create one.</p>
      ) : null}

      <div className="space-y-2.5">
        {items.map((item, idx) => (
          <ItemCard
            key={item.id || idx}
            title={item.title}
            subtitle={item.category}
            index={idx}
            total={items.length}
            defaultOpen={item.id.startsWith('new_') || items.length === 1}
            onMoveUp={idx > 0 ? () => setItems((prev) => moveItem(prev, idx, -1)) : undefined}
            onMoveDown={idx < items.length - 1 ? () => setItems((prev) => moveItem(prev, idx, 1)) : undefined}
            onDelete={() => removeItem(idx)}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Field label="Title">
                <input value={item.title || ''} onChange={(e) => change(idx, 'title', e.target.value)} placeholder="Project name" className={inputClass} />
              </Field>
              <Field label="Category">
                <select value={item.category || ''} onChange={(e) => change(idx, 'category', e.target.value)} className={inputClass}>
                  {categoryOptions.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </Field>
            </div>
            <Field label="Short description" hint="Shown on the project card.">
              <textarea value={item.description || ''} onChange={(e) => change(idx, 'description', e.target.value)} rows={3} className={`${inputClass} resize-y`} />
            </Field>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Field label="Overview" hint="Shown in the details popup.">
                <textarea value={item.overview || ''} onChange={(e) => change(idx, 'overview', e.target.value)} rows={3} className={`${inputClass} resize-y`} />
              </Field>
              <Field label="Problem">
                <textarea value={item.problem || ''} onChange={(e) => change(idx, 'problem', e.target.value)} rows={3} className={`${inputClass} resize-y`} />
              </Field>
            </div>
            <Field label="Development approach">
              <textarea value={item.approach || ''} onChange={(e) => change(idx, 'approach', e.target.value)} rows={2} className={`${inputClass} resize-y`} />
            </Field>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Field label="Key features" hint="Separate features with commas.">
                <textarea value={item.features || ''} onChange={(e) => change(idx, 'features', e.target.value)} rows={2} className={`${inputClass} resize-y`} placeholder="Responsive design, Login system" />
              </Field>
              <Field label="Technology stack" hint="Separate items with commas.">
                <textarea value={item.stack || ''} onChange={(e) => change(idx, 'stack', e.target.value)} rows={2} className={`${inputClass} resize-y`} placeholder="HTML5, CSS, JavaScript" />
              </Field>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Field label="Live demo URL">
                <input value={item.liveDemo || ''} onChange={(e) => change(idx, 'liveDemo', e.target.value || null)} placeholder="https://…" className={inputClass} />
              </Field>
              <Field label="Source code URL">
                <input value={item.sourceCode || ''} onChange={(e) => change(idx, 'sourceCode', e.target.value || null)} placeholder="https://github.com/…" className={inputClass} />
              </Field>
            </div>
            <Field label="Project image">
              <ImageField value={item.image} onChange={(v) => change(idx, 'image', v)} folder="projects" />
            </Field>
          </ItemCard>
        ))}
      </div>
    </EditorPage>
  )
}
