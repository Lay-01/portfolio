import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent, DragEvent, ReactNode } from 'react'
import {
  Save, Plus, Trash2, Loader2, ImagePlus, X,
  ChevronRight, ChevronUp, ChevronDown, CheckCircle2, AlertCircle,
} from 'lucide-react'
import { uploadImage } from '../_adminApi'
import { cn } from '../../lib/utils'

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <div className="space-y-1 min-w-0">
      <label className="block text-xs font-medium text-secondary-text">{label}</label>
      {children}
      {hint ? <p className="text-[11px] text-muted leading-snug">{hint}</p> : null}
    </div>
  )
}

/** Flash a "Saved" flag for a couple of seconds after a successful save. */
export function useSavedFlag(): [boolean, () => void] {
  const [saved, setSaved] = useState(false)
  const timer = useRef<number | null>(null)
  useEffect(() => () => {
    if (timer.current) window.clearTimeout(timer.current)
  }, [])
  return [
    saved,
    () => {
      setSaved(true)
      if (timer.current) window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => setSaved(false), 2500)
    },
  ]
}

export function moveItem<T>(list: T[], index: number, direction: -1 | 1): T[] {
  const target = index + direction
  if (target < 0 || target >= list.length) return list
  const next = [...list]
  const [item] = next.splice(index, 1)
  next.splice(target, 0, item)
  return next
}

export function StatusBanner({ tone, children }: { tone: 'success' | 'error'; children: ReactNode }) {
  const isError = tone === 'error'
  return (
    <div
      role="status"
      className={cn(
        'flex items-center gap-2 rounded-[8px] px-3 py-2 text-sm',
        isError
          ? 'border border-[#F43F5E]/50 bg-[#F43F5E]/5 text-[#F43F5E]'
          : 'border border-[rgb(var(--success-rgb)/0.4)] bg-[rgb(var(--success-rgb)/0.1)] text-success'
      )}
    >
      {isError ? <AlertCircle size={16} strokeWidth={1.5} className="shrink-0" /> : <CheckCircle2 size={16} strokeWidth={1.5} className="shrink-0" />}
      <span>{children}</span>
    </div>
  )
}

/**
 * Shared editor page shell: sticky title + save bar that stays in view while
 * scrolling, an optional add button, and a success banner after saving.
 */
export function EditorPage({
  title, subtitle, saving, onSave, saved, onAdd, addLabel = 'Add item', saveError, children,
}: {
  title: string
  subtitle?: string
  saving: boolean
  onSave: () => void
  saved: boolean
  onAdd?: () => void
  addLabel?: string
  saveError?: string | null
  children: ReactNode
}) {
  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="sticky top-0 z-20 -mx-3 sm:-mx-6 lg:-mx-8 px-3 sm:px-6 lg:px-8 py-3 bg-background/95 backdrop-blur border-b border-border flex flex-col sm:flex-row sm:items-center gap-3 sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-[20px] font-bold text-primary truncate">{title}</h1>
          {subtitle ? <p className="text-muted text-sm mt-0.5">{subtitle}</p> : null}
        </div>
        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          {saved ? (
            <span className="flex items-center gap-1 text-xs font-medium text-success">
              <CheckCircle2 size={14} strokeWidth={2} aria-hidden="true" /> Saved
            </span>
          ) : null}
          {onAdd ? <AddButton onClick={onAdd} label={addLabel} /> : null}
          <SaveButton onClick={onSave} saving={saving} />
        </div>
      </div>
      {saveError ? <StatusBanner tone="error">{saveError}</StatusBanner> : null}
      {children}
    </div>
  )
}

