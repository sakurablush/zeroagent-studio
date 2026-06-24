import { useEffect } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

interface LaunchTitleSplashProps {
  onDone: () => void
}

export default function LaunchTitleSplash({ onDone }: LaunchTitleSplashProps) {
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    const ms = reduceMotion ? 800 : 2800
    const timer = window.setTimeout(onDone, ms)
    return () => window.clearTimeout(timer)
  }, [onDone, reduceMotion])

  return (
    <motion.div
      className="tutorial-finale"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: reduceMotion ? 0 : 1 }}
      transition={{ duration: reduceMotion ? 0.15 : 0.4 }}
      aria-live="polite"
    >
      <motion.div
        className="tutorial-finale-card"
        initial={{ opacity: 0, scale: reduceMotion ? 1 : 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: reduceMotion ? 0.15 : 0.55, ease: 'easeOut' }}
      >
        <p className="tutorial-finale-welcome">Welcome to</p>
        <h1 className="tutorial-finale-title">ZeroAgent Studio</h1>
        <p className="tutorial-finale-tagline">$0 · runs in your browser · your workflows, your rules</p>
      </motion.div>
    </motion.div>
  )
}
