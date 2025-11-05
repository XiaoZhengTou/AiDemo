const fetch = require('node-fetch');
require('dotenv').config();

// Extremely small in-memory RAG helper.
// - uses OpenAI embeddings to create vectors
// - does a cosine similarity search over in-memory vectors
//
// This is demo-only (not persistent). For production use vector DB (Pinecone/Milvus/Chroma/Weaviate).

async function embedText(text) {
  const key = process.env.OPENAI_API_KEY;
  const base = process.env.OPENAI_API_BASE || 'https://api.openai.com/v1';
  const url = `${base}/embeddings`;
  const resp = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: 'text-embedding-3-small',
      input: text
    })
  });
  const j = await resp.json();
  if (j.data && j.data[0]) return j.data[0].embedding;
  throw new Error('embedding failed');
}

function dot(a, b) {
  return a.reduce((s, v, i) => s + v * b[i], 0);
}
function norm(a) {
  return Math.sqrt(a.reduce((s, v) => s + v * v, 0));
}
function cosine(a, b) {
  return dot(a, b) / (norm(a) * norm(b) + 1e-8);
}

class InMemoryVectorStore {
  constructor() {
    this.items = []; // {id, text, embedding}
  }
  async add(id, text) {
    const emb = await embedText(text);
    this.items.push({ id, text, embedding: emb });
  }
  // returns top k results with score
  query(text, k = 3) {
    return (async () => {
      const qemb = await embedText(text);
      const scored = this.items.map(it => ({ ...it, score: cosine(qemb, it.embedding) }));
      return scored.sort((a,b) => b.score - a.score).slice(0,k);
    })();
  }
}

module.exports = { InMemoryVectorStore };