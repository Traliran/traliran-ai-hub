// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 Traliran

const PAID_ASSISTANTS_CONFIG = [
    {
        name: "Markdown assistant - $5",
        description: "A productivity tool that automates knowledge management methods like Zettelkasten or P.A.R.A. by converting unformatted text and links into structured Markdown files for Obsidian or Notion. ",
        link: "https://whop.com/joined/traliran-ai-huub/products/markdown-assistant/"
    },
    {
        name: "Text Game Master (Co-writer for Authors) - $5",
        description: "An AI-powered lore keeper and consistency editor for writers and screenwriters that ensures narrative logic and internal world rules are strictly followed.",
        link: "https://whop.com/joined/traliran-ai-huub/products/text-game-master-co-writer-for-authors/"
    },
    {
        name: "Short-Form Video Scriptwriter - $5",
        description: "An AI marketing strategist designed to generate high-retention, non-generic scripts for short-form video platforms like TikTok, Reels, and Shorts, specifically targeted at the English-speaking market.",
        link: "https://whop.com/joined/traliran-ai-huub/products/short-form-video-scriptwriter/"
    },
    {
        name: "Mind-Map & Pin-Card Designer - $5",
        description: "An analytical AI assistant specialized in information architecture, helping users transform raw data and complex ideas into logical, highly structured hierarchical diagrams.",
        link: "https://whop.com/joined/traliran-ai-huub/products/mind-map-pin-card-designer/"
    },
    {
        name: "Deep Script Analyst - $4",
        description: "An advanced structural and narrative analytics AI designed for professional screenwriters, script doctors, and script supervisors. It deconstructs feature-length or episodic screenplays to analyze pacing, thematic cohesion, and character arc metrics without modifying the writer's creative voice.",
        link: "https://whop.com/joined/traliran-ai-huub/products/deep-script-analyst/"
    },
    {
        name: "AI Knowledge Auditor - $6",
        description: "An advanced educational AI designed to battle information hoarding. Instead of just organizing notes, it audits the user's actual understanding of their saved materials through adaptive, Socratic-style testing and conceptual stress-tests.",
        link: "https://whop.com/joined/traliran-ai-huub/products/ai-knowledge-auditor/"
    },
    {
        name: "fact only ai - $4",
        description: "Fact-Only AI: Never hallucinates. Only verified facts, or an honest: I don’t know. No guesswork, no fiction. Truth you can trust.",
        link: "https://whop.com/joined/traliran-ai-huub/products/fact-only-ai/"
    },
    {
        name: "BrainSpark AI - $5",
        description: "BrainSpark AI: Your interactive brainstorming partner. Asks deep questions, sorts ideas by originality & feasibility, and delivers structure from chaos—even with zero input.",
        link: "https://whop.com/joined/traliran-ai-huub/products/brainspark-ai-48/"
    },
    {
        name: "LearnMate AI - $5",
        description: "LearnMate AI: a tutor that first tests your level, then builds a custom learning plan and guides you through it with interactive lessons, quizzes, and real-world examples—adapting as you progress.",
        link: "https://whop.com/joined/traliran-ai-huub/products/learnmate-ai/"
    },
    {
        name: "ResumeVerity AI - $5",
        description: "ResumeVerity AI compares a candidate’s resume with their interview transcript to expose lies, exaggerations, and inconsistencies. Paste two texts — get a detailed integrity report.",
        link: "https://whop.com/traliran-ai-huub/resumeverity-ai-the-candidate-honesty-detector/"
    },
    {
        name: "MindEase AI - $5",
        description: "MindEase AI is an empathetic conversational partner that listens without judgment, helps reframe negative thoughts, and offers evidence-based coping tools. Not a therapist, but a supportive ear.",
        link: "https://whop.com/traliran-ai-huub/mindease-ai-your-compassionate-conversational-companion/"
    },
    {
        name: "HireMap AI - $5",
        description: "HireMap AI gives expert hiring advice and builds a personalized, interactive recruitment action map on demand. Step‑by‑step guidance from job description to signed contract.",
        link: "https://whop.com/traliran-ai-huub/hiremap-ai-the-recruitment-strategist-interactive-action-planner/"
    },
    {
        name: "MarketViz AI  - $5",
        description: "MarketViz AI gives high‑level marketing advice and instantly generates clean text‑based charts right in the chat. Strategy, analysis, and visual data – all in one place.",
        link: "https://whop.com/traliran-ai-huub/marketviz-ai-the-marketing-strategist-with-built-in-data-visualization/"
    }
];

let sessions = [];
let currentSessionId = null;
let selectedMultiModels = [];
let currentAbortController = null;
let currentProvider = resolveProviderName(STORAGE.getItem('gem_provider') || 'groq');
let currentModel = '';

const apiKeyValue = document.getElementById('apiKeyValue');
const apiEndpoint = document.getElementById('apiEndpoint');
const apiKeyContainer = document.getElementById('apiKeyContainer');
const endpointContainer = document.getElementById('endpointContainer');
const modelPickerBtn = document.getElementById('modelPickerBtn');
const modelPickerLabel = document.getElementById('modelPickerLabel');
const multiModelSearch = document.getElementById('multiModelSearch');
const refreshModelsBtn = document.getElementById('refreshModelsBtn');
const botNameInput = document.getElementById('botName');
const botPromptInput = document.getElementById('botPrompt');
const personalInfoInput = document.getElementById('personalInfo');
const summarizeChatBtn = document.getElementById('summarizeChatBtn');
const tempInput = document.getElementById('botTemperature');
const tempValue = document.getElementById('tempValue');
const topPInput = document.getElementById('botTopP');
const topPValue = document.getElementById('topPValue');
const tokensInput = document.getElementById('botMaxTokens');

// Maximum tokens per response (2048 when the field is empty or invalid).
function getMaxTokens() {
    const parsed = parseInt(tokensInput.value, 10);
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
    return 2048;
}
// Single pure-black dark theme is applied via styles.css. No theme presets.
const helpModal = document.getElementById('helpModal');
const openHelpBtn = document.getElementById('openHelpBtn');
const closeHelpModal = document.getElementById('closeHelpModal');
const closeHelpModalBtn = document.getElementById('closeHelpModalBtn');
const startIntroBtn = document.getElementById('startIntroBtn');
const storeModal = document.getElementById('storeModal');
const openStoreBtn = document.getElementById('openStoreBtn');
const closeStoreModal = document.getElementById('closeStoreModal');
const paidBotsContainer = document.getElementById('paidBotsContainer');
const openMultiModelBtn = document.getElementById('openMultiModelBtn');
const multiModelModal = document.getElementById('multiModelModal');
const closeMultiModelModal = document.getElementById('closeMultiModelModal');
const multiModelList = document.getElementById('multiModelList');
const saveMultiModelsBtn = document.getElementById('saveMultiModels');
const clearMultiModelsBtn = document.getElementById('clearMultiModels');
const multiModelBadge = document.getElementById('multiModelBadge');
const openGroupChatBtn = document.getElementById('openGroupChatBtn');
const groupChatModal = document.getElementById('groupChatModal');
const closeGroupChatModal = document.getElementById('closeGroupChatModal');
const groupIdeaInput = document.getElementById('groupIdeaInput');
const startGroupDebateBtn = document.getElementById('startGroupDebateBtn');
const toggleSandboxBtn = document.getElementById('toggleSandboxBtn');
const sandboxColumn = document.getElementById('sandboxColumn');
const closeSandboxBtn = document.getElementById('closeSandboxBtn');
const tabEditor = document.getElementById('tabEditor');
const tabPreview = document.getElementById('tabPreview');
const sandboxEditorContainer = document.getElementById('sandboxEditorContainer');
const sandboxPreviewContainer = document.getElementById('sandboxPreviewContainer');
const sandboxCode = document.getElementById('sandboxCode');
const sandboxIframe = document.getElementById('sandboxIframe');
const runCodeBtn = document.getElementById('runCodeBtn');
const chatWindow = document.getElementById('chatWindow');
const welcomeMessage = document.getElementById('welcomeMessage');
const userInput = document.getElementById('userInput');
const sendBtn = document.getElementById('sendBtn');
const stopBtn = document.getElementById('stopBtn');
const chatsList = document.getElementById('chatsList');
const newChatBtn = document.getElementById('newChatBtn');
const attachmentInput = document.getElementById('attachmentInput');
const cameraInput = document.getElementById('cameraInput');
const usageInfo = document.getElementById('usageInfo');
const streamingStatus = document.getElementById('streamingStatus');
const sidebar = document.getElementById('sidebar');
const toggleSidebarBtn = document.getElementById('toggleSidebar');
const closeSidebarBtn = document.getElementById('closeSidebar');

const sidebarOverlay = document.getElementById('sidebarOverlay');
const chatsPanel = document.getElementById('chatsPanel');
const toggleChatsBtn = document.getElementById('toggleChats');
const chatsOverlay = document.getElementById('chatsOverlay');
const exportJsonBtn = document.getElementById('exportJson');
const importJsonInput = document.getElementById('importJson');
const activeStatusText = document.getElementById('activeStatusText');

const openMcpBtn = document.getElementById('openMcpBtn');
const mcpModal = document.getElementById('mcpModal');
const closeMcpModal = document.getElementById('closeMcpModal');
const mcpNameInput = document.getElementById('mcpName');
const mcpUrlInput = document.getElementById('mcpUrl');
const mcpAuthInput = document.getElementById('mcpAuth');
const mcpAddBtn = document.getElementById('mcpAddBtn');
const mcpList = document.getElementById('mcpList');
const mcpBadge = document.getElementById('mcpBadge');
const mcpBadgeText = document.getElementById('mcpBadgeText');
const mcpScriptMode = document.getElementById('mcpScriptMode');

function countAssistantMessages() {
    const session = sessions.find(s => s.id === currentSessionId);
    if (!session) return 0;
    return session.messages.filter(m => m.role === 'assistant').length;
}

function updateSummarizeButtonVisibility() {
    const count = countAssistantMessages();
    summarizeChatBtn.classList.toggle('hidden', count < 2);
}

summarizeChatBtn.addEventListener('click', async () => {
    const session = sessions.find(s => s.id === currentSessionId);
    if (!session) return;
    
    if (countAssistantMessages() < 2) {
        notifyWarning('Need at least 2 AI responses to summarize.');
        return;
    }
    
    const providerName = currentProvider;
    const hasKey = providerRequiresKey(providerName);
    const apiKey = apiKeyValue.value.trim();
    const endpoint = apiEndpoint.value.trim();
    const topP = parseFloat(topPInput.value);
    
    if (hasKey && !apiKey) {
        notifyWarning('Please enter your API key!');
        openSidebarUniversal();
        return;
    }
    
    const modelId = currentModel;
    if (!modelId) {
        notifyWarning('Please select an AI model!');
        openSidebarUniversal();
        return;
    }
    
    const conversationMessages = session.messages
        .filter(m => m.role === 'user' || m.role === 'assistant')
        .map(m => ({
            role: m.role,
            content: normalizeContentToText(m.content)
        }));
    
    const summarizationPrompt = {
        role: 'system',
        content: 'You are a conversation summarizer. Create a concise but comprehensive summary of this conversation. Focus on: 1) Key topics discussed, 2) Important decisions or conclusions, 3) User preferences and goals revealed. Format as structured text suitable for a "Personal AI" context field.'
    };
    
    const messagesToSend = [summarizationPrompt, ...conversationMessages];
    
    summarizeChatBtn.disabled = true;
    summarizeChatBtn.innerHTML = '<span class="hidden sm:inline">Summarizing...</span>';
    
    const abortController = new AbortController();
    const timeoutId = setTimeout(() => abortController.abort(), 60000);
    
    try {
        const payload = {
            model: modelId,
            messages: messagesToSend,
            temperature: 0.3,
            top_p: topP,
            max_tokens: 500
        };
        
        const { content: summary } = await fetchStreamingCompletion(endpoint, apiKey, hasKey, payload, providerName, abortController.signal, () => {});
        
        if (summary) {
            const currentInfo = personalInfoInput.value.trim();
            const newInfo = currentInfo
                ? `${currentInfo}\n\n--- Conversation Summary ---\n${summary}`
                : `--- Conversation Summary ---\n${summary}`;
            
            personalInfoInput.value = newInfo;
            STORAGE.setItem('gem_personal_info', newInfo);
            
            summarizeChatBtn.innerHTML = '<span class="hidden sm:inline">Done!</span>';
            setTimeout(() => {
                summarizeChatBtn.innerHTML = '<span class="hidden sm:inline">Summarize</span>';
            }, 2000);
        } else {
            summarizeChatBtn.innerHTML = '<span class="hidden sm:inline">Summarize</span>';
        }
    } catch (error) {
        console.error('Summarization error:', error);
        const message = error.name === 'AbortError' ? 'Request timed out after 60s' : error.message;
        notifyError('Failed to summarize conversation: ' + message);
        summarizeChatBtn.innerHTML = '<span class="hidden sm:inline">Summarize</span>';
    } finally {
        clearTimeout(timeoutId);
        summarizeChatBtn.disabled = false;
    }
});

