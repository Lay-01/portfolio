import { useState } from 'react'
import { Section } from '../components/common/Section'
import { usePortfolio } from '../hooks/usePortfolio'
import { cn } from '../lib/utils'
import { Icon } from '../lib/icons'
import { buildUrl } from './_adminApi'

export function ContactPage() {
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const { data, loading } = usePortfolio()

  if (loading) return <p className="p-6">Loading…</p>

  const contactLinks = data?.contactLinks ?? null
  const socialLinks = data?.socialLinks ?? []

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const form = e.currentTarget as HTMLFormElement
    const data = new FormData(form)
    const name = (data.get('name') as string) || ''
    const email = (data.get('email') as string) || ''
    const subject = (data.get('subject') as string) || ''
    const message = (data.get('message') as string) || ''

    if (!name || !email || !subject || !message) {
      setStatus('error')
      return
    }
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRe.test(email)) {
      setStatus('error')
      return
    }

    setStatus('sending')
    try {
      const res = await fetch(buildUrl('/api/contact'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, subject, message }),
      })
      if (!res.ok) throw new Error('Failed')
      setStatus('sent')
      form.reset()
    } catch {
      setStatus('error')
    }
  }

  return (
    <Section title="Contact Lay Mankad" desc="Open to Full Stack, Frontend and freelance opportunities in Bengaluru and across India.">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Contact info column */}
        <div className="lg:col-span-4 space-y-3">
          {contactLinks && contactLinks.email && (
            <ContactItem icon="mail" label="Email" value={contactLinks.email} href={`mailto:${contactLinks.email}`} />
          )}
          <ContactItem icon="linkedin" label="LinkedIn" value={socialLinks.find((s) => s.id === 'linkedin')?.label ?? 'linkedin.com/in/lay-mankad'} href={socialLinks.find((s) => s.id === 'linkedin')?.url ?? '#'} />
          <ContactItem icon="github" label="GitHub" value={socialLinks.find((s) => s.id === 'github')?.label ?? 'github.com/laymankad'} href={socialLinks.find((s) => s.id === 'github')?.url ?? '#'} />
          <ContactItem icon="globe" label="Availability" value="Open to opportunities" href="#" />
          <div className="p-3 rounded-[8px] border border-border bg-elevated">
            <p className="text-[13px] font-semibold text-primary mb-1">Availability</p>
            <p className="text-[13px] text-secondary-text leading-relaxed">
              Available for Full Stack, Frontend and freelance projects. Reach out via email or LinkedIn.
            </p>
          </div>
        </div>

        {/* Form column */}
        <div className="lg:col-span-8">
          <form onSubmit={handleSubmit} className="space-y-3" noValidate>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Field label="Name" name="name" placeholder="Your name" required />
              <Field label="Email" name="email" type="email" placeholder="you@example.com" required />
            </div>
            <Field label="Subject" name="subject" placeholder="Project inquiry" required />
            <Field label="Message" name="message" as="textarea" rows={5} placeholder="Tell me about your project..." required />
            <button
              type="submit"
              disabled={status === 'sending'}
              className={cn('btn-primary w-full sm:w-auto', status === 'sending' && 'opacity-80 pointer-events-none')}
            >
              {status === 'sending' ? 'Sending…' : 'Send Message'}
            </button>
            {status === 'sent' && (
              <div className="p-3 rounded-[8px] border border-[rgb(var(--success-rgb)/0.3)] bg-[rgb(var(--success-rgb)/0.1)] text-success text-[13px]">
                Message sent — thanks for reaching out!
              </div>
            )}
            {status === 'error' && (
              <div className="p-3 rounded-[8px] border border-[#F43F5E]/30 bg-[#F43F5E]/10 text-[#F43F5E] text-[13px]">
                Please fill in all fields correctly before sending.
              </div>
            )}
            <p className="text-[12px] text-muted mt-2">
              Submissions are stored securely in our database and processed by the site owner. You may request
              deletion of your submission via the project repository.
            </p>
          </form>
        </div>
      </div>
    </Section>
  )
}

function ContactItem({ icon, label, value, href }: { icon: string; label: string; value: string; href: string }) {
  return (
    <a
      href={href}
      target={href.startsWith('http') ? '_blank' : undefined}
      rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
      className="flex items-start gap-3 p-2.5 rounded-[8px] hover:bg-elevated transition-colors group min-h-[44px]"
    >
      <div className="flex-shrink-0 w-8 h-8 rounded-[4px] bg-elevated border border-border flex items-center justify-center">
        <Icon name={icon} size="inline" className="text-secondary-text group-hover:text-primary transition-colors" />
      </div>
      <div className="min-w-0">
        <div className="text-[12px] text-muted">{label}</div>
        <div className="text-[13px] font-medium text-primary truncate">{value}</div>
      </div>
    </a>
  )
}

function Field({ label, name, type = 'text', placeholder, as, rows, required }: { label: string; name: string; type?: string; placeholder?: string; as?: 'textarea'; rows?: number; required?: boolean }) {
  const Element = as === 'textarea' ? 'textarea' : 'input'
  return (
    <div className="space-y-1">
      <label className="field-label">{label}</label>
      <Element
        name={name}
        type={type}
        placeholder={placeholder}
        rows={rows}
        required={!!required}
        className="input"
      />
    </div>
  )
}
