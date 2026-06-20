import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import './guide.css'
import { navigateTo } from '../../lib/appRoute'

const SECTIONS = [
  { id: 'welcome', label: 'Welcome' },
  { id: 'quick-start', label: 'Quick start' },
  { id: 'interface', label: 'The screen' },
  { id: 'nodes', label: 'Building blocks' },
  { id: 'wiring', label: 'Connecting blocks' },
  { id: 'running', label: 'When you press send' },
  { id: 'brains', label: 'Choosing an AI' },
  { id: 'tools', label: 'Tools explained' },
  { id: 'examples', label: 'Ideas to try' },
  { id: 'debug', label: 'Activity log' },
  { id: 'save', label: 'Saving your work' },
  { id: 'tips', label: 'When something breaks' },
  { id: 'faq', label: 'FAQ' },
] as const

function scrollToSection(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

export default function GuidePage() {
  const [activeSection, setActiveSection] = useState<string>('welcome')

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)
        if (visible[0]?.target.id) {
          setActiveSection(visible[0].target.id)
        }
      },
      { rootMargin: '-20% 0px -60% 0px', threshold: [0, 0.25, 0.5] }
    )

    SECTIONS.forEach(({ id }) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })

    return () => observer.disconnect()
  }, [])

  return (
    <div className="guide-layout">
      <nav className="guide-toc" aria-label="Guide sections">
        <p className="guide-toc-title">On this page</p>
        <ul>
          {SECTIONS.map(({ id, label }) => (
            <li key={id}>
              <button
                type="button"
                className={`guide-toc-link ${activeSection === id ? 'active' : ''}`}
                onClick={() => scrollToSection(id)}
              >
                {label}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <article className="guide-content">
        <motion.section
          id="welcome"
          className="guide-hero"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <span className="guide-hero-badge">Free · In your browser · Nothing to install</span>
          <h1>How to use ZeroAgent Studio</h1>
          <p className="guide-lead">
            Imagine a flowchart where each box can do something useful — read your notes, open a web
            page, listen to you speak, or ask an AI a question. You draw the chart, connect the boxes
            with lines, and the app runs them in order. All of this happens in your browser. You can
            start for <strong>$0</strong>: no credit card, no API key, no new computer.
          </p>
          <div className="guide-hero-cards">
            <div className="guide-mini-card">
              <span className="guide-mini-icon">🎯</span>
              <strong>You need</strong>
              <span>A recent browser and a few minutes</span>
            </div>
            <div className="guide-mini-card">
              <span className="guide-mini-icon">⏱️</span>
              <strong>First reply in</strong>
              <span>~2 minutes with Free Demo</span>
            </div>
            <div className="guide-mini-card">
              <span className="guide-mini-icon">🔒</span>
              <strong>Your files & keys</strong>
              <span>Stay on your device</span>
            </div>
          </div>
        </motion.section>

        <section id="quick-start" className="guide-section">
          <h2>Quick start — three steps to your first answer</h2>
          <p>
            No theory yet. Just do this and watch it work — that is the fastest way from &ldquo;what
            is this?&rdquo; to &ldquo;oh, it actually replied.&rdquo;
          </p>
          <ol className="guide-steps">
            <li>
              <span className="guide-step-num">1</span>
              <div>
                <strong>Click &ldquo;Free Demo&rdquo;</strong> at the top.
                <p>
                  Two blocks appear on the canvas — <em>Chat</em> (where you type) and{' '}
                  <em>Agent</em> (the AI) — already linked. The agent uses a free on-device model. No
                  signup.
                </p>
              </div>
            </li>
            <li>
              <span className="guide-step-num">2</span>
              <div>
                <strong>Type a question</strong> in the Chat block and press Enter (or ▶).
                <p>
                  Try: <code>Explain photosynthesis in two simple sentences.</code>
                </p>
              </div>
            </li>
            <li>
              <span className="guide-step-num">3</span>
              <div>
                <strong>Wait for the first download</strong> (only once).
                <p>
                  A bar at the top shows progress while the AI model loads into your browser. After
                  that, the same model is cached — like downloading a level in a game once. Your
                  answer appears in Chat when everything finishes.
                </p>
              </div>
            </li>
          </ol>
          <div className="guide-callout guide-callout--tip">
            <strong>Feels slow the first time?</strong> Totally normal. You are pulling a small AI
            brain into browser storage. Coffee break length on slow Wi‑Fi. Later runs are much
            snappier.
          </div>
        </section>

        <section id="interface" className="guide-section">
          <h2>The screen — four places to know</h2>
          <p>That is the whole map. You will not get lost.</p>
          <div className="guide-grid-2">
            <div className="guide-card">
              <h3>Left — building blocks</h3>
              <p>
                Drag Chat, Agent, and Tools onto the canvas. Everything here is free. Start with
                Chat; add an Agent when you want AI; add Tools when you need files, web pages, or
                voice.
              </p>
            </div>
            <div className="guide-card">
              <h3>Center — your canvas</h3>
              <p>
                Drag the background to pan. Scroll to zoom. Click a block to select it. To connect two
                blocks, drag from the small dot on the <em>right</em> of one to the next block.
              </p>
            </div>
            <div className="guide-card">
              <h3>Right — settings for the selected block</h3>
              <p>
                Click an Agent or Tool to edit it here: name, instructions, which AI to use, URLs,
                speech language, and more. Chat is edited directly on the canvas.
              </p>
            </div>
            <div className="guide-card">
              <h3>Bottom — activity log</h3>
              <p>
                A running diary of what the app is doing: which step ran, which AI was chosen, friendly
                warnings, and errors. Open any row&apos;s <strong>data</strong> button for technical
                details if you are curious.
              </p>
            </div>
          </div>
          <p className="guide-muted">
            Top bar: name your project, save/load, try <strong>Free Demo</strong>, open{' '}
            <strong>Keys</strong> for optional cloud AI, or come back here with <strong>Guide</strong>.
          </p>
        </section>

        <section id="nodes" className="guide-section">
          <h2>Building blocks</h2>

          <div className="guide-node-block">
            <div className="guide-node-head">
              <span>💬</span>
              <h3>Chat — where you start</h3>
            </div>
            <p>
              Every workflow needs at least one Chat block. You type here; that message is what kicks
              everything off. A few past messages show above the input. Press <kbd>Enter</kbd> to
              send, <kbd>Shift + Enter</kbd> for a new line without sending.
            </p>
          </div>

          <div className="guide-node-block">
            <div className="guide-node-head">
              <span>🤖</span>
              <h3>Agent — the thinker</h3>
            </div>
            <p>
              An Agent sends text to an AI and gets a written answer back. It sees everything
              connected <em>before</em> it in the chain — your chat message, a file&apos;s contents, a
              scraped web page, and so on.
            </p>
            <ul>
              <li>
                <strong>Label</strong> — a nickname on the canvas (e.g. &ldquo;Homework helper&rdquo;)
              </li>
              <li>
                <strong>Role</strong> — short job title the AI sees (e.g. &ldquo;Patient tutor&rdquo;)
              </li>
              <li>
                <strong>System prompt</strong> — the real instructions: tone, rules, format. This is
                where you say &ldquo;answer in bullet points&rdquo; or &ldquo;never make things up.&rdquo;
              </li>
              <li>
                <strong>Brain</strong> — which AI engine to use (free on your PC vs optional cloud)
              </li>
              <li>
                <strong>Model</strong> — the specific AI variant. Smaller = faster on old laptops.
              </li>
            </ul>
          </div>

          <div className="guide-node-block">
            <div className="guide-node-head">
              <span>🛠️</span>
              <h3>Tools — hands for your workflow</h3>
            </div>
            <div className="guide-tool-list">
              <div>
                <strong>📄 File Reader</strong>
                <p>
                  Opens a file picker on your computer. The file is read locally — it does not get
                  uploaded to us or anywhere else. Perfect for notes, essays, CSVs, code files.
                </p>
              </div>
              <div>
                <strong>🌐 Web Scraper</strong>
                <p>
                  Grabs the readable text from a public web page (title + article body). Put a URL in
                  the tool settings, or type a domain in Chat earlier in the chain (e.g.{' '}
                  <code>wikipedia.org</code>).
                </p>
              </div>
              <div>
                <strong>🎤 Speech</strong>
                <p>
                  Uses your browser&apos;s built-in voice features: listen (speech-to-text), speak aloud
                  (text-to-speech), or both. Chrome and Edge work best. Listen mode needs microphone
                  permission.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section id="wiring" className="guide-section">
          <h2>Connecting blocks</h2>
          <p>
            Information flows <strong>left to right</strong> along the lines you draw — like reading a
            comic panel by panel.
          </p>
          <div className="guide-flow-diagram" aria-hidden="true">
            <span className="guide-flow-node">💬 Chat</span>
            <span className="guide-flow-arrow">→</span>
            <span className="guide-flow-node">🌐 Web page</span>
            <span className="guide-flow-arrow">→</span>
            <span className="guide-flow-node">🤖 Agent</span>
          </div>
          <ul className="guide-rules">
            <li>
              Drag from the <strong>right dot</strong> on one block to the next block on its left side.
            </li>
            <li>One block can split into several (e.g. Chat → two different Agents).</li>
            <li>
              Several blocks can feed one Agent — their text is combined with blank lines between.
            </li>
            <li>
              <strong>No loops.</strong> If you wire A → B → A in a circle, the app will stop and ask
              you to remove the loop. Flow must go one way.
            </li>
            <li>
              Blocks left floating alone still sit on the canvas but might not get any input — fine
              for doodling, confusing for real workflows.
            </li>
          </ul>
        </section>

        <section id="running" className="guide-section">
          <h2>When you press send</h2>
          <p>Here is what happens behind the scenes — in plain English:</p>
          <ol className="guide-steps guide-steps--compact">
            <li>
              <span className="guide-step-num">1</span>
              <div>
                The app figures out the right order — anything connected <em>before</em> another block
                runs first.
              </div>
            </li>
            <li>
              <span className="guide-step-num">2</span>
              <div>
                Each block runs one after another. Agents show a &ldquo;thinking&rdquo; state; tools do
                their job (open file, fetch page, listen).
              </div>
            </li>
            <li>
              <span className="guide-step-num">3</span>
              <div>
                If one step fails (no internet, rate limit, you cancelled the file picker), the error
                is logged and the app tries to keep going. Your final Chat reply might be empty or
                partial.
              </div>
            </li>
            <li>
              <span className="guide-step-num">4</span>
              <div>The last block&apos;s output becomes the assistant message in Chat.</div>
            </li>
          </ol>
          <div className="guide-callout guide-callout--warn">
            <strong>While a run is active</strong>, Save / Load / New are paused. If it feels stuck,
            peek at the activity log — a model download on slow internet can take several minutes.
          </div>
        </section>

        <section id="brains" className="guide-section">
          <h2>Choosing an AI (&ldquo;brain&rdquo;)</h2>
          <p>
            In the right panel, each Agent has a <strong>Brain</strong> dropdown — that is simply{' '}
            <em>which service generates the text</em>. We label costs honestly:
          </p>
          <table className="guide-table">
            <thead>
              <tr>
                <th>Option</th>
                <th>Cost</th>
                <th>Good when…</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <strong>Transformers.js</strong>
                </td>
                <td>
                  <span className="guide-tag guide-tag--green">$0</span>
                </td>
                <td>
                  You have an older laptop or no fancy graphics chip. Runs on plain CPU. Pick the
                  smallest model if it feels sluggish.
                </td>
              </tr>
              <tr>
                <td>
                  <strong>WebLLM</strong>
                </td>
                <td>
                  <span className="guide-tag guide-tag--green">$0</span>
                </td>
                <td>
                  Your browser reports &ldquo;WebGPU available&rdquo; (most newer laptops/phones). Same
                  $0 price, usually faster than Transformers.js.
                </td>
              </tr>
              <tr>
                <td>
                  <strong>OpenRouter</strong>
                </td>
                <td>
                  <span className="guide-tag guide-tag--cyan">$0 models</span>
                </td>
                <td>
                  You created a free key and pick models ending in <code>:free</code> — those never
                  charge you.
                </td>
              </tr>
              <tr>
                <td>
                  <strong>Groq / Gemini</strong>
                </td>
                <td>
                  <span className="guide-tag guide-tag--purple">Free tier</span>
                </td>
                <td>
                  You want snappy cloud answers and pasted a free key from their website. Still
                  optional.
                </td>
              </tr>
            </tbody>
          </table>
          <div className="guide-callout guide-callout--tip">
            <strong>No key? Still works.</strong> Pick a cloud brain without pasting a key and the app
            quietly switches to a free local AI instead — with a yellow note in the activity log so
            you know what happened.
          </div>
          <p>
            Optional keys live under <strong>Keys</strong> in the header. They are saved only inside
            your browser. Sign-up links in that panel all offer free tiers.
          </p>
        </section>

        <section id="tools" className="guide-section">
          <h2>Tools explained</h2>

          <h3>File Reader</h3>
          <p>
            When the workflow reaches this step, your operating system&apos;s file picker opens.
            Works with common text formats: <code>.txt</code>, <code>.md</code>, <code>.json</code>,{' '}
            <code>.csv</code>, and more. If you cancel the picker, that step fails (and is logged).
          </p>

          <h3>Web Scraper</h3>
          <p>
            Tries to read the page directly. If the site blocks that (many do for security), the app
            tries public helper services that fetch on your behalf. You get the page title and main
            text — ads and scripts stripped. Huge pages are trimmed so your browser does not choke.
          </p>
          <p>
            Where does the URL come from? (1) Text from earlier blocks, (2) default URL in the tool
            settings, (3) error if neither exists.
          </p>

          <h3>Speech</h3>
          <p>
            <strong>Listen</strong> — microphone → text. <strong>Speak</strong> — reads earlier text
            aloud. <strong>Both</strong> — listen, then speak the result. Set language in the tool
            settings (default <code>en-US</code>).
          </p>
        </section>

        <section id="examples" className="guide-section">
          <h2>Ideas to try</h2>
          <div className="guide-examples">
            <div className="guide-card">
              <h3>Homework helper</h3>
              <p className="guide-example-flow">Chat → File Reader → Agent</p>
              <p>Open your notes file, then ask the AI to quiz you or summarize.</p>
            </div>
            <div className="guide-card">
              <h3>Article in a nutshell</h3>
              <p className="guide-example-flow">Chat → Web Scraper → Agent</p>
              <p>Type a URL in chat; the agent summarizes what was on the page.</p>
            </div>
            <div className="guide-card">
              <h3>Draft, then polish</h3>
              <p className="guide-example-flow">Chat → Agent (writer) → Agent (editor)</p>
              <p>First AI writes freely; second AI rewrites with stricter instructions.</p>
            </div>
            <div className="guide-card">
              <h3>Voice question</h3>
              <p className="guide-example-flow">Chat → Speech (listen) → Agent</p>
              <p>Speak your question; read the answer in Chat.</p>
            </div>
          </div>
        </section>

        <section id="debug" className="guide-section">
          <h2>Activity log</h2>
          <p>
            The panel at the bottom is your workflow&apos;s diary — not scary developer stuff unless
            you want it to be. Colors mean:
          </p>
          <ul>
            <li>
              <span className="guide-log guide-log--info">info</span> — normal steps (&ldquo;calling
              AI&rdquo;, &ldquo;tool started&rdquo;)
            </li>
            <li>
              <span className="guide-log guide-log--thought">thought</span> — preview of what the
              agent is working with
            </li>
            <li>
              <span className="guide-log guide-log--warn">warn</span> — heads-up (switched to free
              local AI, missing key)
            </li>
            <li>
              <span className="guide-log guide-log--error">error</span> — something failed at that
              step
            </li>
            <li>
              <span className="guide-log guide-log--success">success</span> — step finished OK
            </li>
          </ul>
          <p>
            Tap <strong>data</strong> on a line to see extra technical details — handy if you are
            debugging which model or URL was used.
          </p>
        </section>

        <section id="save" className="guide-section">
          <h2>Saving your work</h2>
          <p>
            Projects are stored in <strong>your browser&apos;s built-in database</strong> — the same
            kind of storage websites use for offline apps. Nothing is uploaded to us. No login.
          </p>
          <ul>
            <li>
              <strong>Save</strong> — remembers your blocks, lines, and project name. A dot beside the
              name means unsaved changes.
            </li>
            <li>
              <strong>Load</strong> — open something you saved before.
            </li>
            <li>
              <strong>New</strong> — blank canvas. Save first if you care about the current one!
            </li>
          </ul>
          <div className="guide-callout guide-callout--warn">
            <strong>Heads-up:</strong> clearing browser data deletes saved projects. There is no
            export button yet — duplicate important workflows while you experiment.
          </div>
        </section>

        <section id="tips" className="guide-section">
          <h2>When something breaks</h2>
          <div className="guide-faq-grid">
            <div className="guide-card">
              <h3>Download seems stuck?</h3>
              <p>
                Give it a few minutes on slow Wi‑Fi. Refresh, try again, or pick the smallest model in
                the Agent settings.
              </p>
            </div>
            <div className="guide-card">
              <h3>&ldquo;WebGPU not available&rdquo;?</h3>
              <p>
                Your device cannot use the faster local path. Switch the Agent to Transformers.js — it
                works on almost any PC. Keys panel shows your status.
              </p>
            </div>
            <div className="guide-card">
              <h3>Web page tool returns nothing?</h3>
              <p>
                Some sites block reading. Try a simpler public page, or paste the text with File Reader
                instead.
              </p>
            </div>
            <div className="guide-card">
              <h3>Payment / 402 error?</h3>
              <p>
                On OpenRouter you probably hit a paid model. Pick one ending in <code>:free</code>, or
                use a local brain for $0.
              </p>
            </div>
            <div className="guide-card">
              <h3>&ldquo;Cycle&rdquo; or loop error?</h3>
              <p>
                You wired blocks in a circle. Remove one line so flow goes one direction only — no
                round trips.
              </p>
            </div>
            <div className="guide-card">
              <h3>Laptop fan screaming?</h3>
              <p>
                AI is heavy. Use smaller models, shorter instructions, fewer Agents in one chain.
              </p>
            </div>
          </div>
        </section>

        <section id="faq" className="guide-section guide-section--last">
          <h2>FAQ</h2>
          <dl className="guide-dl">
            <dt>Do I have to pay?</dt>
            <dd>
              No. Local AI is free forever. Cloud keys are optional — you only spend money if you
              deliberately choose paid models on those platforms.
            </dd>
            <dt>Do you see my chats or files?</dt>
            <dd>
              No. We do not run servers for your data. Local AI stays on your device. Cloud AI talks
              directly from your browser to the provider whose key you added.
            </dd>
            <dt>Does it work offline?</dt>
            <dd>
              After the first model download, local AI can work without internet. Web and cloud
              features still need a connection.
            </dd>
            <dt>Which browser?</dt>
            <dd>
              Recent Chrome, Edge, or Firefox. Voice and the faster local AI path work best on
              Chromium (Chrome/Edge).
            </dd>
            <dt>I am a developer — where is the code?</dt>
            <dd>
              Open source on GitHub. Run <code>npm run dev</code> locally or host the built files on
              GitHub Pages. See README in the repo for details.
            </dd>
          </dl>
          <div className="guide-footer-cta">
            <p>That is the whole manual. Go make something.</p>
            <button type="button" className="guide-cta-btn" onClick={() => navigateTo('studio')}>
              Open Studio →
            </button>
          </div>
        </section>
      </article>
    </div>
  )
}
