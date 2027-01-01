// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Traliran

/*
 * MCP (Model Context Protocol) client for Traliran AI Hub.
 *
 * Connects to remote MCP servers over the Streamable HTTP transport (JSON-RPC)
 * and exposes their tools to the chat as OpenAI-style function tools. The chat
 * engine then performs tool-calling in the system prompt, exactly like an IDE
 * agent: the model decides to call an MCP tool, the hub proxies the call to the
 * MCP server, feeds the result back, and repeats until the model is done.
 */

const MCP_STORAGE_KEY = 'gem_mcp_servers';

// Single source of truth for the displayed hub version.
const APP_VERSION = '4.2.0';

// Programmatic MCP tool calling: the model writes a short async script that
// runs in an isolated Web Worker and reaches MCP tools over a postMessage bridge.
const MCP_SCRIPT_TOOL_NAME = 'run_mcp_script';
const MCP_SCRIPT_STORAGE_KEY = 'gem_mcp_script_enabled';
const MCP_SCRIPT_TIMEOUT_MS = 30000;
const MCP_SCRIPT_MAX_CALLS = 20;

function sanitizeMcpName(name) {
    return (name || 'server')
        .replace(/[^a-zA-Z0-9_]/g, '_')
        .replace(/_+/g, '_')
        .replace(/^_+|_+$/g, '')
        .slice(0, 40) || 'server';
}

function formatMcpResult(result) {
    if (!result) return '(no result)';
    if (result.isError) {
        const text = Array.isArray(result.content)
            ? result.content.map(p => (p.text != null ? p.text : JSON.stringify(p))).join('\n')
            : JSON.stringify(result);
        return `Error: ${text}`;
    }
    if (Array.isArray(result.content)) {
        return result.content.map(p => {
            if (p.type === 'text') return p.text;
            if (p.type === 'resource') return JSON.stringify(p.resource || p);
            return p.text != null ? p.text : JSON.stringify(p);
        }).join('\n');
    }
    return JSON.stringify(result);
}

async function parseJsonRpcResponse(response) {
    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('text/event-stream')) {
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let collected = null;
        // Accumulator lives outside the read loop so events split across chunks survive.
        let dataLine = '';
        const consumeEvent = () => {
            if (!dataLine) return;
            try {
                const parsed = JSON.parse(dataLine);
                if (parsed.result !== undefined || parsed.error !== undefined) collected = parsed;
            } catch (_) { /* ignore malformed event */ }
            dataLine = '';
        };
        while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split('\n');
            buffer = lines.pop();
            for (const raw of lines) {
                const line = raw.replace(/\r$/, '');
                if (line.startsWith('data:')) {
                    dataLine += line.slice(5).trim();
                } else if (line === '') {
                    consumeEvent();
                }
            }
        }
        // Flush an event that was not terminated by a trailing blank line.
        if (buffer) {
            const tail = buffer.replace(/\r$/, '');
            if (tail.startsWith('data:')) dataLine += tail.slice(5).trim();
        }
        consumeEvent();
        if (!collected) throw new Error('Empty SSE response from MCP server');
        return collected;
    }
    return response.json();
}

class McpClient {
    constructor(config) {
        this.id = config.id;
        this.name = config.name;
        this.url = config.url;
        this.authHeader = config.authHeader || '';
        this.sessionId = null;
        this.protocolVersion = '2024-11-05';
        this.tools = [];
        this.connected = false;
        this._idCounter = 0;
    }

    _headers() {
        const headers = {
            'Content-Type': 'application/json',
            'Accept': 'application/json, text/event-stream'
        };
        if (this.authHeader) headers['Authorization'] = this.authHeader;
        if (this.sessionId) headers['Mcp-Session-Id'] = this.sessionId;
        return headers;
    }

    async _rpc(method, params, { notification = false } = {}) {
        const payload = { jsonrpc: '2.0', method, params: params || {} };
        if (!notification) payload.id = String(++this._idCounter);

        let response;
        try {
            response = await fetch(this.url, {
                method: 'POST',
                headers: this._headers(),
                body: JSON.stringify(payload),
                signal: typeof AbortSignal.timeout === 'function' ? AbortSignal.timeout(30000) : undefined
            });
        } catch (e) {
            if (e.name === 'TimeoutError' || e.name === 'AbortError') {
                throw new Error(`MCP ${method} timed out after 30s`);
            }
            throw e;
        }

        const sessionId = response.headers.get('mcp-session-id');
        if (sessionId) this.sessionId = sessionId;

        if (notification) {
            if (!response.ok && response.status !== 202) {
                throw new Error(`MCP notification failed: HTTP ${response.status}`);
            }
            return null;
        }

        if (!response.ok) {
            let detail = '';
            try {
                const errJson = await response.json();
                detail = errJson.error?.message || JSON.stringify(errJson);
            } catch (_) { /* noop */ }
            throw new Error(`MCP ${method} failed: HTTP ${response.status} ${detail}`);
        }

        const data = await parseJsonRpcResponse(response);
        if (data.error) throw new Error(`MCP ${method} error: ${data.error.message || JSON.stringify(data.error)}`);
        return data.result;
    }

