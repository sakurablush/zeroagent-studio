import type { TutorialStep } from './tutorialSteps'
import { getSiteStats } from './siteStats'

export type TutorialQuestId = 'snack' | 'pipeline' | 'encoding' | 'parallel'

export interface TutorialQuest {
  id: TutorialQuestId
  title: string
  subtitle: string
  steps: TutorialStep[]
}

/** Short labels and flows for welcome, header, and canvas — keep in sync everywhere. */
export interface QuestCatalogEntry {
  id: TutorialQuestId
  step: string
  shortLabel: string
  title: string
  flow: string
  description: string
  featured?: boolean
}

export const SNACK_QUEST_STEPS: TutorialStep[] = [
  {
    id: 'briefing',
    title: 'Quest Briefing',
    body: 'Listen, rookie. Before you burn credits on fancy cloud AI, you will build something real: a three-node pipeline that reads the web and judges snacks. No key. No server. Just you, the canvas, and questionable life choices.',
    placement: 'center',
    advance: 'manual',
  },
  {
    id: 'mission-board',
    title: 'Your Mission Board',
    body: 'This empty canvas is your crime scene — sorry, workshop. Every great workflow starts as a blank page and ends as something you can brag about in the group chat.',
    target: 'canvas',
    placement: 'bottom',
    advance: 'manual',
  },
  {
    id: 'drag-chat',
    title: 'Summon a Chat Node',
    body: 'Drag **Chat** from the building blocks on the left onto the canvas. This is where you type questions and launch the investigation.',
    target: 'palette-chat',
    placement: 'right',
    advance: 'auto',
    highlightPalette: ['chat'],
  },
  {
    id: 'drag-scraper',
    title: 'Recruit a Web Scraper',
    body: 'Now drag **Web Scraper** onto the canvas. It fetches pages **you** choose — only use sites you are allowed to read (check Terms of Service; if you see 403 Forbidden, stop). For this quest, Wikipedia works great. The inspector shows a full safety checklist.',
    target: 'palette-scraper',
    placement: 'right',
    advance: 'auto',
    highlightPalette: ['tool-web-scraper'],
  },
  {
    id: 'drag-agent',
    title: 'Hire a Snack Critic',
    body: 'Last recruit: drag an **Agent** onto the canvas. This is the brain that will read the scraped page and deliver a verdict.',
    target: 'palette-agent',
    placement: 'right',
    advance: 'auto',
    highlightPalette: ['agent'],
  },
  {
    id: 'wire-nodes',
    title: 'Wire the Investigation',
    body: 'Connect the dots: **Chat → Web Scraper → Agent**. Drag from **Message** (Chat) to **In** (Scraper), then **Out** (Scraper) to **Context** (Agent). Compatible ports glow green while you drag.',
    target: 'canvas',
    placement: 'bottom',
    advance: 'auto',
  },
  {
    id: 'brief-agent',
    title: 'Brief Your Critic',
    body: 'Click the Agent node, then change **Role** in the panel on the right. Try something like **Snack Critic** — give your AI a personality.',
    target: 'inspector-role',
    placement: 'left',
    advance: 'auto',
  },
  {
    id: 'name-quest',
    title: 'Name Your Quest',
    body: 'Rename your workflow at the top (e.g. **Snack Quest**). Every legend needs a title, even if the legend is just you and a pizza article.',
    target: 'workflow-name',
    placement: 'bottom',
    advance: 'auto',
  },
  {
    id: 'drop-evidence',
    title: 'Drop the Evidence',
    body: 'In the Chat box, paste a food URL — try `en.wikipedia.org/wiki/Pizza`. The scraper will fetch it when you send.',
    target: 'chat-input',
    placement: 'top',
    advance: 'auto',
  },
  {
    id: 'launch',
    title: 'Launch Investigation',
    body: 'Hit **send** in the Chat node. With a free OpenRouter key this is fast; without one, a local model may download first — grab a snack. The Activity log shows progress and auto-retries if a model is unavailable.',
    target: 'chat-send',
    placement: 'top',
    advance: 'auto',
  },
  {
    id: 'epilogue',
    title: 'Case Closed — For Now',
    body: 'You built a real multi-step AI workflow. Ready for more? Try **Pipeline** or **Encoding** quests from the header. For faster runs, add a free **OpenRouter** key (**Privacy & keys** in the header). Remix the flow, read the **Guide**, or contribute on GitHub.',
    placement: 'center',
    advance: 'manual',
  },
]

