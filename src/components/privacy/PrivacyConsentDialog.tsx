import { motion } from 'framer-motion'
import { APP_STORAGE_CATEGORIES } from '../../lib/appStorage'

interface PrivacyConsentDialogProps {
  onAccept: () => void
  onOpenSettings: () => void
}

export default function PrivacyConsentDialog({ onAccept, onOpenSettings }: PrivacyConsentDialogProps) {
  return (
    <>
      <motion.div
        className="privacy-consent-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      />
      <div className="privacy-consent-anchor">
        <motion.div
          className="privacy-consent-dialog"
          role="dialog"
          aria-modal="true"
          aria-labelledby="privacy-consent-title"
          initial={{ opacity: 0, y: 16, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 8, scale: 0.98 }}
          transition={{ type: 'spring', damping: 26, stiffness: 320 }}
        >
        <h2 id="privacy-consent-title">Your data stays in your browser</h2>
        <p className="privacy-consent-lead">
          ZeroAgent Studio has no accounts, no analytics, and no servers that store your workflows.
          Everything below lives only on this device until you clear it.
        </p>
        <ul className="privacy-consent-list">
          {APP_STORAGE_CATEGORIES.map((category) => (
            <li key={category.id}>
              <strong>{category.label}</strong> — {category.description}
            </li>
          ))}
        </ul>
        <p className="privacy-consent-note">
          You can change what is saved, delete categories individually, or wipe everything in{' '}
          <strong>Privacy &amp; keys</strong> (header).
        </p>
        <div className="privacy-consent-actions">
          <button type="button" className="privacy-consent-btn primary" onClick={onAccept}>
            Got it
          </button>
          <button type="button" className="privacy-consent-btn" onClick={onOpenSettings}>
            Open Privacy &amp; keys
          </button>
        </div>
        </motion.div>
      </div>
    </>
  )
}
