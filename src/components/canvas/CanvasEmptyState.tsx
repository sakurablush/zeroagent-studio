import { useWorkflowStore } from '../../stores/workflowStore'
import { useTutorialStore } from '../../stores/tutorialStore'
import { navigateTo } from '../../lib/appRoute'
import { startQuestWithGuard } from '../../lib/startQuestWithGuard'
import { runWithDiscardGuard } from '../../lib/workflowGuard'
import { loadFreeDemoCanvas } from '../../lib/freeDemo'
import { getQuestCatalog } from '../../lib/tutorialQuests'

export default function CanvasEmptyState({ hidden = false }: { hidden?: boolean }) {
  const nodes = useWorkflowStore((s) => s.nodes)
  const tutorialActive = useTutorialStore((s) => s.active)

  if (hidden || nodes.length > 0 || tutorialActive) return null

  const loadFreeDemo = () => {
    void runWithDiscardGuard(() => loadFreeDemoCanvas('empty'), {
      title: 'Load Free Demo?',
      message: 'This replaces your current canvas with a pre-wired Chat and Agent.',
      confirmLabel: 'Load demo',
    })
  }

  return (
    <div className="canvas-empty" role="region" aria-label="Empty canvas">
      <div className="canvas-empty-glow" aria-hidden />
      <div className="canvas-empty-card">
        <p className="canvas-empty-eyebrow">Your workshop</p>
        <h2 className="canvas-empty-title">Drag blocks here to begin</h2>
        <p className="canvas-empty-desc">
          Pick <strong>Chat</strong> and <strong>Agent</strong> from the left, connect their ports, then
          type a message. Or start a guided quest — we walk you through it.
        </p>
        <div className="canvas-empty-actions">
          <button
            type="button"
            className="canvas-empty-btn primary"
            onClick={() => void startQuestWithGuard('snack')}
          >
            {getQuestCatalog()[0].shortLabel}
          </button>
          <button type="button" className="canvas-empty-btn" onClick={loadFreeDemo}>
            Free demo
          </button>
          <button type="button" className="canvas-empty-btn ghost" onClick={() => navigateTo('guide')}>
            Read guide
          </button>
        </div>
      </div>
    </div>
  )
}
