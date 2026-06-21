# Agent instructions

This file helps coding assistants (Cursor, Kilo, Claude Code, etc.) work on
ZeroAgent Studio consistently.

## Before you change code

1. Read [docs/CONTRIBUTING.md](docs/CONTRIBUTING.md) and [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).
2. Run `npm run ci` before proposing a merge — it is the same gate as GitHub Actions.
3. Prefer the smallest correct diff. Match existing patterns in the file you edit.

## Project boundaries

| Layer | Location |
| ----- | -------- |
| Tools (palette, ports, run) | `src/tools/registry.ts` + manifests — **do not** hardcode in `dag.ts` or palette |
| AI providers | `src/engines/` + `src/lib/brainResolver.ts` |
| Canvas / UI shells | `src/components/` — many excluded from coverage; test logic in `src/lib` |
| Workflows | `src/stores/workflowStore.ts`, `src/lib/workflowIo.ts` |
| **Catalog counts** | `src/lib/siteStats.ts` — never hardcode tool totals in copy |

## Portable skills

Detailed workflows live in [`.cursor/skills/`](.cursor/skills/) (`add-browser-tool`,
`pre-commit-ci`, `ship-patch`, …). Rules in [`.cursor/rules/`](.cursor/rules/).

## Do not commit

Ephemeral plan files under `.cursor/plans/` — see [.gitignore](.gitignore).

## Security

- API keys: session storage default; never in exports or URLs.
- Custom Script: no network; warn users not to paste secrets.
- **Docs must match code** — if behavior changes (privacy UI, locked tools, export redaction), update README, Guide, SECURITY, and TOOL-SAFETY in the same PR.
- We are a **trusted educator**, not a token funnel: no analytics, no backend that sees user data, honest cloud caveats.

Full model: [docs/SECURITY.md](docs/SECURITY.md). Privacy copy source: `src/lib/cloudPrivacy.ts`.
