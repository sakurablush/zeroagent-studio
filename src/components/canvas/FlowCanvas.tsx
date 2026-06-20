import { useCallback, useRef } from 'react'
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  BackgroundVariant,
  type ReactFlowInstance,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import AgentNode from '../nodes/AgentNode'
import ToolNode from '../nodes/ToolNode'
import ChatNode from '../nodes/ChatNode'
import AnimatedEdge from '../edges/AnimatedEdge'
import { useWorkflowStore } from '../../stores/workflowStore'
import { createAgentNode, createChatNode, createToolNode } from './nodeFactory'

const nodeTypes = {
  agent: AgentNode,
  tool: ToolNode,
  chat: ChatNode,
}

const edgeTypes = {
  animated: AnimatedEdge,
}

export default function FlowCanvas() {
  const nodes = useWorkflowStore((s) => s.nodes)
  const edges = useWorkflowStore((s) => s.edges)
  const onNodesChange = useWorkflowStore((s) => s.onNodesChange)
  const onEdgesChange = useWorkflowStore((s) => s.onEdgesChange)
  const onConnect = useWorkflowStore((s) => s.onConnect)
  const setNodes = useWorkflowStore((s) => s.setNodes)
  const reactFlowRef = useRef<ReactFlowInstance | null>(null)

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }, [])

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      const type = e.dataTransfer.getData('application/reactflow')
      if (!type || !reactFlowRef.current) return

      const position = reactFlowRef.current.screenToFlowPosition({
        x: e.clientX,
        y: e.clientY,
      })

      let newNode
      switch (type) {
        case 'agent':
          newNode = createAgentNode(position)
          break
        case 'tool-file':
          newNode = createToolNode(position, 'file-reader')
          break
        case 'tool-scraper':
          newNode = createToolNode(position, 'web-scraper')
          break
        case 'tool-speech':
          newNode = createToolNode(position, 'speech')
          break
        case 'chat':
          newNode = createChatNode(position)
          break
        default:
          return
      }

      setNodes([...nodes, newNode])
    },
    [nodes, setNodes]
  )

  const styledEdges = edges.map((e) => ({
    ...e,
    type: e.type ?? 'animated',
  }))

  return (
    <div className="flow-canvas">
      <ReactFlow
        nodes={nodes}
        edges={styledEdges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onInit={(instance) => { reactFlowRef.current = instance as ReactFlowInstance }}
        onDrop={onDrop}
        onDragOver={onDragOver}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        fitView
        snapToGrid
        snapGrid={[16, 16]}
        defaultEdgeOptions={{ type: 'animated' }}
        proOptions={{ hideAttribution: true }}
      >
        <Background variant={BackgroundVariant.Dots} gap={20} size={1} color="rgba(255,255,255,0.05)" />
        <Controls className="flow-controls" />
        <MiniMap
          className="flow-minimap"
          nodeColor={(n) => {
            if (n.type === 'agent') return '#8b5cf6'
            if (n.type === 'tool') return '#10b981'
            return '#06b6d4'
          }}
          maskColor="rgba(10, 10, 11, 0.8)"
        />
        <svg style={{ position: 'absolute', width: 0, height: 0 }}>
          <defs>
            <filter id="glow">
              <feGaussianBlur stdDeviation="2" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
        </svg>
      </ReactFlow>
    </div>
  )
}