function safeEncode(str) {
    if (!str) return '';
    return encodeURIComponent(str).replace(/'/g, '%27');
}

function buildMediaHtmlFromContent(content) {
    content = unwrapMessageContent(content);
    if (!Array.isArray(content)) return '';

    return content.map(part => {
        if (typeof part === 'string' || !part) return '';

        const imageUrl = typeof part.image_url === 'string' ? part.image_url : part.image_url?.url;
        const videoUrl = typeof part.video_url === 'string' ? part.video_url : part.video_url?.url;
        const source = imageUrl || videoUrl || part.url || part.src || '';
        if (!source) return '';

        if (part.type === 'image_url' || part.type === 'image' || part.type === 'input_image') {
            return `<div class="media-block my-3"><img src="${escapeHtml(source)}" alt="Generated image" class="rounded-2xl border border-gray-700 max-w-full h-auto shadow-lg"></div>`;
        }

        if (part.type === 'video_url' || part.type === 'video' || part.type === 'input_video') {
            return `<div class="media-block my-3"><video controls preload="metadata" class="rounded-2xl border border-gray-700 max-w-full bg-black shadow-lg"><source src="${escapeHtml(source)}"></video></div>`;
        }

        return '';
    }).filter(Boolean).join('');
}

function renderPaidStoreBots() {
    paidBotsContainer.innerHTML = '';
    PAID_ASSISTANTS_CONFIG.forEach(bot => {
        const botCard = document.createElement('div');
        botCard.className = 'bg-gray-950 border border-gray-800 rounded-2xl p-4 flex flex-col justify-between h-36 relative overflow-hidden group';
        botCard.innerHTML = `
            <div>
                <h4 class="font-bold text-amber-400 text-sm">${bot.name}</h4>
                <p class="text-xs text-gray-400 mt-1.5 line-clamp-2">${bot.description}</p>
            </div>
            <div class="flex justify-end mt-2">
                <a href="${bot.link}" target="_blank" class="bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold px-4 py-1.5 rounded-2xl transition text-center min-w-[70px]">Buy</a>
            </div>
        `;
        paidBotsContainer.appendChild(botCard);
    });
}

window.installFreeAssistant = function(name, promptText) {
    botNameInput.value = name;
    botPromptInput.value = promptText;
    saveApiSettings();
    storeModal.classList.add('hidden');
    createNewSession();
    notifySuccess(`Assistant Profile "${name}" is now online!`);
};

openStoreBtn.addEventListener('click', () => {
    renderPaidStoreBots();
    storeModal.classList.remove('hidden');
});
closeStoreModal.addEventListener('click', () => { storeModal.classList.add('hidden'); });

if (openMcpBtn) openMcpBtn.addEventListener('click', () => {
    MCP_MANAGER.load();
    if (mcpScriptMode) mcpScriptMode.checked = MCP_MANAGER.scriptModeEnabled();
    renderMcpList();
    mcpModal.classList.remove('hidden');
});
if (closeMcpModal) closeMcpModal.addEventListener('click', () => mcpModal.classList.add('hidden'));
if (mcpScriptMode) mcpScriptMode.addEventListener('change', () => {
    MCP_MANAGER.setScriptMode(mcpScriptMode.checked);
});

function renderMcpList() {
    mcpList.innerHTML = '';
    const servers = MCP_MANAGER.connectedServers();
    if (servers.length === 0) {
        mcpList.innerHTML = '<p class="text-xs text-gray-500">No MCP servers configured. Add one above to expose its tools to the AI.</p>';
        return;
    }
    servers.forEach(s => {
        const card = document.createElement('div');
        card.className = 'bg-gray-950 border border-gray-800 rounded-2xl p-3 flex flex-col gap-2';
        const status = s.connected
            ? `<span class="text-emerald-400">● connected (${s.tools.length} tools)</span>`
            : `<span class="text-rose-400">● disconnected</span>`;
        const toolsHtml = (s.connected && s.tools.length)
            ? s.tools.map(t => `<li class="text-[10px] text-fuchsia-300 font-mono truncate">[tool] ${escapeHtml(t.name)}</li>`).join('')
            : '';
        card.innerHTML = `
            <div class="flex items-center justify-between gap-2">
                <div class="min-w-0">
                    <div class="text-sm font-bold text-fuchsia-300 truncate">${escapeHtml(s.name)}</div>
                    <div class="text-[10px] text-gray-500 font-mono truncate">${escapeHtml(s.url)}</div>
                </div>
                <div class="flex gap-1 shrink-0">
                    <button data-id="${s.id}" class="mcp-reconnect bg-gray-800 hover:bg-gray-700 text-xs px-2 py-1 rounded-xl cursor-pointer" title="Reconnect">Reconnect</button>
                    <button data-id="${s.id}" class="mcp-remove bg-rose-800 hover:bg-rose-700 text-xs px-2 py-1 rounded-xl cursor-pointer" title="Remove">Remove</button>
                </div>
            </div>
            <div class="text-[10px]">${status}</div>
            <ul class="flex flex-col gap-0.5">${toolsHtml}</ul>
        `;
        mcpList.appendChild(card);
    });

    mcpList.querySelectorAll('.mcp-remove').forEach(b => b.addEventListener('click', async () => {
        const target = MCP_MANAGER.servers.find(x => x.id === b.dataset.id);
        const confirmed = await showAppConfirm(`Remove MCP server "${target?.name || ''}"?`, {
            title: 'Remove MCP server',
            confirmText: 'Remove',
            danger: true
        });
        if (confirmed) {
            await MCP_MANAGER.remove(b.dataset.id);
            renderMcpList();
            updateMcpBadge();
        }
    }));
    mcpList.querySelectorAll('.mcp-reconnect').forEach(b => b.addEventListener('click', async () => {
        b.textContent = '…';
        try { await MCP_MANAGER.connectOne(b.dataset.id); }
        catch (e) { notifyError('Connect failed: ' + e.message); }
        renderMcpList();
        updateMcpBadge();
    }));
}

mcpAddBtn.addEventListener('click', async () => {
    const name = mcpNameInput.value.trim();
    const url = mcpUrlInput.value.trim();
    if (!name || !url) { notifyWarning('Please enter a server name and URL.'); return; }
    mcpAddBtn.disabled = true;
    mcpAddBtn.textContent = 'Connecting…';
    try {
        const entry = MCP_MANAGER.add({ name, url, authHeader: mcpAuthInput.value });
        await MCP_MANAGER.connectOne(entry.id);
        mcpNameInput.value = ''; mcpUrlInput.value = ''; mcpAuthInput.value = '';
        renderMcpList();
        updateMcpBadge();
    } catch (e) {
        notifyError('Failed to connect MCP server: ' + e.message);
    } finally {
        mcpAddBtn.disabled = false;
        mcpAddBtn.textContent = 'Add & Connect';
    }
});

function updateMcpBadge() {
    const count = MCP_MANAGER.toolCount();
    const servers = MCP_MANAGER.connectedCount();
    if (count > 0) {
        mcpBadgeText.textContent = `${count} MCP tool${count > 1 ? 's' : ''} ready from ${servers} server${servers > 1 ? 's' : ''}`;
        mcpBadge.classList.remove('hidden');
        mcpBadge.classList.add('flex');
    } else {
        mcpBadge.classList.add('hidden');
        mcpBadge.classList.remove('flex');
    }
}

function loadApiSettings() {
    const storedProvider = STORAGE.getItem('gem_provider') || 'groq';
    const provider = resolveProviderName(storedProvider);
    // Migrate a legacy provider alias (e.g. IDE's "anthropic" -> "claude").
    if (provider !== storedProvider) {
        if (!STORAGE.getItem(`gem_key_${provider}`) && STORAGE.getItem(`gem_key_${storedProvider}`)) {
            STORAGE.setItem(`gem_key_${provider}`, STORAGE.getItem(`gem_key_${storedProvider}`));
        }
        STORAGE.setItem('gem_provider', provider);
    }
    currentProvider = provider;
    handleProviderChange(provider);

    apiKeyValue.value = STORAGE.getItem(`gem_key_${provider}`) || '';
    apiEndpoint.value = STORAGE.getItem(`gem_endpoint_${provider}`) || getProviderDescriptor(provider).url;
    botNameInput.value = STORAGE.getItem('gem_bot_name') || 'System AI';
    botPromptInput.value = STORAGE.getItem('gem_system_prompt') || '';
    personalInfoInput.value = STORAGE.getItem('gem_personal_info') || '';

    const savedTemp = STORAGE.getItem('gem_temp') || '0.7';
    tempInput.value = savedTemp; tempValue.textContent = savedTemp;

    const savedTopP = STORAGE.getItem('gem_topp') || '1.0';
    topPInput.value = savedTopP; topPValue.textContent = savedTopP;

    const savedTokens = STORAGE.getItem('gem_tokens') || '2048';
    tokensInput.value = savedTokens;

    fetchActiveModels();
    updateWelcomeModelInfo();
}

function saveApiSettings() {
    const provider = currentProvider;
    STORAGE.setItem('gem_provider', provider);
    STORAGE.setItem(`gem_key_${provider}`, apiKeyValue.value.trim());
    STORAGE.setItem(`gem_endpoint_${provider}`, apiEndpoint.value.trim());
    STORAGE.setItem('gem_bot_name', botNameInput.value.trim());
    STORAGE.setItem('gem_system_prompt', botPromptInput.value.trim());
    STORAGE.setItem('gem_personal_info', personalInfoInput.value.trim());
    STORAGE.setItem('gem_temp', tempInput.value);
    STORAGE.setItem('gem_topp', topPInput.value);
    STORAGE.setItem('gem_tokens', tokensInput.value);
    updateStatusCard();
    SYNC_MANAGER.pushToCloud('hub_settings');
    SYNC_MANAGER.pushToCloud('hub_personal');
}

let apiSettingsSaveTimer = null;
function scheduleApiSettingsSave() {
    clearTimeout(apiSettingsSaveTimer);
    apiSettingsSaveTimer = setTimeout(saveApiSettings, 400);
}

// Single fixed pure-black theme. No theme switching.
// Shows the currently selected provider and model in the empty chat state.
function updateWelcomeModelInfo() {
    const badgeText = document.getElementById('activeModelBadgeText');
    if (!badgeText) return;
    const provider = getProviderLabel(currentProvider);
    let model = 'no model selected';
    if (selectedMultiModels.length > 0) {
        model = selectedMultiModels.length + ' models (multi-model mode)';
    } else if (currentModel) {
        model = currentModel;
    }
    badgeText.textContent = provider + ' / ' + model;
}

function updateModelPickerLabel() {
    if (!modelPickerLabel) return;
    const provider = getProviderLabel(currentProvider);
    const model = selectedMultiModels.length > 0
        ? `${selectedMultiModels.length} models`
        : (currentModel || 'Select model');
    modelPickerLabel.textContent = provider + ' & ' + model;
    if (modelPickerBtn) {
        modelPickerBtn.title = `${provider} & ${model}`;
    }
}

function handleProviderChange(provider) {
    const name = resolveProviderName(provider);
    currentProvider = name;
    const details = getProviderDescriptor(name);
    if (details.hasKey) {
        apiKeyContainer.classList.remove('hidden');
        endpointContainer.classList.add('hidden');
    } else {
        apiKeyContainer.classList.add('hidden');
        endpointContainer.classList.remove('hidden');
    }
    apiEndpoint.value = STORAGE.getItem(`gem_endpoint_${name}`) || details.url;
    apiKeyValue.value = STORAGE.getItem(`gem_key_${name}`) || '';
    currentModel = '';
    selectedMultiModels = [];
    updateModelPickerLabel();
    updateMultiModelUI();
}

function getProviderConfig(providerName) {
    const name = resolveProviderName(providerName);
    const details = getProviderDescriptor(name);
    return {
        providerName: name,
        endpoint: STORAGE.getItem(`gem_endpoint_${name}`) || details.url,
        apiKey: STORAGE.getItem(`gem_key_${name}`) || '',
        hasKey: details.hasKey,
        type: details.type
    };
}

async function fetchProviderModels(providerName) {
    const cfg = getProviderConfig(providerName);
    if (cfg.hasKey && !cfg.apiKey) return [];
    return fetchModelList(cfg.endpoint, cfg.apiKey, cfg.hasKey, cfg.providerName);
}

async function populateMultiModelList() {
    multiModelList.innerHTML = '<p class="text-xs text-gray-500 animate-pulse">Fetching models across providers...</p>';

    let totalModels = 0;
    const sections = [];

    for (const providerName of Object.keys(PROVIDERS)) {
        const cfg = getProviderConfig(providerName);

        const section = document.createElement('div');
        section.className = 'mb-2';
        section.dataset.multiSection = 'true';
        section.dataset.provider = (providerName + ' ' + getProviderLabel(providerName)).toLowerCase();
        const header = document.createElement('div');
        header.className = 'text-[11px] font-bold text-indigo-300 uppercase tracking-wider mb-1 flex items-center justify-between';
        header.innerHTML = `<span>${getProviderLabel(providerName)}</span><span class="text-gray-600 font-mono normal-case text-[10px] truncate ml-2">${cfg.endpoint}</span>`;
        section.appendChild(header);

        let models = [];
        try {
            models = await fetchProviderModels(providerName);
        } catch (e) {
            const errNote = document.createElement('p');
            errNote.className = 'text-[11px] text-rose-400/70';
            errNote.textContent = 'Failed to fetch models: ' + e.message;
            section.appendChild(errNote);
            sections.push(section);
            continue;
        }

        if (cfg.hasKey && !cfg.apiKey) {
            const note = document.createElement('p');
            note.className = 'text-[11px] text-gray-500';
            note.textContent = 'No API key configured for this provider.';
            section.appendChild(note);
            sections.push(section);
            continue;
        }

        if (models.length === 0) {
            const note = document.createElement('p');
            note.className = 'text-[11px] text-gray-500';
            note.textContent = 'No models found.';
            section.appendChild(note);
            sections.push(section);
            continue;
        }

        totalModels += models.length;
        models.forEach(modelId => {
            const item = document.createElement('label');
            item.className = 'flex items-center gap-2 p-1.5 hover:bg-gray-900 rounded text-xs text-gray-300 cursor-pointer';
            item.dataset.multiItem = 'true';
            item.dataset.search = modelId.toLowerCase();

            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.className = 'accent-indigo-500';
            checkbox.dataset.provider = providerName;
            checkbox.dataset.model = modelId;
            checkbox.checked = selectedMultiModels.some(s => s.provider === providerName && s.model === modelId);

            const span = document.createElement('span');
            span.textContent = modelId;
            span.className = 'truncate';

            const badge = document.createElement('span');
            badge.className = 'ml-auto shrink-0 text-[10px] text-gray-600 font-mono';
            badge.textContent = providerName;

            item.appendChild(checkbox);
            item.appendChild(span);
            item.appendChild(badge);
            section.appendChild(item);
        });

        sections.push(section);
    }

    multiModelList.innerHTML = '';
    sections.forEach(sec => multiModelList.appendChild(sec));

    if (totalModels === 0) {
        multiModelList.innerHTML = '<p class="text-xs text-gray-500">No models available. Configure API keys (or local endpoints) for the providers you want to compare.</p>';
    } else {
        filterMultiModelList();
    }
}

function filterMultiModelList() {
    if (!multiModelSearch) return;
    const query = multiModelSearch.value.trim().toLowerCase();
    multiModelList.querySelectorAll('[data-multi-section]').forEach(section => {
        const provider = (section.dataset.provider || '').toLowerCase();
        const providerMatch = !query || provider.includes(query);
        const items = section.querySelectorAll('[data-multi-item]');
        let visible = 0;
        items.forEach(item => {
            const match = providerMatch || !query || (item.dataset.search || '').includes(query);
            item.classList.toggle('hidden', !match);
            if (match) visible += 1;
        });
        section.classList.toggle('hidden', Boolean(query) && !providerMatch && visible === 0);
    });
}

openMultiModelBtn.addEventListener('click', () => {
    multiModelModal.classList.remove('hidden');
    multiModelSearch.value = '';
    populateMultiModelList();
});

closeMultiModelModal.addEventListener('click', () => multiModelModal.classList.add('hidden'));
clearMultiModelsBtn.addEventListener('click', () => {
    selectedMultiModels = [];
    updateMultiModelUI();
    multiModelModal.classList.add('hidden');
});

saveMultiModelsBtn.addEventListener('click', () => {
    const checkboxes = multiModelList.querySelectorAll('input[type="checkbox"]:checked');
    selectedMultiModels = Array.from(checkboxes).map(cb => ({ provider: cb.dataset.provider, model: cb.dataset.model }));
    updateMultiModelUI();
    multiModelModal.classList.add('hidden');
});

function updateMultiModelUI() {
    if (selectedMultiModels.length > 0) {
        const providerCount = new Set(selectedMultiModels.map(s => s.provider)).size;
        multiModelBadge.textContent = providerCount > 1
            ? `Cross-Provider Compare: ${selectedMultiModels.length} models (${providerCount} providers)`
            : `Parallel Mode Active: ${selectedMultiModels.length} models`;
        multiModelBadge.classList.remove('hidden');
    } else {
        multiModelBadge.classList.add('hidden');
    }
    updateModelPickerLabel();
    updateStatusCard();
}

function loadSessions() {
    const saved = STORAGE.getItem('gem_sessions');
    if (saved) {
        try { sessions = JSON.parse(saved); } catch (e) { sessions = []; }
    }
    if (sessions.length === 0) {
        createNewSession();
    } else {
        currentSessionId = sessions[0].id;
        renderSessionsList();
        loadActiveSessionChat();
    }
}

function saveSessionsToStorage() {
    STORAGE.setItem('gem_sessions', JSON.stringify(sessions));
    SYNC_MANAGER.pushToCloud('hub_sessions');
}

function createNewSession() {
    const id = 'session_' + Date.now();
    const newSession = {
        id,
        name: `Chat #${sessions.length + 1}`,
        messages: [],
        systemPrompt: botPromptInput.value.trim(),
        botName: botNameInput.value.trim() || 'Default AI'
    };
    sessions.unshift(newSession);
    currentSessionId = id;
    saveSessionsToStorage();
    renderSessionsList();
    loadActiveSessionChat();
    closeSidebarUniversal();
}

function selectSession(id) {
    currentSessionId = id;
    loadActiveSessionChat();
    renderSessionsList();
    chatsPanel.classList.add('-translate-x-full');
    chatsOverlay.classList.add('hidden');
    updateSummarizeButtonVisibility();
}

function deleteSession(id, event) {
    event.stopPropagation();
    sessions = sessions.filter(s => s.id !== id);
    if (sessions.length === 0) {
        createNewSession();
    } else {
        if (currentSessionId === id) currentSessionId = sessions[0].id;
        saveSessionsToStorage();
        renderSessionsList();
        loadActiveSessionChat();
    }
}

function renameSession(id, newName) {
    const session = sessions.find(s => s.id === id);
    if (session) {
        session.name = newName;
        saveSessionsToStorage();
        renderSessionsList();
    }
}

function renderSessionsList() {
    chatsList.innerHTML = '';
    sessions.forEach(session => {
        const isActive = session.id === currentSessionId;
        const itemDiv = document.createElement('div');
        itemDiv.className = `group flex items-center justify-between p-2 rounded-2xl cursor-pointer transition ${isActive ? 'bg-emerald-600/20 border border-emerald-500/40 text-white' : 'hover:bg-gray-800 text-gray-300'}`;
        itemDiv.onclick = () => selectSession(session.id);

        const nameSpan = document.createElement('span');
        nameSpan.className = 'text-xs font-medium truncate flex-1 pr-2';
        nameSpan.textContent = session.name;

        const renameBtn = document.createElement('button');
        renameBtn.className = 'opacity-0 group-hover:opacity-100 text-gray-400 hover:text-white px-1 text-[11px] transition';
        renameBtn.textContent = 'Rename';
        renameBtn.onclick = async (e) => {
            e.stopPropagation();
            const promptName = await showAppPrompt('Enter new chat name:', session.name, {
                title: 'Rename chat',
                placeholder: 'Chat name',
                confirmText: 'Rename'
            });
            if (promptName && promptName.trim() !== '') renameSession(session.id, promptName.trim());
        };

        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'opacity-0 group-hover:opacity-100 text-rose-400 hover:text-rose-300 px-1 text-[11px] transition';
        deleteBtn.textContent = 'Delete';
        deleteBtn.onclick = (e) => deleteSession(session.id, e);

        itemDiv.appendChild(nameSpan);
        itemDiv.appendChild(renameBtn);
        itemDiv.appendChild(deleteBtn);
        chatsList.appendChild(itemDiv);
    });
}

function loadActiveSessionChat() {
    updateSummarizeButtonVisibility();
    const session = sessions.find(s => s.id === currentSessionId);
    chatWindow.innerHTML = '';
    updateWelcomeModelInfo();
    if (!session || session.messages.length === 0) {
        welcomeMessage.classList.remove('hidden');
        chatWindow.appendChild(welcomeMessage);
        updateSummarizeButtonVisibility();
        return;
    }
    welcomeMessage.classList.add('hidden');
    session.messages.forEach((msg, idx) => {
        renderMessageToDOM(msg.role, msg.content, msg.botName || session.botName, idx);
    });
    chatWindow.scrollTop = chatWindow.scrollHeight;
    updateSummarizeButtonVisibility();
}

async function fetchActiveModels(providerName) {
    const provider = resolveProviderName(providerName || currentProvider);
    const hasKey = providerRequiresKey(provider);
    const key = apiKeyValue.value.trim();
    const endpoint = apiEndpoint.value.trim() || getProviderDescriptor(provider).url;

    if (hasKey && !key) {
        currentModel = '';
        updateModelPickerLabel();
        updateWelcomeModelInfo();
        return [];
    }

    try {
        const models = await fetchModelList(endpoint, key, hasKey, provider);
        if (models.length === 0) {
            currentModel = '';
            updateModelPickerLabel();
            updateWelcomeModelInfo();
            return [];
        }

        const savedSelected = STORAGE.getItem(`gem_selected_model_${provider}`);
        currentModel = savedSelected && models.includes(savedSelected) ? savedSelected : models[0];
        STORAGE.setItem(`gem_selected_model_${provider}`, currentModel);
        updateModelPickerLabel();
        updateStatusCard();
        return models;
    } catch (err) {
        console.error(err);
        currentModel = '';
        updateModelPickerLabel();
        updateWelcomeModelInfo();
        return [];
    }
}

function buildModelPickerGroups(provider, models, loading) {
    const providerItems = Object.keys(PROVIDERS).map(key => ({
        value: key,
        label: getProviderLabel(key),
        meta: key,
        selected: key === provider
    }));
    let modelItems;
    if (loading) {
        modelItems = [{ value: '', label: 'Loading models...', disabled: true }];
    } else if (models.length === 0) {
        modelItems = [{ value: '', label: 'No models available for this provider', disabled: true }];
    } else {
        modelItems = models.map(modelId => ({
            value: modelId,
            label: modelId,
            meta: provider,
            selected: provider === currentProvider && modelId === currentModel
        }));
    }
    return [
        { key: 'provider', label: 'Providers', items: providerItems },
        { key: 'model', label: 'Models', items: modelItems }
    ];
}

async function loadPickerModels(provider) {
    try {
        return await fetchProviderModels(provider);
    } catch (err) {
        console.error(err);
        return [];
    }
}

function openModelPicker() {
    showAppPicker({
        title: 'Provider & Model',
        message: 'Search and choose a provider, then select its model.',
        searchPlaceholder: 'Search providers or models...',
        groups: buildModelPickerGroups(currentProvider, [], true),
        value: currentModel,
        onReady: async function (picker) {
            const requested = currentProvider;
            const models = await loadPickerModels(requested);
            if (requested !== currentProvider) return;
            picker.update(buildModelPickerGroups(currentProvider, models, false));
        },
        onSelect: function (item, picker) {
            if (item.group === 'provider') {
                if (item.value !== currentProvider) {
                    const requested = resolveProviderName(item.value);
                    handleProviderChange(requested);
                    saveApiSettings();
                    picker.update(buildModelPickerGroups(currentProvider, [], true));
                    loadPickerModels(requested).then(function (models) {
                        if (requested !== currentProvider) return;
                        if (models.length > 0) {
                            const saved = STORAGE.getItem(`gem_selected_model_${requested}`);
                            currentModel = saved && models.includes(saved) ? saved : models[0];
                            STORAGE.setItem(`gem_selected_model_${requested}`, currentModel);
                            updateModelPickerLabel();
                            updateStatusCard();
                        }
                        picker.update(buildModelPickerGroups(currentProvider, models, false));
                    });
                }
                return false;
            }
            if (item.group === 'model' && item.value) {
                currentModel = item.value;
                STORAGE.setItem(`gem_selected_model_${currentProvider}`, currentModel);
                selectedMultiModels = [];
                updateMultiModelUI();
                updateStatusCard();
            }
            return true;
        }
    });
}

function copyTextToClipboard(text, successMessage = 'Copied to clipboard!') {
    const textPlain = document.createElement('textarea');
    textPlain.value = text;
    textPlain.style.position = 'fixed';
    document.body.appendChild(textPlain);
    textPlain.focus();
    textPlain.select();
    try {
        document.execCommand('copy');
        notifySuccess(successMessage);
    } catch (err) {
        console.error(err);
    }
    document.body.removeChild(textPlain);
}

function runSandboxCode() {
    const code = sandboxCode.value;
    // Primary path: srcdoc keeps the code inside the sandboxed
    // (opaque-origin) iframe. document.write via contentDocument is
    // blocked once the sandbox attribute (without allow-same-origin)
    // is present, so it is only a fallback for ancient browsers
    // without srcdoc support.
    sandboxIframe.setAttribute('srcdoc', code);
    try {
        const probe = sandboxIframe.contentDocument || sandboxIframe.contentWindow.document;
        // If we can still reach the document, srcdoc is unsupported by
        // this browser — fall back to direct write. Under a working
        // sandbox the access above throws and we land in catch{}.
        if (probe && typeof probe.write === 'function' && !('srcdoc' in sandboxIframe)) {
            probe.open();
            probe.write(code);
            probe.close();
        }
    } catch (e) {
        /* sandboxed opaque origin — srcdoc path already handled it */
    }
}

tabEditor.addEventListener('click', () => {
    tabEditor.classList.add('border-emerald-500', 'text-gray-200');
    tabEditor.classList.remove('border-transparent', 'text-gray-400');
    tabPreview.classList.add('border-transparent', 'text-gray-400');
    tabPreview.classList.remove('border-emerald-500', 'text-gray-200');
    sandboxEditorContainer.classList.remove('hidden');
    sandboxPreviewContainer.classList.add('hidden');
});

tabPreview.addEventListener('click', () => {
    tabPreview.classList.add('border-emerald-500', 'text-gray-200');
    tabPreview.classList.remove('border-transparent', 'text-gray-400');
    tabEditor.classList.add('border-transparent', 'text-gray-400');
    tabEditor.classList.remove('border-emerald-500', 'text-gray-200');
    sandboxPreviewContainer.classList.remove('hidden');
    sandboxEditorContainer.classList.add('hidden');
    runSandboxCode();
});

runCodeBtn.addEventListener('click', () => tabPreview.click());
toggleSandboxBtn.addEventListener('click', () => sandboxColumn.classList.toggle('hidden'));
closeSandboxBtn.addEventListener('click', () => sandboxColumn.classList.add('hidden'));

const expandHeaderBtn = document.getElementById('expandHeaderBtn');
const collapsedButtons = document.getElementById('collapsedButtons');

if (expandHeaderBtn && collapsedButtons) {
    expandHeaderBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        collapsedButtons.classList.toggle('hidden');
        collapsedButtons.classList.toggle('flex');
    });

    document.addEventListener('click', () => {
        collapsedButtons.classList.add('hidden');
        collapsedButtons.classList.remove('flex');
    });

    collapsedButtons.addEventListener('click', () => {
        collapsedButtons.classList.add('hidden');
        collapsedButtons.classList.remove('flex');
    });
}

