import { motion } from 'framer-motion'
import { navigateTo } from '../../lib/appRoute'

export default function GuideHeader() {
  return (
    <header className="guide-header">
      <div className="guide-header-left">
        <motion.button
          type="button"
          className="guide-back-btn"
          onClick={() => navigateTo('studio')}
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          whileHover={{ x: -2 }}
        >
          ← Back to Studio
        </motion.button>
        <div className="guide-header-brand">
          <span className="logo-icon">🔥</span>
          <div className="logo-stack">
            <span className="logo-text">ZeroAgent Studio</span>
            <span className="guide-header-sub">How to use it</span>
          </div>
        </div>
      </div>
      <motion.button
        type="button"
        className="header-btn accent"
        onClick={() => navigateTo('studio')}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        Open Studio
      </motion.button>
    </header>
  )
}
