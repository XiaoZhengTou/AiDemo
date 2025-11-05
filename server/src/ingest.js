// Simple ingest script: reads sample docs and adds to memory store then saves snapshot to data/vectors.json
const fs = require('fs');
const path = require('path');
const { InMemoryVectorStore } = require('./rag');

async function main() {
  const dataDir = path.join(__dirname, '..', 'data');
  const files = fs.readdirSync(dataDir).filter(f => f.endsWith('.md') || f.endsWith('.txt'));
  const store = new InMemoryVectorStore();
  console.log('Ingesting files:', files);
  for (const f of files) {
    const content = fs.readFileSync(path.join(dataDir, f), 'utf8');
    await store.add(f, content.slice(0, 10000));
    console.log('Added', f);
  }
  // Save metadata (no embeddings saved for brevity)
  const snapshot = store.items.map(it => ({ id: it.id, text: it.text }));
  fs.writeFileSync(path.join(__dirname, '..', 'data', 'vectors.json'), JSON.stringify(snapshot, null, 2));
  console.log('Saved snapshot to data/vectors.json');
}

main().catch(err => { console.error(err); process.exit(1); });
