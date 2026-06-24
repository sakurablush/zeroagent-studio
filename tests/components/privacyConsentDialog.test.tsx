import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import PrivacyConsentDialog from '../../src/components/privacy/PrivacyConsentDialog'

describe('PrivacyConsentDialog', () => {
  it('renders storage summary and actions', () => {
    render(<PrivacyConsentDialog onAccept={vi.fn()} onOpenSettings={vi.fn()} />)
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByText(/Your data stays in your browser/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Got it/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Open Privacy & keys/i })).toBeInTheDocument()
  })

  it('calls onAccept when Got it is clicked', async () => {
    const user = userEvent.setup()
    const onAccept = vi.fn()
    render(<PrivacyConsentDialog onAccept={onAccept} onOpenSettings={vi.fn()} />)
    await user.click(screen.getByRole('button', { name: /Got it/i }))
    expect(onAccept).toHaveBeenCalled()
  })

  it('calls onOpenSettings from secondary action', async () => {
    const user = userEvent.setup()
    const onOpenSettings = vi.fn()
    render(<PrivacyConsentDialog onAccept={vi.fn()} onOpenSettings={onOpenSettings} />)
    await user.click(screen.getByRole('button', { name: /Open Privacy & keys/i }))
    expect(onOpenSettings).toHaveBeenCalled()
  })
})
