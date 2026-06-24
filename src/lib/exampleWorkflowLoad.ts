import { runWithDiscardGuard, type DiscardGuardOptions } from './workflowGuard'
import {
  EXAMPLE_WORKFLOWS,
  loadExampleWorkflow,
  type ExampleWorkflowId,
  type ExampleWorkflowMeta,
} from './exampleWorkflows'

export const QUICK_START_EXAMPLE_ID = 'quick-start' as const satisfies ExampleWorkflowId

export function getExampleWorkflowMeta(id: ExampleWorkflowId): ExampleWorkflowMeta | undefined {
  return EXAMPLE_WORKFLOWS.find((example) => example.id === id)
}

export function getExampleLoadGuardOptions(id: ExampleWorkflowId): DiscardGuardOptions {
  const meta = getExampleWorkflowMeta(id)
  return {
    title: `Load ${meta?.name ?? 'example'}?`,
    message: meta?.description ?? 'This replaces your current canvas.',
    confirmLabel: 'Load example',
  }
}

export async function requestLoadExampleWorkflow(
  id: ExampleWorkflowId,
  afterLoad?: () => void
): Promise<void> {
  await runWithDiscardGuard(
    () => {
      loadExampleWorkflow(id)
      afterLoad?.()
    },
    getExampleLoadGuardOptions(id)
  )
}

export async function requestLoadQuickStartExample(afterLoad?: () => void): Promise<void> {
  await requestLoadExampleWorkflow(QUICK_START_EXAMPLE_ID, afterLoad)
}
