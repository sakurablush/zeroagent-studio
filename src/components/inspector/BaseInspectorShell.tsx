import type { ReactNode } from 'react'
import { useWorkflowStore } from '../../stores/workflowStore'

interface BaseInspectorShellProps {
  title: string
  nodeId: string
  nodeType: 'chat' | 'agent' | 'tool'
  label: string
  onLabelChange: (label: string) => void
  children?: ReactNode
}

const TYPE_BADGES: Record<BaseInspectorShellProps['nodeType'], string> = {
  chat: 'Chat',
  agent: 'Agent',
  tool: 'Tool',
}

export function BaseInspectorShell({
  title,
  nodeId,
  nodeType,
  label,
  onLabelChange,
  children,
}: BaseInspectorShellProps) {
  const deleteNode = useWorkflowStore((s) => s.deleteNode)

  return (
    <aside className="sidebar inspector">
      <div className="inspector-header-row">
        <h3 className="sidebar-title">{title}</h3>
        <span className={`inspector-type-badge inspector-type-badge--${nodeType}`}>
          {TYPE_BADGES[nodeType]}
        </span>
      </div>
      <div className="inspector-fields">
        <label>
          Display name
          <input
            value={label}
            onChange={(e) => onLabelChange(e.target.value)}
            placeholder={TYPE_BADGES[nodeType]}
          />
        </label>
        <button
          type="button"
          className="inspector-delete-btn"
          onClick={() => deleteNode(nodeId)}
        >
          Delete block
        </button>
        {children}
      </div>
    </aside>
  )
}
