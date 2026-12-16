import { useEffect, useState } from 'react'
import { apiCall, savePortfolio } from '../_adminApi'
import { SectionHeader, inputClass, Field, ImageField, SaveButton, AddButton, DeleteButton, LoadingBlock, ErrorBlock } from './ui'

interface CertItem {
  id: string
  title: string
  kind: 'technical' | 'non-technical'
  image: string | null
  issuer: string | null
  issueDate: string | null
  credentialId: string | null
  verifyUrl: string | null
}

export function AdminCertificatesEditor() {
  const [items, setItems] = useState<CertItem[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    apiCall<{ certificates: CertItem[] }>('/api/portfolio/certificates')
      .then((d) => { setItems(d.certificates || []); setLoading(false) })
      .catch((err: unknown) => { setError((err as Error).message || 'Failed to load'); setLoading(false) })
  }, [])

  const change = (idx: number, field: keyof CertItem, value: string | null) =>
    setItems((prev) => prev.map((i, j) => (j === idx ? { ...i, [field]: value } : i)))

  const save = async () => {
    setError(null); setSaving(true)
    try { await savePortfolio('certificates', items); window.location.reload() }
    catch (err: unknown) { setError((err as Error).message || 'Save failed') }
    finally { setSaving(false) }
  }

  const addCertificate = () =>
    setItems((prev) => [
      ...prev,
      { id: `new_${Date.now()}`, title: '', kind: 'technical', image: null, issuer: null, issueDate: null, credentialId: null, verifyUrl: null },
    ])

  if (loading) return <LoadingBlock label="Loading certificates…" />
  if (error) return <ErrorBlock message={error} />

  return (
    <div className="p-6 space-y-6">
      <SectionHeader title="Edit Certificates" subtitle="Manage certification entries." actions={<SaveButton onClick={save} saving={saving} />} />
      <AddButton onClick={addCertificate} />
      {items.map((item, idx) => (
        <div key={item.id || idx} className="rounded-[8px] border border-border bg-elevated p-4 space-y-3">
          {item.id && !item.id.startsWith('new_') && <DeleteButton onClick={() => setItems(items.filter((_, j) => j !== idx))} />}
          <div className="grid grid-cols-2 gap-3">
            <Field label="Title"><input value={item.title || ''} onChange={(e) => change(idx, 'title', e.target.value)} type="text" className={inputClass} /></Field>
            <Field label="Kind">
              <select value={item.kind} onChange={(e) => change(idx, 'kind', e.target.value as 'technical' | 'non-technical')} className={inputClass}>
                <option value="technical">Technical</option>
                <option value="non-technical">Non-technical</option>
              </select>
            </Field>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <Field label="Issuer"><input value={item.issuer || ''} onChange={(e) => change(idx, 'issuer', e.target.value || null)} type="text" className={inputClass} /></Field>
            <Field label="Issue Date"><input value={item.issueDate || ''} onChange={(e) => change(idx, 'issueDate', e.target.value || null)} type="text" className={inputClass} /></Field>
            <Field label="Credential ID"><input value={item.credentialId || ''} onChange={(e) => change(idx, 'credentialId', e.target.value || null)} type="text" className={inputClass} /></Field>
          </div>
          <Field label="Certificate image">
            <ImageField value={item.image} onChange={(v) => change(idx, 'image', v)} folder="certificates" />
          </Field>
          <Field label="Verify URL"><input value={item.verifyUrl || ''} onChange={(e) => change(idx, 'verifyUrl', e.target.value || null)} type="text" className={inputClass} /></Field>
        </div>
      ))}
    </div>
  )
}