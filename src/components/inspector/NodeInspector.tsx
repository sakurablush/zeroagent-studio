import { useWorkflowStore } from '../../stores/workflowStore'
import type { AgentNodeData, ToolNodeData } from '../../types'
import { OPENROUTER_FREE_MODELS } from '../../engines/openrouter'
import { GROQ_MODELS } from '../../engines/groq'
import { GEMINI_MODELS } from '../../engines/gemini'
import { AVAILABLE_LOCAL_MODELS } from '../../engines/webllm'
import { TRANSFORMERS_MODELS } from '../../engines/transformers'
import { getBrainCostLabel } from '../../lib/brainResolver'

function getModelsForBrain(brain: AgentNodeData['brain']): string[] {
  switch (brain) {
    case 'local':
      return AVAILABLE_LOCAL_MODELS
    case 'transformers':
      return TRANSFORMERS_MODELS
    case 'groq':
      return GROQ_MODELS
    case 'gemini':
      return GEMINI_MODELS
    default:
      return OPENROUTER_FREE_MODELS
  }
}

export default function NodeInspector() {
  const nodes = useWorkflowStore((s) => s.nodes)
  const updateNodeData = useWorkflowStore((s) => s.updateNodeData)

  const selectedNode = nodes.find((n) => n.selected)

  if (!selectedNode || selectedNode.type === 'chat') {
    return (
      <aside className="sidebar inspector">
        <h3 className="sidebar-title">Block settings</h3>
        <p className="inspector-empty">Click an Agent or Tool on the canvas to edit it here</p>
      </aside>
    )
  }

  if (selectedNode.type === 'agent') {
    const data = selectedNode.data as AgentNodeData
    const models = getModelsForBrain(data.brain)

    return (
      <aside className="sidebar inspector">
        <h3 className="sidebar-title">Agent settings</h3>
        <div className="inspector-fields">
          <label>
            Display name
            <input
              value={data.label}
              onChange={(e) => updateNodeData(selectedNode.id, { label: e.target.value })}
              placeholder="e.g. Homework helper"
            />
          </label>
          <label>
            Role
            <input
              value={data.role}
              onChange={(e) => updateNodeData(selectedNode.id, { role: e.target.value })}
              placeholder="e.g. Patient tutor"
            />
            <span className="inspector-hint">Short job title the AI sees</span>
          </label>
          <label>
            AI engine
            <select
              value={data.brain}
              onChange={(e) =>
                updateNodeData(selectedNode.id, {
                  brain: e.target.value as AgentNodeData['brain'],
                  model: undefined,
                })
              }
            >
              <option value="transformers">Transformers.js — $0, works on any PC</option>
              <option value="local">WebLLM — $0, faster with modern graphics</option>
              <option value="openrouter">OpenRouter — $0 if you pick :free models</option>
              <option value="groq">Groq — optional free cloud key</option>
              <option value="gemini">Gemini — optional free cloud key</option>
            </select>
            <span className="inspector-hint">{getBrainCostLabel(data.brain)}</span>
          </label>
          <label>
            Model version
            <select
              value={data.model ?? models[0] ?? ''}
              onChange={(e) => updateNodeData(selectedNode.id, { model: e.target.value })}
            >
              {models.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
            <span className="inspector-hint">Smaller = faster on weak laptops</span>
          </label>
          <label>
            Instructions (system prompt)
            <textarea
              rows={5}
              value={data.systemPrompt}
              onChange={(e) => updateNodeData(selectedNode.id, { systemPrompt: e.target.value })}
              placeholder="How should this agent behave? Tone, rules, format…"
            />
            <span className="inspector-hint">This is the most important field — be specific</span>
          </label>
        </div>
      </aside>
    )
  }

  if (selectedNode.type === 'tool') {
    const data = selectedNode.data as ToolNodeData

    return (
      <aside className="sidebar inspector">
        <h3 className="sidebar-title">Tool settings</h3>
        <div className="inspector-fields">
          <label>
            Label
            <input
              value={data.label}
              onChange={(e) => updateNodeData(selectedNode.id, { label: e.target.value })}
            />
          </label>
          <label>
            Tool Type
            <select
              value={data.toolType}
              onChange={(e) =>
                updateNodeData(selectedNode.id, {
                  toolType: e.target.value as ToolNodeData['toolType'],
                })
              }
            >
              <option value="file-reader">File Reader</option>
              <option value="web-scraper">Web Scraper</option>
              <option value="speech">Speech</option>
            </select>
          </label>
          {data.toolType === 'web-scraper' && (
            <label>
              Default URL
              <input
                value={data.config?.url ?? ''}
                onChange={(e) =>
                  updateNodeData(selectedNode.id, {
                    config: { ...data.config, url: e.target.value },
                  })
                }
                placeholder="https://example.com"
              />
            </label>
          )}
          {data.toolType === 'speech' && (
            <>
              <label>
                Mode
                <select
                  value={data.config?.mode ?? 'stt'}
                  onChange={(e) =>
                    updateNodeData(selectedNode.id, {
                      config: { ...data.config, mode: e.target.value },
                    })
                  }
                >
                  <option value="stt">Speech-to-Text (listen)</option>
                  <option value="tts">Text-to-Speech (speak)</option>
                  <option value="both">Listen then speak</option>
                </select>
              </label>
              <label>
                Language
                <input
                  value={data.config?.language ?? 'en-US'}
                  onChange={(e) =>
                    updateNodeData(selectedNode.id, {
                      config: { ...data.config, language: e.target.value },
                    })
                  }
                  placeholder="en-US"
                />
              </label>
            </>
          )}
        </div>
      </aside>
    )
  }

  return null
}
