import { useEffect, useState } from 'react'
import { apiCall, savePortfolio } from '../_adminApi'
import { SectionHeader, inputClass, Field, ImageField, SaveButton, AddButton, DeleteButton, LoadingBlock, ErrorBlock } from './ui'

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

  const save = async () => {
    setSaveError(null); setSaving(true)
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
      window.location.reload()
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

  if (loading) return LoadingBlock({ label: 'Loading projects…' })
  if (error) return ErrorBlock({ message: error })

  const categoryOptions = Array.from(new Set([
    ...categories,
    ...items.map((i) => i.category).filter(Boolean),
  ]))

  return (
    <div className="p-6 space-y-6">
      <SectionHeader title="Edit Projects" subtitle="Add, edit, or remove portfolio projects." actions={<SaveButton onClick={save} saving={saving} />} />
      {saveError && <ErrorBlock message={saveError} />}
      <AddButton onClick={addProject} label="Add project" />
      {items.map((item, idx) => (
        <div key={item.id || idx} className="rounded-[8px] border border-border bg-elevated p-4 space-y-3">
          <div className="flex justify-end">
            <DeleteButton onClick={() => setItems((prev) => prev.filter((_, j) => j !== idx))} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Title">
              <input value={item.title || ''} onChange={(e) => change(idx, 'title', e.target.value)} className={inputClass} />
            </Field>
            <Field label="Category">
              <select value={item.category || ''} onChange={(e) => change(idx, 'category', e.target.value)} className={inputClass}>
                {categoryOptions.length === 0 && <option value="Web Applications">Web Applications</option>}
                {categoryOptions.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </Field>
          </div>
          <Field label="Description">
            <textarea value={item.description || ''} onChange={(e) => change(idx, 'description', e.target.value)} rows={3} className={`${inputClass} resize-none`} />
          </Field>
          <Field label="Overview">
            <textarea value={item.overview || ''} onChange={(e) => change(idx, 'overview', e.target.value)} rows={3} className={`${inputClass} resize-none`} />
          </Field>
          <Field label="Problem">
            <textarea value={item.problem || ''} onChange={(e) => change(idx, 'problem', e.target.value)} rows={2} className={`${inputClass} resize-none`} />
          </Field>
          <Field label="Development approach">
            <textarea value={item.approach || ''} onChange={(e) => change(idx, 'approach', e.target.value)} rows={2} className={`${inputClass} resize-none`} />
          </Field>
          <Field label="Features (comma separated)">
            <input value={item.features || ''} onChange={(e) => change(idx, 'features', e.target.value)} className={inputClass} />
          </Field>
          <Field label="Stack (comma separated)">
            <input value={item.stack || ''} onChange={(e) => change(idx, 'stack', e.target.value)} className={inputClass} placeholder="HTML5, CSS, JavaScript" />
          </Field>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Live demo URL">
              <input value={item.liveDemo || ''} onChange={(e) => change(idx, 'liveDemo', e.target.value || null)} className={inputClass} />
            </Field>
            <Field label="Source code URL">
              <input value={item.sourceCode || ''} onChange={(e) => change(idx, 'sourceCode', e.target.value || null)} className={inputClass} />
            </Field>
          </div>
          <Field label="Project image">
            <ImageField value={item.image} onChange={(v) => change(idx, 'image', v)} folder="projects" />
          </Field>
        </div>
      ))}
    </div>
  )
}
