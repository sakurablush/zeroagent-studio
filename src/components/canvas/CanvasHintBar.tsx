import { useState } from 'react'

const HINT_KEY = 'zeroagent-canvas-hint-dismissed'

export default function CanvasHintBar() {
  const [dismissed, setDismissed] = useState(() => {
    if (typeof localStorage === 'undefined') return false
    return localStorage.getItem(HINT_KEY) === '1'
  })

  if (dismissed) return null

  return (
    <div className="canvas-hint-bar">
      <span>Click to select · Del to remove · Drag colored ports to connect compatible types</span>
      <button
        type="button"
        className="canvas-hint-dismiss"
        aria-label="Dismiss hint"
        onClick={() => {
          setDismissed(true)
          localStorage.setItem(HINT_KEY, '1')
        }}
      >
        ✕
      </button>
    </div>
  )
}
