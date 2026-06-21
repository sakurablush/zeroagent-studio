import { useSettingsStore } from '../../stores/settingsStore'
import { navigateTo } from '../../lib/appRoute'
import { runWithDiscardGuard } from '../../lib/workflowGuard'
import { loadFreeDemoCanvas } from '../../lib/freeDemo'
import { getQuestCatalog } from '../../lib/tutorialQuests'

interface WelcomeBannerProps {
  onDismiss: () => void
  onStartQuest: () => void
  onStartPipelineQuest: () => void
  onStartEncodingQuest: () => void
}

const QUEST_STARTERS: Record<string, (p: WelcomeBannerProps) => () => void> = {
  snack: (p) => p.onStartQuest,
  pipeline: (p) => p.onStartPipelineQuest,
  encoding: (p) => p.onStartEncodingQuest,
}

export default function WelcomeBanner(props: WelcomeBannerProps) {
  const { onDismiss } = props
  const openSettings = useSettingsStore((s) => s.openSettings)
  const quests = getQuestCatalog()

  const startFreeDemo = () => {
    void runWithDiscardGuard(
      () => {
        loadFreeDemoCanvas('welcome')
        onDismiss()
      },
      {
        title: 'Load Free Demo?',
        message: 'This replaces your current canvas with a pre-wired Chat and Agent.',
        confirmLabel: 'Load demo',
      }
    )
  }

  return (
    <div className="welcome-banner">
      <div className="welcome-hero">
        <span className="welcome-fire" aria-hidden>
          🔥
        </span>
        <div className="welcome-hero-copy">
          <h2 className="welcome-title">You deserve AI that doesn&apos;t cost money</h2>
          <p className="welcome-text">
            Start with <strong>Transformers.js</strong> — no key needed — or paste a free{' '}
            <strong>OpenRouter</strong> key for faster replies. Guided quests teach you step by step;
            everything runs in your browser, $0 to start.
          </p>
        </div>
        <button type="button" className="welcome-close" onClick={onDismiss} aria-label="Dismiss welcome">
          ✕
        </button>
      </div>

      <div className="welcome-quest-grid">
        {quests.map((q) => (
          <button
            key={q.id}
            type="button"
            className={`welcome-quest-card ${q.featured ? 'featured' : ''}`}
            onClick={QUEST_STARTERS[q.id]?.(props)}
          >
            <span className="welcome-quest-step">{q.step}</span>
            <span className="welcome-quest-card-title">{q.shortLabel}</span>
            <span className="welcome-quest-card-flow">{q.flow}</span>
            <span className="welcome-quest-card-desc">{q.description}</span>
          </button>
        ))}
      </div>

      <div className="welcome-footer">
        <button type="button" className="welcome-footer-btn" onClick={startFreeDemo}>
          Skip to free demo
        </button>
        <span className="welcome-footer-dot" aria-hidden>
          ·
        </span>
        <button type="button" className="welcome-footer-btn" onClick={() => openSettings()}>
          Add OpenRouter key
        </button>
        <span className="welcome-footer-dot" aria-hidden>
          ·
        </span>
        <button type="button" className="welcome-footer-btn" onClick={() => navigateTo('guide')}>
          How does this work?
        </button>
      </div>
    </div>
  )
}
