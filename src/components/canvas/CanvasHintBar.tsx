import { useEffect, useState } from 'react'
import { CANVAS_HINT_DISMISSED_KEY, APP_STORAGE_CLEARED_EVENT } from '../../lib/appStorage'

export default function CanvasHintBar({ hidden = false }: { hidden?: boolean }) {
  const [dismissed, setDismissed] = useState(() => {
    if (typeof localStorage === 'undefined') return false
    return localStorage.getItem(CANVAS_HINT_DISMISSED_KEY) === '1'
  })

  useEffect(() => {
    const onStorageCleared = (event: Event) => {
      const detail = (event as CustomEvent<{ categories: string[] }>).detail
      if (detail.categories.includes('ui-preferences')) {
        setDismissed(false)
      }
    }
    window.addEventListener(APP_STORAGE_CLEARED_EVENT, onStorageCleared)
    return () => window.removeEventListener(APP_STORAGE_CLEARED_EVENT, onStorageCleared)
  }, [])

  if (hidden || dismissed) return null

  return (
    <div className="canvas-hint-bar">
      <span>Click to select · Del to remove · Drag colored ports to connect compatible types</span>
      <button
        type="button"
        className="canvas-hint-dismiss"
        aria-label="Dismiss hint"
        onClick={() => {
          setDismissed(true)
          localStorage.setItem(CANVAS_HINT_DISMISSED_KEY, '1')
        }}
      >
        ✕
      </button>
    </div>
  )
}