/** Compact collapsible card for one list entry. */
export function ItemCard({
  title, subtitle, index, total, onMoveUp, onMoveDown, onDelete, defaultOpen = false, children,
}: {
  title: string
  subtitle?: string
  index: number
  total: number
  onMoveUp?: () => void
  onMoveDown?: () => void
  onDelete: () => void
  defaultOpen?: boolean
  children: ReactNode
}) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="rounded-[10px] border border-border bg-elevated overflow-hidden">
      <div className="flex items-center gap-2 px-2.5 sm:px-3 py-2">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="flex items-center gap-2 flex-1 min-w-0 text-left min-h-[36px]"
        >
          <ChevronRight
            size={16}
            strokeWidth={1.5}
            className={cn('text-muted shrink-0 transition-transform', open && 'rotate-90')}
            aria-hidden="true"
          />
          <span className="text-sm font-medium text-primary truncate">{title || 'Untitled item'}</span>
          {subtitle ? <span className="hidden md:inline text-xs text-muted truncate">{subtitle}</span> : null}
        </button>
        <div className="flex items-center gap-0.5 shrink-0">
          {onMoveUp ? (
            <button
              type="button"
              onClick={onMoveUp}
              disabled={index === 0}
              title="Move up"
              aria-label="Move up"
              className="flex items-center justify-center w-9 h-9 rounded-[6px] text-secondary-text hover:text-primary hover:bg-active disabled:opacity-30 disabled:pointer-events-none"
            >
              <ChevronUp size={16} strokeWidth={1.5} />
            </button>
          ) : null}
          {onMoveDown ? (
            <button
              type="button"
              onClick={onMoveDown}
              disabled={index === total - 1}
              title="Move down"
              aria-label="Move down"
              className="flex items-center justify-center w-9 h-9 rounded-[6px] text-secondary-text hover:text-primary hover:bg-active disabled:opacity-30 disabled:pointer-events-none"
            >
              <ChevronDown size={16} strokeWidth={1.5} />
            </button>
          ) : null}
          <DeleteButton onClick={onDelete} />
        </div>
      </div>
      {open ? (
        <div className="px-3 sm:px-4 pt-3 pb-4 space-y-3 border-t border-border">{children}</div>
      ) : null}
    </div>
  )
}

export const inputClass =
  'w-full px-3 py-2 rounded-[6px] border border-border bg-background text-primary text-sm placeholder:text-muted focus:border-accent focus:outline-none transition-colors'

export function SaveButton({ onClick, saving, label = 'Save changes' }: { onClick: () => void; saving: boolean; label?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={saving}
      className="flex items-center gap-2 px-4 py-2 rounded-[6px] bg-accent text-accent-foreground text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-60 min-h-[36px]"
    >
      {saving ? <Loader2 size={16} strokeWidth={2} className="animate-spin" /> : <Save size={16} strokeWidth={1.5} />}
      {saving ? 'Saving…' : label}
    </button>
  )
}

export function AddButton({ onClick, label = 'Add item' }: { onClick: () => void; label?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-2 px-3 sm:px-4 py-2 rounded-[6px] border border-border text-secondary-text text-sm font-medium hover:bg-active hover:text-primary transition-colors min-h-[36px]"
    >
      <Plus size={16} strokeWidth={1.5} />
      {label}
    </button>
  )
}

export function DeleteButton({ onClick, title = 'Delete', label }: { onClick: () => void; title?: string; label?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      aria-label={label ?? title}
      className={cn(
        'flex items-center justify-center rounded-[6px] text-[#F43F5E]/80 hover:text-[#F43F5E] hover:bg-[#F43F5E]/10 transition-colors',
        label ? 'gap-1.5 px-3 h-9 text-xs font-medium' : 'w-9 h-9'
      )}
    >
      <Trash2 size={15} strokeWidth={1.5} />
      {label ? <span>{label}</span> : null}
    </button>
  )
}

export function SectionHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 flex-col md:flex-row md:items-center">
      <div>
        <h1 className="text-[20px] font-bold text-primary">{title}</h1>
        {subtitle && <p className="text-muted text-sm mt-1">{subtitle}</p>}
      </div>
      {actions && <div className="flex gap-2">{actions}</div>}
    </div>
  )
}

export function LoadingBlock({ label }: { label: string }) {
  return (
    <div className="flex items-center justify-center min-h-[300px]">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-4 border-border border-t-primary rounded-full animate-spin" />
        <p className="text-muted text-sm">{label}</p>
      </div>
    </div>
  )
}

