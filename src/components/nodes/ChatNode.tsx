import { memo, useCallback } from 'react'
import { Handle, Position, type NodeProps } from '@xyflow/react'
import { motion } from 'framer-motion'
import type { ChatNodeData } from '../../types'
import { useWorkflowStore } from '../../stores/workflowStore'
import { useSettingsStore } from '../../stores/settingsStore'
import { useExecutionStore } from '../../stores/executionStore'
import { runWorkflow } from '../../orchestrator/dag'
import './nodes.css'

function ChatNodeComponent({ id, data, selected }: NodeProps) {
  const nodeData = data as ChatNodeData
  const updateNodeData = useWorkflowStore((s) => s.updateNodeData)
  const isRunning = useExecutionStore((s) => s.isRunning)

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      updateNodeData(id, { inputValue: e.target.value } as Partial<ChatNodeData>)
    },
    [id, updateNodeData]
  )

  const handleSend = useCallback(async () => {
    const input = nodeData.inputValue?.trim()
    if (!input || isRunning) return

    const userMessage = {
      id: `msg-${Date.now()}`,
      role: 'user' as const,
      content: input,
      timestamp: Date.now(),
    }

    updateNodeData(id, {
      messages: [...(nodeData.messages ?? []), userMessage],
      inputValue: '',
      isRunning: true,
    } as Partial<ChatNodeData>)

    const { nodes: liveNodes, edges: liveEdges } = useWorkflowStore.getState()
    const apiKeysLive = useSettingsStore.getState().apiKeys

    try {
      await runWorkflow(liveNodes, liveEdges, input, apiKeysLive)
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : String(err)
      const help =
        errorMsg.includes('key') || errorMsg.includes('Brain')
          ? '\n\nTip: Click Free Demo or pick Transformers.js in the agent settings — no API key needed.'
          : ''
      const freshNode = useWorkflowStore.getState().nodes.find((n) => n.id === id)
      const currentMessages = (freshNode?.data as ChatNodeData | undefined)?.messages ?? []

      updateNodeData(id, {
        messages: [
          ...currentMessages,
          {
            id: `msg-${Date.now()}-err`,
            role: 'assistant' as const,
            content: `${errorMsg}${help}`,
            timestamp: Date.now(),
          },
        ],
        isRunning: false,
      } as Partial<ChatNodeData>)
    }
  }, [id, nodeData, isRunning, updateNodeData])

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault()
        handleSend()
      }
    },
    [handleSend]
  )

  return (
    <motion.div
      className={`custom-node chat-node ${selected ? 'selected' : ''}`}
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.2 }}
      style={{ minWidth: 280 }}
    >
      <div className="node-header">
        <span className="node-icon">💬</span>
        <span className="node-type">Chat</span>
      </div>
      <div className="node-body chat-body">
        <div className="chat-messages">
          {(nodeData.messages ?? []).slice(-6).map((msg) => (
            <div key={msg.id} className={`chat-message ${msg.role}`}>
              <span className="message-role">{msg.role}</span>
              <span className="message-content">{msg.content}</span>
            </div>
          ))}
        </div>
        <div className="chat-input-area">
          <textarea
            className="chat-input"
            placeholder="Ask something — works free, no key needed…"
            value={nodeData.inputValue ?? ''}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            rows={2}
            disabled={isRunning}
          />
          <button
            className="chat-send-btn"
            onClick={handleSend}
            disabled={isRunning || !nodeData.inputValue?.trim()}
          >
            {isRunning ? '...' : '▶'}
          </button>
        </div>
      </div>
      <Handle type="source" position={Position.Right} className="node-handle" />
    </motion.div>
  )
}

export default memo(ChatNodeComponent)
