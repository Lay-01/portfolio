import { useEffect, useState } from 'react'
import { apiCall, savePortfolio } from '../_adminApi'
import {
  EditorPage, inputClass, Field, ItemCard, LoadingBlock, ErrorBlock,
  useSavedFlag, moveItem,
} from './ui'

export function AdminEducationEditor() {
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, flashSaved] = useSavedFlag()
  const [error, setError] = useState<string | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)

  useEffect(() => {
    apiCall<{ education: any[] }>('/api/portfolio/education')
      .then((d) => { setItems(d.education || []); setLoading(false) })
      .catch((err: unknown) => { setError((err as Error).message || 'Failed to load'); setLoading(false) })
  }, [])

  const change = (idx: number, field: string, value: any) =>
    setItems((prev) => prev.map((i, j) => (j === idx ? { ...i, [field]: value } : i)))

  const removeItem = (idx: number) => {
    if (!window.confirm(`Delete "${items[idx].degree || 'this education entry'}"?`)) return
    setItems((prev) => prev.filter((_, j) => j !== idx))
  }

  const save = async () => {
    setSaveError(null)
    if (items.some((i) => !String(i.degree || '').trim())) {
      setSaveError('Give every education entry a degree name before saving.')
      return
    }
    setSaving(true)
    try {
      const payload = items.map((i) => ({
        ...i,
        degree: String(i.degree || '').trim(),
        field: String(i.field || '').trim(),
        institution: String(i.institution || '').trim(),
        location: String(i.location || '').trim(),
        dates: String(i.dates || '').trim(),
        status: String(i.status || '').trim(),
        details: Array.isArray(i.details) ? i.details.filter(Boolean) : [],
      }))
      await savePortfolio('education', payload)
      setItems(payload)
      flashSaved()
    } catch (err: unknown) { setSaveError((err as Error).message || 'Save failed') }
    finally { setSaving(false) }
  }

  const addNewItem = () =>
    setItems((prev) => [...prev, { id: `new_${Date.now()}`, degree: '', field: '', institution: '', location: '', dates: '', status: '', details: [] }])

  if (loading) return <LoadingBlock label="Loading education…" />
  if (error) return <ErrorBlock message={error} />

  return (
    <EditorPage
      title="Edit Education"
      subtitle="Manage degrees and colleges shown on the profile."
      saving={saving}
      onSave={save}
      saved={saved}
      saveError={saveError}
      onAdd={addNewItem}
      addLabel="Add education"
    >
      {items.length === 0 ? (
        <p className="text-sm text-muted">No education entries yet. Use &quot;Add education&quot; to create one.</p>
      ) : null}

      <div className="space-y-2.5">
        {items.map((item, idx) => (
          <ItemCard
            key={item.id || idx}
            title={item.degree || 'Untitled degree'}
            subtitle={item.institution}
            index={idx}
            total={items.length}
            defaultOpen={String(item.id || '').startsWith('new_') || items.length === 1}
            onMoveUp={idx > 0 ? () => setItems((prev) => moveItem(prev, idx, -1)) : undefined}
            onMoveDown={idx < items.length - 1 ? () => setItems((prev) => moveItem(prev, idx, 1)) : undefined}
            onDelete={() => removeItem(idx)}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Field label="Degree">
                <input value={item.degree || ''} onChange={(e) => change(idx, 'degree', e.target.value)} placeholder="e.g. MSc Computer Science" className={inputClass} />
              </Field>
              <Field label="Field / Specialization">
                <input value={item.field || ''} onChange={(e) => change(idx, 'field', e.target.value)} placeholder="e.g. Full Stack Development" className={inputClass} />
              </Field>
              <Field label="Institution">
                <input value={item.institution || ''} onChange={(e) => change(idx, 'institution', e.target.value)} placeholder="College or university" className={inputClass} />
              </Field>
              <Field label="Location">
                <input value={item.location || ''} onChange={(e) => change(idx, 'location', e.target.value)} placeholder="City" className={inputClass} />
              </Field>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Field label="Status">
                <select value={item.status || ''} onChange={(e) => change(idx, 'status', e.target.value)} className={inputClass}>
                  <option value="">— Choose status —</option>
                  <option value="Pursuing">Pursuing</option>
                  <option value="Completed">Completed</option>
                  {item.status && !['Pursuing', 'Completed'].includes(item.status) ? (
                    <option value={item.status}>{item.status}</option>
                  ) : null}
                </select>
              </Field>
              <Field label="Dates">
                <input value={item.dates || ''} onChange={(e) => change(idx, 'dates', e.target.value)} placeholder="e.g. 2021 – 2024 or Present" className={inputClass} />
              </Field>
            </div>
            <Field label="Details" hint="Separate each point with a comma.">
              <textarea
                value={(item.details || []).join(', ')}
                onChange={(e) => change(idx, 'details', e.target.value.split(',').map((s: string) => s.trim()).filter(Boolean))}
                rows={2}
                className={`${inputClass} resize-y`}
                placeholder="Specializing in Full Stack Development"
              />
            </Field>
          </ItemCard>
        ))}
      </div>
    </EditorPage>
  )
}
