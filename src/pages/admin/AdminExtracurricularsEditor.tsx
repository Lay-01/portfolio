import { useEffect, useState } from 'react'
import { apiCall, savePortfolio } from '../_adminApi'
import {
  EditorPage, inputClass, Field, ImageField, ItemCard, LoadingBlock, ErrorBlock,
  useSavedFlag, moveItem,
} from './ui'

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
  const [saved, flashSaved] = useSavedFlag()
  const [error, setError] = useState<string | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)

  useEffect(() => {
    apiCall<{ extracurriculars: ExtraItem[] }>('/api/portfolio/extracurriculars')
      .then((d) => { setItems(d.extracurriculars || []); setLoading(false) })
      .catch((err: unknown) => { setError((err as Error).message || 'Failed to load'); setLoading(false) })
  }, [])

  const change = (idx: number, field: keyof ExtraItem, value: string | null) =>
    setItems((prev) => prev.map((i, j) => (j === idx ? { ...i, [field]: value } : i)))

  const removeItem = (idx: number) => {
    if (!window.confirm(`Delete "${items[idx].title || 'this activity'}"?`)) return
    setItems((prev) => prev.filter((_, j) => j !== idx))
  }

  const save = async () => {
    setSaveError(null)
    if (items.some((i) => !i.title.trim())) {
      setSaveError('Give every activity a title before saving.')
      return
    }
    setSaving(true)
    try {
      const payload = items.map((i) => ({
        ...i,
        title: i.title.trim(),
        iconName: i.iconName?.trim() || null,
        link: i.link?.trim() || null,
      }))
      await savePortfolio('extracurriculars', payload)
      setItems(payload)
      flashSaved()
    } catch (err: unknown) { setSaveError((err as Error).message || 'Save failed') }
    finally { setSaving(false) }
  }

  const addItem = () =>
    setItems((prev) => [
      ...prev,
      { id: `new_${Date.now()}`, title: '', description: '', media: null, mediaType: 'image', iconName: null, link: null },
    ])

  if (loading) return <LoadingBlock label="Loading extracurriculars…" />
  if (error) return <ErrorBlock message={error} />

  return (
    <EditorPage
      title="Edit Extracurriculars"
      subtitle="Manage activities, hobbies and awards."
      saving={saving}
      onSave={save}
      saved={saved}
      saveError={saveError}
      onAdd={addItem}
      addLabel="Add activity"
    >
      {items.length === 0 ? (
        <p className="text-sm text-muted">No activities yet. Use &quot;Add activity&quot; to create one.</p>
      ) : null}

      <div className="space-y-2.5">
        {items.map((item, idx) => (
          <ItemCard
            key={item.id || idx}
            title={item.title}
            subtitle={item.mediaType === 'icon' ? `Icon: ${item.iconName || 'none'}` : 'Image'}
            index={idx}
            total={items.length}
            defaultOpen={item.id.startsWith('new_') || items.length === 1}
            onMoveUp={idx > 0 ? () => setItems((prev) => moveItem(prev, idx, -1)) : undefined}
            onMoveDown={idx < items.length - 1 ? () => setItems((prev) => moveItem(prev, idx, 1)) : undefined}
            onDelete={() => removeItem(idx)}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Field label="Title">
                <input value={item.title || ''} onChange={(e) => change(idx, 'title', e.target.value)} placeholder="e.g. Elocution" className={inputClass} />
              </Field>
              <Field label="Card media" hint="Show an uploaded image or a built-in icon.">
                <select
                  value={item.mediaType}
                  onChange={(e) => change(idx, 'mediaType', e.target.value)}
                  className={inputClass}
                >
                  <option value="image">Image</option>
                  <option value="icon">Icon</option>
                </select>
              </Field>
            </div>
            <Field label="Description">
              <textarea value={item.description || ''} onChange={(e) => change(idx, 'description', e.target.value)} rows={3} className={`${inputClass} resize-y`} />
            </Field>
            {item.mediaType === 'image' ? (
              <Field label="Image">
                <ImageField value={item.media} onChange={(v) => change(idx, 'media', v)} folder="extracurriculars" />
              </Field>
            ) : (
              <Field label="Icon name" hint="Built-in icon key, for example: guitar, music, star.">
                <input value={item.iconName || ''} onChange={(e) => change(idx, 'iconName', e.target.value || null)} placeholder="guitar" className={inputClass} />
              </Field>
            )}
            <Field label="External link" hint="Optional. Adds a 'Learn more' link on the card.">
              <input value={item.link || ''} onChange={(e) => change(idx, 'link', e.target.value || null)} placeholder="https://…" className={inputClass} />
            </Field>
          </ItemCard>
        ))}
      </div>
    </EditorPage>
  )
}
