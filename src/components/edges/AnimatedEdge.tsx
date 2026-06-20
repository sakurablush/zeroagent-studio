import { memo } from 'react'
import {
  BaseEdge,
  getBezierPath,
  type EdgeProps,
} from '@xyflow/react'
import { motion } from 'framer-motion'
import { useExecutionStore } from '../../stores/executionStore'

function AnimatedEdgeComponent({
  id,
  source,
  target,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style,
  markerEnd,
}: EdgeProps) {
  const [edgePath] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  })

  const thinkingNodes = useExecutionStore((s) => s.thinkingNodes)
  const isActive =
    thinkingNodes.has(source) || thinkingNodes.has(target)

  return (
    <>
      <BaseEdge
        id={id}
        path={edgePath}
        markerEnd={markerEnd}
        style={{
          ...style,
          stroke: isActive ? 'var(--accent-cyan)' : 'var(--edge-color)',
          strokeWidth: isActive ? 2.5 : 1.5,
          transition: 'stroke 0.3s, stroke-width 0.3s',
        }}
      />
      {isActive && (
        <motion.circle
          r="4"
          fill="var(--accent-cyan)"
          filter="url(#glow)"
        >
          <animateMotion dur="1.5s" repeatCount="indefinite" path={edgePath} />
        </motion.circle>
      )}
    </>
  )
}

export default memo(AnimatedEdgeComponent)
