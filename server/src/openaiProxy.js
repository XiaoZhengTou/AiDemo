const fetch = require('node-fetch');
require('dotenv').config();

// Helper: non-streaming JSON completion (chat)
async function proxyJsonCompletion(body) {
  const key = process.env.OPENAI_API_KEY;
  const base = process.env.OPENAI_API_BASE || 'https://api.openai.com/v1';
  const url = `${base}/chat/completions`;
  const resp = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: body.model || 'gpt-4o-mini',
      messages: body.messages || []
    })
  });
  const data = await resp.json();
  return data;
}

// Helper: stream response from OpenAI and call onChunk for each piece of text
async function streamOpenAIResponse(body, onChunk) {
  const key = process.env.OPENAI_API_KEY;
  const base = process.env.OPENAI_API_BASE || 'https://api.openai.com/v1';
  // Some OpenAI endpoints support streaming via `stream=true`
  const url = `${base}/chat/completions`;
  const resp = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: body.model || 'gpt-4o-mini',
      messages: body.messages || [],
      stream: true
    })
  });

  if (!resp.ok) {
    const t = await resp.text();
    throw new Error(`OpenAI error: ${resp.status} ${t}`);
  }

  const reader = resp.body.getReader();
  const decoder = new TextDecoder('utf-8');
  let done = false;

  while (!done) {
    const { value, done: d } = await reader.read();
    done = d;
    if (value) {
      const chunk = decoder.decode(value);
      // The chunk may contain multiple SSE-like events. We'll forward raw chunk.
      onChunk(chunk);
    }
  }
}

module.exports = { proxyJsonCompletion, streamOpenAIResponse };