export const PIPELINE_QUEST_STEPS: TutorialStep[] = [
  {
    id: 'pipeline-briefing',
    title: 'Pipeline Briefing',
    body: 'Time to level up. You will chain **JSON Tool** and **Custom Script** between Chat and Agent — parse structured data, reshape it in a sandbox, then let the AI explain. Still $0. Still no server.',
    placement: 'center',
    advance: 'manual',
  },
  {
    id: 'pipeline-mission',
    title: 'Fresh Canvas',
    body: 'Same rules as before: blocks on the canvas, lines between them, data flows left to right. This time the middle steps are pure browser tools.',
    target: 'canvas',
    placement: 'bottom',
    advance: 'manual',
  },
  {
    id: 'pipeline-drag-chat',
    title: 'Start with Chat',
    body: 'Drag **Chat** onto the canvas. You will paste JSON here in a minute.',
    target: 'palette-chat',
    placement: 'right',
    advance: 'auto',
    highlightPalette: ['chat'],
  },
  {
    id: 'pipeline-drag-json',
    title: 'Add JSON Tool',
    body: 'Search **JSON Tool** in the palette (Essentials group) and drag it on. It pretty-prints JSON text from Chat.',
    target: 'palette-json-tool',
    placement: 'right',
    advance: 'auto',
    highlightPalette: ['tool-json-tool'],
  },
  {
    id: 'pipeline-drag-script',
    title: 'Add Custom Script',
    body: 'Drag **Custom Script** from the Custom group. You will write a tiny snippet that extracts a field from the JSON.',
    target: 'palette-custom-script',
    placement: 'right',
    advance: 'auto',
    highlightPalette: ['tool-custom-script'],
  },
  {
    id: 'pipeline-drag-agent',
    title: 'Add an Agent',
    body: 'Drag an **Agent** to read the script output and answer in plain English.',
    target: 'palette-agent',
    placement: 'right',
    advance: 'auto',
    highlightPalette: ['agent'],
  },
  {
    id: 'pipeline-ports-lesson',
    title: 'Typed Ports',
    body: 'Each block has colored **ports** — text, JSON, and more. Try dragging from Chat **Message** to Agent **Out** (wrong direction/types) — incompatible ports dim red and the Activity log explains why. Then wire **Message → In** on each tool in order.',
    target: 'canvas',
    placement: 'bottom',
    advance: 'auto',
  },
  {
    id: 'pipeline-wire',
    title: 'Wire the Pipeline',
    body: 'Connect **Chat → JSON Tool → Custom Script → Agent** using **Message**, **In**, **Out**, and **Context** ports. Four blocks, three lines — no shortcuts.',
    target: 'canvas',
    placement: 'bottom',
    advance: 'auto',
  },
  {
    id: 'pipeline-script',
    title: 'Write the Script',
    body: 'Click the **Custom Script** node. In the inspector, paste this script:\n\n`return helpers.jsonParse(input).snack`\n\nThen click **Run test** if you like — it runs locally in a sandbox.',
    target: 'inspector-custom-script',
    placement: 'left',
    advance: 'auto',
  },
  {
    id: 'pipeline-drop-json',
    title: 'Paste Sample JSON',
    body: 'In Chat, paste: `{"snack":"pizza","rating":9}` — the JSON Tool will format it, the script will pull out `pizza`, and the agent will react.',
    target: 'chat-input',
    placement: 'top',
    advance: 'auto',
  },
  {
    id: 'pipeline-launch',
    title: 'Run the Pipeline',
    body: 'Press **send**. Watch the Activity log — each tool runs in order before the agent speaks.',
    target: 'chat-send',
    placement: 'top',
    advance: 'auto',
  },
  {
    id: 'pipeline-epilogue',
    title: 'Pipeline Online',
    body: `You chained browser tools with a sandbox script — that is real workflow engineering. Try the **Encoding Chain** quest next, explore ${getSiteStats().paletteBuildingBlocks} palette blocks, or read the **Guide**.`,
    placement: 'center',
    advance: 'manual',
  },
]

