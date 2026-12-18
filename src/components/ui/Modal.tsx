import { useEffect } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { cn } from '../../lib/utils'

interface ModalProps {
  isOpen: boolean
  onClose: () => void
  title?: string
  children: React.ReactNode
  maxW?: string
}

export function Modal({ isOpen, onClose, title, children, maxW = 'max-w-3xl' }: ModalProps) {
  const prefersReducedMotion = useReducedMotion()

  useEffect(() => {
    if (!isOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [isOpen, onClose])

  const duration = prefersReducedMotion ? 0 : 0.2

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration }}
          className="fixed inset-0 z-[80] flex items-center justify-center p-3 sm:p-4 bg-black/60"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={title ?? 'Dialog'}
        >
          <motion.div
            initial={{ scale: prefersReducedMotion ? 1 : 0.97, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: prefersReducedMotion ? 1 : 0.97, opacity: 0 }}
            transition={{ duration }}
            className={cn('w-full bg-secondary border border-border rounded-[8px] overflow-hidden', maxW)}
            onClick={(e) => e.stopPropagation()}
          >
            {title ? (
              <div className="flex items-center justify-between px-4 py-3 border-b border-border">
                <h3 className="text-[16px] font-semibold text-primary">{title}</h3>
                <button
                  onClick={onClose}
                  className="p-1.5 text-muted hover:text-primary rounded-[6px] hover:bg-active focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus-ring min-h-[44px] min-w-[44px] flex items-center justify-center"
                  aria-label="Close dialog"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ) : null}
            <div className="max-h-[82vh] sm:max-h-[80vh] overflow-y-auto">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
