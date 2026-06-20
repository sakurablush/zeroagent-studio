import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useWorkflowStore } from '../../stores/workflowStore'
import { useSettingsStore } from '../../stores/settingsStore'
import { useExecutionStore } from '../../stores/executionStore'
import { createAgentNode, createChatNode } from '../canvas/nodeFactory'
import { pickBestFreeBrain } from '../../lib/brainResolver'
import { navigateTo } from '../../lib/appRoute'

export default function Header() {
  const workflowName = useWorkflowStore((s) => s.workflowName)
  const setWorkflowName = useWorkflowStore((s) => s.setWorkflowName)
  const isDirty = useWorkflowStore((s) => s.isDirty)
  const saveCurrentWorkflow = useWorkflowStore((s) => s.saveCurrentWorkflow)
  const newWorkflow = useWorkflowStore((s) => s.newWorkflow)
  const getWorkflowList = useWorkflowStore((s) => s.getWorkflowList)
  const loadWorkflow = useWorkflowStore((s) => s.loadWorkflow)
  const setNodes = useWorkflowStore((s) => s.setNodes)
  const setEdges = useWorkflowStore((s) => s.setEdges)
  const openSettings = useSettingsStore((s) => s.openSettings)
  const isRunning = useExecutionStore((s) => s.isRunning)

  const [showLoadMenu, setShowLoadMenu] = useState(false)
  const [workflows, setWorkflows] = useState<{ id: number; name: string; updatedAt: number }[]>([])

  const handleSave = async () => {
    await saveCurrentWorkflow()
  }

  const handleLoadList = async () => {
    const list = await getWorkflowList()
    setWorkflows(list)
    setShowLoadMenu(!showLoadMenu)
  }

  const handleLoad = async (id: number) => {
    await loadWorkflow(id)
    setShowLoadMenu(false)
  }

  const handleNew = () => {
    newWorkflow()
  }

  const loadFreeDemo = () => {
    const free = pickBestFreeBrain()
    const chat = createChatNode({ x: 80, y: 220 })
    const agent = createAgentNode({ x: 420, y: 200 })
    agent.data = {
      ...agent.data,
      label: 'Free Assistant',
      role: 'Helper',
      systemPrompt: 'You are a helpful assistant. Answer clearly and briefly.',
      brain: free.brain,
      model: free.model,
    }

    setNodes([chat, agent])
    setEdges([{ id: 'e1', source: chat.id, target: agent.id }])
    setWorkflowName('Free Demo — $0')
    useWorkflowStore.getState().markDirty()
  }

  return (
    <header className="app-header">
      <div className="header-left">
        <motion.div
          className="logo"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          role="button"
          tabIndex={0}
          onClick={() => navigateTo('studio')}
          onKeyDown={(e) => e.key === 'Enter' && navigateTo('studio')}
          style={{ cursor: 'pointer' }}
          title="Back to studio"
        >
          <span className="logo-icon">🔥</span>
          <div className="logo-stack">
            <span className="logo-text">ZeroAgent Studio</span>
            <span className="logo-tagline">$0 · runs in your browser</span>
          </div>
        </motion.div>
        <input
          className="workflow-name-input"
          value={workflowName}
          onChange={(e) => setWorkflowName(e.target.value)}
          placeholder="Workflow name"
        />
        {isDirty && <span className="dirty-indicator">•</span>}
      </div>

      <div className="header-actions">
        <button className="header-btn" onClick={handleNew} disabled={isRunning}>
          New
        </button>
        <button className="header-btn" onClick={handleSave} disabled={isRunning}>
          Save
        </button>
        <div className="load-menu-wrapper">
          <button className="header-btn" onClick={handleLoadList} disabled={isRunning}>
            Load
          </button>
          <AnimatePresence>
            {showLoadMenu && (
              <motion.div
                className="load-menu"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
              >
                {workflows.length === 0 ? (
                  <div className="load-menu-empty">No saved workflows</div>
                ) : (
                  workflows.map((w) => (
                    <button
                      key={w.id}
                      className="load-menu-item"
                      onClick={() => handleLoad(w.id)}
                    >
                      <span>{w.name}</span>
                      <span className="load-menu-date">
                        {new Date(w.updatedAt).toLocaleDateString()}
                      </span>
                    </button>
                  ))
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <button className="header-btn accent" onClick={loadFreeDemo} disabled={isRunning}>
          Free Demo
        </button>
        <button className="header-btn" onClick={() => navigateTo('guide')}>
          Guide
        </button>
        <button className="header-btn" onClick={openSettings} title="Optional cloud API keys">
          Keys
        </button>
        {isRunning && (
          <motion.span
            className="running-badge"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            Running...
          </motion.span>
        )}
      </div>
    </header>
  )
}
