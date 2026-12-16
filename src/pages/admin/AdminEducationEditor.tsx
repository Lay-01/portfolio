import { useEffect, useState } from 'react'
import { apiCall, savePortfolio } from '../_adminApi'
import { SectionHeader, inputClass, Field, SaveButton, AddButton, DeleteButton, LoadingBlock, ErrorBlock } from './ui'

export function AdminEducationEditor() {
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    apiCall<{ education: any[] }>('/api/portfolio/education')
      .then((d) => { setItems(d.education || []); setLoading(false) })
      .catch((err: unknown) => { setError((err as Error).message || 'Failed to load'); setLoading(false) })
  }, [])

  const change = (idx: number, field: string, value: any) =>
    setItems((prev) => prev.map((i, j) => (j === idx ? { ...i, [field]: value } : i)))

  const save = async () => {
    setError(null); setSaving(true)
    try { await savePortfolio('education', items); window.location.reload() }
    catch (err: unknown) { setError((err as Error).message || 'Save failed') }
    finally { setSaving(false) }
  }

  const addNewItem = () =>
    setItems((prev) => [...prev, { id: `new_${Date.now()}`, degree: '', field: '', institution: '', location: '', dates: '', status: '', details: [] }])

  if (loading) return <LoadingBlock label="Loading education…" />
  if (error) return <ErrorBlock message={error} />

  return (
    <div className="p-6 space-y-6">
      <SectionHeader title="Edit Education" subtitle="Manage education entries." actions={<SaveButton onClick={save} saving={saving} />} />
      <AddButton onClick={addNewItem} />
      {items.map((item, idx) => (
        <div key={item.id || idx} className="rounded-[8px] border border-border bg-elevated p-4 space-y-3">
          {item.id && !item.id.startsWith('new_') && <DeleteButton onClick={() => setItems(items.filter((_, j) => j !== idx))} />}
          <div className="grid grid-cols-2 gap-3">
            <Field label="Degree"><input value={item.degree || ''} onChange={(e) => change(idx, 'degree', e.target.value)} type="text" className={inputClass} /></Field>
            <Field label="Institution"><input value={item.institution || ''} onChange={(e) => change(idx, 'institution', e.target.value)} type="text" className={inputClass} /></Field>
            <Field label="Field"><input value={item.field || ''} onChange={(e) => change(idx, 'field', e.target.value)} type="text" className={inputClass} /></Field>
            <Field label="Dates"><input value={item.dates || ''} onChange={(e) => change(idx, 'dates', e.target.value)} type="text" className={inputClass} /></Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Status"><input value={item.status || ''} onChange={(e) => change(idx, 'status', e.target.value)} type="text" className={inputClass} /></Field>
            <Field label="Location"><input value={item.location || ''} onChange={(e) => change(idx, 'location', e.target.value)} type="text" className={inputClass} /></Field>
          </div>
          <Field label="Details (comma separated)">
            <input value={(item.details || []).join(', ')} onChange={(e) => change(idx, 'details', e.target.value.split(',').map((s: string) => s.trim()).filter(Boolean))} type="text" className={inputClass} />
          </Field>
        </div>
      ))}
    </div>
  )
}