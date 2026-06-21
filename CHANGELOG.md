# Changelog

All notable changes to ZeroAgent Studio are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-06-21

First public open-source release of ZeroAgent Studio.

### Added

- **Visual workflow studio** — Chat, Agent, and 102 tools on a React Flow canvas with typed ports.
- **Guided quests** — Snack, Pipeline, and Encoding interactive tutorials with saved progress.
- **Tool registry** — 13 curated modules + 89 manifest presets (browser, cloud, custom script).
- **AI engines** — OpenRouter (recommended), Transformers.js, WebLLM, Groq, Gemini with auto-rotation on limits.
- **Intelligent setup** — Cloud engines, models, and palette tools stay visible but **locked** until configured; inspector **Setup required** banners with **Open Keys**.
- **Privacy & cloud providers** — Keys panel checklist per vendor (what leaves the browser, risks, official policy links); chat warning when cloud paths are active.
- **Import / export** — `.zeroagent.json` workflows with discard guards on destructive actions.
- **API key storage** — Session storage default; opt-in persistent storage on device.
- **In-app Guide** — Full manual at `#/guide`, including **Privacy & trust**, open-source, support, and **Staying safe** sections.
- **Tool safety layer** — Per-tool inspector notices, [`docs/TOOL-SAFETY.md`](docs/TOOL-SAFETY.md), and plain-language scraping ethics.
- **CI/CD** — GitHub Actions (CI, CodeQL, Pages deploy), Dependabot, issue templates, FUNDING.yml.
- **Documentation** — `docs/` (architecture, security, tool safety, deployment, contributing, CI); README and Guide audited for honest privacy copy.
- **Shared Free Demo** — One `loadFreeDemoCanvas()` preset across header, welcome, and empty canvas.
- **Quest catalog** — `getQuestCatalog()` keeps quest labels and flows consistent across the app.
- **Live catalog stats** — `src/lib/siteStats.ts` derives tool counts for Guide and docs.

### Security

- **SSRF protection** — Web Scraper validates URLs; blocks local/private hosts and common rebinding patterns.
- **Export redaction** — API-key-like strings redacted across all node data in `.zeroagent.json` exports.
- **Custom Script sandbox** — Blocks `fetch`, `import()`, `importScripts`, and nested Workers; revokes worker blob URLs.
- **Gemini keys** — Sent via `x-goog-api-key` header, not URL query strings.
- **Cloud Agent notice** — Inspector warns when upstream data leaves the browser; links to Keys privacy checklist.
- **Canvas lock badges** — Agents and tools show 🔒 when not configured; palette items cannot be dragged until unlocked.
- Production builds ship without source maps.

### Fixed

- Guide and README aligned with registry counts; palette search keeps Chat/Agent visible with an empty-state message.
- Consistent **Keys** naming in UI copy; GitHub Sponsorships wording clarified in the Guide.
- Inspector manifest preview driven by `tool.engine` instead of a hardcoded tool allowlist.

### Tests

- 633 tests, 100% statement/branch/function/line coverage on enforced `src/` paths.
