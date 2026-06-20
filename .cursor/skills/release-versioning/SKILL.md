---
name: release-versioning
description: Cut a ZeroAgent Studio release — SemVer bump, CHANGELOG, CI, deploy. Use when shipping user-visible changes.
paths:
  - package.json
  - CHANGELOG.md
  - README.md
---

# Release Versioning

## Authority

- Version: `package.json`
- Changelog: `CHANGELOG.md` (Keep a Changelog)
- Deploy: `npm run deploy` → GitHub Pages `/enigma/`

## Bump decision

| Level | When |
|-------|------|
| **None** | Internal rules/skills only; user deferred release |
| **Patch** | Bug fixes, copy, deps, test-only |
| **Minor** | New brain, tool, node type, major Guide feature |
| **Major** | Breaking workflow format; removed provider; `base` path change |

## Workflow

1. State bump + rationale (one line)
2. `CHANGELOG.md` — `[Unreleased]` or new version section
3. Bump `package.json`
4. `npm ci` + `npm run ci`
5. Deploy when user requests

## Rule reference

`.cursor/rules/release-versioning.mdc`
