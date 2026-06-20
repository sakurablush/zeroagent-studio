# ZeroAgent Studio
**The First 100% Browser-Native, Zero-Cost Multi-Agent Visual Orchestrator**

## 1. Vision & Unique Value Proposition
Currently, platforms like Langflow, Dify, n8n, or CrewAI require complex backend setups, Docker infrastructure, or expensive paid APIs. 

**ZeroAgent Studio** completely disrupts this by offering a serverless, drag-and-drop canvas for building multi-agent AI workflows that runs **entirely in the browser** and can be hosted statically on **GitHub Pages**. 

It guarantees **$0 operation cost** and maximum privacy by leveraging:
1. **In-Browser AI (WebGPU):** Using `WebLLM` and `Transformers.js` to run local models (like Llama-3 or Phi) directly on the user's hardware.
2. **BYOK (Bring Your Own Key) Free Tiers:** Secure, client-side integration with generous free tiers (Groq, OpenRouter `:free` models, Gemini AI Studio).
3. **Browser-Native Tools:** Agents use built-in browser capabilities (Web Speech API, local File System Access API) instead of costly cloud microservices.

---

## 2. Core Architecture
- **Hosting/Build:** Vite + React + TypeScript (Optimized for GitHub Pages static export).
- **UI / Canvas:** `React Flow` (for interactive, drag-and-drop node building).
- **State Management:** `Zustand` for global state.
- **Storage:** `Dexie.js` (IndexedDB) for persistent, private offline storage of agent workflows.
- **AI Engine Layer:**
  - Local Engine: `webllm`
  - Cloud Engine: Unified `fetch` wrappers for CORS-friendly free APIs.

---

## 3. High-Level Flow Diagram

```mermaid
graph TD
    UI[React Flow Canvas UI] --> Orchestrator[Client-Side DAG Orchestrator]
    Orchestrator --> State[(IndexedDB / Local Storage)]
    
    Orchestrator --> Brain1[Local Engine: WebGPU/WebLLM]
    Orchestrator --> Brain2[Cloud Engine: Free APIs via BYOK]
    
    Brain1 --> Tools[Browser-Native Tools]
    Brain2 --> Tools
    
    Tools --> T1[Web Fetcher / Proxy]
    Tools --> T2[File System Access API]
    Tools --> T3[Web Speech STT/TTS]
```

---

## 4. Execution Plan (Checklist for AI)

### Phase 1: Foundation & Static Deployment
- [ ] Initialize Vite + React + TypeScript project in the current directory.
- [ ] Configure `vite.config.ts` for GitHub Pages (set `base` path correctly).
- [ ] Implement SPA routing fix (create a `404.html` hack or hash routing for GitHub Pages).
- [ ] Setup modern CSS architecture (Vanilla CSS or Tailwind, targeting a dark-mode "Premium Glassmorphism" aesthetic).
- [ ] Setup `Zustand` for state and `Dexie.js` for saving/loading workflows locally.

### Phase 2: Visual Canvas (React Flow)
- [ ] Install and integrate `reactflow`.
- [ ] Create custom Node types:
  - `AgentNode`: Defines role, system prompt, and selected "Brain" (Local vs API).
  - `ToolNode`: Represents a capability (e.g., Read File, Search).
  - `Trigger/ChatNode`: The input/output interface for the user.
- [ ] Implement a client-side DAG (Directed Acyclic Graph) execution engine to route messages between connected nodes.

### Phase 3: The "Zero-Cost Brains" Implementation
- [ ] **Brain 1: WebLLM** - Integrate `@mlc-ai/web-llm` to allow downloading and running quantized models via WebGPU.
- [ ] **Brain 2: BYOK Hub** - Create a secure settings panel to store API keys in IndexedDB (never transmitted to our servers).
- [ ] Implement provider wrappers for `OpenRouter` (targeting free models) and `Groq`.

### Phase 4: Browser-Native Tools
- [ ] Implement **File Reader Tool**: Use `browser-fs-access` to allow agents to read local files seamlessly without uploads.
- [ ] Implement **Web Scraper Tool**: Use standard `fetch` + DOMParser (utilizing free CORS proxies if needed for external sites).
- [ ] Build a **Visual Debugger**: A real-time log terminal on the UI showing agent "thoughts" and API requests.

### Phase 5: UI/UX Polish (The "WOW" Factor)
- [ ] Design a premium UI: Deep dark background (`#0A0A0B`), subtle neon gradients, and glassmorphic panels.
- [ ] Add Framer Motion micro-animations for data flowing between nodes (e.g., animated edges when an agent is "thinking").
- [ ] Ensure the interface feels fast, responsive, and completely native.

---

## 5. Notes for the Agent
- **DO NOT** attempt to install backend dependencies like Express or PostgreSQL. This must remain 100% static.
- When generating code for API calls, always remind the user that client-side API calls expose keys, hence the BYOK architecture is strictly for the end-user's personal keys.
- Prioritize visual excellence. The app must look like a high-end enterprise tool, not a basic prototype.
