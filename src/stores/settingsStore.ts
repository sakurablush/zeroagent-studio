import { create } from 'zustand'
import type { ApiKeys } from '../types'
import { saveApiKeys, loadApiKeys } from '../db'

interface SettingsState {
  apiKeys: ApiKeys
  isSettingsOpen: boolean
  isLoaded: boolean
  setApiKey: (provider: keyof ApiKeys, key: string) => void
  loadSettings: () => Promise<void>
  saveSettings: () => Promise<void>
  openSettings: () => void
  closeSettings: () => void
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  apiKeys: {},
  isSettingsOpen: false,
  isLoaded: false,

  setApiKey: (provider, key) => {
    set({ apiKeys: { ...get().apiKeys, [provider]: key } })
  },

  loadSettings: async () => {
    const apiKeys = await loadApiKeys()
    set({ apiKeys, isLoaded: true })
  },

  saveSettings: async () => {
    await saveApiKeys(get().apiKeys)
  },

  openSettings: () => set({ isSettingsOpen: true }),
  closeSettings: () => set({ isSettingsOpen: false }),
}))
