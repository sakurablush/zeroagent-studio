import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import Header from './components/header/Header'
import NodePalette from './components/sidebar/NodePalette'
import NodeInspector from './components/inspector/NodeInspector'
import FlowCanvas from './components/canvas/FlowCanvas'
import SettingsPanel from './components/settings/SettingsPanel'
import ModelLoadBanner from './components/settings/ModelLoadBanner'
import WelcomeBanner from './components/onboarding/WelcomeBanner'
import TutorialOverlay from './components/tutorial/TutorialOverlay'
import ConfirmDialog from './components/dialog/ConfirmDialog'
import DebugTerminal from './components/debugger/DebugTerminal'
import GuideHeader from './components/guide/GuideHeader'
import GuidePage from './components/guide/GuidePage'
import { useSettingsStore } from './stores/settingsStore'
import { useWorkflowStore } from './stores/workflowStore'
import { startQuestWithGuard } from './lib/startQuestWithGuard'
import { useAppRoute } from './hooks/useAppRoute'
import './index.css'

const WELCOME_DISMISSED_KEY = 'zeroagent-welcome-dismissed'

function handleGitHubPagesRedirect() {
  const params = new URLSearchParams(window.location.search)
  const path = params.get('p')
  if (path) {
    const query = params.get('q')
    const base = import.meta.env.BASE_URL.replace(/\/$/, '')
    const normalizedPath = path.startsWith('/') ? path : `/${path}`
    const newUrl =
      base +
      normalizedPath +
      (query ? '?' + query.replace(/~and~/g, '&') : '') +
      window.location.hash
    window.history.replaceState(null, '', newUrl)
  }
}

export default function App() {
  const route = useAppRoute()
  const loadSettings = useSettingsStore((s) => s.loadSettings)
  const nodes = useWorkflowStore((s) => s.nodes)
  const [welcomeDismissed, setWelcomeDismissed] = useState(
    () => localStorage.getItem(WELCOME_DISMISSED_KEY) === '1'
  )

  const showWelcome = route === 'studio' && !welcomeDismissed && nodes.length === 0

  useEffect(() => {
    handleGitHubPagesRedirect()
    loadSettings()
  }, [loadSettings])

  const dismissWelcome = () => {
    localStorage.setItem(WELCOME_DISMISSED_KEY, '1')
    setWelcomeDismissed(true)
  }

  const startQuest = () => {
    dismissWelcome()
    void startQuestWithGuard('snack')
  }

  const startPipelineQuest = () => {
    dismissWelcome()
    void startQuestWithGuard('pipeline')
  }

  const startEncodingQuest = () => {
    dismissWelcome()
    void startQuestWithGuard('encoding')
  }

  if (route === 'guide') {
    return (
      <div className="app app--guide">
        <div className="bg-gradient" />
        <div className="bg-grid" />
        <GuideHeader />
        <GuidePage />
      </div>
    )
  }

  return (
    <div className="app">
      <div className="bg-gradient" />
      <div className="bg-grid" />
      <Header />
      <ModelLoadBanner />
      <TutorialOverlay />
      {showWelcome && (
        <WelcomeBanner
          onDismiss={dismissWelcome}
          onStartQuest={startQuest}
          onStartPipelineQuest={startPipelineQuest}
          onStartEncodingQuest={startEncodingQuest}
        />
      )}
      <motion.main
        className="app-main"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <NodePalette />
        <FlowCanvas suppressEmptyState={showWelcome} />
        <NodeInspector />
      </motion.main>
      <DebugTerminal />
      <SettingsPanel />
      <ConfirmDialog />
    </div>
  )
}