    async connect() {
        const initResult = await this._rpc('initialize', {
            protocolVersion: this.protocolVersion,
            capabilities: {},
            clientInfo: { name: 'TraliranAIHub', version: APP_VERSION }
        });
        if (initResult && initResult.protocolVersion) {
            this.protocolVersion = initResult.protocolVersion;
        }
        await this._rpc('notifications/initialized', {}, { notification: true });
        const listResult = await this._rpc('tools/list', {});
        this.tools = Array.isArray(listResult?.tools) ? listResult.tools : [];
        this.connected = true;
        return this.tools;
    }

    async callTool(name, args, { throwOnError = false } = {}) {
        const result = await this._rpc('tools/call', { name, arguments: args || {} });
        const formatted = formatMcpResult(result);
        // Scripts need a rejected promise for MCP-level tool errors so they can
        // use try/catch; the regular chat flow keeps returning the error text.
        if (throwOnError && result && result.isError) throw new Error(formatted);
        return formatted;
    }

    // Terminate the Streamable HTTP session (best effort).
    async close() {
        this.connected = false;
        this.tools = [];
        if (!this.sessionId) return;
        try {
            await fetch(this.url, { method: 'DELETE', headers: this._headers() });
        } catch (_) { /* best effort */ }
        this.sessionId = null;
    }
}

// Static worker source. The model's code is sent through postMessage (never
// concatenated into the blob) and wrapped in an async function at run time.
function buildMcpScriptWorkerSource() {
    return `
'use strict';
let pending = new Map();
let seq = 0;
let running = false;

function stringify(value) {
    if (typeof value === 'string') return value;
    try {
        const json = JSON.stringify(value);
        return json === undefined ? String(value) : json;
    } catch (_) {
        return String(value);
    }
}

function toResult(value) {
    if (value === undefined) return null;
    try {
        return JSON.parse(JSON.stringify(value));
    } catch (_) {
        return String(value);
    }
}

self.onmessage = async (event) => {
    const msg = event.data || {};

    if (msg.type === 'call-result') {
        const entry = pending.get(msg.id);
        if (!entry) return;
        pending.delete(msg.id);
        if (msg.error) entry.reject(new Error(msg.error));
        else entry.resolve(msg.result);
        return;
    }

    if (msg.type !== 'run' || running) return;
    running = true;
    const maxCalls = Number(msg.maxCalls) || 20;

    ['log', 'info', 'warn', 'error'].forEach(level => {
        const original = typeof self.console[level] === 'function'
            ? self.console[level].bind(self.console)
            : function () {};
        self.console[level] = function (...args) {
            const line = args.map(stringify).join(' ');
            self.postMessage({ type: 'log', line: level === 'log' ? line : '[' + level + '] ' + line });
            original(...args);
        };
    });

    let callsCount = 0;
    const mcp = {
        call: function (toolName, args) {
            if (callsCount >= maxCalls) {
                // Stop even if the script wraps the call in try/catch.
                self.postMessage({ type: 'limit', error: 'MCP call limit exceeded (max ' + maxCalls + ')' });
                return new Promise(() => {});
            }
            callsCount++;
            const id = ++seq;
            return new Promise((resolve, reject) => {
                pending.set(id, { resolve, reject });
                self.postMessage({
                    type: 'call',
                    id,
                    toolName: String(toolName),
                    args: args == null ? {} : args
                });
            });
        }
    };

    try {
        const factory = new Function('mcp', '"use strict"; return (async function () {\\n' + msg.code + '\\n})();');
        const result = await factory(mcp);
        self.postMessage({ type: 'done', result: toResult(result) });
    } catch (err) {
        self.postMessage({ type: 'done', error: err && err.message ? String(err.message) : String(err) });
    }
};
`;
}

// MCP tool output is usually text. Parse obvious JSON so scripts can work with
// objects/arrays directly, while plain text stays a string.
function parseMcpScriptResult(result) {
    if (typeof result !== 'string') return result;
    const trimmed = result.trim();
    const looksJson = (trimmed.startsWith('{') && trimmed.endsWith('}'))
        || (trimmed.startsWith('[') && trimmed.endsWith(']'));
    if (looksJson) {
        try { return JSON.parse(trimmed); } catch (_) { /* plain text */ }
    }
    return result;
}

