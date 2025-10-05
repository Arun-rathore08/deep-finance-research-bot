'use client';
import { useEffect, useMemo, useRef, useState } from 'react';

export default function Thread({ params }:{ params:{ id:string }}) {
  const threadId = params.id;
  const api = process.env.NEXT_PUBLIC_API_URL!;
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

  const [input,setInput]=useState('');
  const [answer,setAnswer]=useState('');
  const [trace,setTrace]=useState<any[]>([]);
  const [sources,setSources]=useState<any[]>([]);
  const [runId,setRunId]=useState<string| null>(null);
  const [report,setReport]=useState('');

  useEffect(()=>{
    // load existing messages (optional)
    fetch(`${api}/threads/${threadId}/messages`, { headers:{ Authorization:`Bearer ${token}` }}).then(r=>r.json());
  },[threadId]);

  useEffect(()=>{
    if(!runId) return;
    const es = new EventSource(`${api}/threads/${threadId}/stream/${runId}`, { withCredentials:false });
    es.onmessage = (e)=>{
      const ev = JSON.parse(e.data);
      if(ev.type==='token') setAnswer(a=>a+ev.token);
      if(ev.type==='trace') setTrace(t=>[...t,{step:ev.step,note:ev.note}]);
      if(ev.type==='sources') setSources(ev.sources);
      if(ev.type==='report_chunk') setReport(r=>r+ev.chunk);
      if(ev.type==='done') es.close();
    };
    return ()=> es.close();
  },[runId,threadId]);

  async function send() {
    setAnswer(''); setTrace([]); setSources([]); setReport('');
    const r = await fetch(`${api}/threads/${threadId}/messages`, {
      method:'POST',
      headers:{ 'Content-Type':'application/json', Authorization:`Bearer ${token}` },
      body: JSON.stringify({ content: input })
    });
    const j = await r.json(); setRunId(j.runId); setInput('');
  }

  return (
    <main style={{ display:'grid', gridTemplateColumns:'2fr 1fr', gap:24, padding:24 }}>
      <section>
        <h2>Chat</h2>
        <div style={{ minHeight: 200, whiteSpace:'pre-wrap', border:'1px solid #ddd', padding:12 }}>{answer}</div>
        <div style={{ marginTop: 12 }}>
          <input style={{ width:'80%' }} value={input} onChange={e=>setInput(e.target.value)} placeholder="Ask: Is HDFC Bank undervalued vs peers in last 2 quarters?" />
          <button onClick={send}>Send</button>
        </div>
        <h3>Report (preview)</h3>
        <pre style={{ whiteSpace:'pre-wrap', background:'#f8f8f8', padding:12, minHeight:120 }}>{report}</pre>
        <a href={`${api}/threads/${threadId}/report/latest?format=md`} target="_blank">Download Markdown</a>
        {" | "}
        <a href={`${api}/threads/${threadId}/report/latest?format=html`} target="_blank">Download HTML</a>
      </section>
      <aside>
        <h3>Thinking Trace</h3>
        <ol>{trace.map((t,i)=><li key={i}><b>{t.step}</b> — {t.note}</li>)}</ol>
        <h3>Sources</h3>
        <ul>{sources?.map((s:any,i:number)=><li key={i}><a href={s.url} target="_blank">{s.title || s.url}</a><div style={{fontSize:12}}>{s.snippet}</div></li>)}</ul>
      </aside>
    </main>
  );
}
