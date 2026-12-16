import { useEffect, useState } from 'react'
import { apiCall, savePortfolio } from '../_adminApi'
import { SectionHeader, inputClass, Field, ImageField, SaveButton, AddButton, DeleteButton, LoadingBlock, ErrorBlock } from './ui'

export function AdminProjectsEditor() {
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    apiCall<{ projects: any[] }>('/api/portfolio/projects')
      .then((d) => { setItems(d.projects || []); setLoading(false) })
      .catch((err: unknown) => { setError((err as Error).message || 'Failed to load'); setLoading(false) })
  }, [])

  const save = async () => {
    setError(null); setSaving(true)
    try { await savePortfolio('projects', items); window.location.reload() }
    catch (err: unknown) { setError((err as Error).message || 'Save failed') }
    finally { setSaving(false) }
  }

  const addProject = () =>
    setItems([...items, { id: `new_${Date.now()}`, title: '', category: '', description: '', stack: '', problem: '', features: '' }])

  if (loading) return LoadingBlock({ label: 'Loading projects…' })
  if (error) return ErrorBlock({ message: error })

  return (
    <div className="p-6 space-y-6">
      <SectionHeader title="Edit Projects" subtitle="Add, edit, or remove portfolio projects." actions={<SaveButton onClick={save} saving={saving} />} />
      <AddButton onClick={addProject} />
      {items.map((item, idx) => (
        <div key={item.id || idx} className="rounded-[8px] border border-border bg-elevated p-4 space-y-3">
          {item.id && !item.id.startsWith('new_') && <DeleteButton onClick={() => setItems(items.filter((i) => i.id !== item.id))} />}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1"><label className="block text-xs font-medium text-secondary-text">Title</label><input value={item.title || ''} onChange={(e) => { item.title = e.target.value; setItems([...items]); }} className={inputClass} /></div>
            <div className="space-y-1"><label className="block text-xs font-medium text-secondary-text">Category</label><select value={item.category || ''} onChange={(e) => { item.category = e.target.value; setItems([...items]); }} className={inputClass}><option value="Web Applications">Web Applications</option><option value="AI & Automation">AI & Automation</option></select></div>
          </div>
          <div className="space-y-1"><label className="block text-xs font-medium text-secondary-text">Description</label><textarea value={item.description || ''} onChange={(e) => { item.description = e.target.value; setItems([...items]); }} rows={3} className={`${inputClass} resize-none`} /></div>
          <div className="space-y-1"><label className="block text-xs font-medium text-secondary-text">Stack (comma separated)</label><input value={item.stack || ''} onChange={(e) => { item.stack = e.target.value; setItems([...items]); }} className={inputClass} /></div>
          <div className="space-y-1"><label className="block text-xs font-medium text-secondary-text">Problem</label><textarea value={item.problem || ''} onChange={(e) => { item.problem = e.target.value; setItems([...items]); }} rows={2} className={`${inputClass} resize-none`} /></div>
          <div className="space-y-1"><label className="block text-xs font-medium text-secondary-text">Features (comma separated)</label><input value={item.features || ''} onChange={(e) => { item.features = e.target.value; setItems([...items]); }} className={inputClass} /></div>
          <Field label="Project image">
            <ImageField value={item.image || null} onChange={(v) => { item.image = v; setItems([...items]); }} folder="projects" />
          </Field>
        </div>
      ))}
    </div>
  )
}