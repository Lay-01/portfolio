import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import { apiCall, savePortfolio, uploadImage } from '../_adminApi'
import {
  EditorPage, inputClass, Field, LoadingBlock, ErrorBlock, useSavedFlag,
} from './ui'

interface ResumeData {
  url: string
}

const ALLOWED_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]
const ALLOWED_EXT = /\.(pdf|doc|docx)$/i

export function AdminResumeEditor() {
  const [data, setData] = useState<ResumeData>({ url: '' })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [saved, flashSaved] = useSavedFlag()
  const [error, setError] = useState<string | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    apiCall<{ resume: ResumeData | null }>('/api/portfolio/resume')
      .then((d) => { setData({ url: d.resume?.url || '' }); setLoading(false) })
      .catch((err: unknown) => { setError((err as Error).message || 'Failed to load'); setLoading(false) })
  }, [])

  const onFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setUploadError(null)
    if (!ALLOWED_TYPES.includes(file.type) && !ALLOWED_EXT.test(file.name)) {
      setUploadError('Upload a PDF, DOC or DOCX file.')
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      setUploadError('File must be 10 MB or smaller.')
      return
    }
    setUploading(true)
    try {
      const url = await uploadImage(file, 'resume')
      setData({ url })
    } catch (err: unknown) {
      setUploadError((err as Error).message || 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  const save = async () => {
    setSaveError(null)
    const url = data.url.trim()
    if (url && !/^https?:\/\//i.test(url) && !url.startsWith('/')) {
      setSaveError('Enter a full URL starting with https:// or a path starting with /.')
      return
    }
    setSaving(true)
    try {
      const payload: ResumeData = { url }
      await savePortfolio('resume', payload)
      setData(payload)
      flashSaved()
    } catch (err: unknown) { setSaveError((err as Error).message || 'Save failed') }
    finally { setSaving(false) }
  }

  if (loading) return <LoadingBlock label="Loading resume…" />
  if (error) return <ErrorBlock message={error} />

  const fileName = (() => {
    const url = data.url.trim()
    if (!url) return ''
    try {
      const clean = url.split('?')[0].split('#')[0]
      return decodeURIComponent(clean.substring(clean.lastIndexOf('/') + 1))
    } catch {
      return url
    }
  })()

  return (
    <EditorPage
      title="Edit Resume"
      subtitle="Upload a resume file or set a link. The Resume section on your profile uses it."
      saving={saving}
      onSave={save}
      saved={saved}
      saveError={saveError}
    >
      <div className="max-w-3xl space-y-4 rounded-[10px] border border-border bg-elevated p-3 sm:p-4">
        <Field label="Upload resume file" hint="PDF, DOC or DOCX. Max 10 MB. Click Save after the upload finishes.">
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              onChange={onFileChange}
              className="hidden"
              aria-label="Choose resume file"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="btn-secondary min-h-[40px] disabled:opacity-60"
            >
              {uploading ? 'Uploading…' : 'Choose file'}
            </button>
            {fileName ? <span className="text-xs text-secondary-text truncate max-w-[220px]">{fileName}</span> : null}
          </div>
        </Field>
        {uploadError ? <p role="alert" className="text-xs text-[#F43F5E]">{uploadError}</p> : null}

        <Field
          label="Resume link"
          hint="Paste a Google Drive, PDF or file link. Leave empty to show the email request button instead."
        >
          <input
            value={data.url}
            onChange={(e) => setData({ url: e.target.value })}
            placeholder="https://drive.google.com/file/d/…/view"
            className={inputClass}
          />
        </Field>
        {data.url.trim() ? (
          <a
            href={data.url.trim()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block text-xs font-medium text-accent hover:underline"
          >
            Open resume link
          </a>
        ) : null}
      </div>
    </EditorPage>
  )
}
