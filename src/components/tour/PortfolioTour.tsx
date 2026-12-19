import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Compass, X } from 'lucide-react'
import { buildTourDetails, TOUR_START_EVENT, TOUR_STEPS } from '../../lib/tour'
import { normalizePortfolio } from '../../lib/assistant/knowledge'
import { usePortfolio } from '../../hooks/usePortfolio'

interface Box {
  left: number
  top: number
  width: number
  height: number
}

function sameBox(a: Box, b: Box): boolean {
  return (
    Math.abs(a.left - b.left) < 0.5 &&
    Math.abs(a.top - b.top) < 0.5 &&
    Math.abs(a.width - b.width) < 0.5 &&
    Math.abs(a.height - b.height) < 0.5
  )
}

export function PortfolioTour() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { data } = usePortfolio()
  const portfolio = useMemo(() => normalizePortfolio(data), [data])
  const [active, setActive] = useState(false)
  const [index, setIndex] = useState(0)
  const [target, setTarget] = useState<Element | null>(null)
  const [box, setBox] = useState<Box | null>(null)

  const step = TOUR_STEPS[index]
  const details = useMemo(() => buildTourDetails(step.id, portfolio), [step.id, portfolio])
  const isLast = index === TOUR_STEPS.length - 1

  const finish = () => {
    setActive(false)
    setTarget(null)
    setBox(null)
  }

  useEffect(() => {
    const onStart = () => {
      setIndex(0)
      setActive(true)
    }
    window.addEventListener(TOUR_START_EVENT, onStart)
    return () => window.removeEventListener(TOUR_START_EVENT, onStart)
  }, [])

  useEffect(() => {
    if (!active) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActive(false)
        setTarget(null)
        setBox(null)
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [active])

  useEffect(() => {
    if (!active) return
    const current = TOUR_STEPS[index]
    if (pathname !== current.path) {
      navigate(current.path)
      return
    }

    let cancelled = false
    let raf = 0
    let attempts = 0
    setTarget(null)
    setBox(null)

    const findTarget = () => {
      if (cancelled) return
      const el = document.querySelector(current.target) ?? document.querySelector('main')
      if (!el) {
        if (attempts < 180) {
          attempts += 1
          raf = requestAnimationFrame(findTarget)
        }
        return
      }
      el.scrollIntoView({ behavior: 'smooth', block: 'center' })
      setTarget(el)
    }

    raf = requestAnimationFrame(findTarget)
    return () => {
      cancelled = true
      cancelAnimationFrame(raf)
    }
  }, [active, index, pathname, navigate])

  useEffect(() => {
    if (!active || !target) return
    let raf = 0
    const measure = () => {
      const r = target.getBoundingClientRect()
      const pad = 6
      const left = Math.max(4, r.left - pad)
      const top = Math.max(4, r.top - pad)
      const right = Math.min(window.innerWidth - 4, r.right + pad)
      const bottom = Math.min(window.innerHeight - 4, r.bottom + pad)
      const next: Box = {
        left,
        top,
        width: Math.max(0, right - left),
        height: Math.max(0, bottom - top),
      }
      setBox((prev) => (prev && sameBox(prev, next) ? prev : next))
      raf = requestAnimationFrame(measure)
    }
    raf = requestAnimationFrame(measure)
    return () => cancelAnimationFrame(raf)
  }, [active, target])

  if (!active) return null

  const next = () => {
    if (isLast) {
      finish()
      return
    }
    setIndex((i) => i + 1)
  }

  const back = () => setIndex((i) => Math.max(0, i - 1))

  return (
    <div className="fixed inset-0 z-[80]" role="dialog" aria-modal="true" aria-label="Portfolio tour">
      {box ? (
        <div
          className="fixed z-[80] rounded-[10px] border-2 border-accent pointer-events-none transition-[left,top,width,height] duration-200"
          style={{
            left: box.left,
            top: box.top,
            width: box.width,
            height: box.height,
            boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.62)',
          }}
          aria-hidden="true"
        />
      ) : (
        <div className="fixed inset-0 z-[80] bg-black/60" aria-hidden="true" />
      )}

      <div
        className="fixed z-[90] left-1/2 -translate-x-1/2 bottom-[84px] sm:bottom-6 w-[min(440px,calc(100vw-1.5rem))] card bg-secondary p-4 shadow-2xl"
        aria-live="polite"
      >
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-accent">
            <Compass size={14} strokeWidth={1.75} aria-hidden="true" />
            Portfolio tour · {index + 1} of {TOUR_STEPS.length}
          </span>
          <button
            type="button"
            onClick={finish}
            className="p-1.5 rounded-[6px] text-secondary-text hover:text-primary hover:bg-elevated min-h-[32px] min-w-[32px] flex items-center justify-center"
            aria-label="Close tour"
          >
            <X size={16} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>

        <h2 className="text-[16px] font-semibold text-primary leading-snug">{step.title}</h2>
        <p className="text-[13px] text-secondary-text leading-relaxed mt-1">{step.description}</p>

        {details.length > 0 ? (
          <ul className="mt-3 space-y-1.5 max-h-[34vh] overflow-y-auto pr-1 text-[12px] text-secondary-text leading-relaxed">
            {details.map((detail, i) => (
              <li key={i} className="flex gap-1.5">
                <span className="text-accent shrink-0" aria-hidden="true">•</span>
                <span className="break-words min-w-0">{detail}</span>
              </li>
            ))}
          </ul>
        ) : null}

        <div className="mt-4 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={finish}
            className="text-[12px] font-semibold text-muted hover:text-primary px-1 min-h-[36px]"
          >
            Skip tour
          </button>
          <div className="flex items-center gap-2">
            {index > 0 ? (
              <button type="button" onClick={back} className="btn-secondary !min-h-[36px] text-[13px]">
                <ArrowLeft size={15} strokeWidth={1.5} aria-hidden="true" />
                Back
              </button>
            ) : null}
            <button type="button" onClick={next} className="btn-primary !min-h-[36px] text-[13px]">
              {isLast ? 'Finish' : 'Next'}
              {isLast ? null : <ArrowRight size={15} strokeWidth={1.5} aria-hidden="true" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
