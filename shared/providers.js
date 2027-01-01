// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Traliran

// Single source of truth for AI provider metadata shared by Hub, IDE and Playground.
// All comments and identifiers are in English.

// Provider descriptors: base URL, whether an API key is required, and API flavour.
const PROVIDERS = {
    groq: { url: 'https://api.groq.com/openai/v1', hasKey: true, type: 'openai', label: 'Groq Cloud' },
    google: { url: 'https://generativelanguage.googleapis.com/v1beta/openai', hasKey: true, type: 'openai', label: 'Google Gemini' },
    openrouter: { url: 'https://openrouter.ai/api/v1', hasKey: true, type: 'openai', label: 'OpenRouter' },
    openai: { url: 'https://api.openai.com/v1', hasKey: true, type: 'openai', label: 'OpenAI' },
    deepseek: { url: 'https://api.deepseek.com/v1', hasKey: true, type: 'openai', label: 'DeepSeek' },
    qwen: { url: 'https://dashscope.aliyuncs.com/compatible-mode/v1', hasKey: true, type: 'openai', label: 'Qwen' },
    glm: { url: 'https://open.bigmodel.cn/api/paas/v4', hasKey: true, type: 'openai', label: 'GLM' },
    claude: { url: 'https://api.anthropic.com/v1', hasKey: true, type: 'anthropic', label: 'Claude' },
    ollama: { url: 'http://localhost:11434/v1', hasKey: false, type: 'openai', label: 'Ollama (Local)' },
    llamacpp: { url: 'http://localhost:8080/v1', hasKey: false, type: 'openai', label: 'Llama.cpp (Local)' }
};

const PROVIDER_LABELS = { custom: 'Custom Endpoint' };
Object.keys(PROVIDERS).forEach(function (key) {
    PROVIDER_LABELS[key] = PROVIDERS[key].label;
});

// Human-readable provider name for UI controls.
function getProviderLabel(name) {
    const key = resolveProviderName(name);
    return PROVIDER_LABELS[key] || key;
}

// The IDE used to store Anthropic under the key "anthropic"; the canonical key
// is "claude". Aliasing keeps Hub, IDE and Playground in sync.
const PROVIDER_ALIASES = { anthropic: 'claude' };

// Resolve any provider name (including legacy aliases) to a canonical key.
function resolveProviderName(name) {
    const key = String(name || '').trim();
    return PROVIDER_ALIASES[key] || key || 'groq';
}

// Descriptor for a provider, falling back to OpenAI for unknown/custom names.
function getProviderDescriptor(name) {
    return PROVIDERS[resolveProviderName(name)] || PROVIDERS.openai;
}

// True only when the provider explicitly requires an API key (local/custom do not).
function providerRequiresKey(name) {
    return PROVIDERS[resolveProviderName(name)]?.hasKey === true;
}
