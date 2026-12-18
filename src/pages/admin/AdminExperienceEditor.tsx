import { useEffect, useState } from 'react'
import { apiCall, savePortfolio } from '../_adminApi'
import {
  EditorPage, inputClass, Field, ImageField, ItemCard, LoadingBlock, ErrorBlock,
  useSavedFlag, moveItem,
} from './ui'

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

const TYPE_SUGGESTIONS = ['Internship', 'Full-time', 'Part-time', 'Freelance', 'Contract', 'Volunteer']

export function AdminExperienceEditor() {
  const [items, setItems] = useState<ExpItem[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, flashSaved] = useSavedFlag()
  const [error, setError] = useState<string | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)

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

  const removeItem = (idx: number) => {
    if (!window.confirm(`Delete "${items[idx].title || 'this experience entry'}"?`)) return
    setItems((prev) => prev.filter((_, j) => j !== idx))
  }

  const save = async () => {
    setSaveError(null)
    if (items.some((i) => !String(i.title || '').trim() || !String(i.company || '').trim())) {
      setSaveError('Give every role a job title and a company before saving.')
      return
    }
    setSaving(true)
    try {
      const parsed = items.map((i) => ({
        ...i,
        title: i.title.trim(),
        company: i.company.trim(),
        type: (i.type || '').trim(),
        start: (i.start || '').trim(),
        end: (i.end || '').trim(),
        location: (i.location || '').trim(),
        responsibilities: i.responsibilities || [],
        achievements: i.achievements || [],
        technologies: i.technologies || [],
      }))
      await savePortfolio('experience', parsed)
      setItems(parsed)
      flashSaved()
    } catch (err: unknown) { setSaveError((err as Error).message || 'Save failed') }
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
    <EditorPage
      title="Edit Experience"
      subtitle="Manage jobs, internships and freelance work."
      saving={saving}
      onSave={save}
      saved={saved}
      saveError={saveError}
      onAdd={addNewItem}
      addLabel="Add experience"
    >
      {items.length === 0 ? (
        <p className="text-sm text-muted">No experience entries yet. Use &quot;Add experience&quot; to create one.</p>
      ) : null}

      <div className="space-y-2.5">
        {items.map((item, idx) => (
          <ItemCard
            key={item.id || idx}
            title={item.title || 'Untitled role'}
            subtitle={item.company}
            index={idx}
            total={items.length}
            defaultOpen={String(item.id || '').startsWith('new_') || items.length === 1}
            onMoveUp={idx > 0 ? () => setItems((prev) => moveItem(prev, idx, -1)) : undefined}
            onMoveDown={idx < items.length - 1 ? () => setItems((prev) => moveItem(prev, idx, 1)) : undefined}
            onDelete={() => removeItem(idx)}
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Field label="Job title">
                <input value={item.title || ''} onChange={(e) => change(idx, 'title', e.target.value)} placeholder="e.g. Web Developer Intern" className={inputClass} />
              </Field>
              <Field label="Company">
                <input value={item.company || ''} onChange={(e) => change(idx, 'company', e.target.value)} placeholder="Company name" className={inputClass} />
              </Field>
              <Field label="Type">
                <input
                  value={item.type || ''}
                  onChange={(e) => change(idx, 'type', e.target.value)}
                  list="experience-type-options"
                  placeholder="Internship / Full-time"
                  className={inputClass}
                />
              </Field>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Field label="Start">
                <input value={item.start || ''} onChange={(e) => change(idx, 'start', e.target.value)} placeholder="e.g. Jun 2024" className={inputClass} />
              </Field>
              <Field label="End" hint="Leave empty to show Present.">
                <input value={item.end || ''} onChange={(e) => change(idx, 'end', e.target.value)} placeholder="Present" className={inputClass} />
              </Field>
              <Field label="Location">
                <input value={item.location || ''} onChange={(e) => change(idx, 'location', e.target.value)} placeholder="City or Remote" className={inputClass} />
              </Field>
            </div>
            <Field label="Responsibilities" hint="One point per line.">
              <textarea
                value={(item.responsibilities || []).join('\n')}
                onChange={(e) => change(idx, 'responsibilities', e.target.value.split('\n').map((s: string) => s.trim()).filter(Boolean))}
                rows={3}
                className={`${inputClass} resize-y`}
              />
            </Field>
            <Field label="Achievements" hint="One point per line.">
              <textarea
                value={(item.achievements || []).join('\n')}
                onChange={(e) => change(idx, 'achievements', e.target.value.split('\n').map((s: string) => s.trim()).filter(Boolean))}
                rows={3}
                className={`${inputClass} resize-y`}
              />
            </Field>
            <Field label="Technologies" hint="Separate items with commas.">
              <input
                value={(item.technologies || []).join(', ')}
                onChange={(e) => change(idx, 'technologies', e.target.value.split(',').map((s: string) => s.trim()).filter(Boolean))}
                type="text"
                className={inputClass}
                placeholder="React, TypeScript"
              />
            </Field>
            <Field label="Company logo">
              <ImageField value={item.logo} onChange={(v) => change(idx, 'logo', v)} folder="experience" />
            </Field>
          </ItemCard>
        ))}
      </div>

      <datalist id="experience-type-options">
        {TYPE_SUGGESTIONS.map((t) => (
          <option key={t} value={t} />
        ))}
      </datalist>
    </EditorPage>
  )
}
