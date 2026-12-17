import { useState, type KeyboardEvent } from 'react'

export function useDayCursor(length: number, initial: number) {
  const [cursor, setCursor] = useState(initial)
  const move = (step: number) => setCursor(i => Math.max(0, Math.min(i + step, length - 1)))
  function onKeyDown(event: KeyboardEvent) {
    const steps: Record<string, number> = {
      ArrowRight: 7, ArrowLeft: -7, ArrowDown: 1, ArrowUp: -1, Home: -length, End: length,
    }
    if (!Object.hasOwn(steps, event.key)) return
    event.preventDefault()
    move(steps[event.key])
  }
  return { cursor, setCursor, move, onKeyDown }
}

export function DayControls({ cursor, length, move, reading, breakdown }: {
  cursor: number; length: number; move: (step: number) => void; reading: string; breakdown?: string
}) {
  return (
    <div className="practice-caption">
      <div className="practice-reading">
        <button aria-label="Previous day" disabled={!cursor} onClick={() => move(-1)}>‹</button>
        <button aria-label="Next day" disabled={cursor === length - 1} onClick={() => move(1)}>›</button>
        <div aria-live="polite" aria-atomic="true">
          <strong>{reading}</strong>{breakdown && <p>{breakdown}</p>}
        </div>
      </div>
      <div className="key" aria-hidden="true">Less {[0,1,2,3,4].map(n => <i key={n} data-level={n} />)} More</div>
    </div>
  )
}
