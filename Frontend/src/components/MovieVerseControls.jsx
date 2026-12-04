import { Info } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

// hold arrow button = hold key (press on down, release on up/leave)
const ARROWS = [
  ['up', '▲'],
  ['left', '◀'],
  ['down', '▼'],
  ['right', '▶'],
]

export function MovementHelp() {
  const [open, setOpen] = useState(false)
  const wrapper = useRef(null)
  const toggle = useRef(null)
  useEffect(() => {
    if (!open) return
    const outside = event => {
      if (!wrapper.current?.contains(event.target)) setOpen(false)
    }
    const escape = event => {
      if (event.key === 'Escape') {
        setOpen(false)
        toggle.current?.focus()
      }
    }
    document.addEventListener('pointerdown', outside, true)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', outside, true)
      document.removeEventListener('keydown', escape)
    }
  }, [open])
  return (
    <div className="walk-info" ref={wrapper}>
      <button className="walk-info-toggle" type="button" ref={toggle}
        aria-label="Movement instructions" aria-controls="movement-help"
        aria-expanded={open} onClick={() => setOpen(value => !value)}>
        <Info size={17} aria-hidden="true" />
      </button>
      {open && <div className="walk-help" id="movement-help">
        <b>MOVE AROUND</b>
        <span>
          <kbd>W</kbd>
          <kbd>A</kbd>
          <kbd>S</kbd>
          <kbd>D</kbd> walk · <kbd>Shift</kbd> run
        </span>
        <span>
          <kbd>E</kbd> / <kbd>F</kbd> / <kbd>Enter</kbd> use · or click
        </span>
        <span>or click the floor to walk there</span>
      </div>}
    </div>
  )
}

export default function MovieVerseControls({ onPress, onRelease, hidden = false }) {
  if (hidden) return null
  return (
    <div className="walk-pad-controls">
      {ARROWS.map(([direction, icon]) => (
        <button
          key={direction}
          aria-label={direction}
          className={'pad-' + direction}
          onPointerDown={(e) => {
            e.stopPropagation() // don't also walk to the click
            onPress(direction)
          }}
          onPointerUp={() => onRelease(direction)}
          onPointerLeave={() => onRelease(direction)}
          onPointerCancel={() => onRelease(direction)}
        >
          {icon}
        </button>
      ))}
    </div>
  )
}
