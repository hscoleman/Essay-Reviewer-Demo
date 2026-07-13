import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();
app.use(express.json({ limit: '2mb' }));
app.use(express.static(path.join(__dirname, 'public')));

const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;
const MODEL = 'claude-sonnet-5';
const ANTHROPIC_VERSION = '2023-06-01';

// Single proxy endpoint. The frontend never sees the API key -- it only
// ever talks to this server, and this server talks to Anthropic.
app.post('/api/agent', async (req, res) => {
  const { system, content, max_tokens } = req.body || {};

  if (!system || !content) {
    return res.status(400).json({ error: 'Request body must include "system" and "content".' });
  }
  if (!ANTHROPIC_API_KEY) {
    return res.status(500).json({ error: 'Server is missing ANTHROPIC_API_KEY. Set it in your Render environment variables.' });
  }

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': ANTHROPIC_API_KEY,
        'anthropic-version': ANTHROPIC_VERSION,
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: max_tokens || 1024,
        system,
        thinking: { type: 'disabled' },
        messages: [{ role: 'user', content }],
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: data.error?.message || `Anthropic API returned HTTP ${response.status}`,
      });
    }

    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Failed to reach Anthropic API: ' + err.message });
  }
});

app.get('/healthz', (req, res) => res.json({ ok: true }));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Essay reviewer server running on port ${PORT}`);
  if (!ANTHROPIC_API_KEY) {
    console.warn('WARNING: ANTHROPIC_API_KEY is not set. /api/agent will return 500 until it is.');
  }
});
