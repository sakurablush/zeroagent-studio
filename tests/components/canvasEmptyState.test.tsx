import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import CanvasEmptyState from '../../src/components/canvas/CanvasEmptyState'
import { useWorkflowStore } from '../../src/stores/workflowStore'
import { useTutorialStore } from '../../src/stores/tutorialStore'
import { makeChat } from '../helpers/graphBuilders'

vi.mock('../../src/lib/appRoute', () => ({
  navigateTo: vi.fn(),
}))

import { navigateTo } from '../../src/lib/appRoute'

vi.mock('../../src/stores/settingsStore', () => ({
  useSettingsStore: Object.assign(
    (selector: (s: { apiKeys: Record<string, string> }) => unknown) =>
      selector({ apiKeys: {} }),
    { getState: () => ({ apiKeys: {} }) }
  ),
}))

describe('CanvasEmptyState', () => {
  beforeEach(() => {
    useWorkflowStore.getState().newWorkflow()
    useTutorialStore.setState({ active: false, questId: 'snack', stepIndex: 0 })
  })

  it('renders when canvas is empty', () => {
    render(<CanvasEmptyState />)
    expect(screen.getByText(/Drag blocks here/i)).toBeInTheDocument()
  })

  it('hides when hidden, nodes exist, or tutorial is active', () => {
    const { rerender } = render(<CanvasEmptyState hidden />)
    expect(screen.queryByText(/Drag blocks here/i)).not.toBeInTheDocument()

    rerender(<CanvasEmptyState />)
    useWorkflowStore.getState().setNodes([makeChat('c')])
    rerender(<CanvasEmptyState />)
    expect(screen.queryByText(/Drag blocks here/i)).not.toBeInTheDocument()

    useWorkflowStore.getState().newWorkflow()
    useTutorialStore.setState({ active: true })
    rerender(<CanvasEmptyState />)
    expect(screen.queryByText(/Drag blocks here/i)).not.toBeInTheDocument()
  })

  it('starts snack quest from primary action', () => {
    const start = vi.spyOn(useTutorialStore.getState(), 'start')
    render(<CanvasEmptyState />)
    fireEvent.click(screen.getByText('Snack Investigator'))
    expect(start).toHaveBeenCalledWith({ resetCanvas: true, questId: 'snack' })
  })

  it('loads hello agent example', () => {
    render(<CanvasEmptyState />)
    fireEvent.click(screen.getByRole('button', { name: 'Hello, Agent' }))
    expect(useWorkflowStore.getState().nodes).toHaveLength(2)
    expect(useWorkflowStore.getState().edges).toHaveLength(1)
    expect(useWorkflowStore.getState().workflowName).toContain('Hello, Agent')
  })

  it('opens the guide from ghost action', () => {
    render(<CanvasEmptyState />)
    fireEvent.click(screen.getByText('Read guide'))
    expect(navigateTo).toHaveBeenCalledWith('guide')
  })
})
