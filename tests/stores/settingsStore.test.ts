import { describe, it, expect, vi, beforeEach } from 'vitest'
import { useSettingsStore } from '../../src/stores/settingsStore'

vi.mock('../../src/db', () => ({
  loadApiKeys: vi.fn(async () => ({ openrouter: 'sk-or-loaded' })),
  saveApiKeys: vi.fn(),
}))

describe('settingsStore — BYOK keys stay optional', () => {
  beforeEach(() => {
    useSettingsStore.setState({
      apiKeys: {},
      isSettingsOpen: false,
      isLoaded: false,
    })
  })

  it('loads keys from IndexedDB on startup', async () => {
    await useSettingsStore.getState().loadSettings()
    expect(useSettingsStore.getState().apiKeys.openrouter).toBe('sk-or-loaded')
    expect(useSettingsStore.getState().isLoaded).toBe(true)
  })

  it('setApiKey merges without wiping other providers', () => {
    useSettingsStore.getState().setApiKey('groq', 'gsk_1')
    useSettingsStore.getState().setApiKey('openrouter', 'sk-or_2')
    expect(useSettingsStore.getState().apiKeys).toEqual({
      groq: 'gsk_1',
      openrouter: 'sk-or_2',
    })
  })

  it('saveSettings persists to db', async () => {
    const { saveApiKeys } = await import('../../src/db')
    useSettingsStore.getState().setApiKey('gemini', 'AIza_x')
    await useSettingsStore.getState().saveSettings()
    expect(saveApiKeys).toHaveBeenCalledWith({ gemini: 'AIza_x' })
  })

  it('toggles settings panel', () => {
    useSettingsStore.getState().openSettings()
    expect(useSettingsStore.getState().isSettingsOpen).toBe(true)
    useSettingsStore.getState().closeSettings()
    expect(useSettingsStore.getState().isSettingsOpen).toBe(false)
  })
})
