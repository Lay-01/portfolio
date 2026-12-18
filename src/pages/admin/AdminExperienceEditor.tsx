import { useEffect, useState } from 'react'
import { apiCall, savePortfolio } from '../_adminApi'
import { SectionHeader, inputClass, Field, ImageField, SaveButton, AddButton, DeleteButton, LoadingBlock, ErrorBlock } from './ui'

interface ExpItem {
  id: string
  company: string
  logo: string | null
  title: string
  type: string
  start: string
  end: string
  location: string
  responsibilities: string[]
  achievements: string[]
  technologies: string[]
}

export function AdminExperienceEditor() {
  const [items, setItems] = useState<ExpItem[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    apiCall<{ experience: ExpItem[] }>('/api/portfolio/experience')
      .then((d) => {
        const mapped = (d.experience || []).map((e: ExpItem) => ({
          ...e,
          responsibilities: e.responsibilities || [],
          achievements: e.achievements || [],
          technologies: e.technologies || [],
        }))
        setItems(mapped); setLoading(false)
      })
      .catch((err: unknown) => { setError((err as Error).message || 'Failed to load'); setLoading(false) })
  }, [])

  const change = (idx: number, field: keyof ExpItem, value: string | string[] | null) =>
    setItems((prev) => prev.map((i, j) => (j === idx ? { ...i, [field]: value } : i)))

  const save = async () => {
    setError(null); setSaving(true)
    try {
      const parsed = items.map((i) => ({
        ...i,
        responsibilities: i.responsibilities || [],
        achievements: i.achievements || [],
        technologies: i.technologies || [],
      }))
      await savePortfolio('experience', parsed)
      window.location.reload()
    } catch (err: unknown) { setError((err as Error).message || 'Save failed') }
    finally { setSaving(false) }
  }

  const addNewItem = () =>
    setItems((prev) => [
      ...prev,
      { id: `new_${Date.now()}`, logo: null, company: '', title: '', type: '', start: '', end: '', location: '', responsibilities: [] as string[], achievements: [] as string[], technologies: [] as string[] },
    ])

  if (loading) return <LoadingBlock label="Loading experience…" />
  if (error) return <ErrorBlock message={error} />

  return (
    <div className="p-6 space-y-6">
      <SectionHeader title="Edit Experience" subtitle="Manage work experience and internships." actions={<SaveButton onClick={save} saving={saving} />} />
      <AddButton onClick={addNewItem} />
      {items.map((item, idx) => (
        <div key={item.id || idx} className="rounded-[8px] border border-border bg-elevated p-4 space-y-3">
          {item.id && !item.id.startsWith('new_') && <DeleteButton onClick={() => setItems(items.filter((_, j) => j !== idx))} />}
          <div className="grid grid-cols-3 gap-3">
            <Field label="Company"><input value={item.company || ''} onChange={(e) => change(idx, 'company', e.target.value)} type="text" className={inputClass} /></Field>
            <Field label="Title"><input value={item.title || ''} onChange={(e) => change(idx, 'title', e.target.value)} type="text" className={inputClass} /></Field>
            <Field label="Type"><input value={item.type || ''} onChange={(e) => change(idx, 'type', e.target.value)} type="text" className={inputClass} placeholder="Internship / Full-time" /></Field>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <Field label="Start"><input value={item.start || ''} onChange={(e) => change(idx, 'start', e.target.value)} type="text" className={inputClass} /></Field>
            <Field label="End"><input value={item.end || ''} onChange={(e) => change(idx, 'end', e.target.value)} type="text" className={inputClass} /></Field>
            <Field label="Location"><input value={item.location || ''} onChange={(e) => change(idx, 'location', e.target.value)} type="text" className={inputClass} /></Field>
          </div>
          <Field label="Responsibilities (one per line)">
            <textarea value={(item.responsibilities || []).join('\n')} onChange={(e) => change(idx, 'responsibilities', e.target.value.split('\n').map((s: string) => s.trim()).filter(Boolean))} rows={3} className={`${inputClass} resize-none`} />
          </Field>
          <Field label="Achievements (one per line)">
            <textarea value={(item.achievements || []).join('\n')} onChange={(e) => change(idx, 'achievements', e.target.value.split('\n').map((s: string) => s.trim()).filter(Boolean))} rows={3} className={`${inputClass} resize-none`} />
          </Field>
          <Field label="Technologies (comma separated)">
            <input value={item.technologies.join(', ')} onChange={(e) => change(idx, 'technologies', e.target.value.split(',').map((s: string) => s.trim()).filter(Boolean))} type="text" className={inputClass} placeholder="React, TypeScript" />
          </Field>
          <Field label="Company logo">
            <ImageField value={item.logo} onChange={(v) => change(idx, 'logo', v)} folder="experience" />
          </Field>
        </div>
      ))}
    </div>
  )
}