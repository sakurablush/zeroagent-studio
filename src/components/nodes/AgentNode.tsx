import { memo } from 'react'
import { Handle, Position, type NodeProps } from '@xyflow/react'
import { motion } from 'framer-motion'
import type { AgentNodeData } from '../../types'
import { useExecutionStore } from '../../stores/executionStore'
import './nodes.css'

function AgentNodeComponent({ id, data, selected }: NodeProps) {
  const nodeData = data as AgentNodeData
  const isThinking = useExecutionStore((s) => s.thinkingNodes.has(id))

  const brainLabels: Record<string, string> = {
    local: 'WebLLM $0',
    transformers: 'Local $0',
    openrouter: 'OR :free',
    groq: 'Groq free',
    gemini: 'Gemini free',
  }

  return (
    <motion.div
      className={`custom-node agent-node ${selected ? 'selected' : ''} ${isThinking ? 'thinking' : ''}`}
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.2 }}
    >
      <Handle type="target" position={Position.Left} className="node-handle" />
      <div className="node-header">
        <span className="node-icon">🤖</span>
        <span className="node-type">Agent</span>
        {isThinking && <span className="thinking-indicator" />}
      </div>
      <div className="node-body">
        <div className="node-label">{nodeData.label || 'Agent'}</div>
        <div className="node-meta">
          <span className="role-badge">{nodeData.role || 'Assistant'}</span>
          <span className="brain-badge">{brainLabels[nodeData.brain] ?? nodeData.brain}</span>
        </div>
        {nodeData.lastOutput && (
          <div className="node-output-preview">
            {nodeData.lastOutput.slice(0, 80)}...
          </div>
        )}
      </div>
      <Handle type="source" position={Position.Right} className="node-handle" />
    </motion.div>
  )
}

export default memo(AgentNodeComponent)
