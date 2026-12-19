import { useEffect, useMemo, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Bot, Send, X } from 'lucide-react'
import { usePortfolio } from '../../hooks/usePortfolio'
import { buildKnowledge } from '../../lib/assistant/knowledge'
import { createEngine, WELCOME_CHIPS, WELCOME_MESSAGE } from '../../lib/assistant/engine'
import type { ReplyAction } from '../../lib/assistant/engine'
import { TOUR_CHIP, TOUR_START_EVENT } from '../../lib/tour'

interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  text: string
  chips?: string[]
  actions?: ReplyAction[]
}

interface AssistantPanelProps {
  onClose: () => void
}

export default function AssistantPanel({ onClose }: AssistantPanelProps) {
  const { data } = usePortfolio()
  const kb = useMemo(() => buildKnowledge(data), [data])
  const engine = useMemo(() => createEngine(kb), [kb])

  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    { id: 'welcome', role: 'assistant', text: WELCOME_MESSAGE, chips: WELCOME_CHIPS },
  ])
  const [input, setInput] = useState('')
  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const idRef = useRef(0)

  const nextId = () => {
    idRef.current += 1
    return `m${idRef.current}`
  }

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    el.scrollTop = el.scrollHeight
  }, [messages])

  const send = (raw: string) => {
    const text = raw.trim()
    if (!text) return
    const reply = engine.answer(text)
    setMessages((prev) => [
      ...prev,
      { id: nextId(), role: 'user', text },
      { id: nextId(), role: 'assistant', text: reply.text, chips: reply.chips, actions: reply.actions },
    ])
    setInput('')
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    send(input)
  }

  const startTour = () => {
    onClose()
    requestAnimationFrame(() => window.dispatchEvent(new Event(TOUR_START_EVENT)))
  }

  return (
    <div
      className="fixed z-[65] left-2 right-2 bottom-[76px] h-[min(68vh,520px)] sm:left-auto sm:right-4 sm:bottom-4 sm:w-[360px] sm:h-[min(560px,calc(100vh-2rem))] card rounded-[12px] shadow-2xl flex flex-col overflow-hidden"
      role="dialog"
      aria-label="Portfolio assistant"
    >
      {/* Header */}
      <div className="flex items-center gap-2.5 px-3 py-2.5 border-b border-border bg-secondary shrink-0">
        <span className="w-9 h-9 rounded-full bg-[rgb(var(--accent-rgb)/0.15)] text-accent flex items-center justify-center shrink-0">
          <Bot size={20} strokeWidth={1.5} aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="text-[14px] font-semibold text-primary leading-tight">Lay&apos;s Assistant</div>
          <div className="text-[11px] text-muted leading-tight mt-0.5">Ask about the portfolio</div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-2 rounded-[8px] text-secondary-text hover:text-primary hover:bg-elevated min-h-[40px] min-w-[40px] flex items-center justify-center"
          aria-label="Close assistant"
        >
          <X size={18} strokeWidth={1.5} aria-hidden="true" />
        </button>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-3 space-y-3 bg-bg">
        {messages.map((msg, index) => {
          const isLastAssistant = msg.role === 'assistant' && index === messages.length - 1
          return (
            <div key={msg.id} className={msg.role === 'user' ? 'flex justify-end' : 'flex justify-start'}>
              <div className="max-w-[90%] space-y-2">
                <div
                  className={
                    msg.role === 'user'
                      ? 'rounded-[12px] rounded-br-[4px] bg-[var(--accent-solid)] text-white px-3 py-2 text-[13px] leading-relaxed whitespace-pre-line break-words'
                      : 'rounded-[12px] rounded-bl-[4px] bg-elevated border border-border text-primary px-3 py-2 text-[13px] leading-relaxed whitespace-pre-line break-words'
                  }
                >
                  {msg.text}
                </div>

                {msg.actions && msg.actions.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {msg.actions.map((action) =>
                      action.tour ? (
                        <button
                          key={action.label}
                          type="button"
                          onClick={startTour}
                          className="inline-flex items-center min-h-[32px] px-3 rounded-full border border-accent text-accent text-[12px] font-semibold hover:bg-[rgb(var(--accent-rgb)/0.1)]"
                        >
                          {action.label}
                        </button>
                      ) : action.to ? (
                        <Link
                          key={action.label}
                          to={action.to}
                          onClick={onClose}
                          className="inline-flex items-center min-h-[32px] px-3 rounded-full border border-accent text-accent text-[12px] font-semibold hover:bg-[rgb(var(--accent-rgb)/0.1)]"
                        >
                          {action.label}
                        </Link>
                      ) : (
                        <a
                          key={action.label}
                          href={action.href}
                          target={action.href?.startsWith('http') ? '_blank' : undefined}
                          rel={action.href?.startsWith('http') ? 'noopener noreferrer' : undefined}
                          className="inline-flex items-center min-h-[32px] px-3 rounded-full border border-accent text-accent text-[12px] font-semibold hover:bg-[rgb(var(--accent-rgb)/0.1)]"
                        >
                          {action.label}
                        </a>
                      )
                    )}
                  </div>
                ) : null}

                {isLastAssistant && msg.chips && msg.chips.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {msg.chips.map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => (chip === TOUR_CHIP ? startTour() : send(chip))}
                        className="inline-flex items-center min-h-[32px] px-2.5 rounded-full border border-border bg-secondary text-secondary-text text-[12px] font-medium hover:text-primary hover:border-accent/60"
                      >
                        {chip}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>
          )
        })}
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="border-t border-border p-2.5 flex items-center gap-2 bg-secondary shrink-0">
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about projects, skills…"
          aria-label="Ask the assistant"
          className="input !min-h-[40px] !py-2 text-[13px] flex-1 min-w-0"
          autoComplete="off"
        />
        <button
          type="submit"
          disabled={!input.trim()}
          className="btn-primary !min-h-[40px] !px-3 shrink-0 disabled:opacity-50"
          aria-label="Send message"
        >
          <Send size={16} strokeWidth={1.5} aria-hidden="true" />
        </button>
      </form>
    </div>
  )
}
