import { useCallback, useEffect, useState } from 'react'
import type { DragEvent } from 'react'
import { Link } from 'react-router-dom'
import { apiCall } from '../_adminApi'
import {
  Mail, MailOpen, Trash2, Eye, EyeOff, ArrowRight, User, FolderGit2, Wrench,
  GraduationCap, Briefcase, Award, Users, Share2, Inbox, Archive, FileText,
} from 'lucide-react'
import { LoadingBlock, ErrorBlock } from './ui'

interface Inquiry {
  id: string
  name: string
  email: string
  subject: string | null
  message: string
  submittedAt: string
  read: boolean
}

interface Stats {
  total: number
  unread: number
}

type ColumnKey = 'unread' | 'read'

function formatDate(value: string): string {
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
}

function formatRelativeTime(value: string): string {
  const date = new Date(value)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)

  if (diffMins < 1) return 'Just now'
  if (diffMins < 60) return `${diffMins}m ago`
  if (diffHours < 24) return `${diffHours}h ago`
  if (diffDays < 7) return `${diffDays}d ago`
  return formatDate(value)
}

export function AdminDashboard() {
  const [unread, setUnread] = useState<Inquiry[]>([])
  const [readList, setReadList] = useState<Inquiry[]>([])
  const [stats, setStats] = useState<Stats>({ total: 0, unread: 0 })
  const [counts, setCounts] = useState<Record<string, number>>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [draggingId, setDraggingId] = useState<string | null>(null)
  const [dragOverCol, setDragOverCol] = useState<ColumnKey | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null)

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3000)
  }

  const loadAll = useCallback(async () => {
    const [s, u, r, portfolio] = await Promise.all([
      apiCall<Stats>('/api/admin/stats'),
      apiCall<{ data: Inquiry[] }>('/api/admin/inquiries?read=false&limit=30&page=1'),
      apiCall<{ data: Inquiry[] }>('/api/admin/inquiries?read=true&limit=30&page=1'),
      apiCall<Record<string, unknown>>('/api/portfolio'),
    ])
    setStats(s)
    setUnread(u.data || [])
    setReadList(r.data || [])
    const len = (v: unknown) => (Array.isArray(v) ? v.length : 0)
    setCounts({
      profile: portfolio.profile ? 1 : 0,
      projects: len(portfolio.projects),
      skills: len(portfolio.skills),
      education: len(portfolio.education),
      experience: len(portfolio.experience),
      certificates: len(portfolio.certificates),
      extracurriculars: len(portfolio.extracurriculars),
      social: len(portfolio.socialLinks),
      resume: portfolio.resume ? 1 : 0,
    })
  }, [])

  useEffect(() => {
    loadAll()
      .catch((err: unknown) => setError((err as Error).message || 'Failed to load dashboard'))
      .finally(() => setLoading(false))
  }, [loadAll])

  const moveInquiry = async (inq: Inquiry, toRead: boolean) => {
    if (inq.read === toRead) return
    setBusyId(inq.id)
    setError(null)
    const moved = { ...inq, read: toRead }
    if (toRead) {
      setUnread((prev) => prev.filter((i) => i.id !== inq.id))
      setReadList((prev) => [moved, ...prev])
    } else {
      setReadList((prev) => prev.filter((i) => i.id !== inq.id))
      setUnread((prev) => [moved, ...prev])
    }
    setStats((prev) => ({ total: prev.total, unread: Math.max(0, prev.unread + (toRead ? -1 : 1)) }))
    try {
      await apiCall(`/api/admin/inquiries/${inq.id}/read`, {
        method: 'PATCH',
        body: JSON.stringify({ read: toRead }),
      })
      showToast(toRead ? 'Marked as read' : 'Marked as unread')
    } catch (err) {
      setError((err as Error).message || 'Failed to move inquiry')
      showToast((err as Error).message || 'Failed to move inquiry', 'error')
      await loadAll().catch(() => {})
    } finally {
      setBusyId(null)
    }
  }

  const deleteInquiry = async (inq: Inquiry) => {
    if (!window.confirm(`Delete inquiry from ${inq.name}? This cannot be undone.`)) return
    setBusyId(inq.id)
    setError(null)
    try {
      await apiCall(`/api/admin/inquiries/${inq.id}`, { method: 'DELETE' })
      setUnread((prev) => prev.filter((i) => i.id !== inq.id))
      setReadList((prev) => prev.filter((i) => i.id !== inq.id))
      setStats((prev) => ({
        total: Math.max(0, prev.total - 1),
        unread: Math.max(0, prev.unread - (inq.read ? 0 : 1)),
      }))
      if (expandedId === inq.id) setExpandedId(null)
      showToast('Inquiry deleted')
    } catch (err) {
      setError((err as Error).message || 'Failed to delete inquiry')
      showToast((err as Error).message || 'Failed to delete inquiry', 'error')
    } finally {
      setBusyId(null)
    }
  }

  const onDragStart = (inq: Inquiry) => (e: DragEvent<HTMLElement>) => {
    setDraggingId(inq.id)
    e.dataTransfer.setData('text/plain', inq.id)
    e.dataTransfer.effectAllowed = 'move'
  }

  const onDragEnd = () => {
    setDraggingId(null)
    setDragOverCol(null)
  }

  const onColumnDragOver = (col: ColumnKey) => (e: DragEvent<HTMLElement>) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    setDragOverCol(col)
  }

  const onColumnDrop = (col: ColumnKey) => (e: DragEvent<HTMLElement>) => {
    e.preventDefault()
    setDragOverCol(null)
    const id = e.dataTransfer.getData('text/plain') || draggingId
    setDraggingId(null)
    if (!id) return
    const toRead = col === 'read'
    const source = toRead ? unread : readList
    const inq = source.find((i) => i.id === id)
    if (inq) void moveInquiry(inq, toRead)
  }

  if (loading) return <LoadingBlock label="Loading dashboard…" />

  const sections = [
    { to: '/admin/profile', label: 'Profile', icon: User, count: counts.profile },
    { to: '/admin/projects', label: 'Projects', icon: FolderGit2, count: counts.projects },
    { to: '/admin/skills', label: 'Skills', icon: Wrench, count: counts.skills },
    { to: '/admin/education', label: 'Education', icon: GraduationCap, count: counts.education },
    { to: '/admin/experience', label: 'Experience', icon: Briefcase, count: counts.experience },
    { to: '/admin/certificates', label: 'Certificates', icon: Award, count: counts.certificates },
    { to: '/admin/extracurriculars', label: 'Extracurriculars', icon: Users, count: counts.extracurriculars },
    { to: '/admin/social', label: 'Social links', icon: Share2, count: counts.social },
    { to: '/admin/resume', label: 'Resume', icon: FileText, count: counts.resume },
    { to: '/admin/inquiries', label: 'All inquiries', icon: Mail, count: stats.total },
  ]

  return (
    <div className="space-y-5">
      {toast && (
        <div className={`fixed bottom-4 right-4 z-[100] flex items-center gap-2 px-4 py-3 rounded-[8px] shadow-lg text-sm font-medium transition-all ${
          toast.type === 'success' ? 'bg-success text-success-foreground' : 'bg-[#F43F5E] text-white'
        }`}>
          {toast.message}
        </div>
      )}

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-bold text-primary">Dashboard</h1>
          <p className="text-sm text-secondary-text mt-1">
            Manage inquiries as a board — drag a card between columns to change its status, or use the card buttons.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-elevated px-3 py-1.5 text-xs font-medium text-secondary-text">
            <Mail size={14} strokeWidth={1.5} className="text-accent" /> {stats.total} total
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-elevated px-3 py-1.5 text-xs font-medium text-secondary-text">
            <MailOpen size={14} strokeWidth={1.5} className="text-accent" /> {stats.unread} unread
          </span>
        </div>
      </div>

      {error && <ErrorBlock message={error} onRetry={() => { setError(null); void loadAll().catch((err: unknown) => setError((err as Error).message || 'Failed to load')) }} />}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-start">
        <BoardColumn
          title="Unread"
          icon={<Inbox size={16} strokeWidth={1.5} />}
          count={unread.length}
          isDragOver={dragOverCol === 'unread'}
          onDragOver={onColumnDragOver('unread')}
          onDragLeave={() => setDragOverCol(null)}
          onDrop={onColumnDrop('unread')}
          emptyText="No unread inquiries. New submissions land here."
        >
          {unread.map((inq) => (
            <InquiryCard
              key={inq.id}
              inq={inq}
              expanded={expandedId === inq.id}
              dragging={draggingId === inq.id}
              busy={busyId === inq.id}
              onToggleExpand={() => setExpandedId(expandedId === inq.id ? null : inq.id)}
              onMove={() => void moveInquiry(inq, true)}
              onDelete={() => void deleteInquiry(inq)}
              onDragStart={onDragStart(inq)}
              onDragEnd={onDragEnd}
            />
          ))}
        </BoardColumn>

        <BoardColumn
          title="Read"
          icon={<Archive size={16} strokeWidth={1.5} />}
          count={readList.length}
          isDragOver={dragOverCol === 'read'}
          onDragOver={onColumnDragOver('read')}
          onDragLeave={() => setDragOverCol(null)}
          onDrop={onColumnDrop('read')}
          emptyText="Nothing read yet. Drag a card here to mark it read."
        >
          {readList.map((inq) => (
            <InquiryCard
              key={inq.id}
              inq={inq}
              expanded={expandedId === inq.id}
              dragging={draggingId === inq.id}
              busy={busyId === inq.id}
              onToggleExpand={() => setExpandedId(expandedId === inq.id ? null : inq.id)}
              onMove={() => void moveInquiry(inq, false)}
              onDelete={() => void deleteInquiry(inq)}
              onDragStart={onDragStart(inq)}
              onDragEnd={onDragEnd}
            />
          ))}
        </BoardColumn>

        <section aria-label="Content sections" className="rounded-[12px] border border-border bg-secondary overflow-hidden">
          <header className="flex items-center justify-between border-b border-border px-4 py-3">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-primary">
              <FolderGit2 size={16} strokeWidth={1.5} className="text-accent" /> Content sections
            </h2>
            <span className="rounded-full border border-border bg-elevated px-2 py-0.5 text-[11px] font-medium text-secondary-text">
              {sections.length}
            </span>
          </header>
          <div className="p-3 space-y-1">
            {sections.map((s) => (
              <Link
                key={s.to}
                to={s.to}
                className="group flex items-center gap-3 rounded-[8px] border border-transparent bg-elevated px-3 py-2.5 transition-colors hover:border-border hover:bg-active"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] border border-border bg-secondary text-secondary-text group-hover:text-primary transition-colors">
                  <s.icon size={16} strokeWidth={1.5} />
                </span>
                <span className="flex-1 text-sm font-medium text-primary">{s.label}</span>
                <span className="text-xs text-muted">{s.count ?? '—'}</span>
                <ArrowRight size={15} strokeWidth={1.5} className="text-muted opacity-0 transition-opacity group-hover:opacity-100" />
              </Link>
            ))}
          </div>
          <p className="border-t border-border px-4 py-3 text-xs text-muted">
            Images in every editor upload directly from your device to the image bucket — no URL pasting needed.
          </p>
        </section>
      </div>
    </div>
  )
}

