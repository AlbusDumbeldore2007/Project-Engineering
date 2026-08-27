const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const fetch = require('node-fetch');
const path = require('path');

// Initialize dotenv at the top
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Enable CORS and JSON parsing
app.use(cors());
app.use(express.json());

// Serve static frontend files
app.use(express.static(path.join(__dirname, '../frontend')));

// Health check route to verify server status
app.get('/health', (req, res) => {
  res.json({ 
    status: "ok",
    hasOpenRouterKey: !!(process.env.OPENROUTER_API_KEY && process.env.OPENROUTER_API_KEY !== 'your-openrouter-api-key-here'),
    hasGeminiKey: !!(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'your-gemini-api-key-here')
  });
});

/**
 * AI Chat Route
 * Calls OpenRouter API (or Gemini API fallback) with full conversation history
 */
app.post('/chat', async (req, res) => {
  try {
    const { messages } = req.body;

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "Invalid request: 'messages' array is required." });
    }

    const openRouterKey = process.env.OPENROUTER_API_KEY;
    const geminiKey = process.env.GEMINI_API_KEY;

    // Check if OpenRouter key is configured
    if (openRouterKey && openRouterKey !== 'your-openrouter-api-key-here') {
      let response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${openRouterKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://github.com/kalviumcommunity/Project-Engineering',
          'X-Title': 'AI Chatbot Challenge'
        },
        body: JSON.stringify({
          model: 'openai/gpt-4o-mini',
          messages: messages
        })
      });

      let data = await response.json();

      // If credits are 0 on OpenRouter for gpt-4o-mini, automatically fallback to active free models
      if (!response.ok && (response.status === 402 || (data.error && (JSON.stringify(data.error).toLowerCase().includes('credit') || JSON.stringify(data.error).toLowerCase().includes('unavailable'))))) {
        console.log('OpenRouter gpt-4o-mini requires credits, automatically using free model nvidia/nemotron-3.5-lightning:free...');
        response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${openRouterKey}`,
            'Content-Type': 'application/json',
            'HTTP-Referer': 'https://github.com/kalviumcommunity/Project-Engineering',
            'X-Title': 'AI Chatbot Challenge'
          },
          body: JSON.stringify({
            model: 'nvidia/nemotron-3.5-lightning:free',
            messages: messages
          })
        });
        data = await response.json();
      }

      if (!response.ok) {
        console.error('OpenRouter API error:', data);
        return res.status(response.status).json({ 
          error: (data.error && data.error.message) || data.error || "Failed to communicate with AI provider." 
        });
      }

      const reply = data.choices && data.choices[0] && data.choices[0].message
        ? data.choices[0].message.content
        : (data.choices && data.choices[0] && data.choices[0].text) || "No response received.";

      return res.json({ reply });
    }

    // Fallback: Gemini API if key is provided
    if (geminiKey && geminiKey !== 'your-gemini-api-key-here') {
      const response = await fetch('https://generativelanguage.googleapis.com/v1beta/openai/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${geminiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: 'gemini-1.5-flash',
          messages: messages
        })
      });

      const data = await response.json();

      if (!response.ok) {
        console.error('Gemini API error:', data);
        return res.status(response.status).json({ 
          error: (data.error && data.error.message) || data.error || "Failed to communicate with Gemini API." 
        });
      }

      const reply = data.choices && data.choices[0] && data.choices[0].message
        ? data.choices[0].message.content
        : "No response received from Gemini.";

      return res.json({ reply });
    }

    // If no API key configured yet, return a friendly simulated response
    const lastUserMsg = messages.filter(m => m.role === 'user').pop();
    const userQuery = lastUserMsg ? lastUserMsg.content : 'your question';
    return res.json({
      reply: `[Demo Mode / Backend Connected ✅] You said: "${userQuery}". Context turns tracked: ${messages.length}. To connect live GPT-4o-mini, add your OPENROUTER_API_KEY to backend/.env!`
    });

  } catch (error) {
    console.error('Server error in /chat:', error);
    res.status(500).json({ error: error.message || "Internal server error" });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
