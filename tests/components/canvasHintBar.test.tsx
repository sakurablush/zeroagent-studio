import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import CanvasHintBar from '../../src/components/canvas/CanvasHintBar'
import { CANVAS_HINT_DISMISSED_KEY } from '../../src/lib/appStorage'

describe('CanvasHintBar', () => {
  beforeEach(() => {
    localStorage.removeItem(CANVAS_HINT_DISMISSED_KEY)
  })

  it('renders canvas hints by default', () => {
    render(<CanvasHintBar />)
    expect(screen.getByText(/Click to select/i)).toBeInTheDocument()
  })

  it('hides when hidden prop is set', () => {
    render(<CanvasHintBar hidden />)
    expect(screen.queryByText(/Click to select/i)).not.toBeInTheDocument()
  })
})
