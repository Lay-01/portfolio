import { useState } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { Section } from '../components/common/Section'
import { usePortfolio } from '../hooks/usePortfolio'
import { Modal } from '../components/ui/Modal'
import { cn } from '../lib/utils'
import { Icon } from '../lib/icons'

export function CertificatesPage({ stacked = false }: { stacked?: boolean } = {}) {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { data, loading } = usePortfolio()
  const [tab, setTab] = useState<'technical' | 'non-technical'>(() => {
    const qp = searchParams.get('tab')
    return qp === 'non-technical' ? 'non-technical' : 'technical'
  })
  const [openCert, setOpenCert] = useState<any>(null)

  if (loading) return <p className="p-6">Loading certificates…</p>

  const certificates = data?.certificates ?? []
  const technicalCertificates = certificates.filter((c: any) => c.kind === 'technical')
  const nonTechnicalCertificates = certificates.filter((c: any) => c.kind === 'non-technical')

  const handleTabChange = (key: 'technical' | 'non-technical') => {
    setTab(key)
    if (stacked) return
    const nextParams = new URLSearchParams(searchParams)
    nextParams.set('tab', key)
    navigate(`/certificates?${nextParams.toString()}`)
  }

  const list = tab === 'technical' ? technicalCertificates : nonTechnicalCertificates

  return (
    <Section title="Certificates" desc="Technical qualifications and non-technical awards and achievements.">
      <div className="flex gap-1 border-b border-border -mt-2 mb-5 overflow-x-auto">
        {[
          { key: 'technical' as const, label: 'Technical Certificates' },
          { key: 'non-technical' as const, label: 'Non-Technical Certificates' },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => handleTabChange(t.key)}
            className={cn(
              'relative px-3 py-3 text-[14px] whitespace-nowrap transition-colors min-h-[44px]',
              tab === t.key
                ? 'font-semibold text-primary after:absolute after:bottom-0 after:left-2 after:right-2 after:h-[2px] after:bg-primary'
                : 'font-medium text-secondary-text hover:text-primary',
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-3 items-stretch">
        {list.map((c: any) => (
          <CertificateCard key={c.id} cert={c} onView={() => setOpenCert(c)} />
        ))}
      </div>

      {list.length === 0 && (
        <div className="border border-border rounded-[8px] bg-elevated p-8 text-center text-sm text-muted">
          No {tab} certificates yet.
        </div>
      )}

      <Modal isOpen={!!openCert} onClose={() => setOpenCert(null)} title={openCert?.title}>
        {openCert ? <CertificatePreview cert={openCert} onClose={() => setOpenCert(null)} /> : null}
      </Modal>
    </Section>
  )
}

function CertificateCard({ cert, onView }: { cert: any; onView: () => void }) {
  return (
    <article className="border border-border bg-elevated rounded-[8px] overflow-hidden cursor-pointer hover:border-accent/50 transition-colors flex flex-col">
      <div className="aspect-[4/3] bg-secondary relative overflow-hidden">
        {cert.image ? (
          <img src={cert.image} alt={cert.title} className="w-full h-full object-cover" loading="lazy" decoding="async" />
        ) : (
          <div className="flex h-full items-center justify-center">
            <Icon name="image" size="display" className="text-muted" />
          </div>
        )}
        <div className="absolute inset-0 bg-black/30 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center">
          <span className="text-[12px] font-semibold text-white">View certificate</span>
        </div>
      </div>
      <div className="p-2 sm:p-3 flex-1 flex flex-col">
        <h4 className="text-[12px] sm:text-[14px] font-semibold text-primary leading-snug">{cert.title}</h4>
        <div className="mt-1 text-[10px] sm:text-[12px] text-muted">
          {cert.kind === 'technical' ? 'Technical Certificate' : 'Award / Non-Technical'}
        </div>
        <div className="mt-2 sm:mt-3 flex items-center gap-1.5">
          <button onClick={onView} className="btn-secondary w-full justify-center text-[12px] sm:text-[14px]">
            View Certificate
          </button>
        </div>
      </div>
    </article>
  )
}

function CertificatePreview({ cert, onClose }: { cert: any; onClose: () => void }) {
  return (
    <div className="p-4 sm:p-5 space-y-4">
      <div className="border border-border rounded-[8px] bg-elevated overflow-hidden flex items-center justify-center min-h-[220px] sm:min-h-[320px]">
        {cert.image ? (
          <img src={cert.image} alt={cert.title} className="max-w-full max-h-[50vh] sm:max-h-[420px] object-contain" decoding="async" />
        ) : (
          <div className="text-center px-6 py-10">
            <Icon name="file-text" size="display" className="mx-auto mb-3 text-muted" />
            <div className="text-[13px] text-muted">No certificate preview available</div>
          </div>
        )}
      </div>
      <div>
        <h4 className="text-[16px] font-semibold text-primary">{cert.title}</h4>
        <div className="text-[13px] text-muted mt-1">
          {cert.kind === 'technical' ? 'Technical Certificate' : 'Non-Technical Certificate'}
        </div>
        {cert.issuer && (
          <div className="mt-1 text-[13px] text-secondary-text">
            Issuer: <span className="text-primary ml-1">{cert.issuer}</span>
          </div>
        )}
        {cert.issueDate && (
          <div className="mt-1 text-[13px] text-secondary-text">
            Issued: <span className="text-primary ml-1">{cert.issueDate}</span>
          </div>
        )}
        {cert.credentialId && (
          <div className="mt-1 text-[13px] text-secondary-text">
            Credential ID: <span className="text-primary ml-1">{cert.credentialId}</span>
          </div>
        )}
        {cert.verifyUrl ? (
          <a href={cert.verifyUrl} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1 text-[13px] font-semibold text-accent hover:underline">
            Verify online <Icon name="external-link" size="small" />
          </a>
        ) : null}
      </div>
      <div className="flex justify-end pt-3 border-t border-border">
        <button onClick={onClose} className="btn-secondary">
          Close
        </button>
      </div>
    </div>
  )
}
