import { useEffect, useState } from 'react'
import { apiCall, savePortfolio } from '../_adminApi'
import { SectionHeader, inputClass, Field, SaveButton, AddButton, DeleteButton, LoadingBlock, ErrorBlock } from './ui'

interface SkillItem {
  id: string
  name: string
  category: string
  icon: string
}

export function AdminSkillsEditor() {
  const [items, setItems] = useState<SkillItem[]>([])
  const [categories, setCategories] = useState<string[]>([])
  const [newCategory, setNewCategory] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  useEffect(() => {
    Promise.all([
      apiCall<{ skills: SkillItem[] }>('/api/portfolio/skills'),
      apiCall<{ skillCategories: string[] | null }>('/api/portfolio/skillCategories'),
    ])
      .then(([skillsRes, catsRes]) => {
        const loadedSkills = (skillsRes.skills || []).map((s) => ({
          id: s.id || `new_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          name: s.name || '',
          category: s.category || '',
          icon: s.icon || '',
        }))
        setItems(loadedSkills)

        const loadedCats = Array.isArray(catsRes.skillCategories) ? catsRes.skillCategories.filter(Boolean) : []
        const merged = [...loadedCats]
        for (const s of loadedSkills) {
          if (s.category && !merged.includes(s.category)) merged.push(s.category)
        }
        setCategories(merged)
        setLoading(false)
      })
      .catch((err: unknown) => {
        setError((err as Error).message || 'Failed to load')
        setLoading(false)
      })
  }, [])

  const save = async () => {
    setSaveError(null)
    setActionError(null)
    setSaving(true)
    try {
      const cleanedCats = categories.map((c) => c.trim()).filter(Boolean)
      const cleanedSkills = items.map((s) => ({
        ...s,
        name: s.name.trim(),
        category: s.category || '',
        icon: (s.icon || '').trim(),
      }))
      await savePortfolio('skillCategories', cleanedCats)
      await savePortfolio('skills', cleanedSkills)
      window.location.reload()
    } catch (err: unknown) {
      setSaveError((err as Error).message || 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  const addSkill = () =>
    setItems((prev) => [
      ...prev,
      { id: `new_${Date.now()}`, name: '', category: categories[0] || '', icon: '' },
    ])

  const addCategory = () => {
    setActionError(null)
    const name = newCategory.trim()
    if (!name) {
      setActionError('Enter a category name first.')
      return
    }
    if (categories.some((c) => c.toLowerCase() === name.toLowerCase())) {
      setActionError('That category already exists.')
      return
    }
    setCategories((prev) => [...prev, name])
    setNewCategory('')
  }

  const removeCategory = (cat: string) => {
    const affected = items.filter((s) => s.category === cat).length
    const msg = affected > 0
      ? `Delete category "${cat}"? ${affected} skill${affected === 1 ? '' : 's'} in it will become uncategorized.`
      : `Delete category "${cat}"?`
    if (!window.confirm(msg)) return
    setCategories((prev) => prev.filter((c) => c !== cat))
    setItems((prev) => prev.map((s) => (s.category === cat ? { ...s, category: '' } : s)))
  }

  if (loading) return LoadingBlock({ label: 'Loading skills…' })
  if (error) return ErrorBlock({ message: error })

  return (
    <div className="p-6 space-y-6">
      <SectionHeader
        title="Edit Skills"
        subtitle="Manage skill categories and the skills inside each category."
        actions={<SaveButton onClick={save} saving={saving} />}
      />
      {saveError && <ErrorBlock message={saveError} />}

      {/* Skill categories */}
      <section className="rounded-[8px] border border-border bg-elevated p-4 space-y-3">
        <div>
          <h2 className="text-sm font-semibold text-primary">Skill categories</h2>
          <p className="text-xs text-muted mt-0.5">Add or remove categories. New categories appear on the public Skills page after you add skills and save.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {categories.length === 0 ? (
            <p className="text-xs text-muted">No categories yet. Add one below.</p>
          ) : (
            categories.map((cat) => {
              const count = items.filter((s) => s.category === cat).length
              return (
                <span
                  key={cat}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary pl-3 pr-1 py-1 text-xs font-medium text-primary"
                >
                  {cat}
                  <span className="text-[11px] text-muted">({count})</span>
                  <button
                    type="button"
                    onClick={() => removeCategory(cat)}
                    aria-label={`Remove category ${cat}`}
                    title={`Remove ${cat}`}
                    className="flex h-6 w-6 items-center justify-center rounded-full text-secondary-text hover:text-[#F43F5E] hover:bg-[#F43F5E]/10 transition-colors"
                  >
                    ×
                  </button>
                </span>
              )
            })
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                addCategory()
              }
            }}
            placeholder="New category name"
            className={`${inputClass} max-w-xs`}
          />
          <AddButton onClick={addCategory} label="Add category" />
        </div>
        {actionError && <p className="text-xs text-[#F43F5E]">{actionError}</p>}
      </section>

      <AddButton onClick={addSkill} label="Add skill" />
      {items.length === 0 ? (
        <p className="text-sm text-muted">No skills yet. Add a skill to get started.</p>
      ) : null}
      {items.map((item, idx) => {
        const options = item.category && !categories.includes(item.category)
          ? [item.category, ...categories]
          : categories
        return (
          <div key={item.id || idx} className="rounded-[8px] border border-border bg-elevated p-4 space-y-3">
            <div className="flex justify-end">
              <DeleteButton onClick={() => setItems((prev) => prev.filter((_, j) => j !== idx))} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Field label="Name">
                <input
                  value={item.name || ''}
                  onChange={(e) => setItems((prev) => prev.map((s, j) => (j === idx ? { ...s, name: e.target.value } : s)))}
                  className={inputClass}
                />
              </Field>
              <Field label="Category">
                <select
                  value={item.category || ''}
                  onChange={(e) => setItems((prev) => prev.map((s, j) => (j === idx ? { ...s, category: e.target.value } : s)))}
                  className={inputClass}
                >
                  <option value="">— Uncategorized —</option>
                  {options.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </Field>
              <Field label="Icon">
                <input
                  value={item.icon || ''}
                  onChange={(e) => setItems((prev) => prev.map((s, j) => (j === idx ? { ...s, icon: e.target.value } : s)))}
                  className={inputClass}
                />
              </Field>
            </div>
          </div>
        )
      })}
    </div>
  )
}