async function executeMcpScript(code, options = {}) {
    const timeoutMs = Number(options.timeoutMs) > 0 ? Number(options.timeoutMs) : MCP_SCRIPT_TIMEOUT_MS;
    const maxCalls = Number(options.maxCalls) > 0 ? Number(options.maxCalls) : MCP_SCRIPT_MAX_CALLS;
    const logs = [];
    let callsCount = 0;

    if (typeof code !== 'string' || !code.trim()) {
        return { result: null, logs, callsCount, error: 'Script code is empty.' };
    }

    let settled = false;
    let worker = null;
    let workerUrl = '';

    return new Promise(resolve => {
        const cleanup = () => {
            if (worker) {
                try { worker.terminate(); } catch (_) { /* best effort */ }
            }
            if (workerUrl) {
                try { URL.revokeObjectURL(workerUrl); } catch (_) { /* best effort */ }
            }
        };

        const finish = (payload = {}) => {
            if (settled) return;
            settled = true;
            clearTimeout(timer);
            cleanup();
            const response = {
                result: payload.result === undefined ? null : payload.result,
                logs,
                callsCount
            };
            if (payload.error) response.error = String(payload.error);
            resolve(response);
        };

        const timer = setTimeout(
            () => finish({ error: `MCP script timed out after ${Math.round(timeoutMs / 1000)}s.` }),
            timeoutMs
        );

        try {
            workerUrl = URL.createObjectURL(new Blob([buildMcpScriptWorkerSource()], { type: 'application/javascript' }));
            worker = new Worker(workerUrl);
        } catch (e) {
            finish({ error: `Failed to start MCP script worker: ${e.message}` });
            return;
        }

        worker.onmessage = async (event) => {
            const msg = event.data || {};
            if (settled) return;

            if (msg.type === 'log') {
                if (logs.length < 200) logs.push(String(msg.line));
                return;
            }

            if (msg.type === 'limit') {
                finish({ error: msg.error || `MCP call limit exceeded (max ${maxCalls}). Script stopped.` });
                return;
            }

            if (msg.type === 'call') {
                if (callsCount >= maxCalls) {
                    finish({ error: `MCP call limit exceeded (max ${maxCalls}). Script stopped.` });
                    return;
                }
                callsCount++;
                try {
                    const result = await MCP_MANAGER.callToolStrict(String(msg.toolName), msg.args);
                    if (settled) return;
                    worker.postMessage({
                        type: 'call-result',
                        id: msg.id,
                        result: parseMcpScriptResult(result)
                    });
                } catch (e) {
                    if (settled) return;
                    worker.postMessage({
                        type: 'call-result',
                        id: msg.id,
                        error: e.message || String(e)
                    });
                }
                return;
            }

            if (msg.type === 'done') {
                finish({ result: msg.result, error: msg.error });
            }
        };

        worker.onerror = (event) => finish({ error: event.message || 'MCP script worker crashed.' });

        worker.postMessage({ type: 'run', code, maxCalls });
    });
}

