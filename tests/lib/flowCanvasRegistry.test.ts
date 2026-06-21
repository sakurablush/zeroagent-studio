import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import {
  getViewportCenterPosition,
  setFlowCanvasInstance,
} from '../../src/lib/flowCanvasRegistry'

describe('flowCanvasRegistry', () => {
  beforeEach(() => {
    setFlowCanvasInstance(null)
  })

  afterEach(() => {
    setFlowCanvasInstance(null)
    document.querySelector('.flow-canvas')?.remove()
  })

  it('returns fallback position when canvas is not registered', () => {
    expect(getViewportCenterPosition()).toEqual({ x: 250, y: 200 })
  })

  it('returns fallback when pane element is missing', () => {
    setFlowCanvasInstance({
      screenToFlowPosition: ({ x, y }: { x: number; y: number }) => ({ x, y }),
    } as never)

    expect(getViewportCenterPosition()).toEqual({ x: 250, y: 200 })
  })

  it('converts viewport center to flow coordinates', () => {
    const pane = document.createElement('div')
    pane.className = 'flow-canvas'
    document.body.appendChild(pane)
    pane.getBoundingClientRect = () =>
      ({
        left: 100,
        top: 50,
        width: 400,
        height: 300,
        right: 500,
        bottom: 350,
        x: 100,
        y: 50,
        toJSON: () => ({}),
      }) as DOMRect

    setFlowCanvasInstance({
      screenToFlowPosition: ({ x, y }: { x: number; y: number }) => ({ x: x - 100, y: y - 50 }),
    } as never)

    expect(getViewportCenterPosition()).toEqual({ x: 200, y: 150 })
  })
})
