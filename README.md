# ZeroAgent Studio 🔥

**AI agents for everyone — $0 to start, runs in your browser.**

ZeroAgent Studio is a visual workshop where you connect blocks on a canvas to build small AI workflows — like drawing a flowchart, except some boxes can read files, browse the web, listen to your voice, and think.

No install. No subscription. No expensive GPU required. Everything runs on your device or, if you choose, through free cloud tiers you control.

> **New here?** Open the app and click **Guide** in the top bar — or go straight to **Free Demo** and send your first message in about two minutes.

---

## Who is this for?

- Students who want AI help but cannot pay for ChatGPT Plus or a new laptop  
- Makers experimenting with agents without spinning up a server  
- Anyone who cares about privacy and wants files to stay on their machine  
- Developers who want a static, hackable orchestrator they can host for free on GitHub Pages  

We built this with a simple rule: **the fire should be free.** Local models work out of the box. Cloud API keys are optional extras — never a paywall.

---

## What you can do

| You want to… | How |
|--------------|-----|
| Ask a question and get an answer | **Free Demo** → type in Chat → Enter |
| Summarize your homework file | Chat → **File Reader** → **Agent** |
| Read a web page and get a brief | Chat → **Web Scraper** → **Agent** |
| Speak instead of type | Chat → **Speech** → **Agent** |
| Chain two AI steps (draft → polish) | Chat → Agent → Agent |

All palette items are **$0**. Drag them from the left, connect the dots, hit send.

---

## Quick start (users)

1. Open the app ([local dev](http://localhost:5173/enigma/) or your GitHub Pages URL).
2. Click **Free Demo** — a Chat and Agent appear, already connected.
3. Type a question in the Chat box and press **Enter**.
4. Wait once while the AI model downloads (progress bar at the top). Next time is faster.
5. Read the reply in Chat. Stuck? Open **Guide** or the activity log at the bottom.

**Optional:** click **Keys** to add a free API key from OpenRouter, Groq, or Gemini — only if you want faster or smarter cloud models. Keys stay in your browser; we never see them.

---

## Privacy in plain language

- Your workflows are saved **inside your browser** — not on our servers. There is no account.
- **File Reader** never uploads your files anywhere.
- **Local AI** runs entirely on your device after the first download.
- If you add a cloud key, your browser talks **directly** to that provider (OpenRouter, Groq, Google). We are not in the middle.

---

## For developers

### Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:5173/enigma/](http://localhost:5173/enigma/)

### Quality gate

```bash
npm ci          # exact install from lockfile (CI / clean machine)
npm run ci      # audit → lint → typecheck → test:coverage (100%) → build
```

Requires **0 npm audit vulnerabilities** (moderate+). Keep `package-lock.json` in sync with `package.json`.

### Deploy to GitHub Pages

```bash
npm run deploy
```

The app expects to live at `/enigma/` (see `base` in `vite.config.ts`). Rename the repo or change `base` if yours differs.

### Project layout

```
src/
  components/   UI — canvas, nodes, guide, settings
  stores/       App state (Zustand)
  db/           Browser storage (IndexedDB via Dexie)
  engines/      AI backends — WebLLM, Transformers.js, OpenRouter, Groq, Gemini
  tools/        File reader, web scraper, speech
  orchestrator/ Workflow runner (executes your graph in order)
```

### Tech stack

Vite · React · TypeScript · React Flow · Zustand · Dexie · WebLLM · Transformers.js · Framer Motion

### In-app documentation

The **Guide** page (`#/guide`) is the full human-readable manual — kept inside the app so users never hunt for a PDF.

---

## License

MIT
