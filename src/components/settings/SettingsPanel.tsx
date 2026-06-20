import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useSettingsStore } from '../../stores/settingsStore'
import { AVAILABLE_LOCAL_MODELS, isWebGPUAvailable } from '../../engines/webllm'
import { OPENROUTER_FREE_MODELS } from '../../engines/openrouter'
import { GROQ_MODELS } from '../../engines/groq'
import { TRANSFORMERS_MODELS } from '../../engines/transformers'
import { GEMINI_MODELS } from '../../engines/gemini'
import { pickBestFreeBrain } from '../../lib/brainResolver'
import { getBrainDisplayName } from '../../lib/brainLabels'

export default function SettingsPanel() {
  const isOpen = useSettingsStore((s) => s.isSettingsOpen)
  const closeSettings = useSettingsStore((s) => s.closeSettings)
  const apiKeys = useSettingsStore((s) => s.apiKeys)
  const setApiKey = useSettingsStore((s) => s.setApiKey)
  const saveSettings = useSettingsStore((s) => s.saveSettings)
  const [saved, setSaved] = useState(false)

  const recommended = pickBestFreeBrain()

  const handleSave = async () => {
    await saveSettings()
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            className="settings-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeSettings}
          />
          <motion.div
            className="settings-panel"
            initial={{ opacity: 0, x: 300 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 300 }}
            transition={{ type: 'spring', damping: 25 }}
          >
            <div className="settings-header">
              <h2>AI engines & optional keys</h2>
              <button className="close-btn" onClick={closeSettings} aria-label="Close">✕</button>
            </div>

            <div className="settings-body">
              <div className="settings-hero">
                <strong>🔥 Local AI is always free.</strong> No key, no card, no catch. Paste a cloud
                key below only if you want faster or smarter models from OpenRouter, Groq, or Google.
              </div>

              <section className="settings-section settings-free">
                <h3>Runs on your device — $0 forever</h3>
                <p className="settings-recommended">
                  Best match for this computer:{' '}
                  <strong>{getBrainDisplayName(recommended.brain)}</strong>
                  {recommended.model ? (
                    <span className="settings-hint"> · model: {recommended.model}</span>
                  ) : null}
                </p>

                <h4 className="settings-subhead">Transformers.js — any PC, even old ones</h4>
                <p className="settings-hint">Start with the smallest model if things feel slow:</p>
                <ul className="model-list">
                  {TRANSFORMERS_MODELS.map((m) => (
                    <li key={m}>{m}</li>
                  ))}
                </ul>

                <h4 className="settings-subhead">WebLLM — faster when your browser supports WebGPU</h4>
                <div className="webgpu-status">
                  Graphics acceleration:{' '}
                  {isWebGPUAvailable() ? (
                    <span className="status-ok">Available — you can use the faster local AI</span>
                  ) : (
                    <span className="status-warn">
                      Not available — use Transformers.js above (still $0)
                    </span>
                  )}
                </div>
                <ul className="model-list">
                  {AVAILABLE_LOCAL_MODELS.map((m) => (
                    <li key={m}>{m}</li>
                  ))}
                </ul>
              </section>

              <section className="settings-section">
                <h3>Optional cloud keys — free tiers exist</h3>
                <p className="settings-hint">
                  Skip this entire section if you are happy with local AI. Keys never leave your
                  browser except when talking to the provider you chose.
                </p>

                <h4 className="settings-subhead">OpenRouter — models that cost $0</h4>
                <p className="settings-hint">
                  Free account at{' '}
                  <a href="https://openrouter.ai/keys" target="_blank" rel="noopener noreferrer">
                    openrouter.ai/keys
                  </a>
                  . In agents, pick models ending in <code>:free</code> so you are never charged.
                </p>
                <input
                  type="password"
                  className="settings-input"
                  placeholder="sk-or-... (optional)"
                  value={apiKeys.openrouter ?? ''}
                  onChange={(e) => setApiKey('openrouter', e.target.value)}
                />
                <p className="settings-hint">Free models: {OPENROUTER_FREE_MODELS.join(', ')}</p>

                <h4 className="settings-subhead">Groq — fast responses, generous free tier</h4>
                <p className="settings-hint">
                  <a href="https://console.groq.com" target="_blank" rel="noopener noreferrer">
                    console.groq.com
                  </a>
                </p>
                <input
                  type="password"
                  className="settings-input"
                  placeholder="gsk_... (optional)"
                  value={apiKeys.groq ?? ''}
                  onChange={(e) => setApiKey('groq', e.target.value)}
                />
                <p className="settings-hint">{GROQ_MODELS.join(', ')}</p>

                <h4 className="settings-subhead">Gemini — Google&apos;s free API tier</h4>
                <p className="settings-hint">
                  <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer">
                    aistudio.google.com
                  </a>
                </p>
                <input
                  type="password"
                  className="settings-input"
                  placeholder="AIza... (optional)"
                  value={apiKeys.gemini ?? ''}
                  onChange={(e) => setApiKey('gemini', e.target.value)}
                />
                <p className="settings-hint">{GEMINI_MODELS.join(', ')}</p>
              </section>

              <div className="settings-notice">
                <strong>Privacy:</strong> Keys sit in your browser&apos;s storage on this device. They
                go only to the AI company you picked — never to us.
              </div>
            </div>

            <div className="settings-footer">
              <button className="settings-save-btn" onClick={handleSave}>
                {saved ? '✓ Saved on this device' : 'Save keys on this device'}
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
