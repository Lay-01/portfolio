import { useEffect, useState } from 'react'
import { apiCall, savePortfolio } from '../_adminApi'
import { SectionHeader, inputClass, Field, ImageField, SaveButton, AddButton, DeleteButton, LoadingBlock, ErrorBlock } from './ui'

interface ExtraItem {
  id: string
  title: string
  description: string
  media: string | null
  mediaType: 'image' | 'icon'
  iconName: string | null
  link: string | null
}

export function AdminExtracurricularsEditor() {
  const [items, setItems] = useState<ExtraItem[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    apiCall<{ extracurriculars: ExtraItem[] }>('/api/portfolio/extracurriculars')
      .then((d) => { setItems(d.extracurriculars || []); setLoading(false) })
      .catch((err: unknown) => { setError((err as Error).message || 'Failed to load'); setLoading(false) })
  }, [])

  const change = (idx: number, field: keyof ExtraItem, value: string | null) =>
    setItems((prev) => prev.map((i, j) => (j === idx ? { ...i, [field]: value } : i)))

  const save = async () => {
    setError(null); setSaving(true)
    try { await savePortfolio('extracurriculars', items); window.location.reload() }
    catch (err: unknown) { setError((err as Error).message || 'Save failed') }
    finally { setSaving(false) }
  }

  const addItem = () => setItems((prev) => [...prev, { id: `new_${Date.now()}`, title: '', description: '', media: null, mediaType: 'image', iconName: null, link: null }])

  if (loading) return <LoadingBlock label="Loading extracurriculars…" />
  if (error) return <ErrorBlock message={error} />

  return (
    <div className="p-6 space-y-6">
      <SectionHeader title="Edit Extracurriculars" subtitle="Manage activities and achievements." actions={<SaveButton onClick={save} saving={saving} />} />
      <AddButton onClick={addItem} />
      {items.map((item, idx) => (
        <div key={item.id || idx} className="rounded-[8px] border border-border bg-elevated p-4 space-y-3">
          {item.id && !item.id.startsWith('new_') && <DeleteButton onClick={() => setItems(items.filter((_, j) => j !== idx))} />}
          <div className="grid grid-cols-2 gap-3">
            <Field label="Title"><input value={item.title || ''} onChange={(e) => change(idx, 'title', e.target.value)} type="text" className={inputClass} /></Field>
            <Field label="Media Type">
              <select value={item.mediaType} onChange={(e) => change(idx, 'mediaType', e.target.value)} className={inputClass}>
                <option value="image">Image</option>
                <option value="icon">Icon</option>
              </select>
            </Field>
          </div>
          <Field label="Description">
            <textarea value={item.description || ''} onChange={(e) => change(idx, 'description', e.target.value)} rows={3} className={`${inputClass} resize-none`} />
          </Field>
          {item.mediaType === 'image' && (
            <Field label="Media image">
              <ImageField value={item.media} onChange={(v) => change(idx, 'media', v)} folder="extracurriculars" />
            </Field>
          )}
          <div className="grid grid-cols-2 gap-3">
            <Field label="Icon Name"><input value={item.iconName || ''} onChange={(e) => change(idx, 'iconName', e.target.value || null)} type="text" className={inputClass} /></Field>
            <Field label="Link"><input value={item.link || ''} onChange={(e) => change(idx, 'link', e.target.value || null)} type="text" className={inputClass} /></Field>
          </div>
        </div>
      ))}
    </div>
  )
}