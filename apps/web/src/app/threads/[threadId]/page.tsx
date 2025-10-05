'use client';

import { useEffect, useState } from 'react';

type Message = { id: string; role: 'user'|'assistant'|'system'; content: string; createdAt: string };

export default function ThreadPage({ params }: { params: { threadId: string } }) {
  const threadId = params.threadId;

  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('Is HDFC Bank undervalued vs peers in last 2 quarters?');
  const [trace, setTrace] = useState<string[]>([]);
  const [answer, setAnswer] = useState('');
  const [sources, setSources] = useState<any[]>([]);

  useEffect(() => {
    fetch(`/api/threads/${threadId}/messages?limit=100&order=asc`).then(r=>r.json()).then(setMessages);
    fetch(`/api/threads/${threadId}/sources`).then(r=>r.json()).then(setSources).catch(()=>{});
  }, [threadId]);

  const startRun = async () => {
    const res = await fetch(`/api/threads/${threadId}/messages`, {
      method:'POST', headers:{'content-type':'application/json'},
      body: JSON.stringify({ content: input })
    });
    const { runId } = await res.json();
    const es = new EventSource(`/api/threads/${threadId}/stream/${runId}`);
    es.addEventListener('trace', (e:any)=> setTrace(t=>[...t, (e as MessageEvent).data]));
    es.addEventListener('answer', (e:any)=> setAnswer(a=> a + (e as MessageEvent).data));
    es.addEventListener('sources', (e:any)=> {
      try {
        const arr = JSON.parse((e as MessageEvent).data);
        setSources(prev => {
          const seen = new Set(prev.map((s:any)=> s.urlNormalized || s.url));
          const dedup = [...prev];
          for (const s of arr) {
            const key = (s.urlNormalized || s.url);
            if (!seen.has(key)) { seen.add(key); dedup.push(s); }
          }
          return dedup;
        });
      } catch {}
    });
    es.addEventListener('final', () => es.close());
  };

  const onExport = (fmt:'md'|'html') => {
    window.location.href = `/api/threads/${threadId}/report/latest?format=${fmt}`;
  };

  return (
    <div style={{ display:'grid', gridTemplateColumns:'1fr 320px', gap:16, padding:16 }}>
      <main>
        <h2>Thread {threadId}</h2>
        <div style={{ display:'flex', gap:8 }}>
          <input value={input} onChange={e=>setInput(e.target.value)} style={{ flex:1 }} />
          <button onClick={startRun}>Ask</button>
          <button onClick={()=>onExport('md')}>Export .md</button>
          <button onClick={()=>onExport('html')}>Export .html</button>
        </div>

        <section style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, marginTop:12 }}>
          <div>
            <h3>🧠 Thinking / Trace</h3>
            <pre style={{ whiteSpace:'pre-wrap', background:'#111', color:'#eee', padding:8, minHeight:200 }}>
              {trace.join('\n')}
            </pre>
          </div>
          <div>
            <h3>💡 Answer</h3>
            <pre style={{ whiteSpace:'pre-wrap', padding:8, minHeight:200 }}>{answer}</pre>
          </div>
        </section>
      </main>

      <aside>
        <h3>Sources</h3>
        <ul style={{ listStyle:'none', padding:0, margin:0, display:'grid', gap:8 }}>
          {sources.map((s, i)=>(
            <li key={(s.urlNormalized||s.url)||i} style={{ border:'1px solid #ddd', borderRadius:8, padding:8 }}>
              <div style={{ fontWeight:600 }}>{s.title || s.url}</div>
              <div style={{ fontSize:12, opacity:.7 }}>{s.domain || new URL(s.url).hostname}</div>
              <p style={{ margin:'6px 0 0' }}>{s.snippet || ''}</p>
              <a href={s.url} target="_blank" rel="noreferrer">Open →</a>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
