import type { ReactFlowInstance } from '@xyflow/react'

let flowInstance: ReactFlowInstance | null = null

export function setFlowCanvasInstance(instance: ReactFlowInstance | null): void {
  flowInstance = instance
}

export function getViewportCenterPosition(): { x: number; y: number } {
  if (!flowInstance) return { x: 250, y: 200 }

  const pane = document.querySelector('.flow-canvas')
  if (!pane) return { x: 250, y: 200 }

  const rect = pane.getBoundingClientRect()
  return flowInstance.screenToFlowPosition({
    x: rect.left + rect.width / 2,
    y: rect.top + rect.height / 2,
  })
}
