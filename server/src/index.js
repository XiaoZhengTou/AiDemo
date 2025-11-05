const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');
const bodyParser = require('body-parser');
require('dotenv').config();
const { streamOpenAIResponse, proxyJsonCompletion } = require('./openaiProxy');

const app = express();
app.use(cors());
app.use(bodyParser.json());

const PORT = process.env.PORT || 4000;

// Simple non-streaming proxy (chat completions)
app.post('/api/chat', async (req, res) => {
  try {
    const response = await proxyJsonCompletion(req.body);
    res.json(response);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message || 'server error' });
  }
});

// Streaming proxy: receives request body { messages: [...] } and streams tokens back to client
app.post('/api/stream-chat', async (req, res) => {
  // we will use text/event-stream for SSE-like streaming
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  try {
    await streamOpenAIResponse(req.body, (chunk) => {
      // send each chunk as a SSE data event
      res.write(`data: ${chunk}\n\n`);
    });
    // finish
    res.write('data: [DONE]\n\n');
    res.end();
  } catch (err) {
    console.error('stream error', err);
    res.write(`data: [ERROR] ${err.message}\n\n`);
    res.end();
  }
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
