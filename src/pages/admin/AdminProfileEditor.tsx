import { useEffect, useState } from 'react'
import { apiCall, savePortfolio } from '../_adminApi'
import {
  EditorPage, inputClass, Field, ImageField, LoadingBlock, ErrorBlock, useSavedFlag,
} from './ui'

export function AdminProfileEditor() {
  const [data, setData] = useState<any>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, flashSaved] = useSavedFlag()
  const [error, setError] = useState<string | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)

  useEffect(() => {
    apiCall<{ profile: any }>('/api/portfolio/profile')
      .then((d) => { setData(d.profile || {}); setLoading(false) })
      .catch((err: unknown) => { setError((err as Error).message || 'Failed to load'); setLoading(false) })
  }, [])

  const setField = (key: string, value: unknown) => setData((prev: any) => ({ ...prev, [key]: value }))

  const save = async () => {
    setSaveError(null)
    if (!String(data.name || '').trim()) {
      setSaveError('Name cannot be empty.')
      return
    }
    setSaving(true)
    try {
      const payload = {
        ...data,
        name: String(data.name || '').trim(),
        openToWork: data.openToWork === true || data.openToWork === 'true',
      }
      await savePortfolio('profile', payload)
      setData(payload)
      flashSaved()
    } catch (err: unknown) { setSaveError((err as Error).message || 'Save failed') }
    finally { setSaving(false) }
  }

  if (loading) return <LoadingBlock label="Loading profile…" />
  if (error) return <ErrorBlock message={error} />

  return (
    <EditorPage
      title="Edit Profile"
      subtitle="Your name, intro, contact and photos."
      saving={saving}
      onSave={save}
      saved={saved}
      saveError={saveError}
    >
      <div className="max-w-3xl space-y-4 rounded-[10px] border border-border bg-elevated p-3 sm:p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label="Name">
            <input value={data.name || ''} onChange={(e) => setField('name', e.target.value)} className={inputClass} />
          </Field>
          <Field label="Handle" hint="Shown under your headline, e.g. @laymankad.">
            <input value={data.handle || ''} onChange={(e) => setField('handle', e.target.value)} className={inputClass} />
          </Field>
        </div>
        <Field label="Headline" hint="Short line under your name.">
          <input value={data.headline || ''} onChange={(e) => setField('headline', e.target.value)} className={inputClass} />
        </Field>
        <Field label="Intro">
          <textarea value={data.intro || ''} onChange={(e) => setField('intro', e.target.value)} rows={3} className={`${inputClass} resize-y`} />
        </Field>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label="Location">
            <input value={data.location || ''} onChange={(e) => setField('location', e.target.value)} placeholder="City, State" className={inputClass} />
          </Field>
          <Field label="Email">
            <input type="email" value={data.email || ''} onChange={(e) => setField('email', e.target.value)} className={inputClass} />
          </Field>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label="Availability label" hint="Shown in the green badge, e.g. Open to Work.">
            <input value={data.availability || ''} onChange={(e) => setField('availability', e.target.value)} className={inputClass} />
          </Field>
          <Field label="Availability details" hint="Short list of roles, e.g. Full Stack · Freelance.">
            <input value={data.availabilityDetails || ''} onChange={(e) => setField('availabilityDetails', e.target.value)} className={inputClass} />
          </Field>
        </div>
        <Field label="Open to work" hint="Shows or hides the availability badge on your profile.">
          <select
            value={data.openToWork === false || data.openToWork === 'false' ? 'false' : 'true'}
            onChange={(e) => setField('openToWork', e.target.value === 'true')}
            className={`${inputClass} sm:max-w-xs`}
          >
            <option value="true">Yes — show badge</option>
            <option value="false">No — hide badge</option>
          </select>
        </Field>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label="Profile photo">
            <ImageField value={data.photo || null} onChange={(v) => setField('photo', v)} folder="profile" />
          </Field>
          <Field label="Cover image" hint="Banner at the top of your profile.">
            <ImageField value={data.coverImage || null} onChange={(v) => setField('coverImage', v)} folder="profile" />
          </Field>
        </div>
      </div>
    </EditorPage>
  )
}