const MCP_MANAGER = {
    servers: [],
    clients: {},
    _registry: {},

    load() {
        try {
            const saved = STORAGE.getItem(MCP_STORAGE_KEY);
            this.servers = saved ? JSON.parse(saved) : [];
        } catch (_) {
            this.servers = [];
        }
    },

    save() {
        STORAGE.setItem(MCP_STORAGE_KEY, JSON.stringify(this.servers));
    },

    scriptModeEnabled() {
        try {
            return STORAGE.getItem(MCP_SCRIPT_STORAGE_KEY) !== '0';
        } catch (_) {
            return true;
        }
    },

    setScriptMode(enabled) {
        try {
            STORAGE.setItem(MCP_SCRIPT_STORAGE_KEY, enabled ? '1' : '0');
        } catch (_) { /* best effort */ }
    },

    async connectOne(id) {
        const cfg = this.servers.find(s => s.id === id);
        if (!cfg) return;
        // Close any previous client for this server before reconnecting.
        await this.disconnectOne(id);
        const client = new McpClient(cfg);
        const tools = await client.connect();
        this.clients[id] = client;
        return tools;
    },

    async connectAll() {
        const results = await Promise.allSettled(
            this.servers.map(s => this.connectOne(s.id))
        );
        results.forEach((r, i) => {
            if (r.status === 'rejected') {
                console.error(`MCP connect failed for ${this.servers[i].name}:`, r.reason);
            }
        });
        this._rebuildRegistry();
        return this.connectedCount();
    },

    async disconnectOne(id) {
        const existing = this.clients[id];
        if (existing) {
            try { await existing.close(); } catch (_) { /* best effort */ }
        }
        delete this.clients[id];
    },

    async remove(id) {
        await this.disconnectOne(id);
        this.servers = this.servers.filter(s => s.id !== id);
        this.save();
        this._rebuildRegistry();
    },

    add(config) {
        const id = 'mcp_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
        const entry = {
            id,
            name: config.name.trim(),
            url: config.url.trim(),
            authHeader: (config.authHeader || '').trim()
        };
        this.servers.push(entry);
        this.save();
        return entry;
    },

    _rebuildRegistry() {
        this._registry = {};
        const usedNames = {};
        for (const id of Object.keys(this.clients)) {
            const client = this.clients[id];
            if (!client.connected) continue;
            const prefix = sanitizeMcpName(client.name);
            for (const tool of client.tools) {
                let fnName = `${prefix}_${tool.name}`;
                if (fnName.length > 64) fnName = fnName.slice(0, 64);
                // Deterministic suffix on collision so rebuilt names stay stable.
                const base = fnName.slice(0, 60);
                let suffix = 1;
                while (this._registry[fnName] || usedNames[fnName]) {
                    usedNames[fnName] = true;
                    fnName = base + '_' + suffix;
                    suffix++;
                }
                usedNames[fnName] = true;
                this._registry[fnName] = { clientId: id, toolName: tool.name };
            }
        }
    },

    toolFunctionNames() {
        this._rebuildRegistry();
        return Object.keys(this._registry);
    },

    buildToolSet() {
        this._rebuildRegistry();
        const tools = Object.keys(this._registry).map(fnName => {
            const ref = this._registry[fnName];
            const tool = this.clients[ref.clientId].tools.find(t => t.name === ref.toolName);
            const client = this.clients[ref.clientId];
            return {
                type: 'function',
                function: {
                    name: fnName,
                    description: `[MCP:${client.name}] ${tool.description || ''}`,
                    parameters: tool.inputSchema && Object.keys(tool.inputSchema).length
                        ? tool.inputSchema
                        : { type: 'object', properties: {}, description: 'No parameters' }
                }
            };
        });

        if (tools.length && this.scriptModeEnabled()) {
            const available = Object.keys(this._registry).map(fnName => {
                const ref = this._registry[fnName];
                return `${fnName} (${this.clients[ref.clientId].name})`;
            }).join(', ');
            tools.push({
                type: 'function',
                function: {
                    name: MCP_SCRIPT_TOOL_NAME,
                    description: `Run a short async JavaScript snippet in an isolated Web Worker to call MCP tools programmatically. Use it instead of individual tool calls when you need multiple calls, loops, filtering, aggregation, or Promise.all. Inside the code use await mcp.call(toolName, args); toolName must be one of: ${available}. console.log(...) output is captured. Limits: ${Math.round(MCP_SCRIPT_TIMEOUT_MS / 1000)} seconds and ${MCP_SCRIPT_MAX_CALLS} MCP calls per run. Return a JSON-serializable value.`,
                    parameters: {
                        type: 'object',
                        properties: {
                            code: {
                                type: 'string',
                                description: 'Body of an async JavaScript function. Example: const rows = await Promise.all([mcp.call("files_read", { path: "a" }), mcp.call("files_read", { path: "b" })]); return rows.join("\\n");'
                            }
                        },
                        required: ['code']
                    }
                }
            });
        }

        return { tools, registry: this._registry };
    },

    async callTool(fnName, args) {
        const ref = this._registry[fnName];
        if (!ref) return `Unknown MCP tool: ${fnName}`;
        const client = this.clients[ref.clientId];
        if (!client || !client.connected) return `MCP server "${client?.name || ref.clientId}" is not connected.`;
        return client.callTool(ref.toolName, args);
    },

    async callToolStrict(fnName, args) {
        const ref = this._registry[fnName];
        if (!ref) throw new Error(`Unknown MCP tool: ${fnName}`);
        const client = this.clients[ref.clientId];
        if (!client || !client.connected) {
            throw new Error(`MCP server "${client?.name || ref.clientId}" is not connected.`);
        }
        return client.callTool(ref.toolName, args, { throwOnError: true });
    },

    connectedCount() {
        return Object.values(this.clients).filter(c => c.connected && c.tools.length > 0).length;
    },

    toolCount() {
        return Object.values(this.clients).reduce((sum, c) => sum + (c.connected ? c.tools.length : 0), 0);
    },

    connectedServers() {
        return this.servers.map(s => ({
            ...s,
            connected: !!this.clients[s.id]?.connected,
            tools: this.clients[s.id]?.tools || []
        }));
    }
};

window.MCP_MANAGER = MCP_MANAGER;
