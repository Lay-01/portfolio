import { useEffect, useState } from 'react'
import { apiCall, savePortfolio } from '../_adminApi'
import {
  EditorPage, inputClass, Field, ItemCard, LoadingBlock, ErrorBlock,
  useSavedFlag, moveItem,
} from './ui'

interface SocialItem {
  id: string
  name: string
  url: string
  label: string
}

export function AdminSocialEditor() {
  const [items, setItems] = useState<SocialItem[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, flashSaved] = useSavedFlag()
  const [error, setError] = useState<string | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)

  useEffect(() => {
    apiCall<{ socialLinks: SocialItem[] }>('/api/portfolio/socialLinks')
      .then((d) => { setItems(d.socialLinks || []); setLoading(false) })
      .catch((err: unknown) => { setError((err as Error).message || 'Failed to load'); setLoading(false) })
  }, [])

  const change = (idx: number, field: keyof SocialItem, value: string) =>
    setItems((prev) => prev.map((i, j) => (j === idx ? { ...i, [field]: value } : i)))

  const removeItem = (idx: number) => {
    if (!window.confirm(`Delete "${items[idx].name || 'this link'}"?`)) return
    setItems((prev) => prev.filter((_, j) => j !== idx))
  }

  const save = async () => {
    setSaveError(null)
    if (items.some((i) => !i.name.trim())) {
      setSaveError('Give every link a name before saving.')
      return
    }
    setSaving(true)
    try {
      const payload = items.map((i) => ({
        ...i,
        name: i.name.trim(),
        url: i.url.trim(),
        label: i.label.trim(),
      }))
      await savePortfolio('socialLinks', payload)
      setItems(payload)
      flashSaved()
    } catch (err: unknown) { setSaveError((err as Error).message || 'Save failed') }
    finally { setSaving(false) }
  }

  const addItem = () =>
    setItems((prev) => [...prev, { id: `new_${Date.now()}`, name: '', url: '', label: '' }])

  if (loading) return <LoadingBlock label="Loading social links…" />
  if (error) return <ErrorBlock message={error} />

  return (
    <EditorPage
      title="Edit Social Links"
      subtitle="Manage the social profile links shown on the site."
      saving={saving}
      onSave={save}
      saved={saved}
      saveError={saveError}
      onAdd={addItem}
      addLabel="Add link"
    >
      {items.length === 0 ? (
        <p className="text-sm text-muted">No social links yet. Use &quot;Add link&quot; to create one.</p>
      ) : null}

      <div className="space-y-2.5">
        {items.map((item, idx) => (
          <ItemCard
            key={item.id || idx}
            title={item.name}
            subtitle={item.label}
            index={idx}
            total={items.length}
            defaultOpen={item.id.startsWith('new_') || items.length === 1}
            onMoveUp={idx > 0 ? () => setItems((prev) => moveItem(prev, idx, -1)) : undefined}
            onMoveDown={idx < items.length - 1 ? () => setItems((prev) => moveItem(prev, idx, 1)) : undefined}
            onDelete={() => removeItem(idx)}
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Field label="Name">
                <input value={item.name || ''} onChange={(e) => change(idx, 'name', e.target.value)} placeholder="LinkedIn" className={inputClass} />
              </Field>
              <Field label="URL">
                <input value={item.url || ''} onChange={(e) => change(idx, 'url', e.target.value)} placeholder="https://…" className={inputClass} />
              </Field>
              <Field label="Label" hint="Short text shown under the name.">
                <input value={item.label || ''} onChange={(e) => change(idx, 'label', e.target.value)} placeholder="linkedin.com/in/…" className={inputClass} />
              </Field>
            </div>
          </ItemCard>
        ))}
      </div>
    </EditorPage>
  )
}
