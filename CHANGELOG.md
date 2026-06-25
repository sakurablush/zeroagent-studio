# Changelog

All notable changes to ZeroAgent Studio are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Fixed

- **Post-agent tool chains** — `Agent Out → Tool → …` (encode, Speech TTS, etc.) now run after the Agent. Previously only upstream tools were in execution scope; example **Scraper cleanup** and `Chat → Agent → Speech` were silently skipped.
- **Chat reply with TTS** — assistant message in Chat shows the Agent text; Speech plays in the background without replacing the reply.
- **Resizable nodes** — port handles, toolbar, and wires work again after resize (`overflow: visible` + inner scroll wrapper).
- **Guided quests** — tutorial steps scroll palette and canvas targets into view (including collapsed accordion sections).

### Added

- **Canvas lock** — lock icon on selected blocks prevents move, resize, delete, and wire changes until unlocked; persisted in saved workflows.
- **Shared brain guidance** — `brainChoiceGuidance.ts` for honest OpenRouter-first copy across welcome, settings, privacy, and errors.
- **Storage retention legend** — shared badges in startup privacy notice and Privacy & keys inventory.

- **Privacy & keys** panel — unified data inventory, per-category clear, API key management, replayable startup notices.
- **Launch onboarding** — title splash on every visit; first-visit privacy notice; performance advice dialog (WebLLM warning + free API key links).
- **Example auto-layout** — topology-based positioning for example workflows; `fitWorkflowView` on load.
- **Text Output** tool — capture block at the top of Browser tools (subgroup **Output**). Appends a timestamped history on every run, persists in saved workflows, **Run capture** without Chat via sink trigger.
- **Example workflow** — **Capture only** (Scraper → HTML → Text Output).

### Changed

- **CI & security automation** — CodeQL Action v4 (`javascript-typescript`), shared `.github/actions/setup-node`, PR dependency review, Dependabot for GitHub Actions, `ubuntu-24.04` runners, Pages deploy `@v5`.
- **Guide & docs** — eight guided quests, canvas lock, OpenRouter-first quick start, and maintainer docs aligned with workflows.
- **Privacy startup notice** — retention badges and key persistence note aligned with the data inventory panel.
- **Text Output UX** — Run capture disabled until upstream is wired; canvas shows latest capture snippet; sink trigger validates Text Output tool type.
- **Sink scope** — Run capture runs tool-only upstream chains (excludes Chat/Agent); avoids empty or repeated agent calls.
- **Capture polish** — inspector feedback after Run capture, confirm before clearing history on tool switch, trim history when lowering max entries, show errors on canvas when log exists.
- **Launch splash** — dedicated overlay styling; empty state and hint bar hidden during onboarding sequence.
- **Edge animations** — flow highlight persists through the last step (e.g. into Text Output).

### Tests

- 1017+ tests, 100% coverage on enforced `src/` paths.

## [1.0.0] - 2026-06-22

First public open-source release of ZeroAgent Studio.

### Added

- **Visual workflow studio** — Chat, Agent, and **202 tools** on a React Flow canvas with typed ports.
- **Tool registry** — 15 curated modules + 187 manifest presets across 15 engine runners (Text, Encoding, Hash, JSON, Lists, Math, Date, Validate, Flow, Regex, Generate, HTML, Markdown, CSV, Compare).
- **Guided quests** — four interactive walkthroughs (Snack, Pipeline, Encoding, Parallel Context) with saved progress.
- **Example workflows** — parallel context, serial chains, tool-only flows, research stack, scraper cleanup.
- **Curated tools** — Parse URL, Fetch JSON, plus browser essentials (File Reader, Web Scraper, Speech, JSON Tool, …).
- **AI engines** — OpenRouter (recommended), Transformers.js, WebLLM, Groq, Gemini with auto-rotation on limits.
- **Intelligent setup** — Cloud engines, models, and palette tools stay visible but **locked** until configured; inspector **Setup required** banners with **Privacy & keys**.
- **Privacy & cloud providers** — Privacy & keys panel checklist per vendor; chat warning when cloud paths are active.
- **Import / export** — `.zeroagent.json` workflows with discard guards on destructive actions.
- **API key storage** — Session storage default; opt-in persistent storage on device.
- **In-app Guide** — Full manual at `#/guide`, including privacy, open-source support with copyable crypto addresses, and staying-safe sections.
- **Game-style palette** — legendary Chat/Agent glow, color-coded sub-groups, pulsing Quests menu.
- **Tool safety layer** — Per-tool inspector notices, [`docs/TOOL-SAFETY.md`](docs/TOOL-SAFETY.md), and plain-language scraping ethics.
- **CI/CD** — GitHub Actions (CI, Deploy, CodeQL, Release on tag), Dependabot, issue templates, FUNDING.yml.
- **Documentation** — `docs/` (architecture, security, deployment, release checklist, contributing).
- **Live catalog stats** — `src/lib/siteStats.ts` derives tool counts for Guide and README.
- **Publication polish** — README badges, `robots.txt` / `sitemap.xml`, `package.json` keywords, release-on-tag workflow.

### Security

- **SSRF protection** — Web Scraper validates URLs; blocks local/private hosts and common rebinding patterns.
- **Export redaction** — API-key-like strings redacted in `.zeroagent.json` exports.
- **Custom Script sandbox** — Blocks `fetch`, `import()`, `importScripts`, and nested Workers.
- **Gemini keys** — Sent via `x-goog-api-key` header, not URL query strings.
- **Canvas lock badges** — Agents and tools show 🔒 when not configured.
- Production builds ship without source maps.

### Tests

- 752 tests, 100% statement/branch/function/line coverage on enforced `src/` paths.
