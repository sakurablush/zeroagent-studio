import { memo } from 'react'
import { Handle, Position, type NodeProps } from '@xyflow/react'
import { motion } from 'framer-motion'
import type { ToolNodeData } from '../../types'
import './nodes.css'

const TOOL_ICONS: Record<string, string> = {
  'file-reader': '📄',
  'web-scraper': '🌐',
  speech: '🎤',
}

const TOOL_LABELS: Record<string, string> = {
  'file-reader': 'Read File',
  'web-scraper': 'Web Scraper',
  speech: 'Speech',
}

function ToolNodeComponent({ data, selected }: NodeProps) {
  const nodeData = data as ToolNodeData

  return (
    <motion.div
      className={`custom-node tool-node ${selected ? 'selected' : ''}`}
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.2 }}
    >
      <Handle type="target" position={Position.Left} className="node-handle" />
      <div className="node-header">
        <span className="node-icon">{TOOL_ICONS[nodeData.toolType] ?? '🔧'}</span>
        <span className="node-type">Tool</span>
      </div>
      <div className="node-body">
        <div className="node-label">{nodeData.label || TOOL_LABELS[nodeData.toolType]}</div>
        <span className="tool-type-badge">{TOOL_LABELS[nodeData.toolType]}</span>
      </div>
      <Handle type="source" position={Position.Right} className="node-handle" />
    </motion.div>
  )
}

export default memo(ToolNodeComponent)
