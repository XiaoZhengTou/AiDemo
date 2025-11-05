import React, { useState, useRef } from 'react';

/**
 * Chat component:
 * - Sends messages to /api/stream-chat to receive streaming SSE-like responses
 * - Also supports a "RAG query" button to demonstrate calling a server-side RAG (not implemented fully)
 */
export default function Chat() {
  const [messages, setMessages] = useState([
    { role: 'system', content: 'You are a helpful assistant.' }
  ]);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const eventBuffer = useRef('');

  async function send() {
    const userMsg = { role: 'user', content: input };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput('');
    setStreaming(true);
    eventBuffer.current = '';

    const res = await fetch('/api/stream-chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: newMessages })
    });

    // read text/event-stream style manually
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let done = false;
    let assistantText = '';

    while (!done) {
      const { value, done: d } = await reader.read();
      done = d;
      if (value) {
        const chunk = decoder.decode(value);
        // the server sends "data: <chunk>\n\n" pieces; extract payload
        // simple approach: split by "data: "
        const parts = chunk.split('data: ').filter(Boolean);
        for (const p of parts) {
          const line = p.trim();
          if (line === '[DONE]') {
            // finish
            setMessages(m => [...m, { role: 'assistant', content: assistantText }]);
            setStreaming(false);
          } else if (line.startsWith('[ERROR]')) {
            setMessages(m => [...m, { role: 'assistant', content: 'Error: ' + line }]);
            setStreaming(false);
          } else {
            // append chunk to assistantText and update UI progressively
            assistantText += line;
            setMessages(m => {
              // replace last assistant incremental message or append new
              const copy = m.slice();
              const last = copy[copy.length - 1];
              if (last && last.role === 'assistant' && last._partial) {
                last.content = assistantText;
              } else {
                copy.push({ role: 'assistant', content: assistantText, _partial: true });
              }
              return copy;
            });
          }
        }
      }
    }
  }

  return (
    <div>
      <div style={{border:'1px solid #ddd', padding:10, height:300, overflow:'auto', marginBottom:10}}>
        {messages.filter(m => m.role !== 'system').map((m, i) => (
          <div key={i} style={{marginBottom:8}}>
            <b>{m.role}:</b> {m.content}
          </div>
        ))}
        {streaming && <div style={{color:'#888'}}>Streaming...</div>}
      </div>

      <div style={{display:'flex', gap:8}}>
        <input style={{flex:1}} value={input} onChange={e=>setInput(e.target.value)} placeholder="Say something..." />
        <button onClick={send} disabled={!input || streaming}>Send</button>
      </div>
    </div>
  );
}