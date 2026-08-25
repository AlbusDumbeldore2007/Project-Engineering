// Determine the Backend API Endpoint
function getBackendUrl() {
    const saved = localStorage.getItem('backend_api_url');
    if (saved) return saved;

    // If served from Express backend directly or localhost
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
        return `${window.location.protocol}//${window.location.hostname}:3000`;
    }
    if (window.location.protocol === 'file:') {
        return 'http://localhost:3000';
    }
    // If hosted on Netlify / remote frontend
    return window.location.origin;
}

let backendBaseUrl = getBackendUrl();

// DOM elements
const chatDisplay = document.getElementById('chatDisplay');
const messageInput = document.getElementById('messageInput');
const sendBtn = document.getElementById('sendBtn');
const statusIndicator = document.getElementById('statusIndicator');
const settingsBar = document.getElementById('settingsBar');
const backendUrlInput = document.getElementById('backendUrlInput');
const saveUrlBtn = document.getElementById('saveUrlBtn');

// Full conversation history
const messages = [];

// Check server health
async function checkHealth() {
    try {
        const res = await fetch(`${backendBaseUrl}/health`, { method: 'GET' });
        if (res.ok) {
            statusIndicator.textContent = "● Online";
            statusIndicator.className = "status-badge";
        } else {
            statusIndicator.textContent = "● Offline";
            statusIndicator.className = "status-badge error";
        }
    } catch {
        statusIndicator.textContent = "● Disconnected";
        statusIndicator.className = "status-badge error";
    }
}

// Toggle settings bar by clicking status badge
if (statusIndicator) {
    statusIndicator.addEventListener('click', () => {
        settingsBar.classList.toggle('active');
        backendUrlInput.value = backendBaseUrl;
    });
}

if (saveUrlBtn) {
    saveUrlBtn.addEventListener('click', () => {
        const val = backendUrlInput.value.trim().replace(/\/chat\/?$/, '').replace(/\/$/, '');
        if (val) {
            backendBaseUrl = val;
            localStorage.setItem('backend_api_url', backendBaseUrl);
            checkHealth();
            settingsBar.classList.remove('active');
        }
    });
}

// Initial health check
checkHealth();

/**
 * Render a message bubble in the chat display
 */
function renderMessage(role, content) {
    const messageDiv = document.createElement('div');
    messageDiv.classList.add('message', role);
    messageDiv.textContent = content;
    chatDisplay.appendChild(messageDiv);
    
    // Auto-scroll to bottom
    chatDisplay.scrollTop = chatDisplay.scrollHeight;
    return messageDiv;
}

/**
 * Handle sending the message
 */
async function sendMessage() {
    const text = messageInput.value.trim();
    if (!text) return;

    // 1. Add user message to state
    messages.push({ role: "user", content: text });

    // 2. Render user bubble
    renderMessage("user", text);

    // 3. Clear input & disable UI during request
    messageInput.value = "";
    messageInput.disabled = true;
    sendBtn.disabled = true;

    // Show temporary thinking bubble
    const thinkingMessage = renderMessage("assistant", "Thinking...");

    try {
        // Send full conversation history to backend proxy
        const targetEndpoint = backendBaseUrl.endsWith('/chat') ? backendBaseUrl : `${backendBaseUrl}/chat`;
        const response = await fetch(targetEndpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ messages: messages })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Failed to get response from server');
        }

        const reply = data.reply;

        // Remove temporary placeholder
        thinkingMessage.remove();

        // 4. Add assistant response to history
        messages.push({ role: "assistant", content: reply });

        // 5. Render assistant bubble
        renderMessage("assistant", reply);
        statusIndicator.textContent = "● Online";
        statusIndicator.className = "status-badge";
    } catch (error) {
        console.error('Error fetching chat response:', error);
        thinkingMessage.textContent = `Error: ${error.message}. (Click the status badge at the top to configure your backend URL)`;
        thinkingMessage.style.color = "#ff7b72";
        statusIndicator.textContent = "● Disconnected";
        statusIndicator.className = "status-badge error";
    } finally {
        messageInput.disabled = false;
        sendBtn.disabled = false;
        messageInput.focus();
    }
}

// Event Listeners
sendBtn.addEventListener('click', sendMessage);

messageInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        sendMessage();
    }
});