function BoardColumn({
  title,
  icon,
  count,
  isDragOver,
  onDragOver,
  onDragLeave,
  onDrop,
  emptyText,
  children,
}: {
  title: string
  icon: React.ReactNode
  count: number
  isDragOver: boolean
  onDragOver: (e: DragEvent<HTMLElement>) => void
  onDragLeave: () => void
  onDrop: (e: DragEvent<HTMLElement>) => void
  emptyText: string
  children: React.ReactNode
}) {
  return (
    <section
      aria-label={`${title} inquiries`}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      className={`rounded-[12px] border bg-secondary overflow-hidden transition-all duration-200 ${
        isDragOver ? 'border-accent bg-accent/5 ring-2 ring-inset ring-accent' : 'border-border'
      }`}
    >
      <header className="flex items-center justify-between border-b border-border px-4 py-3">
        <h2 className="flex items-center gap-2 text-sm font-semibold text-primary">
          <span className="text-accent">{icon}</span> {title}
        </h2>
        <span className="rounded-full border border-border bg-elevated px-2 py-0.5 text-[11px] font-medium text-secondary-text">
          {count}
        </span>
      </header>
      <div className="space-y-3 p-3 min-h-[140px]">
        {count === 0 ? <p className="px-2 py-6 text-center text-sm text-muted">{emptyText}</p> : children}
      </div>
    </section>
  )
}

