import { create } from 'zustand'
import type { Node, Edge, OnNodesChange, OnEdgesChange, OnConnect, Connection } from '@xyflow/react'
import { applyNodeChanges, applyEdgeChanges, addEdge } from '@xyflow/react'
import type { AgentNodeData, ToolNodeData, ChatNodeData } from '../types'
import { saveWorkflow, loadWorkflows, deleteWorkflow } from '../db'

interface WorkflowState {
  nodes: Node[]
  edges: Edge[]
  workflowId: number | null
  workflowName: string
  isDirty: boolean
  onNodesChange: OnNodesChange
  onEdgesChange: OnEdgesChange
  onConnect: OnConnect
  setNodes: (nodes: Node[]) => void
  setEdges: (edges: Edge[]) => void
  addNode: (node: Node) => void
  updateNodeData: (nodeId: string, data: Partial<AgentNodeData | ToolNodeData | ChatNodeData>) => void
  setWorkflowName: (name: string) => void
  markDirty: () => void
  saveCurrentWorkflow: () => Promise<void>
  loadWorkflow: (id: number) => Promise<void>
  newWorkflow: () => void
  getWorkflowList: () => Promise<{ id: number; name: string; updatedAt: number }[]>
  removeWorkflow: (id: number) => Promise<void>
}

export const useWorkflowStore = create<WorkflowState>((set, get) => ({
  nodes: [],
  edges: [],
  workflowId: null,
  workflowName: 'Untitled Workflow',
  isDirty: false,

  onNodesChange: (changes) => {
    set({ nodes: applyNodeChanges(changes, get().nodes), isDirty: true })
  },

  onEdgesChange: (changes) => {
    set({ edges: applyEdgeChanges(changes, get().edges), isDirty: true })
  },

  onConnect: (connection: Connection) => {
    set({ edges: addEdge(connection, get().edges), isDirty: true })
  },

  setNodes: (nodes) => set({ nodes }),
  setEdges: (edges) => set({ edges }),

  addNode: (node) => {
    set({ nodes: [...get().nodes, node], isDirty: true })
  },

  updateNodeData: (nodeId, data) => {
    set({
      nodes: get().nodes.map((n) =>
        n.id === nodeId ? { ...n, data: { ...n.data, ...data } } : n
      ),
      isDirty: true,
    })
  },

  setWorkflowName: (name) => set({ workflowName: name, isDirty: true }),
  markDirty: () => set({ isDirty: true }),

  saveCurrentWorkflow: async () => {
    const { nodes, edges, workflowId, workflowName } = get()
    let createdAt = Date.now()
    if (workflowId != null) {
      const existing = (await loadWorkflows()).find((w) => w.id === workflowId)
      if (existing) createdAt = existing.createdAt
    }
    const id = await saveWorkflow({
      id: workflowId ?? undefined,
      name: workflowName,
      nodes: nodes as never[],
      edges: edges as never[],
      createdAt,
      updatedAt: Date.now(),
    })
    set({ workflowId: id, isDirty: false })
  },

  loadWorkflow: async (id) => {
    const workflows = await loadWorkflows()
    const workflow = workflows.find((w) => w.id === id)
    if (workflow) {
      set({
        nodes: workflow.nodes as unknown as Node[],
        edges: workflow.edges as Edge[],
        workflowId: workflow.id ?? null,
        workflowName: workflow.name,
        isDirty: false,
      })
    }
  },

  newWorkflow: () => {
    set({
      nodes: [],
      edges: [],
      workflowId: null,
      workflowName: 'Untitled Workflow',
      isDirty: false,
    })
  },

  getWorkflowList: async () => {
    const workflows = await loadWorkflows()
    return workflows.map((w) => ({
      id: w.id!,
      name: w.name,
      updatedAt: w.updatedAt,
    }))
  },

  removeWorkflow: async (id) => {
    await deleteWorkflow(id)
    if (get().workflowId === id) {
      get().newWorkflow()
    }
  },
}))
