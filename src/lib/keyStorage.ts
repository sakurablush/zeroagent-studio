import type { ApiKeys } from '../types'
import { deleteApiKeys, hasIndexedDbApiKeys, loadApiKeys, saveApiKeys } from '../db'
import { DEFAULT_KEY_PERSISTENCE } from './keyPersistenceGuidance'

export type KeyPersistence = 'session' | 'local'

export const KEY_PREFERENCE_STORAGE_KEY = 'zeroagent-key-persistence'
export const SESSION_API_KEYS_KEY = 'zeroagent-api-keys'

export function getStoredKeyPersistencePreference(): KeyPersistence | null {
  if (typeof localStorage === 'undefined') return null
  const raw = localStorage.getItem(KEY_PREFERENCE_STORAGE_KEY)
  if (raw === 'session' || raw === 'local') return raw
  return null
}

export function saveKeyPersistencePreference(mode: KeyPersistence): void {
  if (typeof localStorage === 'undefined') return
  localStorage.setItem(KEY_PREFERENCE_STORAGE_KEY, mode)
}

function readSessionApiKeys(): ApiKeys {
  if (typeof sessionStorage === 'undefined') return {}
  try {
    const raw = sessionStorage.getItem(SESSION_API_KEYS_KEY)
    if (!raw) return {}
    const parsed: unknown = JSON.parse(raw)
    if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) return {}
    return parsed as ApiKeys
  } catch {
    return {}
  }
}

function writeSessionApiKeys(keys: ApiKeys): void {
  if (typeof sessionStorage === 'undefined') return
  const hasAny = !!(keys.openrouter?.trim() || keys.groq?.trim() || keys.gemini?.trim())
  if (!hasAny) {
    sessionStorage.removeItem(SESSION_API_KEYS_KEY)
    return
  }
  sessionStorage.setItem(SESSION_API_KEYS_KEY, JSON.stringify(keys))
}

function clearSessionApiKeys(): void {
  if (typeof sessionStorage === 'undefined') return
  sessionStorage.removeItem(SESSION_API_KEYS_KEY)
}

export async function resolveKeyPersistencePreference(): Promise<KeyPersistence> {
  const stored = getStoredKeyPersistencePreference()
  if (stored) return stored
  const legacy = await hasIndexedDbApiKeys()
  const mode: KeyPersistence = legacy ? 'local' : DEFAULT_KEY_PERSISTENCE
  saveKeyPersistencePreference(mode)
  return mode
}

export async function loadStoredApiKeys(persistence: KeyPersistence): Promise<ApiKeys> {
  if (persistence === 'session') return readSessionApiKeys()
  return loadApiKeys()
}

export async function persistStoredApiKeys(
  persistence: KeyPersistence,
  keys: ApiKeys
): Promise<void> {
  if (persistence === 'session') {
    writeSessionApiKeys(keys)
    await deleteApiKeys()
    return
  }
  clearSessionApiKeys()
  await saveApiKeys(keys)
}

export async function clearAllStoredApiKeys(): Promise<void> {
  clearSessionApiKeys()
  await deleteApiKeys()
}

export { hasIndexedDbApiKeys }