function InquiryCard({
  inq,
  expanded,
  dragging,
  busy,
  onToggleExpand,
  onMove,
  onDelete,
  onDragStart,
  onDragEnd,
}: {
  inq: Inquiry
  expanded: boolean
  dragging: boolean
  busy: boolean
  onToggleExpand: () => void
  onMove: () => void
  onDelete: () => void
  onDragStart: (e: DragEvent<HTMLElement>) => void
  onDragEnd: () => void
}) {
  return (
    <article
      draggable
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      aria-label={`Inquiry from ${inq.name}`}
      className={`rounded-[10px] border border-border bg-elevated p-3.5 shadow-sm transition-all duration-200 ${
        dragging ? 'opacity-50 ring-2 ring-accent' : 'opacity-100'
      } ${busy ? 'pointer-events-none opacity-60' : ''} cursor-grab active:cursor-grabbing hover:border-active`}
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-sm font-semibold text-primary leading-snug">
          {inq.subject || '(no subject)'}
          {!inq.read && (
            <span className="ml-2 rounded-full bg-accent px-2 py-0.5 align-middle text-[10px] font-semibold text-accent-foreground">
              NEW
            </span>
          )}
        </h3>
        <span className="shrink-0 text-[11px] text-muted">{formatRelativeTime(inq.submittedAt)}</span>
      </div>
      <p className="mt-1 text-xs text-secondary-text">
        {inq.name} · <span className="text-muted">{inq.email}</span>
      </p>
      <p className="mt-2 text-[13px] leading-relaxed text-secondary-text line-clamp-3 break-words">{inq.message}</p>

      {expanded && (
        <div className="mt-3 space-y-2 rounded-[8px] border border-border bg-background p-3 animate-in fade-in slide-in-from-top-2">
          <p className="text-[13px] leading-relaxed text-secondary-text whitespace-pre-wrap break-words">{inq.message}</p>
          <a href={`mailto:${inq.email}`} className="inline-block text-xs font-medium text-accent hover:underline">
            Reply to {inq.email}
          </a>
        </div>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-border pt-3">
        <button
          type="button"
          onClick={onToggleExpand}
          className="inline-flex items-center gap-1 rounded-[6px] border border-border bg-secondary px-2.5 py-1.5 text-xs font-medium text-secondary-text transition-colors hover:bg-active hover:text-primary min-h-[32px]"
          aria-label={expanded ? 'Hide message' : 'View full message'}
        >
          {expanded ? <EyeOff size={13} strokeWidth={1.5} /> : <Eye size={13} strokeWidth={1.5} />}
          {expanded ? 'Hide' : 'View'}
        </button>
        <button
          type="button"
          onClick={onMove}
          className="inline-flex items-center gap-1 rounded-[6px] border border-border bg-secondary px-2.5 py-1.5 text-xs font-medium text-secondary-text transition-colors hover:bg-active hover:text-primary min-h-[32px]"
          aria-label={inq.read ? 'Mark as unread' : 'Mark as read'}
        >
          {inq.read ? <Mail size={13} strokeWidth={1.5} /> : <MailOpen size={13} strokeWidth={1.5} />}
          {inq.read ? 'Mark unread' : 'Mark read'}
        </button>
        <button
          type="button"
          onClick={onDelete}
          aria-label={`Delete inquiry from ${inq.name}`}
          title="Delete inquiry"
          className="ml-auto inline-flex h-8 w-8 items-center justify-center rounded-[6px] text-[#fb7185] transition-colors hover:bg-[#fb7185]/10"
        >
          <Trash2 size={14} strokeWidth={1.5} />
        </button>
      </div>
    </article>
  )
}