window.sendToSandbox = function(encodedCode) {
    sandboxCode.value = decodeURIComponent(encodedCode);
    sandboxColumn.classList.remove('hidden');
    tabPreview.click();
};

let currentIntroStep = 0;
const introSteps = [
    { element: 'step-provider', text: '1. Select your AI provider here: cloud-based Groq, Gemini, OpenAI, OpenRouter, or a local instance running on your PC via Ollama.' },
    { element: 'step-key', text: "2. Paste the API token for the selected provider here. Remember, local Ollama setups do not require a key entry!" },
    { element: 'step-model', text: '3. The model list is populated dynamically straight from the API. Click "Refresh Model List" to force a reload.' },
    { element: 'step-prompt', text: '4. Set a system prompt (instruction) to fine-tune the persona and character of your bot companion.' }
];

function startIntro() {
    currentIntroStep = 0;
    openSidebarUniversal();
    showIntroStep();
}

async function showIntroStep() {
    if (currentIntroStep >= introSteps.length) {
        notifySuccess("Congratulations! You've completed the tour.");
        closeSidebarUniversal();
        return;
    }
    const step = introSteps[currentIntroStep];
    const el = document.getElementById(step.element);
    if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.classList.add('ring-2', 'ring-emerald-400', 'p-1', 'rounded');
        // Small delay keeps the highlight visible before the in-app dialog opens.
        await new Promise(resolve => setTimeout(resolve, 400));
        const proceed = await showAppConfirm(step.text, {
            title: `Interface guide (${currentIntroStep + 1}/${introSteps.length})`,
            confirmText: currentIntroStep === introSteps.length - 1 ? 'Finish' : 'Next',
            cancelText: 'Skip tour'
        });
        el.classList.remove('ring-2', 'ring-emerald-400', 'p-1', 'rounded');
        currentIntroStep++;
        if (!proceed) {
            closeSidebarUniversal();
            return;
        }
        showIntroStep();
    } else {
        currentIntroStep++;
        showIntroStep();
    }
}

