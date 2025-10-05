'use client';
import { useEffect, useState } from 'react';

export default function Threads() {
  const api = process.env.NEXT_PUBLIC_API_URL!;
  const [threads,setThreads]=useState<any[]>([]);
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

  useEffect(()=>{
    (async ()=>{
      const r = await fetch(`${api}/threads`, { headers: { Authorization: `Bearer ${token}` }});
      if(r.ok) setThreads(await r.json());
    })();
  },[]);

  async function create() {
    const r = await fetch(`${api}/threads`, { method:'POST', headers: {'Content-Type':'application/json', Authorization:`Bearer ${token}`}, body: JSON.stringify({ title: 'New Research' }) });
    const t = await r.json(); location.href = `/t/${t.id}`;
  }

  return (
    <main style={{ padding:24 }}>
      <h1>Your Threads</h1>
      <button onClick={create}>New Thread</button>
      <ul>{threads.map(t=> <li key={t.id}><a href={`/t/${t.id}`}>{t.title||t.id}</a></li>)}</ul>
    </main>
  );
}
