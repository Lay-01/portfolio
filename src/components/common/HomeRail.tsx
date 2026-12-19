import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Building2 } from 'lucide-react'
import { usePortfolio } from '../../hooks/usePortfolio'
import { cn } from '../../lib/utils'
import { buildUrl } from '../../pages/_adminApi'

function MiniContactCard() {
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const form = e.currentTarget as HTMLFormElement
    const fd = new FormData(form)
    const name = ((fd.get('name') as string) || '').trim()
    const email = ((fd.get('email') as string) || '').trim()
    const message = ((fd.get('message') as string) || '').trim()

    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!name || !message || !emailRe.test(email)) {
      setStatus('error')
      return
    }

    setStatus('sending')
    try {
      const res = await fetch(buildUrl('/api/contact'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, subject: 'Portfolio inquiry', message }),
      })
      if (!res.ok) throw new Error('Failed')
      setStatus('sent')
      form.reset()
    } catch {
      setStatus('error')
    }
  }

  return (
    <div className="card p-4">
      <h2 className="text-[16px] font-semibold text-primary mb-1">Get in touch</h2>
      <p className="text-[12px] text-secondary-text mb-3">Open to Full Stack, Frontend and freelance work.</p>
      <form onSubmit={handleSubmit} className="space-y-2.5" noValidate>
        <input
          name="name"
          type="text"
          placeholder="Your name"
          aria-label="Your name"
          required
          className="input !min-h-[36px] !py-2 text-[13px]"
        />
        <input
          name="email"
          type="email"
          placeholder="you@example.com"
          aria-label="Your email"
          required
          className="input !min-h-[36px] !py-2 text-[13px]"
        />
        <textarea
          name="message"
          rows={3}
          placeholder="Your message…"
          aria-label="Your message"
          required
          className="input !min-h-[72px] py-2 text-[13px] resize-y"
        />
        <button
          type="submit"
          disabled={status === 'sending'}
          className={cn('btn-primary w-full', status === 'sending' && 'opacity-80 pointer-events-none')}
        >
          {status === 'sending' ? 'Sending…' : 'Send message'}
        </button>
        {status === 'sent' && (
          <div className="p-2 rounded-[4px] border border-[rgb(var(--success-rgb)/0.3)] bg-[rgb(var(--success-rgb)/0.1)] text-success text-[12px]">
            Message sent — thanks for reaching out!
          </div>
        )}
        {status === 'error' && (
          <div className="p-2 rounded-[4px] border border-[#F43F5E]/30 bg-[#F43F5E]/10 text-[#F43F5E] text-[12px]">
            Please fill in all fields correctly.
          </div>
        )}
      </form>
    </div>
  )
}

function ExperienceCard() {
  const { data } = usePortfolio()
  const experience = data?.experience ?? []

  return (
    <div className="card p-4">
      <div className="flex items-center justify-between gap-2 mb-3">
        <h2 className="text-[16px] font-semibold text-primary">Experience</h2>
        {experience.length > 0 ? (
          <Link to="/experience" className="text-[12px] font-semibold text-accent hover:underline">
            See all
          </Link>
        ) : null}
      </div>
      {experience.length === 0 ? (
        <p className="text-[13px] text-muted">No experience added yet.</p>
      ) : (
        <div className="divide-y divide-border">
          {experience.slice(0, 3).map((exp) => (
            <div key={exp.id} className="flex gap-2.5 py-2.5 first:pt-0 last:pb-0">
              {exp.logo ? (
                <img
                  src={exp.logo}
                  alt={`${exp.company} logo`}
                  className="w-[36px] h-[36px] rounded-[4px] object-cover border border-border shrink-0"
                  loading="lazy"
                  decoding="async"
                />
              ) : (
                <div className="w-[36px] h-[36px] rounded-[4px] border border-border bg-elevated flex items-center justify-center shrink-0">
                  <Building2 size={18} strokeWidth={1.5} className="text-secondary-text" aria-hidden="true" />
                </div>
              )}
              <div className="min-w-0">
                <div className="text-[13px] font-semibold text-primary leading-snug">{exp.title}</div>
                <div className="text-[12px] text-secondary-text truncate">{exp.company}</div>
                <div className="text-[11px] text-muted truncate">
                  {exp.start} – {exp.end || 'Present'}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export function HomeRail() {
  return (
    <aside className="hidden lg:flex flex-col gap-2 lg:sticky lg:top-0" aria-label="Sidebar">
      <MiniContactCard />
      <ExperienceCard />
    </aside>
  )
}
