import { useEffect, useState } from 'react'
import { apiCall, savePortfolio } from '../_adminApi'
import { SectionHeader, inputClass, SaveButton, AddButton, DeleteButton, LoadingBlock, ErrorBlock } from './ui'

export function AdminSkillsEditor() {
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    apiCall<{ skills: any[] }>('/api/portfolio/skills')
      .then((d) => { setItems(d.skills || []); setLoading(false) })
      .catch((err: unknown) => { setError((err as Error).message || 'Failed to load'); setLoading(false) })
  }, [])

  const save = async () => {
    setError(null); setSaving(true)
    try { await savePortfolio('skills', items); window.location.reload() }
    catch (err: unknown) { setError((err as Error).message || 'Save failed') }
    finally { setSaving(false) }
  }

  const addSkill = () =>
    setItems([...items, { id: `new_${Date.now()}`, name: '', category: '', icon: '' }])

  if (loading) return LoadingBlock({ label: 'Loading skills…' })
  if (error) return ErrorBlock({ message: error })

  return (
    <div className="p-6 space-y-6">
      <SectionHeader title="Edit Skills" subtitle="Manage your technical skills by category." actions={<SaveButton onClick={save} saving={saving} />} />
      <AddButton onClick={addSkill} />
      {items.map((item, idx) => (
        <div key={item.id || idx} className="rounded-[8px] border border-border bg-elevated p-4 space-y-3">
          {item.id && !item.id.startsWith('new_') && <DeleteButton onClick={() => setItems(items.filter((i) => i.id !== item.id))} />}
          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1"><label className="block text-xs font-medium text-secondary-text">Name</label><input value={item.name || ''} onChange={(e) => { item.name = e.target.value; setItems([...items]); }} className={inputClass} /></div>
            <div className="space-y-1"><label className="block text-xs font-medium text-secondary-text">Category</label><select value={item.category || ''} onChange={(e) => { item.category = e.target.value; setItems([...items]); }} className={inputClass}><option>Frontend Development</option><option>Backend Development</option><option>Databases</option><option>Programming Languages</option><option>UI/UX and Design</option><option>Professional Skills</option></select></div>
            <div className="space-y-1"><label className="block text-xs font-medium text-secondary-text">Icon</label><input value={item.icon || ''} onChange={(e) => { item.icon = e.target.value; setItems([...items]); }} className={inputClass} /></div>
          </div>
        </div>
      ))}
    </div>
  )
}