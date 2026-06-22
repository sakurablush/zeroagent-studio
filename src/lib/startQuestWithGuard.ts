import type { TutorialQuestId } from '../lib/tutorialQuests'
import { runWithDiscardGuard } from '../lib/workflowGuard'
import { useTutorialStore } from '../stores/tutorialStore'

const QUEST_LABELS: Record<TutorialQuestId, string> = {
  snack: 'Snack Investigator',
  pipeline: 'Pipeline Apprentice',
  encoding: 'Encoding Chain',
  parallel: 'Parallel Context',
}

export async function startQuestWithGuard(questId: TutorialQuestId): Promise<void> {
  await runWithDiscardGuard(
    () => {
      useTutorialStore.getState().start({ resetCanvas: true, questId })
    },
    {
      title: `Start ${QUEST_LABELS[questId]}?`,
      message:
        'Starting a guided quest clears the canvas and replaces it with a fresh tutorial workflow.',
      confirmLabel: 'Start quest',
    }
  )
}
