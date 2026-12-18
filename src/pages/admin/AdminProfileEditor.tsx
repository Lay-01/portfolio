import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiCall, savePortfolio } from '../_adminApi'
import { SectionHeader, inputClass, Field, ImageField, SaveButton, LoadingBlock, ErrorBlock } from './ui'

export function AdminProfileEditor() {
  const navigate = useNavigate()
  const [data, setData] = useState<any>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    apiCall<{ profile: any }>('/api/portfolio/profile')
      .then((d) => { setData(d.profile || {}); setLoading(false) })
      .catch((err: unknown) => { setError((err as Error).message || 'Failed to load'); setLoading(false) })
  }, [])

  const save = async () => {
    setError(null); setSaving(true)
    try {
      const payload = {
        ...data,
        openToWork: data.openToWork === true || data.openToWork === 'true',
      }
      await savePortfolio('profile', payload)
      navigate('/admin')
    }
    catch (err: unknown) { setError((err as Error).message || 'Save failed') }
    finally { setSaving(false) }
  }

  if (loading) return LoadingBlock({ label: 'Loading profile…' })
  if (error) return ErrorBlock({ message: error })

  return (
    <div className="p-6 space-y-6 max-w-2xl">
      <SectionHeader title="Edit Profile" />
      <SaveButton onClick={save} saving={saving} />
      <div className="space-y-4">
        {[
          { key: 'name', label: 'Name', required: true },
          { key: 'handle', label: 'Handle' },
          { key: 'headline', label: 'Headline' },
          { key: 'intro', label: 'Intro', type: 'textarea' },
          { key: 'location', label: 'Location' },
          { key: 'email', label: 'Email', type: 'email' },
          { key: 'availability', label: 'Availability' },
          { key: 'availabilityDetails', label: 'Availability Details' },
          { key: 'openToWork', label: 'Open to Work (true/false)' },
        ].map((f) => (
          <div key={f.key} className="space-y-1">
            <label className="block text-xs font-medium text-secondary-text">{f.label}</label>
            {f.key === 'openToWork' ? (
              <select
                value={data.openToWork === false || data.openToWork === 'false' ? 'false' : 'true'}
                onChange={(e) => setData({ ...data, openToWork: e.target.value === 'true' })}
                className={inputClass}
              >
                <option value="true">Yes</option>
                <option value="false">No</option>
              </select>
            ) : f.type === 'textarea' ? (
              <textarea value={data[f.key] || ''} onChange={(e) => setData({...data, [f.key]: e.target.value})} rows={3} className={`${inputClass} resize-none`} />
            ) : (
              <input type={f.type || 'text'} value={data[f.key] || ''} onChange={(e) => setData({...data, [f.key]: e.target.value})} className={inputClass} />
            )}
          </div>
        ))}
        <Field label="Profile photo">
          <ImageField value={data.photo || null} onChange={(v) => setData({ ...data, photo: v })} folder="profile" />
        </Field>
        <Field label="Cover image">
          <ImageField value={data.coverImage || null} onChange={(v) => setData({ ...data, coverImage: v })} folder="profile" />
        </Field>
      </div>
    </div>
  )
}