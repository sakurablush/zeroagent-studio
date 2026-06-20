import { describe, it, expect, vi, beforeEach } from 'vitest'
import { useWorkflowStore } from '../../src/stores/workflowStore'

vi.mock('../../src/db', () => ({
  saveWorkflow: vi.fn(async (w: { id?: number }) => w.id ?? 42),
  loadWorkflows: vi.fn(async () => [
    {
      id: 1,
      name: 'Saved',
      nodes: [{ id: 'n1', type: 'chat', position: { x: 0, y: 0 }, data: {} }],
      edges: [],
      createdAt: 1,
      updatedAt: 100,
    },
  ]),
  deleteWorkflow: vi.fn(),
}))

describe('workflowStore — student saves homework between sessions', () => {
  beforeEach(() => {
    useWorkflowStore.getState().newWorkflow()
  })

  it('marks dirty when nodes change', () => {
    useWorkflowStore.getState().setNodes([
      { id: 'a', type: 'agent', position: { x: 0, y: 0 }, data: {} },
    ])
    useWorkflowStore.getState().markDirty()
    expect(useWorkflowStore.getState().isDirty).toBe(true)
  })

  it('saves workflow and clears dirty flag', async () => {
    useWorkflowStore.getState().setWorkflowName('My bot')
    await useWorkflowStore.getState().saveCurrentWorkflow()
    expect(useWorkflowStore.getState().workflowId).toBe(42)
    expect(useWorkflowStore.getState().isDirty).toBe(false)
  })

  it('preserves createdAt when updating an existing workflow', async () => {
    const { saveWorkflow } = await import('../../src/db')
    vi.mocked(saveWorkflow).mockClear()
    useWorkflowStore.setState({ workflowId: 1, workflowName: 'Updated' })
    await useWorkflowStore.getState().saveCurrentWorkflow()
    expect(saveWorkflow).toHaveBeenCalledWith(
      expect.objectContaining({ createdAt: 1, id: 1 })
    )
  })

  it('loads workflow from IndexedDB', async () => {
    await useWorkflowStore.getState().loadWorkflow(1)
    expect(useWorkflowStore.getState().workflowName).toBe('Saved')
    expect(useWorkflowStore.getState().nodes).toHaveLength(1)
  })

  it('updates node data immutably', () => {
    useWorkflowStore.getState().setNodes([
      { id: 'a', type: 'agent', position: { x: 0, y: 0 }, data: { label: 'Old' } },
    ])
    useWorkflowStore.getState().updateNodeData('a', { label: 'New' })
    expect(useWorkflowStore.getState().nodes[0].data.label).toBe('New')
  })

  it('newWorkflow resets canvas for fresh start', () => {
    useWorkflowStore.getState().setNodes([{ id: 'x', type: 'chat', position: { x: 0, y: 0 }, data: {} }])
    useWorkflowStore.getState().newWorkflow()
    expect(useWorkflowStore.getState().nodes).toHaveLength(0)
    expect(useWorkflowStore.getState().workflowName).toBe('Untitled Workflow')
  })

  it('getWorkflowList returns summary for load menu', async () => {
    const list = await useWorkflowStore.getState().getWorkflowList()
    expect(list[0]).toMatchObject({ id: 1, name: 'Saved' })
  })
})
