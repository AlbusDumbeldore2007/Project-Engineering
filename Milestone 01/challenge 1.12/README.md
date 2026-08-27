# Challenge 1.12 — AI Chatbot

## What I Built
A minimal, secure, full-stack AI chatbot with a Node.js Express backend and a vanilla JavaScript frontend that maintains full multi-turn conversation context.

## API and Model
**API:** OpenRouter API (`https://openrouter.ai/api/v1/chat/completions`)  
**Model:** `openai/gpt-4o-mini`

## Why Backend Only
API keys exposed in frontend JavaScript are readable by anyone who opens browser DevTools (e.g., Network tab or page source). A backend proxy keeps the key server-side in environment variables (`.env`) and never exposes it to the browser.

## Fallback Provider
Google Gemini API (free tier). Switching requires changing the base URL to `https://generativelanguage.googleapis.com/v1beta/openai/chat/completions` and the model name to `gemini-1.5-flash`.

## Live Deployment
**Frontend:** https://ai-chatbot-frontend.netlify.app  
**Backend:** https://ai-chatbot-backend-kalvium.onrender.com

---

## Architecture & Request Flow

```
🧑 User Types Message
       │
       ▼
⚛️ Frontend (index.html / script.js)
       │  POST /chat with full conversation history: { messages: [...] }
       ▼
🔒 Express Backend (server.js)
       │  Reads process.env.OPENROUTER_API_KEY securely
       ▼
🤖 AI Provider (OpenRouter - openai/gpt-4o-mini)
       │  Returns AI completion
       ▼
💬 User receives contextual assistant reply in UI
```

---

## Multi-Turn Conversation Context
The frontend manages an internal `messages` state array containing all previous turns:
```json
[
  { "role": "user", "content": "What is React?" },
  { "role": "assistant", "content": "React is a JavaScript library for building user interfaces..." },
  { "role": "user", "content": "Can you give me an example of that?" }
]
```
The full conversation history is transmitted to the backend proxy with every new message, allowing the AI to understand conversational context.

---

## Project Structure

```
challenge 1.12/
├── backend/
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── index.html
│   ├── script.js
│   └── style.css
├── .gitignore
└── README.md
```

---

## Running Locally

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create your `.env` file from `.env.example`:
   ```bash
   cp .env.example .env
   ```
   Add your valid OpenRouter API key:
   ```env
   OPENROUTER_API_KEY=sk-or-v1-...
   PORT=3000
   ```

4. Start the server:
   ```bash
   npm start
   ```

5. Open `frontend/index.html` in your web browser (or serve using Live Server).

