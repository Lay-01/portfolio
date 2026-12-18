import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Bot } from 'lucide-react'

const AssistantPanel = lazy(() => import('./AssistantPanel'))

const SIZE = 52
const EDGE = 12
const STORAGE_KEY = 'assistant_position'

interface Position {
  x: number
  y: number
}

function clampPos(pos: Position): Position {
  const margin = 8
  const maxX = Math.max(margin, window.innerWidth - SIZE - margin)
  const maxY = Math.max(margin, window.innerHeight - SIZE - margin)
  return {
    x: Math.min(Math.max(margin, pos.x), maxX),
    y: Math.min(Math.max(margin, pos.y), maxY),
  }
}

function defaultPos(): Position {
  const isMobile = window.innerWidth < 768
  const bottomOffset = isMobile ? 76 : 24
  return clampPos({
    x: window.innerWidth - EDGE - SIZE,
    y: window.innerHeight - bottomOffset - SIZE,
  })
}

function readSavedPos(): Position | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<Position>
    if (typeof parsed.x !== 'number' || typeof parsed.y !== 'number') return null
    if (!Number.isFinite(parsed.x) || !Number.isFinite(parsed.y)) return null
    return { x: parsed.x, y: parsed.y }
  } catch {
    return null
  }
}

function savePos(pos: Position) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(pos))
  } catch {
    // ignore storage errors (private mode, etc.)
  }
}

export function AssistantWidget() {
  const [open, setOpen] = useState(false)
  const [pos, setPos] = useState<Position>(() => {
    const saved = readSavedPos()
    return saved ? clampPos(saved) : defaultPos()
  })
  const [dragging, setDragging] = useState(false)

  const posRef = useRef(pos)
  posRef.current = pos

  const dragRef = useRef<{
    pointerId: number
    startX: number
    startY: number
    originX: number
    originY: number
    moved: boolean
  } | null>(null)
  const suppressClickRef = useRef(false)

  // Keep the icon inside the screen when the window is resized.
  useEffect(() => {
    const onResize = () => setPos((p) => clampPos(p))
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  const onPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originX: posRef.current.x,
      originY: posRef.current.y,
      moved: false,
    }
    setDragging(true)
  }

  const onPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== e.pointerId) return
    const dx = e.clientX - drag.startX
    const dy = e.clientY - drag.startY
    if (!drag.moved && Math.hypot(dx, dy) > 5) drag.moved = true
    if (drag.moved) {
      e.preventDefault()
      const next = clampPos({ x: drag.originX + dx, y: drag.originY + dy })
      setPos(next)
    }
  }

  const endDrag = (e: React.PointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== e.pointerId) return
    dragRef.current = null
    setDragging(false)
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId)
    }
    if (drag.moved) {
      suppressClickRef.current = true
      savePos(posRef.current)
      window.setTimeout(() => {
        suppressClickRef.current = false
      }, 0)
    }
  }

  const onClick = () => {
    if (suppressClickRef.current) return
    setOpen(true)
  }

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={onClick}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          aria-label="Open portfolio assistant. Drag to move."
          aria-expanded={open}
          title="Ask about Lay — drag to move"
          style={{ left: pos.x, top: pos.y, width: SIZE, height: SIZE }}
          className={`fixed z-[60] flex items-center justify-center rounded-full bg-[var(--accent-solid)] text-white shadow-lg border border-white/20 select-none touch-none transition-transform ${
            dragging ? 'cursor-grabbing scale-105' : 'cursor-grab hover:scale-105'
          }`}
        >
          <Bot size={26} strokeWidth={1.5} aria-hidden="true" />
        </button>
      )}

      {open && (
        <Suspense fallback={null}>
          <AssistantPanel onClose={() => setOpen(false)} />
        </Suspense>
      )}
    </>
  )
}