startIntroBtn.addEventListener('click', startIntro);

function renderMessageToDOM(role, content, botName, index) {
    welcomeMessage.classList.add('hidden');
    const messageDiv = document.createElement('div');
    messageDiv.className = `msg-enter flex flex-col ${role === 'user' ? 'items-end' : 'items-start'} w-full group/msg`;

    const senderName = role === 'user' ? 'You' : botName;
    const bgClass = role === 'user' ? 'bg-emerald-600 text-white' : 'bg-gray-900 border border-gray-800 text-gray-100';

    let formattedContent = '';
    let userAttachmentElement = null;

    if (role === 'user') {
        const parsed = CHAT_ATTACHMENTS.parseUserContent(content);
        formattedContent = parsed.text ? escapeHtml(parsed.text).replace(/\n/g, '<br>') : '';
        if (parsed.attachments.length) {
            userAttachmentElement = CHAT_ATTACHMENTS.createCardsElement(parsed.attachments);
        }
    } else {
        const textValue = typeof content === 'string' ? content : normalizeContentToText(content);
        let thinkingHtml = '';
        let cleanText = textValue;

        const thinkRegex = /<think>([\s\S]*?)<\/think>/i;
        const match = textValue.match(thinkRegex);

        if (match) {
            const thinkingContent = match[1].trim();
            cleanText = textValue.replace(thinkRegex, '').trim();
            if (thinkingContent) {
                thinkingHtml = `
                    <details class="thinking-block w-full mb-3 bg-gray-950/60 border border-gray-800 rounded-lg p-2.5 transition">
                        <summary class="text-xs text-amber-400/80 font-medium select-none cursor-pointer hover:text-amber-300 flex items-center justify-between">
                            <span class="flex items-center gap-1.5">Model Thinking...</span>
                            <span class="text-[10px] text-gray-500 uppercase tracking-wider">Expand</span>
                        </summary>
                        <div class="mt-2 text-xs text-gray-400 border-t border-gray-900 pt-2 whitespace-pre-wrap leading-relaxed italic font-sans">
                            ${escapeHtml(thinkingContent)}
                        </div>
                    </details>
                `;
        }
}

        const customRenderer = new marked.Renderer();
        customRenderer.code = function(codeArg, language) {
            let codeText = (codeArg && typeof codeArg === 'object') ? codeArg.text : codeArg;
            let codeLang = (codeArg && typeof codeArg === 'object') ? codeArg.lang : language;
            codeText = codeText || '';
            codeLang = codeLang || '';
            const encodedCode = safeEncode(codeText);
            const isRunnable = ['html', 'js', 'css', 'javascript', 'svg'].includes(codeLang.toLowerCase());

            return `
                <div class="relative group/code my-4">
                    <div class="absolute right-2 top-2 z-10 flex gap-2 opacity-0 group-hover/code:opacity-100 transition-opacity">
                        <button type="button" data-copy-code="${encodedCode}" class="bg-gray-800 hover:bg-gray-700 text-gray-200 text-xs px-2 py-1 rounded-xl border border-gray-700 cursor-pointer transition">Copy</button>
                        ${isRunnable ? `<button type="button" data-sandbox-code="${encodedCode}" class="bg-emerald-600 hover:bg-emerald-500 text-white text-xs px-2 py-1 rounded-xl cursor-pointer transition">Sandbox</button>` : ''}
                    </div>
                    <div class="text-[11px] bg-gray-950/80 px-4 py-1 text-gray-400 rounded-t-lg font-mono border-t border-x border-gray-800">${escapeHtml(codeLang) || 'code'}</div>
                    <pre class="!mt-0 !rounded-t-none"><code class="language-${escapeHtml(codeLang)}">${escapeHtml(codeText)}</code></pre>
                </div>
            `;
        };

        const mediaHtml = buildMediaHtmlFromContent(content);
        formattedContent = `${thinkingHtml}<div class="md-content">${renderMarkdown(cleanText, customRenderer)}</div>${mediaHtml ? `<div class="mt-3">${mediaHtml}</div>` : ''}`;
    }

    const encodedText = safeEncode(typeof content === 'string' ? content : normalizeContentToText(content));
    const regenerateBtnHtml = (role !== 'user' && index !== undefined) ? `
        <button type="button" data-regenerate-index="${index}" class="text-[11px] text-gray-400 hover:text-emerald-400 flex items-center gap-1 cursor-pointer transition">Regenerate</button>
    ` : '';

    const copyResponseButton = role !== 'user' ? `
        <div class="flex justify-end mt-2 opacity-0 group-hover/msg:opacity-100 transition-opacity gap-3">
            <button type="button" data-copy-response="${encodedText}" class="text-[11px] text-gray-400 hover:text-emerald-400 flex items-center gap-1 cursor-pointer transition">Copy Response</button>
            ${regenerateBtnHtml}
        </div>
    ` : '';

    const bubbleHtml = (formattedContent || copyResponseButton) ? `
        <div class="msg-bubble max-w-[95%] sm:max-w-[90%] rounded-3xl px-5 py-3 text-sm shadow-md ${bgClass} overflow-hidden break-words">
            ${formattedContent}
            ${copyResponseButton}
        </div>
    ` : '';

    messageDiv.innerHTML = `
        <span class="text-xs text-gray-500 mb-1 px-1">${escapeHtml(senderName)}</span>
        ${bubbleHtml}
    `;
    if (userAttachmentElement) {
        const bubble = messageDiv.querySelector('.msg-bubble');
        messageDiv.insertBefore(userAttachmentElement, bubble || null);
    }
    chatWindow.appendChild(messageDiv);
}

