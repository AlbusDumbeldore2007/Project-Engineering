// Backend API Endpoint
const API_URL = (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' || window.location.protocol === 'file:')
    ? 'http://localhost:3000/chat'
    : 'https://ai-chatbot-backend-kalvium.onrender.com/chat';

// Conversation history (full context)
const messages = [];

const chatDisplay = document.getElementById('chatDisplay');
const messageInput = document.getElementById('messageInput');
const sendBtn = document.getElementById('sendBtn');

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
        const response = await fetch(API_URL, {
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
    } catch (error) {
        console.error('Error fetching chat response:', error);
        thinkingMessage.textContent = `Error: ${error.message}`;
        thinkingMessage.style.color = "#ff7b72";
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
