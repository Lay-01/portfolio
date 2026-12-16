import { useEffect, useState } from 'react'
import { apiCall, savePortfolio } from '../_adminApi'
import { SectionHeader, inputClass, Field, SaveButton, AddButton, DeleteButton, LoadingBlock, ErrorBlock } from './ui'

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
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    apiCall<{ socialLinks: SocialItem[] }>('/api/portfolio/socialLinks')
      .then((d) => { setItems(d.socialLinks || []); setLoading(false) })
      .catch((err: unknown) => { setError((err as Error).message || 'Failed to load'); setLoading(false) })
  }, [])

  const change = (idx: number, field: keyof SocialItem, value: string) =>
    setItems((prev) => prev.map((i, j) => (j === idx ? { ...i, [field]: value } : i)))

  const save = async () => {
    setError(null); setSaving(true)
    try { await savePortfolio('socialLinks', items); window.location.reload() }
    catch (err: unknown) { setError((err as Error).message || 'Save failed') }
    finally { setSaving(false) }
  }

  const addItem = () => setItems((prev) => [...prev, { id: `new_${Date.now()}`, name: '', url: '', label: '' }])

  if (loading) return <LoadingBlock label="Loading social links…" />
  if (error) return <ErrorBlock message={error} />

  return (
    <div className="p-6 space-y-6">
      <SectionHeader title="Edit Social Links" subtitle="Manage social media profile links." actions={<SaveButton onClick={save} saving={saving} />} />
      <AddButton onClick={addItem} />
      {items.map((item, idx) => (
        <div key={item.id || idx} className="rounded-[8px] border border-border bg-elevated p-4 space-y-3">
          {item.id && !item.id.startsWith('new_') && <DeleteButton onClick={() => setItems(items.filter((_, j) => j !== idx))} />}
          <div className="grid grid-cols-3 gap-3">
            <Field label="Name"><input value={item.name || ''} onChange={(e) => change(idx, 'name', e.target.value)} type="text" className={inputClass} /></Field>
            <Field label="URL"><input value={item.url || ''} onChange={(e) => change(idx, 'url', e.target.value)} type="text" className={inputClass} /></Field>
            <Field label="Label"><input value={item.label || ''} onChange={(e) => change(idx, 'label', e.target.value)} type="text" className={inputClass} /></Field>
          </div>
        </div>
      ))}
    </div>
  )
}