export const ENCODING_QUEST_STEPS: TutorialStep[] = [
  {
    id: 'encoding-briefing',
    title: 'Encoding Briefing',
    body: 'Secret messages 101. You will send text through **Base64 Encode** and **Base64 Decode** before an Agent reads the result — a tiny three-tool pipeline using typed text ports.',
    placement: 'center',
    advance: 'manual',
  },
  {
    id: 'encoding-mission',
    title: 'Clean Slate',
    body: 'Search the palette for **Base64** when you need encode/decode blocks. All ports here are **text** — easy to wire.',
    target: 'canvas',
    placement: 'bottom',
    advance: 'manual',
  },
  {
    id: 'encoding-drag-chat',
    title: 'Start with Chat',
    body: 'Drag **Chat** onto the canvas.',
    target: 'palette-chat',
    placement: 'right',
    advance: 'auto',
    highlightPalette: ['chat'],
  },
  {
    id: 'encoding-drag-encode',
    title: 'Add Base64 Encode',
    body: 'Search **Base64 Encode** in the palette (Encoding group) and drag it on.',
    target: 'palette-base64-encode',
    placement: 'right',
    advance: 'auto',
    highlightPalette: ['tool-base64-encode'],
  },
  {
    id: 'encoding-drag-decode',
    title: 'Add Base64 Decode',
    body: 'Drag **Base64 Decode** next — we will run text through both.',
    target: 'palette-base64-decode',
    placement: 'right',
    advance: 'auto',
    highlightPalette: ['tool-base64-decode'],
  },
  {
    id: 'encoding-drag-agent',
    title: 'Add an Agent',
    body: 'Drag an **Agent** to comment on the round-trip result.',
    target: 'palette-agent',
    placement: 'right',
    advance: 'auto',
    highlightPalette: ['agent'],
  },
  {
    id: 'encoding-wire',
    title: 'Wire the Chain',
    body: 'Connect **Chat → Base64 Encode → Base64 Decode → Agent** via **Message**, **In**, **Out**, and **Context** ports.',
    target: 'canvas',
    placement: 'bottom',
    advance: 'auto',
  },
  {
    id: 'encoding-drop-text',
    title: 'Type a Message',
    body: 'In Chat, type: `Hello, encoding!` — the tools will encode then decode before the agent sees it.',
    target: 'chat-input',
    placement: 'top',
    advance: 'auto',
  },
  {
    id: 'encoding-launch',
    title: 'Run the Chain',
    body: 'Press **send** and confirm the agent receives readable text after the encode/decode round trip.',
    target: 'chat-send',
    placement: 'top',
    advance: 'auto',
  },
  {
    id: 'encoding-epilogue',
    title: 'Round Trip Complete',
    body: `You chained manifest tools with typed ports — the same pattern works for hashes, JSON utilities, and ${getSiteStats().totalTools} other palette blocks. Read the **Guide** or remix this flow.`,
    placement: 'center',
    advance: 'manual',
  },
]

