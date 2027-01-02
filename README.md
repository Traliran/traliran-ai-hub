<div align="center">
  <img src=".github/logo.svg" width="150" alt="Traliran AI Hub Logo" />
</div>

# Traliran AI Hub

[![License: AGPL v3](https://img.shields.io/badge/License-AGPL_v3-black.svg)](https://www.gnu.org/licenses/agpl-3.0)

**Current version:** `4.2.0`

Most AI chat tools make you run a Docker/Python backend or install an Electron shell before you can talk to your own API keys. Traliran AI Hub is a serverless AI web client built with plain static HTML, CSS, and JavaScript that runs entirely in your browser: BYOK LLM chat, a browser-based AI IDE, a local RAG Playground, Notes, and a multi-model benchmark. No server, no install: API keys stay in your browser's IndexedDB and requests go straight to the provider.

<img width="2388" height="1195" alt="Traliran AI Hub chat interface with API configuration sidebar and welcome screen" src="https://github.com/user-attachments/assets/bb0ad156-042c-4df4-a5e9-db4a7a172fc5" />

<img width="1873" height="1030" alt="AI Group Debate Panel for submitting an idea to multiple specialized agents" src="https://github.com/user-attachments/assets/7ee56e9d-e4bd-4cac-b466-afe62f79816b" />

<img width="2388" height="1195" alt="Markdown notes editor with local storage, import, export, and RAG actions" src="https://github.com/user-attachments/assets/8ce63eda-ceec-442a-990e-4f9920c3e107" />

<img width="1876" height="1030" alt="AI IDE with workspace file tree, code editor, and agent chat panel" src="https://github.com/user-attachments/assets/26a26954-dbe2-448a-84a9-279bc44f8495" />

<img width="1878" height="1036" alt="MCP Servers dialog showing a connected DuckDuckGo server and its tools" src="https://github.com/user-attachments/assets/513f0060-f5e7-414b-883a-5e651124a529" />

## Why not Open WebUI / LibreChat / Electron?

Open WebUI and LibreChat mean a Docker/Python/Node stack running around the clock, and Electron wrappers ship a whole browser just to draw a chat window. Traliran AI Hub is plain static files with zero backend: nothing to build, deploy, or keep running, and BYOK keys stay only in your browser's IndexedDB, sent straight to provider endpoints. Open the page and chat — that's the whole deploy.

## Key Features

- **BYOK multi-provider chat:** Groq, Gemini, OpenAI, OpenRouter, DeepSeek, Qwen, GLM, Claude, and local Ollama / Llama.cpp — each model with its own API key.
- **Multi-model LLM benchmark:** select models across providers, fire parallel requests, and compare side-by-side response cards with reasoning/thinking blocks rendered.
- **Browser-based AI IDE:** multi-repo workspaces with real Git (commits, branches, ZIP export/import), file explorer, live preview, and an AI agent with tool calling.
- **One client, many tools:** RAG Playground, Notes page, MCP tool servers, group debate mode, and optional cloud sync — all 100% client-side.
- **Privacy by architecture:** no backend, no telemetry, and API keys remain in your browser unless you explicitly export them.

## Quick Start

**Live app:** [Launch on GitHub Pages](https://traliran.github.io/traliran-ai-hub/)

Run locally — it's just static files:

```sh
git clone https://github.com/traliran/traliran-ai-hub.git
cd traliran-ai-hub
python3 -m http.server 8080
# open http://localhost:8080
```

Or with Docker:

```sh
docker build -t traliran-ai-hub .
docker run -d -p 8080:80 traliran-ai-hub
# open http://localhost:8080
```

See [Requirements](#requirements) and [Docker](#docker) for details.

## Features

- **Multi-provider support:** seamlessly switch between cloud APIs (Groq, Gemini, OpenAI, OpenRouter, DeepSeek, Qwen, GLM, Claude) and local LLMs (Ollama, Llama.cpp).
- **Multi-model setup and compare:** select several models at once, including across providers, trigger parallel requests, and render side-by-side cards with per-model and per-provider labels.
- **Model thinking support:** native rendering for reasoning models such as DeepSeek-R1; thoughts are captured in a collapsible block.
- **Conversation summary:** summarize the current discussion into your Personal AI Context with one click.
- **Full-screen chat search:** search chats in the Hub, AI IDE, and RAG Playground from one overlay. Matches are grouped per chat with highlighted excerpts; no background index is built.
- **Multi-file chat attachments:** attach text files, PDFs, images, and videos to a single message in the Hub and RAG Playground. Click a card for a full-screen preview; paste images with `Ctrl+V` or use the mobile camera.
- **Chat font size:** adjust chat bubble text with a slider in settings in the Hub and RAG Playground; the value is stored in local storage.
- **Personal AI Context:** store a persistent profile (role, expertise, preferences, goals) injected into prompts across the Hub.
- **AI Group Debate Mode:** run a multi-agent loop where Optimist, Critic, and Technologist personas cross-examine an idea over multiple rounds.
- **AI IDE:** multi-repository workspaces with real Git commits, per-branch history, branches, Git-compatible ZIP export/import, file explorer, code editor, live preview, and an AI agent with tool calling (`list/read/write/edit/rename` files), image attachments, and a fullscreen Agentic-only mode.
- **RAG Playground:** build a local knowledge base, run dedicated RAG chats, and export Hub notes into the knowledge base.
- **Notes page:** a dedicated Notes app at `/notes`, sharing IndexedDB with the Hub, with local, cloud, and Markdown folder modes.
- **Cloud sync (optional):** Firebase, Supabase, PocketBase, or a generic backend with an offline queue for sessions, notes, VFS files, commits, and agent chats.
- **Built-in sandbox interpreter:** execute and preview generated HTML/JS/CSS snippets in an isolated iframe.
- **Assistant Store:** free and premium assistant presets and prompt configurations.
- **Advanced parameters:** adjustable Temperature, Top P, and Max Tokens controls.
- **MCP (Model Context Protocol):** connect remote MCP servers over Streamable HTTP and expose their tools to the AI as function-calling tools.

## Requirements

- A modern browser with IndexedDB and ES module / modern JavaScript support.
- No runtime dependencies, build step, or backend are required.
- Optional for local serving: Python 3 (`python3 -m http.server 8080`) or Docker.

There is no package installation or compilation step — the app is static files.

## Build

Nothing to compile. Serve the repository root with any static file server (or the included Dockerfile) as shown in [Quick Start](#quick-start).

For a local rebuild check, `python3 -m http.server 8080` is sufficient; there is no `make` target.

## Docker

The included `Dockerfile` serves the static files with `nginx:alpine` on port 80 as the non-root `nginx` user:

```sh
docker build -t traliran-ai-hub .
docker run -d --name traliran-ai-hub -p 8080:80 traliran-ai-hub
# open http://localhost:8080
```

Stop and remove the container with:

```sh
docker rm -f traliran-ai-hub
```

## Configuration

No server-side configuration is required. All settings and API keys live in browser storage:

1. Open the app and select a provider.
2. Enter the API key for that provider (`change-me` is only a placeholder — use your real key locally).
3. Choose a model and start chatting.

Data is stored in the browser's IndexedDB and local storage. Exporting a bot configuration includes your API keys, so remove them from the exported `.json` before sharing it.

## B2B / Custom Builds

Traliran AI Hub is 100% free and open-source under AGPLv3. For teams, agencies, and Web3 projects that need a ready-to-use, zero-server AI workspace tailored to internal workflows, custom turn-key deployments are available.

**Details and ordering:** <https://traliran.github.io/b2b/>  
**Contact:** [cwcom@proton.me](mailto:cwcom@proton.me)

### Services

| Tier | Service | Price | What is included |
| --- | --- | --- | --- |
| Tier 1 | **Branded Workspace** | $150 – $300 | Custom UI branding (logo, color palette, styling) and a team prompt library with pre-configured system prompts and templates. |
| Tier 2 | **Self-Hosted Hub + Python/SQLite Sync** | $300 – $700 | Everything in Branded Workspace plus a lightweight Python + SQLite local backend for optional internal history and prompt synchronization between team members without third-party SaaS. |
| Tier 3 | **Custom Feature Development** | $300+ | Specialized features, custom API integrations, data parsers, or specific export/import formats. |
| Tier 4 | **Subscription** | $100/month or $1000/year | Branded workspace support, porting open-source hub updates into your internal version, and free small/medium edits; large or time-consuming changes are quoted separately. |

### Privacy and infrastructure

- **100% client-side / zero-server footprint:** API keys and sensitive prompts stay in each team member's browser storage (IndexedDB) or local SQLite database.
- **Zero monthly SaaS fees:** pay once for implementation and use forever with your own API keys (OpenAI, Anthropic, OpenRouter, Ollama, etc.). The optional Tier 4 subscription covers update porting and support, not SaaS access.

### How to order

1. **Contact and finalize specs by email:** describe your team size, workflow, and requirements via [cwcom@proton.me](mailto:cwcom@proton.me); specs and details are finalized by email.
2. **50% prepay in crypto:** USDT, USDC, SOL, BTC, ETH.
3. **Test build in 1–3 days:** the build is delivered on a test instance within 1–3 days.
4. **Approval and handover:** final approval, remaining 50% payment, and transfer of sources / deployment scripts.

For commercial licensing or private white-label partnerships without AGPLv3 obligations, contact the maintainer by email.

## Notes and Local Storage

The Notes app has its own page at **`/notes`** and is linked from the Hub sidebar. Both pages share the same IndexedDB data.

| Mode | Behaviour | Browser support |
| --- | --- | --- |
| **Local (IndexedDB)** | Default when no cloud database is connected. Notes stay in the browser. | All modern browsers |
| **Cloud DB** | Mirrors notes through the configured Firebase / Supabase / PocketBase / generic backend. | All modern browsers |
| **Local folder (.md)** | One Markdown file per note with `id`, `title`, `updated`, and `tags` front matter; two-way sync every minute while the Notes tab is open. | Chrome / Edge (desktop, HTTPS or localhost) |
| **Local folder (import)** | Imports every `.md` file from the selected folder into IndexedDB; **Re-import** refreshes them. Edits stay in IndexedDB. | Firefox and browsers without folder write access |

Folder notes are matched by front-matter `id` (or a stable file-name hash when there is no front matter), so files edited in an external editor can be re-imported without duplicates. When the same note exists locally and in the folder, the newer version wins; deleting a file in a writable folder removes the matching note. In Chrome/Edge, the Notes page warns once per session if the linked folder becomes unavailable.

Firefox and Safari do not expose write access to real folders; they can import Markdown files read-only into IndexedDB. Use Chrome/Edge for two-way folder sync.

The editor supports Markdown preview, automatic `#tag` extraction (Unicode-aware), full-text search, single-note import/export, **AI Complement** using the Hub provider/model, and **Export to RAG**.

## Chat Search

Each workspace has its own **Search** button in the header that opens a full-screen overlay searching only that workspace's chats:

| Workspace | Searched chats | IndexedDB key |
| --- | --- | --- |
| **Hub** | Hub conversations | `gem_sessions` |
| **AI IDE** | Agent chats | `ide_agent_sessions` |
| **RAG Playground** | RAG chats | `gem_rag_sessions` |

The query is case-insensitive and every word must be present. Matches are checked in the chat title, user prompts, text attachments, and AI responses. Results are grouped per chat with up to three highlighted excerpts; selecting a result opens the chat and jumps to the first matching message. Press `Esc` to close.

`shared/chat-search.js` builds no persistent index: every query reads and parses the session list from IndexedDB (`KV_STORE`). Image and video bytes are not searched; text attachments and their file names are.

## MCP (Model Context Protocol)

MCP plugs external tools into the chat. `mcp.js` speaks JSON-RPC 2.0 over Streamable HTTP to remote MCP servers and turns their tools into OpenAI-style function tools for the agentic loop.

**Connect a server:** open **🧩 MCP Servers**, enter a name + URL (with an optional `Bearer` auth header), and click **Add & Connect**. Servers are stored in browser storage and auto-reconnect on startup. You can also add one from the console:

```js
const entry = MCP_MANAGER.add({ name: 'MyServer', url: 'https://example.com/mcp', authHeader: '' });
await MCP_MANAGER.connectOne(entry.id);
```

**Write your own server:** implement a `POST` endpoint handling `initialize`, `notifications/initialized`, `tools/list`, and `tools/call`, return an `Mcp-Session-Id` header, and emit CORS headers.

> Note: agentic MCP mode runs only when a single model is selected (it is disabled in multi-model compare mode), and your server must allow CORS from the app's domain.

## Project layout

```text
.
├── index.html          # Hub chat workspace
├── ide.html / ide.js   # Browser AI IDE
├── playground.html / playground.js  # RAG Playground
├── notes/              # Notes app (/notes)
├── shared/             # Shared API client, providers, chat search, attachments
├── app.js              # Hub logic
├── db-connector.js     # IndexedDB and cloud connectors
├── git-engine.js       # In-browser Git primitives
├── mcp.js              # MCP client and APP_VERSION
├── styles.css          # Shared styling
├── Dockerfile          # nginx:alpine static image
├── docs/adr/           # Architecture decision records
└── LICENSE             # AGPL-3.0
```

## Contributing

Contributions are welcome. This repository does not include harness-specific folders.

### AI-Assisted Contributions

AI assistance is accepted only when you use the `TSkRun` skill from [https://github.com/Traliran/tskrun](https://github.com/Traliran/tskrun). Changes made with AI without following `TSkRun` will not be accepted.

In the pull request description, the **very first line** (right after the title/heading) must state that the patch was made with AI, followed by the `TSkRun` task report(s) (each strictly under 1000 tokens). If there were multiple AI tasks or runs, include **all** of them.

### Human Contributions

If a human wrote the patch, state that on the **first line after the heading** in the pull request description, followed by a description from the human author. There are no strict formatting rules for human descriptions beyond that first line.

## License

GNU Affero General Public License v3.0 or later (AGPL-3.0-or-later). See [`LICENSE`](LICENSE) for the full text.