// Delegated handlers for the code/response action buttons (data-* attributes
// survive HTML sanitisation, unlike inline onclick handlers).
chatWindow.addEventListener('click', (e) => {
    const target = e.target.closest('[data-copy-code],[data-sandbox-code],[data-copy-response],[data-regenerate-index]');
    if (!target) return;
    if (target.dataset.copyCode !== undefined) {
        copyTextToClipboard(decodeURIComponent(target.dataset.copyCode), 'Code copied!');
    } else if (target.dataset.sandboxCode !== undefined) {
        window.sendToSandbox(target.dataset.sandboxCode);
    } else if (target.dataset.copyResponse !== undefined) {
        copyTextToClipboard(decodeURIComponent(target.dataset.copyResponse), 'Response copied!');
    } else if (target.dataset.regenerateIndex !== undefined) {
        regenerateMessage(parseInt(target.dataset.regenerateIndex, 10));
    }
});

function buildLanguageHint(sourceText = '') {
    // Keep the prompt in English: ask the model to mirror the user language,
    // including Russian when the user writes in Russian.
    const baseHint = 'Answer in the same language as the user\'s prompt and keep the response complete, without cutting off the answer mid-sentence.';
    if (/[А-Яа-яЁё]/.test(sourceText)) {
        return `If the user prompt is in Russian, respond in Russian. ${baseHint}`;
    }
    return baseHint;
}

function estimateTokenCount(text) {
    if (!text) return 0;
    const normalized = String(text).trim();
    return Math.max(1, Math.ceil(normalized.length / 4));
}

function updateUsageIndicator({ tokens = 0, streaming = false } = {}) {
    if (!usageInfo || !streamingStatus) return;
    const wrapper = usageInfo.parentElement;
    if (tokens || streaming) {
        usageInfo.textContent = `Tokens: ${tokens}`;
        streamingStatus.textContent = streaming ? 'Streaming active' : 'Streaming inactive';
        if (wrapper) wrapper.classList.remove('hidden');
    } else {
        if (wrapper) wrapper.classList.add('hidden');
        streamingStatus.textContent = 'Streaming inactive';
    }
}

function buildPromptText(messages) {
    return messages.map(msg => {
        if (typeof msg.content === 'string') return msg.content;
        return normalizeContentToText(msg.content || '');
    }).join('\n');
}

function createAssistantStreamingPlaceholder(botName) {
    welcomeMessage.classList.add('hidden');
    const placeholder = document.createElement('div');
    placeholder.className = 'msg-enter flex flex-col items-start w-full group/msg';
    const senderName = document.createElement('span');
    senderName.className = 'text-xs text-gray-500 mb-1 px-1';
    senderName.textContent = botName;

    const bubble = document.createElement('div');
    bubble.className = 'msg-bubble max-w-[95%] sm:max-w-[90%] rounded-3xl px-5 py-3 text-sm shadow-md bg-gray-900 border border-gray-800 text-gray-100 overflow-hidden break-words';

    const contentDiv = document.createElement('div');
    contentDiv.className = 'whitespace-pre-wrap break-words text-sm';
    contentDiv.textContent = '';

    bubble.appendChild(contentDiv);
    placeholder.appendChild(senderName);
    placeholder.appendChild(bubble);
    chatWindow.appendChild(placeholder);
    chatWindow.scrollTop = chatWindow.scrollHeight;

    return { placeholder, contentDiv };
}

function updateStreamingPlaceholder(placeholderData, text) {
    if (!placeholderData?.contentDiv) return;
    placeholderData.contentDiv.textContent = text;
    chatWindow.scrollTop = chatWindow.scrollHeight;
}

function buildMcpSystemNote() {
    const servers = MCP_MANAGER.connectedServers().filter(s => s.connected && s.tools.length);
    if (!servers.length) return '';
    let note = '\n\n[Available MCP tools]\nYou have access to external tools from connected MCP servers. Use the function-calling interface to invoke them whenever they help fulfill the user request:\n';
    for (const s of servers) {
        note += `\n## Server: ${s.name}\n`;
        for (const t of s.tools) {
            note += `- ${t.name}: ${t.description || '(no description)'}\n`;
        }
    }
    note += '\nWhen you need data or an action from a tool, call the matching function. After the tool returns a result, continue reasoning and answer the user. Never fabricate tool results.';
    if (MCP_MANAGER.scriptModeEnabled()) {
        const names = MCP_MANAGER.toolFunctionNames();
        if (names.length) {
            note += '\n\n[Programmatic multi-call mode]\nIf you need several MCP calls, a loop, parallel requests, or code-side processing of results, use the run_mcp_script tool instead of individual tool calls. Inside the script, call await mcp.call("<toolName>", { ... }) with one of these exact tool names:\n';
            note += names.map(n => `- ${n}`).join('\n');
            note += '\nReturn only the aggregated result. console.log(...) output is captured and returned with the result.';
        }
    }
    return note;
}

function renderMcpToolActivity(toolName, status) {
    const div = document.createElement('div');
    div.className = 'flex flex-col items-start w-full';
    div.innerHTML = `<div class="max-w-[95%] rounded-3xl px-5 py-2 text-xs shadow-md bg-fuchsia-950/40 border border-fuchsia-800 text-fuchsia-200"><span class="font-mono">[tool] ${escapeHtml(toolName)}</span> — <span class="mcp-status">${escapeHtml(status)}</span></div>`;
    chatWindow.appendChild(div);
    chatWindow.scrollTop = chatWindow.scrollHeight;
    return div;
}

function updateMcpToolActivity(div, resultText) {
    const statusEl = div.querySelector('.mcp-status');
    if (statusEl) statusEl.textContent = 'done';
    const preview = resultText.length > 500 ? resultText.slice(0, 500) + '…' : resultText;
    const details = document.createElement('details');
    details.className = 'mt-1 text-[10px] text-fuchsia-300/80';
    details.innerHTML = `<summary class="cursor-pointer select-none">View result</summary><pre class="whitespace-pre-wrap break-words mt-1 bg-fuchsia-950/30 rounded-2xl p-2">${escapeHtml(preview)}</pre>`;
    div.querySelector('div').appendChild(details);
    chatWindow.scrollTop = chatWindow.scrollHeight;
}

function renderMcpScriptActivity(code) {
    const div = document.createElement('div');
    div.className = 'flex flex-col items-start w-full';
    div.innerHTML = `
        <details class="max-w-[95%] w-full rounded-3xl px-4 py-2 text-xs shadow-md bg-fuchsia-950/40 border border-fuchsia-800 text-fuchsia-200">
            <summary class="cursor-pointer select-none flex items-center gap-2 flex-wrap">
                <span class="font-semibold">⚡ MCP script</span>
                <span class="mcp-script-status text-[10px] px-2 py-0.5 rounded-full bg-fuchsia-900/60 text-fuchsia-200">running…</span>
            </summary>
            <div class="mt-2 space-y-2">
                <div>
                    <div class="text-[10px] uppercase tracking-wider text-fuchsia-300/70 mb-1">Script</div>
                    <pre class="whitespace-pre-wrap break-words bg-black/40 rounded-xl p-2 text-[11px] font-mono max-h-64 overflow-auto"><code>${escapeHtml(code || '')}</code></pre>
                </div>
                <div class="mcp-script-output"></div>
            </div>
        </details>`;
    chatWindow.appendChild(div);
    chatWindow.scrollTop = chatWindow.scrollHeight;
    return div;
}

function updateMcpScriptActivity(div, outcome) {
    const details = div.querySelector('details');
    const statusEl = div.querySelector('.mcp-script-status');
    const output = div.querySelector('.mcp-script-output');
    if (!details || !statusEl || !output) return;

    const calls = Number(outcome?.callsCount) || 0;
    const failed = !!outcome?.error;
    statusEl.textContent = `${failed ? 'error' : 'done'} · ${calls} call${calls === 1 ? '' : 's'}`;
    statusEl.className = `mcp-script-status text-[10px] px-2 py-0.5 rounded-full ${failed ? 'bg-rose-900/60 text-rose-200' : 'bg-emerald-900/60 text-emerald-200'}`;

    let html = '';
    if (outcome?.error) {
        html += `<div class="text-rose-300 bg-rose-950/40 border border-rose-900 rounded-xl p-2 whitespace-pre-wrap break-words">${escapeHtml(outcome.error)}</div>`;
    }
    if (outcome && outcome.result !== null && outcome.result !== undefined) {
        const resultText = typeof outcome.result === 'string' ? outcome.result : JSON.stringify(outcome.result, null, 2);
        html += `<div><div class="text-[10px] uppercase tracking-wider text-fuchsia-300/70 mb-1">Result</div><pre class="whitespace-pre-wrap break-words bg-black/40 rounded-xl p-2 text-[11px] font-mono max-h-64 overflow-auto">${escapeHtml(resultText)}</pre></div>`;
    }
    if (Array.isArray(outcome?.logs) && outcome.logs.length) {
        html += `<div><div class="text-[10px] uppercase tracking-wider text-fuchsia-300/70 mb-1">Logs</div><pre class="whitespace-pre-wrap break-words bg-black/40 rounded-xl p-2 text-[11px] font-mono max-h-48 overflow-auto">${escapeHtml(outcome.logs.join('\n'))}</pre></div>`;
    }
    output.innerHTML = html || '<div class="text-fuchsia-300/60 italic">No output.</div>';
    if (failed) details.open = true;
    chatWindow.scrollTop = chatWindow.scrollHeight;
}

