import { useSettingsStore } from '../../stores/settingsStore'
import { navigateTo } from '../../lib/appRoute'
import { requestLoadQuickStartExample } from '../../lib/exampleWorkflowLoad'
import { getQuestCatalog, type TutorialQuestId } from '../../lib/tutorialQuests'
import { startQuestWithGuard } from '../../lib/startQuestWithGuard'

interface WelcomeBannerProps {
  onDismiss: () => void
}

export default function WelcomeBanner({ onDismiss }: WelcomeBannerProps) {
  const openSettings = useSettingsStore((s) => s.openSettings)
  const quests = getQuestCatalog()

  const startQuest = (questId: TutorialQuestId) => {
    onDismiss()
    void startQuestWithGuard(questId)
  }

  const loadHelloAgent = () => {
    void requestLoadQuickStartExample(onDismiss)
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
            <strong>OpenRouter</strong> key for faster replies. Try header <strong>Examples</strong> for
            ready-made flows, or pick a guided quest below — everything runs in your browser, $0 to start.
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
            onClick={() => startQuest(q.id)}
          >
            <span className="welcome-quest-step">{q.step}</span>
            <span className="welcome-quest-card-title">{q.shortLabel}</span>
            <span className="welcome-quest-card-flow">{q.flow}</span>
            <span className="welcome-quest-card-desc">{q.description}</span>
          </button>
        ))}
      </div>

      <div className="welcome-footer">
        <button type="button" className="welcome-footer-btn" onClick={loadHelloAgent}>
          Try Hello, Agent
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
