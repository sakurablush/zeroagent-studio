import { useWorkflowStore } from '../../stores/workflowStore'
import { useSettingsStore } from '../../stores/settingsStore'
import { createChatNode, createAgentNode } from '../canvas/nodeFactory'
import { navigateTo } from '../../lib/appRoute'

interface WelcomeBannerProps {
  onDismiss: () => void
}

export default function WelcomeBanner({ onDismiss }: WelcomeBannerProps) {
  const setNodes = useWorkflowStore((s) => s.setNodes)
  const setEdges = useWorkflowStore((s) => s.setEdges)
  const setWorkflowName = useWorkflowStore((s) => s.setWorkflowName)
  const openSettings = useSettingsStore((s) => s.openSettings)

  const startFreeDemo = () => {
    const chat = createChatNode({ x: 80, y: 220 })
    const agent = createAgentNode({ x: 420, y: 200 })
    setNodes([chat, agent])
    setEdges([{ id: 'e-demo', source: chat.id, target: agent.id }])
    setWorkflowName('My First Agent')
    onDismiss()
  }

  return (
    <div className="welcome-banner">
      <div className="welcome-content">
        <span className="welcome-fire">🔥</span>
        <div>
          <h2 className="welcome-title">You deserve AI that doesn&apos;t cost money</h2>
          <p className="welcome-text">
            No new laptop. No monthly subscription. Drag blocks, connect them, and run small AI
            workflows right here in your browser — using <strong>free models on your device</strong>,
            or optional cloud free tiers if you bring a key.
          </p>
        </div>
      </div>
      <div className="welcome-actions">
        <button className="welcome-btn primary" onClick={startFreeDemo}>
          Start free — no API key
        </button>
        <button className="welcome-btn secondary" onClick={openSettings}>
          I have a free cloud key
        </button>
        <button className="welcome-btn ghost" onClick={() => navigateTo('guide')}>
          How does this work?
        </button>
        <button className="welcome-btn ghost" onClick={onDismiss}>
          Dismiss
        </button>
      </div>
    </div>
  )
}