async function fetchAnthropicWithTools(endpoint, apiKey, modelId, conv, tools, maxTokens, temperature, topP, signal) {
    const systemText = conv.find(m => m.role === 'system')?.content || '';
    const anthropicMessages = [];
    for (const m of conv) {
        if (m.role === 'system') continue;
        if (m.role === 'user') {
            anthropicMessages.push({ role: 'user', content: normalizeContentToText(m.content) });
        } else if (m.role === 'assistant') {
            if (m.tool_calls && m.tool_calls.length) {
                const blocks = [];
                if (m.content) blocks.push({ type: 'text', text: m.content });
                for (const tc of m.tool_calls) {
                    let input = {};
                    try { input = tc.function.arguments ? JSON.parse(tc.function.arguments) : {}; } catch (_) {}
                    blocks.push({ type: 'tool_use', id: tc.id, name: tc.function.name, input });
                }
                anthropicMessages.push({ role: 'assistant', content: blocks });
            } else {
                anthropicMessages.push({ role: 'assistant', content: m.content });
            }
        } else if (m.role === 'tool') {
            anthropicMessages.push({ role: 'user', content: [{ type: 'tool_result', tool_use_id: m.tool_call_id, content: m.content }] });
        }
    }

    const anthropicTools = tools.map(t => ({
        name: t.function.name,
        description: t.function.description,
        input_schema: t.function.parameters
    }));

    const body = {
        model: modelId,
        max_tokens: maxTokens,
        system: systemText,
        messages: anthropicMessages,
        tools: anthropicTools,
        temperature,
        top_p: topP
    };

    const headers = { 'Content-Type': 'application/json', 'x-api-key': apiKey, 'anthropic-version': '2023-06-01' };
    const response = await fetch(`${endpoint}/messages`, { method: 'POST', headers, body: JSON.stringify(body), signal });
    if (!response.ok) {
        const errJson = await response.json().catch(() => ({}));
        throw new Error(errJson.error?.message || `HTTP ${response.status}`);
    }
    const data = await response.json();
    let text = '';
    const toolCalls = [];
    for (const block of (data.content || [])) {
        if (block.type === 'text') text += block.text;
        else if (block.type === 'tool_use') {
            toolCalls.push({ id: block.id, type: 'function', function: { name: block.name, arguments: JSON.stringify(block.input || {}) } });
        }
    }
    return { content: text, toolCalls };
}

async function runAgenticSingleModel(session, modelId, providerName, endpoint, apiKey, hasKey, temperature, topP, maxTokens, signal) {
    const provider = PROVIDERS[providerName] || PROVIDERS.openai;
    const { tools } = MCP_MANAGER.buildToolSet();
    const loadingDiv = document.getElementById('apiLoading');
    if (loadingDiv) loadingDiv.remove();

    const placeholderData = createAssistantStreamingPlaceholder(session.botName);
    updateUsageIndicator({ streaming: true });

    const sysPrompt = (session.systemPrompt || '') + buildMcpSystemNote();
    const conv = [{ role: 'system', content: sysPrompt }];
    session.messages.forEach(m => conv.push({ role: m.role, content: normalizeContentForApi(m.content) }));

    let finalContent = '';
    const MAX_ITER = 8;

    for (let iter = 0; iter < MAX_ITER; iter++) {
        let result;
        if (provider.type === 'openai') {
            const payload = { model: modelId, messages: conv, temperature, top_p: topP, max_tokens: maxTokens, tools, tool_choice: 'auto' };
            const streamResult = await fetchStreamingCompletion(
                endpoint, apiKey, hasKey, payload, providerName, signal,
                delta => {
                    placeholderData.current = (placeholderData.current || '') + delta;
                    updateStreamingPlaceholder(placeholderData, placeholderData.current);
                }
            );
            result = { content: streamResult.content, toolCalls: streamResult.toolCalls };
        } else {
            result = await fetchAnthropicWithTools(endpoint, apiKey, modelId, conv, tools, maxTokens, temperature, topP, signal);
            if (result.content) {
                placeholderData.current = result.content;
                updateStreamingPlaceholder(placeholderData, result.content);
            }
        }

        if (!result.toolCalls || result.toolCalls.length === 0) {
            finalContent = result.content || '';
            break;
        }

        conv.push({ role: 'assistant', content: result.content || null, tool_calls: result.toolCalls });

        for (const tc of result.toolCalls) {
            const fnName = tc.function.name;
            let args = {};
            try { args = tc.function.arguments ? JSON.parse(tc.function.arguments) : {}; } catch (_) { args = {}; }
            let toolResult;
            if (fnName === 'run_mcp_script') {
                const scriptActivity = renderMcpScriptActivity(args.code || '');
                const scriptOutcome = await executeMcpScript(args.code || '');
                updateMcpScriptActivity(scriptActivity, scriptOutcome);
                toolResult = JSON.stringify(scriptOutcome);
            } else {
                const activityDiv = renderMcpToolActivity(fnName, 'calling…');
                try {
                    toolResult = await MCP_MANAGER.callTool(fnName, args);
                } catch (e) {
                    toolResult = 'MCP tool error: ' + e.message;
                }
                updateMcpToolActivity(activityDiv, toolResult);
            }
            conv.push({ role: 'tool', tool_call_id: tc.id, content: toolResult });
        }
    }

    placeholderData.placeholder.remove();
    if (!finalContent) finalContent = '(No response)';

    session.messages.push({ role: 'assistant', content: finalContent });
    saveSessionsToStorage();
    renderMessageToDOM('assistant', finalContent, session.botName, session.messages.length - 1);
    updateSummarizeButtonVisibility();

    const promptText = buildPromptText(conv);
    updateUsageIndicator({ tokens: estimateTokenCount(promptText), streaming: false });
}

async function triggerAiResponse(session) {
    const providerName = currentProvider;
    const hasKey = providerRequiresKey(providerName);
    const apiKey = apiKeyValue.value.trim();
    const endpoint = apiEndpoint.value.trim();
    const temperature = parseFloat(tempInput.value);
    const topP = parseFloat(topPInput.value);
    const maxTokens = getMaxTokens();

    if (selectedMultiModels.length === 0 && hasKey && !apiKey) {
        notifyWarning('Please enter your API key!');
        openSidebarUniversal();
        return;
    }

    const activeModels = selectedMultiModels.length > 0 ? selectedMultiModels : [currentModel];
    if (activeModels.length === 1 && !activeModels[0]) {
        notifyWarning('Please select an AI model!');
        openSidebarUniversal();
        return;
    }

    userInput.disabled = true;
    sendBtn.disabled = true;
    sendBtn.classList.add('hidden');
    stopBtn.classList.remove('hidden');

    currentAbortController = new AbortController();

    let messagesToSend = [];
    if (session.systemPrompt) messagesToSend.push({ role: 'system', content: session.systemPrompt });
    session.messages.forEach(msg => messagesToSend.push({ role: msg.role, content: normalizeContentForApi(msg.content) }));

    const loadingDiv = document.createElement('div');
    loadingDiv.className = 'text-xs text-gray-500 italic px-1 animate-pulse';
    loadingDiv.id = 'apiLoading';
    const modelLabels = activeModels.map(m => typeof m === 'string' ? m : `${m.model} (${m.provider})`).join(', ');
    loadingDiv.innerText = `Connecting to endpoints [${modelLabels}]...`;
    chatWindow.appendChild(loadingDiv);
    chatWindow.scrollTop = chatWindow.scrollHeight;

    try {
        if (activeModels.length === 1) {
            const modelId = activeModels[0];
            const mcpReady = MCP_MANAGER.connectedCount() > 0 && MCP_MANAGER.toolCount() > 0;
            if (mcpReady) {
                await runAgenticSingleModel(session, modelId, providerName, endpoint, apiKey, hasKey, temperature, topP, maxTokens, currentAbortController.signal);
            } else {
            const payload = {
                model: modelId,
                messages: messagesToSend,
                temperature,
                top_p: topP,
                max_tokens: maxTokens
            };

            const promptText = buildPromptText(messagesToSend);
            const placeholderData = createAssistantStreamingPlaceholder(session.botName);
            updateUsageIndicator({ streaming: true });

            const streamResult = await fetchStreamingCompletion(
                endpoint,
                apiKey,
                hasKey,
                payload,
                providerName,
                currentAbortController.signal,
                delta => {
                    placeholderData.current = (placeholderData.current || '') + delta;
                    updateStreamingPlaceholder(placeholderData, placeholderData.current);
                }
            );

            if (loadingDiv) loadingDiv.remove();

            let content = streamResult.content || '';
            const thinking = streamResult.reasoning_content || '';
            if (thinking) content = `<think>${thinking}</think>\n${content}`;

            updateUsageIndicator({ tokens: estimateTokenCount(promptText) + estimateTokenCount(content), streaming: false });

            session.messages.push({ role: 'assistant', content });
            saveSessionsToStorage();
            // Replace placeholder with final rendered rich content
            placeholderData.placeholder.remove();
            renderMessageToDOM('assistant', content, session.botName, session.messages.length - 1);
            updateSummarizeButtonVisibility();
            }
        } else {
            const requests = activeModels.map(entry => {
                const cfg = getProviderConfig(entry.provider);
                const payload = {
                    model: entry.model,
                    messages: messagesToSend,
                    temperature,
                    top_p: topP,
                    max_tokens: maxTokens
                };
                return fetchSingleCompletion(cfg.endpoint, cfg.apiKey, cfg.hasKey, payload, entry.provider, currentAbortController.signal)
                    .then(res => ({ success: true, model: entry.model, provider: entry.provider, data: res }))
                    .catch(err => {
                        if (err.name === 'AbortError') throw err;
                        return { success: false, model: entry.model, provider: entry.provider, error: err.message };
                    });
            });

            const results = await Promise.all(requests);
            if (loadingDiv) loadingDiv.remove();

            let multiMarkdown = '### Multi-Model Performance Comparison\n\n';
            results.forEach(res => {
                multiMarkdown += `#### Model: \`${res.model}\`\n##### Provider: \`${res.provider}\`\n`;
                if (res.success) {
                    const parsed = extractAssistantContent(res.data, res.provider);
                    let text = parsed.content || '';
                    const thinking = parsed.reasoning_content || '';
                    if (thinking) {
                        multiMarkdown += `<details class="mb-2"><summary class="text-amber-400 text-xs cursor-pointer">View Reasoning Log</summary><div class="p-2 bg-gray-950 text-xs italic text-gray-400 border border-gray-800 rounded-2xl mt-1">${thinking}</div></details>\n`;
                    }
                    multiMarkdown += `${text}\n\n---\n`;
                } else {
                    multiMarkdown += `Error: *API Error Encountered:* \`${res.error}\`\n\n---\n`;
                }
            });

            session.messages.push({ role: 'assistant', content: multiMarkdown });
            saveSessionsToStorage();
            renderMessageToDOM('assistant', multiMarkdown, 'Hub Comparator', session.messages.length - 1);
            updateUsageIndicator({ tokens: estimateTokenCount(buildPromptText(messagesToSend)), streaming: false });
            updateSummarizeButtonVisibility();
        }
        chatWindow.scrollTop = chatWindow.scrollHeight;
    } catch (error) {
        console.error(error);
        if (document.getElementById('apiLoading')) document.getElementById('apiLoading').remove();

        if (error.name === 'AbortError') {
            const stopDiv = document.createElement('div');
            stopDiv.className = 'text-xs text-gray-500 italic px-1';
            stopDiv.innerText = 'Generation stopped by user.';
            chatWindow.appendChild(stopDiv);
        } else {
            const errorDiv = document.createElement('div');
            errorDiv.className = 'bg-rose-950/40 border border-rose-900 text-rose-300 p-3 rounded-2xl text-xs max-w-2xl';
            errorDiv.innerText = `Execution Interrupted: ${error.message}`;
            chatWindow.appendChild(errorDiv);
        }
    } finally {
        userInput.disabled = false;
        sendBtn.disabled = false;
        sendBtn.classList.remove('hidden');
        stopBtn.classList.add('hidden');
        currentAbortController = null;
        userInput.focus();
    }
}

