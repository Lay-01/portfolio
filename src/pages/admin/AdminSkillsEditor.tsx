import { useEffect, useState } from 'react'
import { apiCall, savePortfolio } from '../_adminApi'
import {
  EditorPage, inputClass, AddButton, DeleteButton, LoadingBlock, ErrorBlock,
  useSavedFlag, moveItem,
} from './ui'
import { ChevronUp, ChevronDown, Trash2 } from 'lucide-react'

interface SkillItem {
  id: string
  name: string
  category: string
  icon: string
}

const UNCATEGORIZED = ''

export function AdminSkillsEditor() {
  const [items, setItems] = useState<SkillItem[]>([])
  const [categories, setCategories] = useState<string[]>([])
  const [newCategory, setNewCategory] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, flashSaved] = useSavedFlag()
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

  const updateSkill = (index: number, patch: Partial<SkillItem>) =>
    setItems((prev) => prev.map((s, i) => (i === index ? { ...s, ...patch } : s)))

  const removeSkill = (index: number) => {
    const skill = items[index]
    if (!window.confirm(`Delete "${skill.name || 'this skill'}"?`)) return
    setItems((prev) => prev.filter((_, i) => i !== index))
  }

  const addSkill = (category: string) => {
    setItems((prev) => [
      ...prev,
      { id: `new_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, name: '', category, icon: '' },
    ])
  }

  const addCategory = () => {
    setActionError(null)
    const name = newCategory.trim()
    if (!name) {
      setActionError('Enter a category name first.')
      return
    }
    if (name.toLowerCase() === 'uncategorized') {
      setActionError('That name is reserved. Pick another name.')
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
      ? `Delete category "${cat}"? Its ${affected} skill${affected === 1 ? '' : 's'} will move to Uncategorized.`
      : `Delete category "${cat}"?`
    if (!window.confirm(msg)) return
    setCategories((prev) => prev.filter((c) => c !== cat))
    setItems((prev) => prev.map((s) => (s.category === cat ? { ...s, category: UNCATEGORIZED } : s)))
  }

  const moveCategory = (index: number, direction: -1 | 1) => {
    setCategories((prev) => moveItem(prev, index, direction))
  }

  const save = async () => {
    setSaveError(null)
    if (items.some((s) => !s.name.trim())) {
      setSaveError('Give every skill a name before saving.')
      return
    }
    setSaving(true)
    try {
      const cleanedCats = Array.from(new Set(categories.map((c) => c.trim()).filter(Boolean)))
      const cleanedSkills = items.map((s) => ({
        ...s,
        name: s.name.trim(),
        category: s.category || '',
        icon: (s.icon || '').trim(),
      }))
      await savePortfolio('skillCategories', cleanedCats)
      await savePortfolio('skills', cleanedSkills)
      flashSaved()
    } catch (err: unknown) {
      setSaveError((err as Error).message || 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <LoadingBlock label="Loading skills…" />
  if (error) return <ErrorBlock message={error} />

  // Categories in order, plus an Uncategorized group at the end if needed.
  const extraCats = Array.from(new Set(items.map((s) => s.category).filter((c) => c && !categories.includes(c))))
  const groups = [...categories, ...extraCats]
  const uncategorizedIndexes = items
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => !item.category || !groups.includes(item.category))

  return (
    <EditorPage
      title="Edit Skills"
      subtitle="Add categories, then add skills inside each one."
      saving={saving}
      onSave={save}
      saved={saved}
      saveError={saveError}
      onAdd={() => addSkill(groups.length > 0 ? groups[0] : UNCATEGORIZED)}
      addLabel={groups.length > 0 ? `Add skill to ${groups[0]}` : 'Add skill'}
    >
      {/* Categories manager */}
      <section className="rounded-[10px] border border-border bg-elevated p-3 sm:p-4 space-y-3">
        <div>
          <h2 className="text-sm font-semibold text-primary">Skill categories</h2>
          <p className="text-xs text-muted mt-0.5">These headings appear on the public Skills page in this order.</p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                addCategory()
              }
            }}
            placeholder="New category name (e.g. Frontend)"
            aria-label="New category name"
            className={`${inputClass} sm:max-w-xs`}
          />
          <div className="w-fit">
            <AddButton onClick={addCategory} label="Add category" />
          </div>
        </div>
        {actionError && <p className="text-xs text-[#F43F5E]">{actionError}</p>}

        {categories.length === 0 ? (
          <p className="text-xs text-muted">No categories yet. Add one above to group your skills.</p>
        ) : (
          <ul className="space-y-1.5">
            {categories.map((cat, index) => {
              const count = items.filter((s) => s.category === cat).length
              return (
                <li
                  key={cat}
                  className="flex items-center gap-2 rounded-[8px] border border-border bg-background px-3 py-2"
                >
                  <span className="text-sm font-medium text-primary truncate flex-1">{cat}</span>
                  <span className="text-xs text-muted shrink-0">{count} skill{count === 1 ? '' : 's'}</span>
                  <div className="flex items-center gap-0.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => moveCategory(index, -1)}
                      disabled={index === 0}
                      aria-label={`Move ${cat} up`}
                      title="Move up"
                      className="flex items-center justify-center w-9 h-9 rounded-[6px] text-secondary-text hover:text-primary hover:bg-active disabled:opacity-30 disabled:pointer-events-none"
                    >
                      <ChevronUp size={16} strokeWidth={1.5} />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveCategory(index, 1)}
                      disabled={index === categories.length - 1}
                      aria-label={`Move ${cat} down`}
                      title="Move down"
                      className="flex items-center justify-center w-9 h-9 rounded-[6px] text-secondary-text hover:text-primary hover:bg-active disabled:opacity-30 disabled:pointer-events-none"
                    >
                      <ChevronDown size={16} strokeWidth={1.5} />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeCategory(cat)}
                      aria-label={`Remove category ${cat}`}
                      title={`Remove ${cat}`}
                      className="flex items-center justify-center w-9 h-9 rounded-[6px] text-[#F43F5E]/80 hover:text-[#F43F5E] hover:bg-[#F43F5E]/10"
                    >
                      <Trash2 size={15} strokeWidth={1.5} />
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      {/* Skills grouped by category */}
      {groups.map((cat) => {
        const groupItems = items
          .map((item, index) => ({ item, index }))
          .filter(({ item }) => item.category === cat)
        return (
          <section key={cat} className="rounded-[10px] border border-border bg-elevated overflow-hidden">
            <div className="flex items-center gap-2 px-3 sm:px-4 py-3 border-b border-border">
              <h2 className="text-sm font-semibold text-primary truncate">{cat}</h2>
              <span className="text-xs text-muted shrink-0">
                {groupItems.length} skill{groupItems.length === 1 ? '' : 's'}
              </span>
            </div>
            <div className="p-2.5 sm:p-3 space-y-2">
              {groupItems.length === 0 ? (
                <p className="text-xs text-muted px-1 py-1">No skills in this category yet.</p>
              ) : null}
              {groupItems.map(({ item, index }) => {
                const isNew = item.id.startsWith('new_')
                const iconPreview = item.icon && (item.icon.startsWith('/') || item.icon.startsWith('http'))
                return (
                  <div
                    key={item.id || index}
                    className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_minmax(0,220px)_auto] gap-2 items-start sm:items-center rounded-[8px] border border-border bg-background p-2.5"
                  >
                    <input
                      value={item.name || ''}
                      onChange={(e) => updateSkill(index, { name: e.target.value })}
                      placeholder="Skill name"
                      aria-label="Skill name"
                      autoFocus={isNew}
                      className={inputClass}
                    />
                    <div className="flex items-center gap-2 min-w-0">
                      {iconPreview ? (
                        <img
                          src={item.icon}
                          alt=""
                          className="w-7 h-7 rounded-[4px] border border-border object-cover shrink-0 bg-secondary"
                        />
                      ) : null}
                      <input
                        value={item.icon || ''}
                        onChange={(e) => updateSkill(index, { icon: e.target.value })}
                        placeholder="Icon URL (optional)"
                        aria-label="Icon URL (optional)"
                        title="Optional small image shown before the skill name on the Skills page"
                        className={inputClass}
                      />
                    </div>
                    <div className="flex justify-end sm:justify-center">
                      <DeleteButton onClick={() => removeSkill(index)} label="Remove" />
                    </div>
                  </div>
                )
              })}
              <div className="pt-1">
                <AddButton
                  onClick={() => addSkill(cat)}
                  label={`Add skill to ${cat}`}
                />
              </div>
            </div>
          </section>
        )
      })}

      {/* Uncategorized skills */}
      {uncategorizedIndexes.length > 0 ? (
        <section className="rounded-[10px] border border-border bg-elevated overflow-hidden">
          <div className="flex items-center gap-2 px-3 sm:px-4 py-3 border-b border-border">
            <h2 className="text-sm font-semibold text-primary">Uncategorized</h2>
            <span className="text-xs text-muted">{uncategorizedIndexes.length} skill{uncategorizedIndexes.length === 1 ? '' : 's'}</span>
          </div>
          <div className="p-2.5 sm:p-3 space-y-2">
            <p className="text-xs text-muted px-1">
              Pick a category for these skills, or delete the category above to move skills here.
            </p>
            {uncategorizedIndexes.map(({ item, index }) => {
              const isNew = item.id.startsWith('new_')
              return (
                <div
                  key={item.id || index}
                  className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_minmax(0,180px)_minmax(0,200px)_auto] gap-2 items-start sm:items-center rounded-[8px] border border-border bg-background p-2.5"
                >
                  <input
                    value={item.name || ''}
                    onChange={(e) => updateSkill(index, { name: e.target.value })}
                    placeholder="Skill name"
                    aria-label="Skill name"
                    autoFocus={isNew}
                    className={inputClass}
                  />
                  <select
                    value=""
                    aria-label="Choose category"
                    onChange={(e) => {
                      if (e.target.value) updateSkill(index, { category: e.target.value })
                    }}
                    className={inputClass}
                  >
                    <option value="">Move to category…</option>
                    {categories.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                  <input
                    value={item.icon || ''}
                    onChange={(e) => updateSkill(index, { icon: e.target.value })}
                    placeholder="Icon URL (optional)"
                    aria-label="Icon URL (optional)"
                    className={inputClass}
                  />
                  <div className="flex justify-end sm:justify-center">
                    <DeleteButton onClick={() => removeSkill(index)} label="Remove" />
                  </div>
                </div>
              )
                          })}
              <div className="pt-1">
                <AddButton onClick={() => addSkill(UNCATEGORIZED)} label="Add uncategorized skill" />
              </div>
            </div>
          </section>
        ) : null}

      {items.length === 0 ? (
        <p className="text-sm text-muted">
          No skills yet. Add a category above, then use &quot;Add skill&quot; inside it.
        </p>
      ) : null}
    </EditorPage>
  )
}
