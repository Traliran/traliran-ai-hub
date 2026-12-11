<div align="center">
  <img src=".github/logo.svg" width="150" alt="Traliran AI Hub Logo" />
</div>

# Traliran AI Hub

[![License: AGPL v3](https://img.shields.io/badge/License-AGPL_v3-black.svg)](https://www.gnu.org/licenses/agpl-3.0)

Most AI chat tools make you run a Docker/Python backend or install an Electron shell before you can talk to your own API keys. Traliran AI Hub is a serverless AI web client — a zero-backend Ollama / OpenRouter client with BYOK LLM chat, a browser-based AI IDE, and a multi-model LLM benchmark that runs entirely in your browser. No server, no install: keys stay in your browser's IndexedDB and requests go straight to the provider.

> **Current version:** `4.2.0`

<img width="2388" height="1195" alt="Traliran AI Hub chat interface with API configuration sidebar and welcome screen" src="https://github.com/user-attachments/assets/8e08c40e-cfc7-466d-87cc-f3a4ae2ef99e" />

<img width="1873" height="1030" alt="AI Group Debate Panel for submitting an idea to multiple specialized agents" src="https://github.com/user-attachments/assets/7ee56e9d-e4bd-4cac-b466-afe62f79816b" />

<img width="2388" height="1195" alt="Markdown notes editor with local storage, import, export, and RAG actions" src="https://github.com/user-attachments/assets/8ce63eda-ceec-442a-990e-4f9920c3e107" />

<img width="1876" height="1030" alt="AI IDE with workspace file tree, code editor, and agent chat panel" src="https://github.com/user-attachments/assets/26a26954-dbe2-448a-84a9-279bc44f8495" />

<img width="1878" height="1036" alt="MCP Servers dialog showing a connected DuckDuckGo server and its tools" src="https://github.com/user-attachments/assets/513f0060-f5e7-414b-883a-5e651124a529" />

---

## Why not Open WebUI / LibreChat / Electron?

Open WebUI and LibreChat mean a Docker/Python/Node stack running around the
clock, and Electron wrappers ship a whole browser just to draw a chat window.
This app is plain static files with zero backend: nothing to build, deploy, or
keep running, and BYOK keys stay only in your browser's IndexedDB, sent
straight to provider endpoints. Open the page and chat — that's the whole
deploy.

## Key Features

*   **BYOK multi-provider chat:** Groq, Gemini, OpenAI, OpenRouter, DeepSeek,
    Qwen, GLM, NVIDIA, Claude and local Ollama / Llama.cpp — each model with its own
    API key.
*   **Multi-model LLM benchmark:** select models across providers, fire
    parallel requests, and compare side-by-side response cards with
    reasoning/thinking blocks rendered.
*   **Browser-based AI IDE:** multi-repo workspaces with real Git (commits,
    branches, ZIP export/import), file explorer, live preview, and an AI agent
    with tool calling.
*   **One client, many tools:** RAG Playground, Notes page, MCP tool servers,
    group debate mode, and optional cloud sync — all 100% client-side.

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

---

### 🛠️ Custom Builds & B2B Deployments

Need a branded, zero-server AI workspace tailored for your team or agency?
I build custom deployments with pre-configured prompt libraries, custom UI, and lightweight local storage/sync options.

**[Read B2B / Custom Build Docs](https://github.com/traliran/traliran-ai-hub/wiki/Custom-Builds-and-B2B)** or **[Order via Google Form](https://forms.gle/XpTQRCrpGdsbPiR48)**
---

## ✨ Live Web App & Preset Store
👉 **[Launch Traliran AI Hub on GitHub Pages](https://traliran.github.io/traliran-ai-hub/)**

### Assistant Store

Inside, you can unlock exclusive Premium Bots (advanced system prompts and configurations for scriptwriters, prompt engineers, and content creators) for just **$4 – $6**. Skip hours of tedious prompt tuning and get production-ready tools for the price of a coffee!

---

## 🚀 Key Features

*   **Multi-Provider Support:** Seamlessly switch between top cloud APIs (Groq, Gemini, OpenAI, OpenRouter, DeepSeek, Qwen, GLM, NVIDIA, Claude) and local LLMs (Ollama, Llama.cpp).
*   **⚡ Multi-Model Setup & Compare:** Select multiple models simultaneously — including across different providers (Groq + OpenAI + Claude, local models, etc.), each using its own configured API key. The app triggers parallel requests and renders side-by-side comparative cards with per-model and per-provider labels for instant benchmarking.
*   **💡 Model Thinking Support:** Native rendering for reasoning models (like DeepSeek-R1). Structural thoughts are captured and organized into a clean, collapsible hidden dropdown block.
*   **🧠 Conversation Summary:** Summarize the current discussion into your Personal AI context with one click (available once at least two AI responses exist).
*   **🔎 Full-Screen Chat Search:** Find chats in the Hub, AI IDE and RAG Playground from a single full-screen overlay. Search matches chat titles, user prompts, attached text files and AI responses, then groups the results per chat with highlighted excerpts. Selecting a result opens the chat and jumps to the first matching message. The search reads the current chat list from IndexedDB on every query — no background index or cache is built.
*   **📎 Multi-File Chat Attachments:** Attach several text files, PDFs, images and videos to a single message in the Hub and the RAG Playground. Attachments appear as 2-column cards above both the composer and the sent message; clicking a card opens a full-screen preview (full scrollable text, image, or video) over a dimmed backdrop. Images can also be pasted with `Ctrl+V` or taken with the mobile camera.
*   **🔠 Chat Font Size:** Adjust chat bubble text with a slider at the bottom of settings in the Hub and the RAG Playground. The scale is stored in local storage and affects chat messages only — the rest of the interface stays unchanged.
*   **🧑 Personal AI Context:** Store a persistent profile about yourself (role, expertise, preferences, goals) in settings; it is injected into every AI prompt across the Hub.
*   **👥 AI Group Debate Mode:** Turn your raw ideas into fully analyzed concepts. Run a multi-agent discussion loop where specialized personas (Optimist, Critic, and Technologist) cross-examine your thesis over multiple rounds.
*   **⚡ AI IDE - Integrated Development Environment:** A full-fledged in-browser IDE for code generation, editing, and project management, powered by your chosen AI model.
    *   **Multi-Repository Workspaces:** Create, switch, and delete repositories. Each repo keeps its own files, commits, branches, and git refs; new repos start empty.
    *   **Real Git:** Commits bound to repo + branch, per-branch history, branches forked from the current branch, cascading delete of branches/repos with their commits (GIT tab).
    *   **Git-Compatible ZIP Export/Import:** Export packs the working tree plus a real `.git/` readable by the Git CLI (offline, zero dependencies); import restores files, history, and branches.
    *   **File Explorer:** Create/rename files and folders manually (HTML, CSS, JS, etc.) or via the AI agent.
    *   **Code Editor:** Edit files with a monospaced code editor.
    *   **Live Preview:** Instantly preview HTML/JS/CSS code changes in a separate browser tab or the inline panel.
    *   **AI Agent:** Multi-chat agent with tool calling (`list/read/write/edit/rename` files), image attachments (upload, camera, `Ctrl+V` paste), and a fullscreen Agentic-only mode.
    *   **Cloud Sync (optional):** Sync workspace via Firebase, Supabase, PocketBase, or a generic backend, with an offline queue.
    *   **Project Management:** Download your entire workspace as a `.zip` or reset it.
*   **📚 RAG Playground:** Build a local knowledge base, run dedicated RAG chats over it, and export Hub notes straight into the knowledge base.
*   **🗂️ Notes Page:** A dedicated Notes app at `/notes` (synced with the Hub through the shared IndexedDB). Notes can live only in IndexedDB, sync through the configured cloud DB (Firebase / Supabase / PocketBase), or mirror to a local folder as Markdown files. In Chrome/Edge the local folder mode uses the File System Access API and syncs both ways every minute while the Notes tab is open, warning once per session if the folder becomes unavailable. Firefox and Safari can import Markdown files from a folder (read-only, kept in IndexedDB) but cannot write changes back to the real folder.
*   **☁️ Cloud Sync:** Optional Firebase / Supabase / PocketBase / generic-backend sync with offline queueing for sessions, notes, VFS files, commits, and agent chats.
*   **💻 Built-in Sandbox Interpreter:** Execute, preview, and test generated HTML/JS/CSS code snippets securely in an isolated iframe without leaving the main chat workspace.
*   **🏪 Assistant Store:** Access a marketplace of free and premium, highly-optimized AI assistant presets and custom prompts for various tasks (e.g., Polyglot Translator, Code & Text Editor, Ideation Generator).
*   **⚙️ Advanced Parameters Control:** Fine-tune system behaviors with on-the-fly adjustable sliders for Temperature, Top P, and Max Tokens configuration.
*   **🧩 MCP (Model Context Protocol):** Connect remote MCP servers over Streamable HTTP and expose their tools to the AI as function-calling tools — just like an IDE agent. The model decides when to call a tool, the hub proxies the call, feeds the result back, and repeats. Works with any Streamable HTTP MCP endpoint; configure servers in the **🧩 MCP Servers** modal.

## ⚠️ Warning! ⚠️

> When you export a custom bot configuration that you've created, **your API keys are also exported**.
> 
> So before sharing your configuration, **REMOVE YOUR API KEYS FROM THE .json FILE**
> 
> P.S. This was designed to make it easy to import or restore your session later.

---

## Contributing

Contributions are welcome. This repository does not include harness-specific folders.

### AI-Assisted Contributions

AI assistance is accepted only when you use the `TSkRun` skill from [https://github.com/Traliran/tskrun](https://github.com/Traliran/tskrun). Changes made with AI without following `TSkRun` will not be accepted.

In the pull request description, the **very first line** (right after the title/heading) must state that the patch was made with AI, followed by the `TSkRun` task report(s) (each strictly under 1000 tokens). If there were multiple AI tasks or runs, include **all** of them.

### Human Contributions

If a human wrote the patch, state that on the **first line after the heading** in the pull request description, followed by a description from the human author. There are no strict formatting rules for human descriptions beyond that first line.

---

## 🗂️ Notes & Local Storage

The Notes app has its own page at **`/notes`** and is linked from the Hub sidebar. Both pages share the same IndexedDB data, so your notes are available in both places without an extra sync step.

Pick a storage mode in the Notes sidebar:

| Mode | Behaviour | Browser support |
| --- | --- | --- |
| **Local (IndexedDB)** | Default when no cloud database is connected. Notes stay in the browser. | All modern browsers |
| **Cloud DB** | Mirrors notes through the configured Firebase / Supabase / PocketBase / generic backend. | All modern browsers |
| **Local folder (.md)** | One Markdown file per note, with `id`, `title`, `updated` and `tags` front matter. Two-way sync every minute while the Notes tab is open. | Chrome / Edge (desktop, HTTPS or localhost) |
| **Local folder (import)** | Imports every `.md` file from the selected folder (including subfolders) into IndexedDB; **Re-import** refreshes them. Edits stay in IndexedDB and are never written back. | Firefox and browsers without folder write access |

Folder notes are matched by their front-matter `id` (or by a stable file-name hash when there is no front matter), so files edited in an external editor can be re-imported without duplicates. When the same note exists locally and in the folder, the newer version wins; deleting a file in a writable folder removes the matching note. In Chrome/Edge the Notes page warns once per session if the linked folder becomes unavailable.

Firefox and Safari do not expose write access to real folders — a platform limitation, not an app setting. They can import Markdown files into IndexedDB (read-only), but changes are not written back to disk. Use Chrome/Edge for two-way folder sync, or export notes manually when you need `.md` files on disk.

The editor also supports Markdown preview, automatic `#tag` extraction (Unicode-aware, so Cyrillic and CJK tags work), full-text search, single-note import/export, **AI Complement** using the provider/model configured in the Hub, and **Export to RAG**.

---

## 🔎 Chat Search

Every workspace has its own **Search** button in the header. Clicking it opens a full-screen search overlay that searches only the chats of the current workspace:

| Workspace | Searched chats | IndexedDB key |
| --- | --- | --- |
| **Hub** | Hub conversations | `gem_sessions` |
| **AI IDE** | Agent chats | `ide_agent_sessions` |
| **RAG Playground** | RAG chats | `gem_rag_sessions` |

The query is case-insensitive and every word must be present. Matches are checked in the chat title, user prompts, text attachments (the extracted text is stored inside the user message) and AI responses. Results are grouped per chat: the card title is the chat name, and the body shows up to three highlighted excerpts around the matches. Selecting a result opens the chat and scrolls to the first matching message. Press `Esc` to close the overlay.

The search is intentionally lightweight: `shared/chat-search.js` does not build or persist an index. On every query it reads the session list from IndexedDB (`KV_STORE`), parses it, and compares the text. Image and video bytes are not searched; text attachments and their file names are.

---

## 🧩 MCP (Model Context Protocol)

MCP lets you plug external tools into the chat. The client (`mcp.js`) speaks JSON-RPC 2.0 over Streamable HTTP to any remote MCP server and turns its tools into OpenAI-style function tools used by the agentic loop.

**Connect a server:** open **🧩 MCP Servers**, enter a name + URL (and an optional `Bearer` auth header), hit **Add & Connect**. Servers are saved in your browser's local storage (IndexedDB) and auto-reconnect on startup. You can also add one from the console:

```js
const entry = MCP_MANAGER.add({ name: 'MyServer', url: 'https://host/mcp', authHeader: '' });
await MCP_MANAGER.connectOne(entry.id);
```

**Write your own server:** implement a `POST` endpoint handling `initialize`, `notifications/initialized`, `tools/list`, and `tools/call`, return an `Mcp-Session-Id` header, and emit CORS. 

> Note: the agentic MCP mode runs only when a **single** model is selected (it is disabled in multi-model compare mode), and your server must allow CORS from the app's domain.

---

   
## ⚖️ License & Open Source Terms

This project is licensed under the **GNU Affero General Public License v3.0 (AGPLv3)**.

### What this means for forks and deployments:
1.  **Keep it Open:** If you modify this software and run it on a server accessible to users over a network (e.g., SaaS or public websites), you **MUST** make your modified source code publicly available under the AGPLv3 license.
2.  **Attribution:** You must retain original copyright notices, links to this repository, and state any changes made.
3.  **No Hidden Commercialization:** You cannot close the source code or hide integrated core features (including the store and author credits) in public deployments.

*For custom commercial licensing or private white-label partnerships without AGPLv3 restrictions, please contact the repository maintainer via email: `cwcom@proton.me`.*