async function sendMessage() {
    let text = userInput.value.trim();
    if (!text && !CHAT_ATTACHMENTS.hasFiles()) return;

    let session = sessions.find(s => s.id === currentSessionId);
    if (!session) {
        createNewSession();
        session = sessions[0];
    }

    const pendingAttachments = CHAT_ATTACHMENTS.getPending();
    const fullUserContent = CHAT_ATTACHMENTS.buildUserContent(text);

    userInput.value = '';
    userInput.style.height = 'auto';
    renderMessageToDOM('user', fullUserContent, 'You', session.messages.length);
    session.messages.push({ role: 'user', content: fullUserContent });
    chatWindow.scrollTop = chatWindow.scrollHeight;

    if (session.name.startsWith('Chat #')) {
        const baseName = text || (pendingAttachments[0]?.name || 'Attachment');
        session.name = baseName.slice(0, 24) + (baseName.length > 24 ? '...' : '');
    }

    const baseSystemPrompt = botPromptInput.value.trim();
    const personalInfo = personalInfoInput.value.trim();
    const userLanguageHint = buildLanguageHint(typeof fullUserContent === 'string' ? fullUserContent : text);

    let fullSystemPrompt = baseSystemPrompt || '';
    if (personalInfo) {
        fullSystemPrompt = fullSystemPrompt
            ? `${fullSystemPrompt}\n\n[About the user]:\n${personalInfo}`
            : `[About the user]:\n${personalInfo}`;
    }
    session.systemPrompt = fullSystemPrompt
        ? `${fullSystemPrompt}\n\n${userLanguageHint}`
        : userLanguageHint;
    session.botName = botNameInput.value.trim() || 'Default AI';

    saveSessionsToStorage();
    renderSessionsList();
    CHAT_ATTACHMENTS.clear();
    await triggerAiResponse(session);
}

async function regenerateMessage(index) {
    const session = sessions.find(s => s.id === currentSessionId);
    if (!session || index < 0 || index >= session.messages.length) return;
    session.messages = session.messages.slice(0, index);
    saveSessionsToStorage();
    loadActiveSessionChat();
    await triggerAiResponse(session);
}
window.regenerateMessage = regenerateMessage;

function isRetryableApiError(error) {
    const status = Number(error?.status);
    if (status === 429 || (status >= 500 && status <= 599)) return true;
    return /rate limit|too many requests|overloaded|temporarily unavailable/i.test(error?.message || '');
}

async function fetchDebateCompletion(endpoint, apiKey, hasKey, payload, providerName) {
    const retryDelays = [1500, 4000];
    for (let attempt = 0; ; attempt++) {
        try {
            return await fetchSingleCompletion(endpoint, apiKey, hasKey, payload, providerName);
        } catch (error) {
            if (error.name === 'AbortError' || attempt >= retryDelays.length || !isRetryableApiError(error)) {
                throw error;
            }
            await new Promise(resolve => setTimeout(resolve, retryDelays[attempt]));
        }
    }
}

openGroupChatBtn.addEventListener('click', () => groupChatModal.classList.remove('hidden'));
closeGroupChatModal.addEventListener('click', () => groupChatModal.classList.add('hidden'));

startGroupDebateBtn.addEventListener('click', async () => {
    const idea = groupIdeaInput.value.trim();
    if (!idea) {
        notifyWarning('Please formulate your thesis/idea first!');
        return;
    }

    const providerName = currentProvider;
    const apiKey = apiKeyValue.value.trim();
    const endpoint = apiEndpoint.value.trim();
    const model = currentModel;
    if (providerRequiresKey(providerName) && !apiKey) {
        notifyWarning('Please enter your API key!');
        groupChatModal.classList.add('hidden');
        openSidebarUniversal();
        return;
    }
    if (!model) {
        notifyWarning('Please select an active model in the configuration panel first!');
        groupChatModal.classList.add('hidden');
        openSidebarUniversal();
        return;
    }

    groupChatModal.classList.add('hidden');
    createNewSession();
    let session = sessions[0];
    session.name = 'Debate: ' + idea.slice(0, 20) + '...';
    renderSessionsList();

    renderMessageToDOM('user', `**[Initiating AI Panel Evaluation]** For the following proposition:\n> ${idea}`, 'System Operator');
    session.messages.push({ role: 'user', content: `Proposition for debate:\n${idea}` });

    const languageHint = 'Answer in the same language as the user\'s proposition. If the proposition is in Russian, respond in Russian; if it is in English, respond in English. Do not switch languages and keep your output complete, avoiding cut-off fragments.';
    const agents = [
        { name: 'Agent Optimist', prompt: `You are an optimistic market strategist. Analyze the given idea, highlight its strongest disruptive potentials, hidden opportunities, and scalable micro-advantages. Keep your response brief, targeted, and focused entirely on potential success vectors. ${languageHint}` },
        { name: 'Agent Critic', prompt: `You are a ruthless risk analyst and security architect. Deconstruct the user\'s idea to find conceptual faults, operational vulnerabilities, security pitfalls, and hidden execution expenses. Be brutally honest. ${languageHint}` },
        { name: 'Agent Technologist', prompt: `You are a pragmatic solutions engineer. Evaluate the architectural feasibility of the idea, map out a realistic software/hardware stack layout, data handling structures, and step-by-step developer pipeline roadmap. ${languageHint}` }
    ];

    userInput.disabled = true;
    sendBtn.disabled = true;

    for (let round = 1; round <= 2; round++) {
        for (const agent of agents) {
            const loadingDiv = document.createElement('div');
            loadingDiv.className = 'text-xs text-indigo-400 italic px-1 animate-pulse';
            loadingDiv.id = 'agentLoading';
            loadingDiv.innerText = `${agent.name} is evaluating the current state (Round ${round}/2)...`;
            chatWindow.appendChild(loadingDiv);
            chatWindow.scrollTop = chatWindow.scrollHeight;

            let currentContext = [{ role: 'system', content: agent.prompt }];
            session.messages.forEach(m => currentContext.push({ role: m.role, content: normalizeContentForApi(m.content) }));

            try {
                const maxTokens = Math.max(1500, getMaxTokens());
                const payload = {
                    model,
                    messages: currentContext,
                    temperature: 0.8,
                    top_p: 0.95,
                    max_tokens: maxTokens
                };
                const res = await fetchDebateCompletion(endpoint, apiKey, providerRequiresKey(providerName), payload, providerName);
                if (loadingDiv) loadingDiv.remove();

                const parsed = extractAssistantContent(res, providerName);
                const rawContent = parsed.content || '';
                const thinking = parsed.reasoning_content || '';
                const finalContent = thinking ? `<think>${thinking}</think>\n${rawContent}` : rawContent;

                session.messages.push({ role: 'assistant', content: `**[${agent.name}]**\n\n${finalContent}`, botName: agent.name });
                saveSessionsToStorage();
                renderMessageToDOM('assistant', finalContent, agent.name, session.messages.length - 1);
                chatWindow.scrollTop = chatWindow.scrollHeight;
            } catch (e) {
                if (loadingDiv) loadingDiv.remove();
                console.error(e);
                const errorDiv = document.createElement('div');
                errorDiv.className = 'bg-rose-950/40 border border-rose-900 text-rose-300 p-3 rounded-2xl text-xs max-w-2xl';
                errorDiv.textContent = `${agent.name} failed: ${e.message || 'Unknown API error'}. Continuing with the next agent.`;
                chatWindow.appendChild(errorDiv);
                chatWindow.scrollTop = chatWindow.scrollHeight;
            }
        }
    }
    userInput.disabled = false;
    sendBtn.disabled = false;
    groupIdeaInput.value = '';
});

modelPickerBtn.addEventListener('click', openModelPicker);
apiKeyValue.addEventListener('input', scheduleApiSettingsSave);
apiKeyValue.addEventListener('change', () => { saveApiSettings(); fetchActiveModels(); });
apiEndpoint.addEventListener('input', scheduleApiSettingsSave);
apiEndpoint.addEventListener('change', () => { saveApiSettings(); fetchActiveModels(); });
botNameInput.addEventListener('input', scheduleApiSettingsSave);
botPromptInput.addEventListener('input', scheduleApiSettingsSave);
personalInfoInput.addEventListener('input', scheduleApiSettingsSave);
multiModelSearch.addEventListener('input', filterMultiModelList);

tempInput.addEventListener('input', (e) => { tempValue.textContent = e.target.value; scheduleApiSettingsSave(); });
topPInput.addEventListener('input', (e) => { topPValue.textContent = e.target.value; scheduleApiSettingsSave(); });
tokensInput.addEventListener('input', scheduleApiSettingsSave);
tokensInput.addEventListener('change', saveApiSettings);

refreshModelsBtn.addEventListener('click', () => fetchActiveModels());
newChatBtn.addEventListener('click', createNewSession);

toggleChatsBtn.addEventListener('click', () => {
    if (window.innerWidth >= 768) {
        chatsPanel.classList.toggle('md:hidden');
    } else {
        chatsPanel.classList.toggle('-translate-x-full');
        chatsOverlay.classList.toggle('hidden');
    }
});
chatsOverlay.addEventListener('click', () => {
    chatsPanel.classList.add('-translate-x-full');
    chatsOverlay.classList.add('hidden');
});

toggleSidebarBtn.addEventListener('click', () => {
    if (window.innerWidth >= 1024) {
        sidebar.classList.toggle('lg:hidden');
    } else {
        sidebar.classList.remove('translate-x-full');
        sidebarOverlay.classList.remove('hidden');
    }
});
closeSidebarBtn.addEventListener('click', closeSidebarUniversal);
sidebarOverlay.addEventListener('click', closeSidebarUniversal);

function openSidebarUniversal() {
    if (window.innerWidth >= 1024) {
        sidebar.classList.remove('lg:hidden');
    } else {
        sidebar.classList.remove('translate-x-full');
        sidebarOverlay.classList.remove('hidden');
    }
}

function closeSidebarUniversal() {
    if (window.innerWidth >= 1024) {
        sidebar.classList.add('lg:hidden');
    } else {
        sidebar.classList.add('translate-x-full');
        sidebarOverlay.classList.add('hidden');
    }
}

// Light UX: close drawers and popups with Escape, keep focus safe on mobile.
document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    chatsPanel.classList.add('-translate-x-full');
    chatsOverlay.classList.add('hidden');
    closeSidebarUniversal();
    if (collapsedButtons) {
        collapsedButtons.classList.add('hidden');
        collapsedButtons.classList.remove('flex');
    }
});

// Shared attachment mechanics: multi-file reading, composer cards and previews.
CHAT_ATTACHMENTS.mount({ indicatorId: 'fileIndicator', cardsId: 'attachmentCards' });

attachmentInput.addEventListener('change', async (e) => {
    await CHAT_ATTACHMENTS.addFiles(e.target.files);
    e.target.value = '';
});

if (cameraInput) {
    cameraInput.addEventListener('change', async (e) => {
        await CHAT_ATTACHMENTS.addFiles(e.target.files, { replace: true, fallbackPrefix: 'camera-photo' });
        e.target.value = '';
    });
}

