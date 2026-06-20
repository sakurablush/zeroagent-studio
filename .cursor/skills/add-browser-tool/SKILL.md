---
name: add-browser-tool
description: Add a browser-native tool to ZeroAgent Studio. Use for file, network, speech, or other client-side capabilities.
paths:
  - src/tools/**/*
  - src/orchestrator/dag.ts
  - src/types/**/*
  - src/components/**/*
  - tests/**/*
---

# Add Browser Tool

## Files (in order)

1. `src/tools/<tool>.ts` — browser APIs only; return structured result for agent context
2. `src/tools/index.ts` — export
3. `src/types/index.ts` — `ToolType` if new category
4. `src/orchestrator/dag.ts` — `executeTool()` case + activity log via orchestrator
5. `src/components/inspector/NodeInspector.tsx` — config fields
6. `src/components/sidebar/NodePalette.tsx` — palette entry + plain-language description
7. `src/components/canvas/nodeFactory.ts` — defaults if new node shape
8. `tests/tools/<tool>.test.ts` — permissions denied, empty input, network errors

## Constraints

- No server uploads — File System Access API, `fetch`, Web Speech, etc.
- Permissions: mic/file only on explicit run; graceful cancel messages
- Scraper: text extraction; never inject raw HTML into React DOM
- Log via orchestrator → `debugStore` (Activity log)

## Validate

```bash
npm run ci
```

Manual: wire tool node → agent → chat; run on canvas.

**Rules:** `.cursor/rules/zeroagent-engineer.mdc` · `.cursor/rules/zeroagent-test-engineer.mdc`
