import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import WelcomeBanner from '../../src/components/onboarding/WelcomeBanner'
import { useWorkflowStore } from '../../src/stores/workflowStore'

const onDismiss = vi.fn()
const onStartQuest = vi.fn()
const onStartPipelineQuest = vi.fn()
const onStartEncodingQuest = vi.fn()

vi.mock('../../src/lib/appRoute', () => ({
  navigateTo: vi.fn(),
}))

vi.mock('../../src/stores/settingsStore', () => ({
  useSettingsStore: Object.assign(
    (selector: (s: { openSettings: () => void; apiKeys: Record<string, string> }) => unknown) =>
      selector({ openSettings: vi.fn(), apiKeys: {} }),
    { getState: () => ({ apiKeys: {} }) }
  ),
}))

describe('WelcomeBanner', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    useWorkflowStore.getState().newWorkflow()
  })

  const props = () => ({
    onDismiss,
    onStartQuest,
    onStartPipelineQuest,
    onStartEncodingQuest,
  })

  it('renders quest cards and footer links', () => {
    render(<WelcomeBanner {...props()} />)
    expect(screen.getByText(/Snack Investigator/i)).toBeInTheDocument()
    expect(screen.getByText(/Pipeline Apprentice/i)).toBeInTheDocument()
    expect(screen.getByText(/Encoding Chain/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Skip to free demo/i })).toBeInTheDocument()
  })

  it('fires quest handlers from cards', () => {
    render(<WelcomeBanner {...props()} />)
    fireEvent.click(screen.getByText(/Pipeline Apprentice/i))
    expect(onStartPipelineQuest).toHaveBeenCalled()
  })

  it('dismisses from close control', () => {
    render(<WelcomeBanner {...props()} />)
    fireEvent.click(screen.getByLabelText(/Dismiss welcome/i))
    expect(onDismiss).toHaveBeenCalled()
  })

  it('loads free demo and dismisses', () => {
    render(<WelcomeBanner {...props()} />)
    fireEvent.click(screen.getByRole('button', { name: /Skip to free demo/i }))
    expect(useWorkflowStore.getState().nodes).toHaveLength(2)
    expect(onDismiss).toHaveBeenCalled()
  })
})