// Paste images from clipboard with Ctrl+V (screenshots, copied files/photos).
// Text from clipboard keeps the default textarea behavior.
function extractImageFileFromClipboard(e) {
    const clipboard = e.clipboardData;
    if (!clipboard) return null;
    if (clipboard.files && clipboard.files.length > 0) {
        for (const f of clipboard.files) {
            if (f.type && f.type.startsWith('image/')) return f;
        }
    }
    if (clipboard.items) {
        for (const item of clipboard.items) {
            if (item.kind === 'file' && item.type && item.type.startsWith('image/')) {
                const f = item.getAsFile();
                if (f) return f;
            }
        }
    }
    return null;
}

userInput.addEventListener('paste', async (e) => {
    const imageFile = extractImageFileFromClipboard(e);
    if (!imageFile) return;
    e.preventDefault();
    const added = await CHAT_ATTACHMENTS.addFiles([imageFile], { fallbackPrefix: 'pasted-image' });
    if (added) notifySuccess('Image pasted from clipboard!');
    userInput.focus();
});

userInput.addEventListener('input', function() {
    this.style.height = 'auto';
    this.style.height = this.scrollHeight + 'px';
});
sendBtn.addEventListener('click', sendMessage);
stopBtn.addEventListener('click', () => {
    if (currentAbortController) {
        currentAbortController.abort();
    }
});

updateUsageIndicator({});

userInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey && window.innerWidth > 768) {
        e.preventDefault();
        sendMessage();
    }
});

openHelpBtn.addEventListener('click', () => { helpModal.classList.remove('hidden'); });
closeHelpModal.addEventListener('click', () => { helpModal.classList.add('hidden'); });
closeHelpModalBtn.addEventListener('click', () => { helpModal.classList.add('hidden'); });


exportJsonBtn.addEventListener('click', () => {
    const config = {
        provider: currentProvider,
        apiKey: apiKeyValue.value.trim(),
        endpoint: apiEndpoint.value.trim(),
        botName: botNameInput.value.trim(),
        systemPrompt: botPromptInput.value.trim(),
        personalInfo: personalInfoInput.value.trim(),
        selectedModel: currentModel,
        temperature: parseFloat(tempInput.value),
        topP: parseFloat(topPInput.value),
        maxTokens: getMaxTokens()
    };
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(config, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', config.botName ? `config-${config.botName.toLowerCase().replace(/\s+/g, '-')}.json` : 'hub-config.json');
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
});

importJsonInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function(event) {
        try {
            const config = JSON.parse(event.target.result);
            const importedProvider = config.provider ? resolveProviderName(config.provider) : currentProvider;
            handleProviderChange(importedProvider);
            if (config.apiKey) apiKeyValue.value = config.apiKey;
            if (config.endpoint) apiEndpoint.value = config.endpoint;
            if (config.botName) botNameInput.value = config.botName;
            if (config.systemPrompt) botPromptInput.value = config.systemPrompt;
            if (config.personalInfo !== undefined) personalInfoInput.value = config.personalInfo;
            if (config.temperature !== undefined) { tempInput.value = config.temperature; tempValue.textContent = config.temperature; }
            if (config.topP !== undefined) { topPInput.value = config.topP; topPValue.textContent = config.topP; }
            if (config.maxTokens !== undefined) tokensInput.value = config.maxTokens;
            saveApiSettings();
            if (config.selectedModel) STORAGE.setItem(`gem_selected_model_${currentProvider}`, config.selectedModel);
            fetchActiveModels();
            notifySuccess('Configuration Loaded!');
            closeSidebarUniversal();
        } catch (error) {
            notifyError('Invalid structure.');
        }
    };
    reader.readAsText(file);
    e.target.value = '';
});

function updateStatusCard() {
    const provider = currentProvider.toUpperCase();
    const model = selectedMultiModels.length > 0 ? `[Multi Mode: ${selectedMultiModels.length} models]` : (currentModel || 'no active model');
    const name = escapeHtml(botNameInput.value.trim() || 'Default AI');
    const prompt = escapeHtml(botPromptInput.value.trim());
    const providerLine = `Provider: ${escapeHtml(provider)} | ${escapeHtml(model)}`;
    if (!prompt) {
        activeStatusText.innerHTML = `${name} (No Prompt)<br><span class="text-[10px] text-gray-500 font-mono">${providerLine}</span>`;
    } else {
        activeStatusText.innerHTML = `<strong class="text-emerald-400">${name}</strong><br><span class="text-gray-400 block truncate text-[11px]">${prompt}</span><span class="text-[10px] text-gray-500 font-mono block">${providerLine}</span>`;
    }
    updateWelcomeModelInfo();
}

function updateLoginButton() {
    const btn = document.getElementById('loginBtn');
    const text = document.getElementById('loginBtnText');
    if (!btn || !text) return;
    if (SYNC_MANAGER.isLoggedIn()) {
        text.textContent = SYNC_MANAGER.getUserEmail() || 'Logged in';
        btn.title = 'Logged in - click to manage';
    } else {
        text.textContent = 'Login';
        btn.title = 'Login / Cloud Sync';
    }
}

function updateSyncStatus(text, isError) {
    const indicator = document.getElementById('syncStatusIndicator');
    const dbUrl = document.getElementById('dbUrl');
    const dbKey = document.getElementById('dbKey');
    const connectBtn = document.getElementById('dbConnectBtn');
    const disconnectBtn = document.getElementById('dbDisconnectBtn');
    if (!indicator) return;
    indicator.textContent = text || 'Not connected';
    indicator.style.color = isError ? '#f87171' : (SYNC_MANAGER.isLoggedIn() ? '#34d399' : '#6b7280');

    if (dbUrl) dbUrl.value = STORAGE.getItem('gem_db_url') || '';
    if (dbKey) dbKey.value = STORAGE.getItem('gem_db_key') || '';
    if (connectBtn && disconnectBtn) {
        if (SYNC_MANAGER.isLoggedIn()) {
            connectBtn.classList.add('hidden');
            disconnectBtn.classList.remove('hidden');
        } else {
            connectBtn.classList.remove('hidden');
            disconnectBtn.classList.add('hidden');
        }
    }
}

// Auth modal
const authModal = document.getElementById('authModal');
const closeAuthModal = document.getElementById('closeAuthModal');
const authTabLogin = document.getElementById('authTabLogin');
const authTabRegister = document.getElementById('authTabRegister');
const authDbUrl = document.getElementById('authDbUrl');
const authDbKey = document.getElementById('authDbKey');
const authEmail = document.getElementById('authEmail');
const authPassword = document.getElementById('authPassword');
const authSubmitBtn = document.getElementById('authSubmitBtn');
const authError = document.getElementById('authError');

let authMode = 'login';

if (closeAuthModal) {
    closeAuthModal.addEventListener('click', () => authModal.classList.add('hidden'));
}

if (authTabLogin) {
    authTabLogin.addEventListener('click', () => {
        authMode = 'login';
        authTabLogin.className = 'flex-1 py-2 text-sm font-bold text-emerald-400 border-b-2 border-emerald-500 transition';
        authTabRegister.className = 'flex-1 py-2 text-sm font-bold text-gray-500 border-b-2 border-transparent transition';
        authSubmitBtn.textContent = 'Login';
        authError.classList.add('hidden');
    });
}

if (authTabRegister) {
    authTabRegister.addEventListener('click', () => {
        authMode = 'register';
        authTabRegister.className = 'flex-1 py-2 text-sm font-bold text-emerald-400 border-b-2 border-emerald-500 transition';
        authTabLogin.className = 'flex-1 py-2 text-sm font-bold text-gray-500 border-b-2 border-transparent transition';
        authSubmitBtn.textContent = 'Register';
        authError.classList.add('hidden');
    });
}

if (authSubmitBtn) {
    authSubmitBtn.addEventListener('click', async () => {
        const url = authDbUrl.value.trim();
        const key = authDbKey.value.trim();
        const email = authEmail.value.trim();
        const password = authPassword.value;

        if (!email || !password) {
            authError.textContent = 'Email and password are required';
            authError.classList.remove('hidden');
            return;
        }

        DB_CONNECTOR.configureFromUI(url, key);
        authSubmitBtn.disabled = true;
        authSubmitBtn.textContent = 'Processing...';
        authError.classList.add('hidden');

        try {
            if (authMode === 'login') {
                await SYNC_MANAGER.loginAndSync(email, password);
            } else {
                await SYNC_MANAGER.registerAndSync(email, password);
            }
            authModal.classList.add('hidden');
            updateLoginButton();
            updateSyncStatus();
            authPassword.value = '';
        } catch (e) {
            authError.textContent = e.message || 'Authentication failed';
            authError.classList.remove('hidden');
        } finally {
            authSubmitBtn.disabled = false;
            authSubmitBtn.textContent = authMode === 'login' ? 'Login' : 'Register';
        }
    });
}

// Login button in header
const loginBtn = document.getElementById('loginBtn');
if (loginBtn) {
    loginBtn.addEventListener('click', async () => {
        if (SYNC_MANAGER.isLoggedIn()) {
            const confirmed = await showAppConfirm('Logout from cloud sync?', {
                title: 'Logout',
                confirmText: 'Logout',
                danger: true
            });
            if (confirmed) {
                SYNC_MANAGER.logout().then(() => {
                    updateLoginButton();
                    updateSyncStatus();
                });
            }
        } else {
            authModal.classList.remove('hidden');
        }
    });
}

// Sidebar DB connect/disconnect
const dbUrlInput = document.getElementById('dbUrl');
const dbKeyInput = document.getElementById('dbKey');
const dbConnectBtn = document.getElementById('dbConnectBtn');
const dbDisconnectBtn = document.getElementById('dbDisconnectBtn');

if (dbConnectBtn) {
    dbConnectBtn.addEventListener('click', () => {
        const url = dbUrlInput.value.trim();
        const key = dbKeyInput.value.trim();
        DB_CONNECTOR.configureFromUI(url, key);
        if (url) {
            authModal.classList.remove('hidden');
            if (authDbUrl) authDbUrl.value = url;
            if (authDbKey) authDbKey.value = key;
        }
    });
}

if (dbDisconnectBtn) {
    dbDisconnectBtn.addEventListener('click', async () => {
        const confirmed = await showAppConfirm('Disconnect from cloud? Your local data will be preserved.', {
            title: 'Disconnect',
            confirmText: 'Disconnect',
            danger: true
        });
        if (confirmed) {
            await SYNC_MANAGER.logout();
            updateLoginButton();
            updateSyncStatus();
        }
    });
}

SYNC_MANAGER.setStatusCallback(updateSyncStatus);
updateLoginButton();
updateSyncStatus();

document.addEventListener('DOMContentLoaded', async () => {
    await STORAGE.ready();
    // Show the hub version in the new-chat welcome panel.
    const appVersionLabel = document.getElementById('appVersionLabel');
    if (appVersionLabel) appVersionLabel.textContent = APP_VERSION;
    CHAT_ATTACHMENTS.initFontScale(chatWindow, { sliderId: 'chatFontSize', valueId: 'chatFontSizeValue' });
    loadApiSettings();
    loadSessions();
    if (typeof CHAT_SEARCH !== 'undefined') {
        CHAT_SEARCH.mount({
            storageKey: 'gem_sessions',
            triggerId: 'chatSearchBtn',
            accent: '#34d399',
            onSelect: sessionId => selectSession(sessionId),
            getMessageContainer: () => chatWindow
        });
    }
    MCP_MANAGER.load();
    try { await MCP_MANAGER.connectAll(); } catch (e) { console.error('MCP auto-connect error:', e); }
    updateMcpBadge();
    updateLoginButton();
    updateSyncStatus();

    if (SYNC_MANAGER.isLoggedIn()) {
        SYNC_MANAGER.pullAndMerge().then(() => {
            loadSessions();
            loadApiSettings();
        }).catch(e => console.error('Initial sync error:', e));
    }
});