export const PARALLEL_QUEST_STEPS: TutorialStep[] = [
  {
    id: 'parallel-briefing',
    title: 'Parallel Context Blocks',
    body: 'Tools can feed an Agent **in parallel** with Chat. Wire **Out → Agent Context** — Date & Time, Clipboard, and scrapers all become labeled context the model understands.',
    placement: 'center',
    advance: 'manual',
  },
  {
    id: 'parallel-mission',
    title: 'Your Mission',
    body: 'Build **Chat → Agent** and **Date & Time → Agent** (both into **Context**). Ask “What day is it?” — the Agent sees your message **and** the formatted timestamp.',
    target: 'palette',
    placement: 'right',
    advance: 'auto',
  },
  {
    id: 'parallel-drag-chat',
    title: 'Add Chat',
    body: 'Drag **Chat** onto the canvas.',
    target: 'palette-chat',
    placement: 'right',
    advance: 'auto',
  },
  {
    id: 'parallel-drag-datetime',
    title: 'Add Date & Time',
    body: 'Drag **Date & Time** (under Essentials). Set mode to **Format now** in the inspector — auto-run is on by default.',
    target: 'palette-datetime',
    placement: 'right',
    advance: 'auto',
  },
  {
    id: 'parallel-drag-agent',
    title: 'Add Agent',
    body: 'Drag an **Agent** block.',
    target: 'palette-agent',
    placement: 'right',
    advance: 'auto',
  },
  {
    id: 'parallel-wire',
    title: 'Wire in Parallel',
    body: 'Connect **Chat Message → Agent Context** and **Date & Time Out → Agent Context**. Both wires go to the same Context port.',
    target: 'canvas',
    placement: 'bottom',
    advance: 'auto',
  },
  {
    id: 'parallel-drop-question',
    title: 'Ask About Today',
    body: 'In Chat, type: `What day is it today?`',
    target: 'chat-input',
    placement: 'top',
    advance: 'auto',
  },
  {
    id: 'parallel-launch',
    title: 'Send',
    body: 'Press **send**. The Agent receives labeled context blocks — your question plus the current date.',
    target: 'chat-send',
    placement: 'top',
    advance: 'auto',
  },
  {
    id: 'parallel-epilogue',
    title: 'Context Blocks Unlocked',
    body: 'You wired parallel context modules. Try **Examples → Research stack** in the header, or read **Guide → Parallel context blocks**.',
    placement: 'center',
    advance: 'manual',
  },
]

export const TUTORIAL_QUESTS: Record<TutorialQuestId, TutorialQuest> = {
  snack: {
    id: 'snack',
    title: 'Late-Night Snack Investigator',
    subtitle: 'Chat → Web Scraper → Agent',
    steps: SNACK_QUEST_STEPS,
  },
  pipeline: {
    id: 'pipeline',
    title: 'Data Pipeline Apprentice',
    subtitle: 'Chat → JSON Tool → Custom Script → Agent',
    steps: PIPELINE_QUEST_STEPS,
  },
  encoding: {
    id: 'encoding',
    title: 'Encoding Chain',
    subtitle: 'Chat → Base64 Encode → Base64 Decode → Agent',
    steps: ENCODING_QUEST_STEPS,
  },
  parallel: {
    id: 'parallel',
    title: 'Parallel Context',
    subtitle: 'Chat + Date & Time → Agent Context',
    steps: PARALLEL_QUEST_STEPS,
  },
}

export function getQuestCatalog(): QuestCatalogEntry[] {
  const quests = TUTORIAL_QUESTS
  return [
    {
      id: 'snack',
      step: '1',
      shortLabel: 'Snack Investigator',
      title: quests.snack.title,
      flow: quests.snack.subtitle,
      description: 'Best first quest — scrape a page and get an AI verdict.',
      featured: true,
    },
    {
      id: 'pipeline',
      step: '2',
      shortLabel: 'Pipeline Apprentice',
      title: quests.pipeline.title,
      flow: quests.pipeline.subtitle,
      description: 'Typed ports lesson plus sandbox scripting.',
    },
    {
      id: 'encoding',
      step: '3',
      shortLabel: 'Encoding Chain',
      title: quests.encoding.title,
      flow: quests.encoding.subtitle,
      description: 'Short chain through manifest presets.',
    },
    {
      id: 'parallel',
      step: '4',
      shortLabel: 'Parallel Context',
      title: quests.parallel.title,
      flow: quests.parallel.subtitle,
      description: 'Wire tools in parallel to Agent Context alongside Chat.',
    },
  ]
}

export function getTutorialQuest(questId: TutorialQuestId): TutorialQuest {
  return TUTORIAL_QUESTS[questId]
}

export function getQuestSteps(questId: TutorialQuestId): TutorialStep[] {
  return getTutorialQuest(questId).steps
}

export function getTutorialCompletedKey(questId: TutorialQuestId): string {
  return `zeroagent-tutorial-${questId}-completed`
}

/** @deprecated Use getTutorialCompletedKey('snack') */
export const LEGACY_TUTORIAL_COMPLETED_KEY = 'zeroagent-tutorial-completed'
