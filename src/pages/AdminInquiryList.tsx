import { useEffect, useState, useCallback, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, CheckCircle2, FileText, RefreshCw, Trash2, X, Eye, LayoutList, ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '../lib/utils'
import { apiCall } from './_adminApi'

const PAGE_SIZE = 20

interface Inquiry {
  id: string
  name: string
  email: string
  subject: string | null
  message: string | null
  submittedAt: string
  read: boolean
  ip: string | null
  userAgent: string | null
}

interface InquiryListResponse {
  total: number
  page: number
  limit: number
  data: Inquiry[]
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
}

function maskEmail(email: string) {
  const [user, domain] = email.split('@')
  return `${user.slice(0, 2)}****@${domain}`
}

function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)

  if (diffMins < 1) return 'Just now'
  if (diffMins < 60) return `${diffMins}m ago`
  if (diffHours < 24) return `${diffHours}h ago`
  if (diffDays < 7) return `${diffDays}d ago`
  return formatDate(dateString)
}

export function AdminInquiryList() {
  const navigate = useNavigate()
  const [inquiries, setInquiries] = useState<Inquiry[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [limit] = useState(PAGE_SIZE)
  const [search, setSearch] = useState('')
  const [readFilter, setReadFilter] = useState<'all' | 'true' | 'false'>('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [saving, setSaving] = useState<Set<string>>(new Set())
  const [viewInquiry, setViewInquiry] = useState<Inquiry | null>(null)
  const [viewModalOpen, setViewModalOpen] = useState(false)
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null)

  const searchInputRef = useRef<HTMLInputElement>(null)

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3000)
  }

  const fetchInquiries = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const params = new URLSearchParams({ page: String(page), limit: String(limit) })
      if (readFilter !== 'all') params.set('read', readFilter)
      if (search) params.set('q', search)
      const res: InquiryListResponse = await apiCall(`/api/admin/inquiries?${params.toString()}`, { method: 'GET' })
      setInquiries(res.data || [])
      setTotal(res.total || 0)
    } catch (err: any) {
      setError(err?.message || 'Failed to load inquiries')
    } finally {
      setLoading(false)
    }
  }, [page, readFilter, search, limit])

  useEffect(() => {
    fetchInquiries()
  }, [fetchInquiries])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        searchInputRef.current?.focus()
      }
      if (e.key === 'Escape') {
        setViewModalOpen(false)
        setViewInquiry(null)
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [])

  const toggleSelect = (id: string) => {
    const next = new Set(selectedIds)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    setSelectedIds(next)
  }

  const toggleSelectAll = () => {
    if (selectedIds.size === inquiries.length) setSelectedIds(new Set())
    else setSelectedIds(new Set(inquiries.map((i) => i.id)))
  }

  const toggleRead = async (id: string, current: boolean) => {
    setSaving((prev) => new Set([...prev, id]))
    try {
      await apiCall(`/api/admin/inquiries/${id}/read`, { method: 'PATCH', body: JSON.stringify({ read: !current }) })
      await fetchInquiries()
      showToast(current ? 'Marked as unread' : 'Marked as read')
    } catch (err) {
      showToast((err as Error).message || 'Failed to update', 'error')
    } finally {
      setSaving((prev) => new Set([...prev].filter((x) => x !== id)))
    }
  }

  const markReadAndView = (inq: Inquiry) => {
    setViewInquiry(inq)
    setViewModalOpen(true)
    if (!inq.read) {
      apiCall(`/api/admin/inquiries/${inq.id}/read`, { method: 'PATCH', body: JSON.stringify({ read: true }) }).catch(() => {})
    }
  }

  const deleteSingle = async (id: string) => {
    if (!window.confirm('Delete this inquiry?')) return
    setSaving((prev) => new Set([...prev, id]))
    try {
      await apiCall(`/api/admin/inquiries/${id}`, { method: 'DELETE' })
      setSelectedIds((prev) => { const next = new Set(prev); next.delete(id); return next })
      await fetchInquiries()
      showToast('Inquiry deleted')
    } catch (err) {
      showToast((err as Error).message || 'Failed to delete', 'error')
    } finally {
      setSaving((prev) => new Set([...prev].filter((x) => x !== id)))
    }
  }

  const deleteSelected = async () => {
    if (selectedIds.size === 0) return
    if (!window.confirm(`Delete ${selectedIds.size} selected inquiry(ies)?`)) return
    try {
      await apiCall('/api/admin/inquiries', { method: 'DELETE', body: JSON.stringify({ ids: [...selectedIds] }) })
      setSelectedIds(new Set())
      await fetchInquiries()
      showToast(`${selectedIds.size} inquiry(ies) deleted`)
    } catch (err) {
      showToast((err as Error).message || 'Failed to delete', 'error')
    }
  }

  const exportCsv = () => {
    const rows = ['id,name,email,subject,submittedAt,read']
    inquiries.forEach((i) => {
      rows.push([i.id, `"${i.name}"`, `"${i.email}"`, `"${i.subject || ''}"`, i.submittedAt, String(i.read)].join(','))
    })
    const blob = new Blob([rows.join('\n')], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `inquiries-${Date.now()}.csv`
    a.click()
    URL.revokeObjectURL(url)
    showToast('CSV exported')
  }

  const handleLogout = async () => {
    try {
      await apiCall('/api/admin/logout', { method: 'POST' })
    } catch {
      // ignored
    }
    localStorage.removeItem('admin_token')
    navigate('/')
  }

  const totalPages = Math.ceil(total / limit)

  if (loading) {
    return (
      <div className="flex flex-col items-center min-h-[400px]">
        <div className="w-8 h-8 border-4 border-border border-t-primary rounded-full animate-spin" />
        <p className="text-muted text-sm mt-3">Loading inquiries…</p>
        {/* Skeleton rows */}
        <div className="w-full max-w-4xl mt-4 space-y-2" role="status" aria-label="Loading inquiries">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="animate-pulse rounded-[8px] border border-border bg-elevated p-4">
              <div className="grid grid-cols-7 gap-4">
                <div className="h-4 w-4 rounded border-border bg-secondary" />
                <div className="h-4 w-32 rounded bg-secondary" />
                <div className="h-4 w-40 rounded bg-secondary" />
                <div className="h-4 w-48 rounded bg-secondary" />
                <div className="h-4 w-36 rounded bg-secondary" />
                <div className="h-4 w-20 rounded bg-secondary" />
                <div className="h-4 w-20 rounded bg-secondary" />
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-center p-6">
        <div className="w-10 h-10 rounded-full bg-[#F43F5E]/10 flex items-center justify-center text-[#F43F5E] mb-3">
          <X size={20} strokeWidth={2} />
        </div>
        <h2 className="text-primary text-lg font-semibold mb-2">Error loading inquiries</h2>
        <p className="text-muted text-sm mb-6 max-w-md">{error}</p>
        <button onClick={fetchInquiries} className="btn-primary">
          <RefreshCw size={16} strokeWidth={1.5} className="mr-2" />
          Retry
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {toast && (
        <div className={cn(
          'fixed bottom-4 right-4 z-[100] flex items-center gap-2 px-4 py-3 rounded-[8px] shadow-lg text-sm font-medium transition-all',
          toast.type === 'success'
            ? 'bg-success text-success-foreground'
            : 'bg-[#F43F5E] text-white'
        )}>
          {toast.message}
        </div>
      )}

      <div className="flex items-start justify-between gap-4 flex-col md:flex-row md:items-center">
        <div>
          <h1 className="text-[20px] font-bold text-primary">Inquiries</h1>
          <p className="text-muted text-sm mt-1">Manage contact form submissions from your portfolio.</p>
        </div>
        <div className="flex gap-2 w-full md:w-auto">
          <button onClick={exportCsv} className="flex items-center gap-2 px-3 py-2 bg-secondary border border-border rounded-[8px] text-secondary-text text-sm hover:bg-active transition-colors min-h-[36px]">
            <FileText size={16} strokeWidth={1.5} className="mr-1" />
            Export CSV
          </button>
          <button onClick={handleLogout} className="flex items-center gap-2 px-3 py-2 bg-[#F43F5E]/10 border border-[#F43F5E]/30 rounded-[8px] text-[#F43F5E] text-sm hover:bg-[#F43F5E]/20 transition-colors min-h-[36px]">
            Sign out
          </button>
        </div>
      </div>

      {/* Bulk action bar */}
      {selectedIds.size > 0 && (
        <div className="flex items-center justify-between gap-3 px-3 py-2 bg-secondary border border-border rounded-[8px] text-sm animate-in fade-in slide-in-from-top-2">
          <span className="text-secondary-text">{selectedIds.size} selected</span>
          <div className="flex gap-2">
            <button onClick={deleteSelected} disabled={selectedIds.size === 0} className="px-2 py-1 bg-[#F43F5E]/10 border border-[#F43F5E]/30 rounded-[6px] text-[#F43F5E] text-xs font-medium hover:bg-[#F43F5E]/20 transition-colors disabled:opacity-50 disabled:pointer-events-none min-h-[32px]">
              <Trash2 size={14} strokeWidth={1.5} className="mr-1" />
              Delete selected
            </button>
          </div>
        </div>
      )}

      {/* Toolbar */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        <div className="relative">
          <Eye size={16} strokeWidth={1.5} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            ref={searchInputRef}
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1) }}
            placeholder="Search name or email… (⌘K)"
            className="w-full px-3 py-2 pl-9 bg-elevated border border-border rounded-[8px] text-primary text-sm placeholder:text-muted focus:border-accent focus:outline-none transition-colors min-h-[36px]"
            aria-label="Search inquiries by name or email"
          />
        </div>
        <div className="flex gap-2" role="group" aria-label="Filter by read status">
          <button onClick={() => { setReadFilter('all'); setPage(1) }} className={cn('px-3 py-2 rounded-[8px] text-sm transition-colors', readFilter === 'all' ? 'bg-active text-primary' : 'text-secondary-text hover:bg-active')}>All</button>
          <button onClick={() => { setReadFilter('true'); setPage(1) }} className={cn('px-3 py-2 rounded-[8px] text-sm transition-colors', readFilter === 'true' ? 'bg-active text-primary' : 'text-secondary-text hover:bg-active')}>Read</button>
          <button onClick={() => { setReadFilter('false'); setPage(1) }} className={cn('px-3 py-2 rounded-[8px] text-sm transition-colors', readFilter === 'false' ? 'bg-active text-primary' : 'text-secondary-text hover:bg-active')}>Unread</button>
        </div>
        <div className="text-muted text-sm text-right md:text-right flex items-center justify-end">
          Showing <span className="text-primary">{inquiries.length}</span> of <span className="text-primary">{total}</span>
        </div>
      </div>

      {/* Empty state */}
      {inquiries.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center mb-4">
            <LayoutList size={24} strokeWidth={1.5} className="text-muted" />
          </div>
          <h2 className="text-primary text-lg font-semibold">No inquiries yet</h2>
          <p className="text-muted text-sm mt-1">When someone submits the contact form, it will appear here.</p>
        </div>
      )}

      {/* Table */}
      <div className="rounded-[10px] border border-border overflow-hidden">
        <table className="w-full text-left text-sm" role="grid" aria-label="Inquiries list">
          <thead className="bg-secondary">
            <tr>
              <th className="px-4 py-3 text-muted font-medium w-8">
                <input type="checkbox" checked={selectedIds.size === inquiries.length && inquiries.length > 0} onChange={toggleSelectAll} className="w-4 h-4 rounded border-border text-accent" aria-label="Select all inquiries" />
              </th>
              <th className="px-4 py-3 text-muted font-medium">Name</th>
              <th className="px-4 py-3 text-muted font-medium">Email</th>
              <th className="px-4 py-3 text-muted font-medium">Subject</th>
              <th className="px-4 py-3 text-muted font-medium">Submitted</th>
              <th className="px-4 py-3 text-muted font-medium w-20">Status</th>
              <th className="px-4 py-3 text-muted font-medium w-24">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {inquiries.map((inquiry) => (
              <tr key={inquiry.id} className="hover:bg-elevated transition-colors" tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); markReadAndView(inquiry); } }}>
                <td className="px-4 py-3">
                  <input type="checkbox" checked={selectedIds.has(inquiry.id)} onChange={() => toggleSelect(inquiry.id)} className="w-4 h-4 rounded border-border text-accent" aria-label={`Select inquiry from ${inquiry.name}`} />
                </td>
                <td className="px-4 py-3 text-primary cursor-pointer" onClick={() => markReadAndView(inquiry)}>
                  {inquiry.name}
                </td>
                <td className="px-4 py-3 text-secondary-text">{maskEmail(inquiry.email)}</td>
                <td className="px-4 py-3 text-secondary-text truncate max-w-[200px]">{inquiry.subject || '—'}</td>
                <td className="px-4 py-3 text-muted">{formatRelativeTime(inquiry.submittedAt)}</td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => toggleRead(inquiry.id, inquiry.read)}
                    disabled={saving.has(inquiry.id)}
                    className={cn('inline-flex items-center gap-2 px-2.5 py-1 rounded-[6px] text-xs font-medium transition-colors', inquiry.read ? 'bg-success/10 text-success border border-success/20' : 'bg-secondary/50 text-secondary-text border border-border/50', saving.has(inquiry.id) && 'opacity-60 pointer-events-none')}
                    aria-label={inquiry.read ? 'Mark as unread' : 'Mark as read'}
                  >
                    {inquiry.read ? <CheckCircle2 size={12} strokeWidth={2} /> : <ArrowRight size={12} strokeWidth={2} />}
                    {inquiry.read ? 'Read' : 'Unread'}
                  </button>
                </td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => deleteSingle(inquiry.id)}
                    disabled={saving.has(inquiry.id)}
                    className="flex items-center justify-center w-8 h-8 rounded-[6px] bg-[#F43F5E]/10 text-[#F43F5E] hover:bg-[#F43F5E]/20 transition-colors disabled:opacity-50 disabled:pointer-events-none"
                    aria-label={`Delete inquiry from ${inquiry.name}`}
                  >
                    <Trash2 size={14} strokeWidth={1.5} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between gap-3 px-4 py-3">
          <div className="text-muted text-sm">
            Page <span className="text-primary">{page}</span> of {totalPages}
          </div>
          <div className="flex gap-1">
            <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} className="px-3 py-1.5 rounded-[6px] text-sm border border-border text-secondary-text hover:bg-active disabled:opacity-50 disabled:pointer-events-none" aria-label="Previous page">
              <ChevronLeft size={14} strokeWidth={1.5} />
            </button>
            <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="px-3 py-1.5 rounded-[6px] text-sm border border-border text-secondary-text hover:bg-active disabled:opacity-50 disabled:pointer-events-none" aria-label="Next page">
              <ChevronRight size={14} strokeWidth={1.5} />
            </button>
          </div>
        </div>
      )}

      {/* View modal */}
      <div
        className={cn(
          'fixed inset-0 z-[60] flex items-center justify-center p-4',
          viewModalOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none',
        )}
      >
        <div
          className="fixed inset-0 bg-[#000]/50 backdrop-blur-sm transition-opacity"
          onClick={() => setViewModalOpen(false)}
          aria-hidden="true"
        />
        <div className="relative w-full max-w-2xl rounded-[12px] border border-border bg-elevated p-6 shadow-lg transition-all max-h-[80vh] overflow-y-auto">
          <button
            onClick={() => setViewModalOpen(false)}
            className="absolute top-4 right-4 p-1.5 rounded-[6px] text-secondary-text hover:text-primary transition-colors"
            aria-label="Close"
          >
            <X size={20} strokeWidth={1.5} />
          </button>
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-4 text-sm">
              <span className="font-medium text-primary">{viewInquiry?.name}</span>
              {viewInquiry?.subject && <span className="text-secondary-text font-normal">{viewInquiry.subject}</span>}
              {!viewInquiry?.read && (
                <span className="px-2 py-0.5 rounded-full bg-accent text-accent-foreground text-[11px] font-medium">New</span>
              )}
            </div>
            <div className="space-y-2">
              <p className="text-muted text-xs uppercase tracking-wider">Email</p>
              <p className="text-primary">{viewInquiry?.email}</p>
            </div>
            <div className="space-y-2">
              <p className="text-muted text-xs uppercase tracking-wider">Submitted</p>
              <p className="text-muted text-sm">{formatDate(viewInquiry?.submittedAt || '')}</p>
            </div>
            {viewInquiry?.ip && (
              <div className="space-y-2">
                <p className="text-muted text-xs uppercase tracking-wider">IP</p>
                <p className="text-muted text-sm">{viewInquiry.ip}</p>
              </div>
            )}
            {viewInquiry?.userAgent && (
              <div className="space-y-2">
                <p className="text-muted text-xs uppercase tracking-wider">User Agent</p>
                <p className="text-muted text-sm truncate max-w-[300px]">{viewInquiry.userAgent}</p>
              </div>
            )}
            <div className="space-y-2">
              <p className="text-muted text-xs uppercase tracking-wider">Message</p>
              <div className="whitespace-pre-wrap break-words text-secondary-text text-sm border border-border rounded-[8px] p-3 bg-secondary/50">
                {viewInquiry?.message}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}