export function ErrorBlock({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="rounded-[8px] border border-[#F43F5E]/50 bg-[#F43F5E]/5 p-4 flex items-center justify-between gap-4">
      <p className="text-[#F43F5E] text-sm">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="px-3 py-1.5 rounded-[6px] border border-[#F43F5E]/40 text-[#F43F5E] text-sm hover:bg-[#F43F5E]/10 transition-colors">
          Retry
        </button>
      )}
    </div>
  )
}

export function ListCard({ children, header }: { children: React.ReactNode; header?: React.ReactNode }) {
  return (
    <div className="rounded-[10px] border border-border bg-elevated p-5 space-y-4">
      {header}
      <div className="space-y-4">{children}</div>
    </div>
  )
}

/**
 * Direct-to-bucket image upload field: click or drop a file from the device,
 * preview the current image, remove it, or paste an external URL as a fallback.
 * `value` is the served path stored in portfolio content (e.g. "/images/projects/x.png").
 */
export function ImageField({
  value,
  onChange,
  folder,
}: {
  value: string | null
  onChange: (path: string | null) => void
  folder: string
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [dragOver, setDragOver] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleFile = async (file: File | undefined) => {
    if (!file) return
    setError(null)
    if (!file.type.startsWith('image/')) {
      setError('Please choose an image file.')
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('Image must be under 10 MB.')
      return
    }
    setUploading(true)
    try {
      const path = await uploadImage(file, folder)
      onChange(path)
    } catch (err) {
      setError((err as Error).message || 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  const onInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    void handleFile(e.target.files?.[0])
    e.target.value = ''
  }

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setDragOver(false)
    void handleFile(e.dataTransfer.files?.[0])
  }

  const openPicker = () => inputRef.current?.click()

  return (
    <div className="space-y-2">
      <div
        role="button"
        tabIndex={0}
        aria-label="Upload image"
        onClick={openPicker}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            openPicker()
          }
        }}
        onDragOver={(e) => {
          e.preventDefault()
          setDragOver(true)
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        className={`flex items-center gap-3 rounded-[8px] border border-dashed p-3 cursor-pointer transition-colors ${
          dragOver ? 'border-accent bg-accent/10' : 'border-border bg-background hover:border-accent'
        }`}
      >
        {value ? (
          <img src={value} alt="" className="h-16 w-20 rounded-[6px] border border-border object-cover shrink-0" />
        ) : (
          <div className="flex h-16 w-20 shrink-0 items-center justify-center rounded-[6px] border border-border bg-secondary text-secondary-text">
            {uploading ? <Loader2 size={20} strokeWidth={1.5} className="animate-spin" /> : <ImagePlus size={20} strokeWidth={1.5} />}
          </div>
        )}
        <div className="min-w-0">
          <p className="text-sm font-medium text-primary">
            {uploading ? 'Uploading…' : value ? 'Click or drop to replace image' : 'Click to upload, or drop an image here'}
          </p>
          <p className="text-xs text-muted mt-0.5">PNG, JPG, WebP · max 10 MB · saved directly to the image bucket</p>
        </div>
      </div>
      <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={onInputChange} />
      <div className="flex items-center gap-2">
        <input
          type="text"
          value={value || ''}
          onChange={(e) => onChange(e.target.value.trim() || null)}
          placeholder="…or paste an external image URL"
          className={`${inputClass} text-xs`}
        />
        {value && (
          <button
            type="button"
            onClick={() => onChange(null)}
            className="flex shrink-0 items-center gap-1 rounded-[6px] border border-border px-2.5 py-2 text-xs font-medium text-secondary-text hover:text-primary hover:bg-active transition-colors min-h-[36px]"
          >
            <X size={14} strokeWidth={1.5} /> Remove
          </button>
        )}
      </div>
      {error && <p className="text-xs text-[#fb7185]">{error}</p>}
    </div>
  )
}
