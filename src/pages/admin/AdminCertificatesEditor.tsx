import { useEffect, useState } from 'react'
import { apiCall, savePortfolio } from '../_adminApi'
import {
  EditorPage, inputClass, Field, ImageField, ItemCard, LoadingBlock, ErrorBlock,
  useSavedFlag, moveItem,
} from './ui'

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
  const [saved, flashSaved] = useSavedFlag()
  const [error, setError] = useState<string | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)

  useEffect(() => {
    apiCall<{ certificates: CertItem[] }>('/api/portfolio/certificates')
      .then((d) => { setItems(d.certificates || []); setLoading(false) })
      .catch((err: unknown) => { setError((err as Error).message || 'Failed to load'); setLoading(false) })
  }, [])

  const change = (idx: number, field: keyof CertItem, value: string | null) =>
    setItems((prev) => prev.map((i, j) => (j === idx ? { ...i, [field]: value } : i)))

  const removeItem = (idx: number) => {
    if (!window.confirm(`Delete "${items[idx].title || 'this certificate'}"?`)) return
    setItems((prev) => prev.filter((_, j) => j !== idx))
  }

  const save = async () => {
    setSaveError(null)
    if (items.some((i) => !i.title.trim())) {
      setSaveError('Give every certificate a title before saving.')
      return
    }
    setSaving(true)
    try {
      const payload = items.map((i) => ({
        ...i,
        title: i.title.trim(),
        issuer: i.issuer?.trim() || null,
        issueDate: i.issueDate?.trim() || null,
        credentialId: i.credentialId?.trim() || null,
        verifyUrl: i.verifyUrl?.trim() || null,
      }))
      await savePortfolio('certificates', payload)
      setItems(payload)
      flashSaved()
    } catch (err: unknown) { setSaveError((err as Error).message || 'Save failed') }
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
    <EditorPage
      title="Edit Certificates"
      subtitle="Manage technical certificates and awards."
      saving={saving}
      onSave={save}
      saved={saved}
      saveError={saveError}
      onAdd={addCertificate}
      addLabel="Add certificate"
    >
      {items.length === 0 ? (
        <p className="text-sm text-muted">No certificates yet. Use &quot;Add certificate&quot; to create one.</p>
      ) : null}

      <div className="space-y-2.5">
        {items.map((item, idx) => (
          <ItemCard
            key={item.id || idx}
            title={item.title}
            subtitle={item.kind === 'technical' ? 'Technical' : 'Non-technical'}
            index={idx}
            total={items.length}
            defaultOpen={item.id.startsWith('new_') || items.length === 1}
            onMoveUp={idx > 0 ? () => setItems((prev) => moveItem(prev, idx, -1)) : undefined}
            onMoveDown={idx < items.length - 1 ? () => setItems((prev) => moveItem(prev, idx, 1)) : undefined}
            onDelete={() => removeItem(idx)}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Field label="Title">
                <input value={item.title || ''} onChange={(e) => change(idx, 'title', e.target.value)} placeholder="Certificate or award name" className={inputClass} />
              </Field>
              <Field label="Type">
                <select value={item.kind} onChange={(e) => change(idx, 'kind', e.target.value as 'technical' | 'non-technical')} className={inputClass}>
                  <option value="technical">Technical certificate</option>
                  <option value="non-technical">Non-technical / Award</option>
                </select>
              </Field>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Field label="Issuer">
                <input value={item.issuer || ''} onChange={(e) => change(idx, 'issuer', e.target.value || null)} placeholder="e.g. Coursera" className={inputClass} />
              </Field>
              <Field label="Issue date">
                <input value={item.issueDate || ''} onChange={(e) => change(idx, 'issueDate', e.target.value || null)} placeholder="e.g. Aug 2025" className={inputClass} />
              </Field>
              <Field label="Credential ID">
                <input value={item.credentialId || ''} onChange={(e) => change(idx, 'credentialId', e.target.value || null)} className={inputClass} />
              </Field>
            </div>
            <Field label="Certificate image">
              <ImageField value={item.image} onChange={(v) => change(idx, 'image', v)} folder="certificates" />
            </Field>
            <Field label="Verify URL" hint="Optional link to check the certificate online.">
              <input value={item.verifyUrl || ''} onChange={(e) => change(idx, 'verifyUrl', e.target.value || null)} placeholder="https://…" className={inputClass} />
            </Field>
          </ItemCard>
        ))}
      </div>
    </EditorPage>
  )
}
