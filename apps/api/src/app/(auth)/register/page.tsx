'use client';
import { useState } from 'react';
export default function Register() {
  const [email,setEmail]=useState(''); const [password,setPassword]=useState('');
  const api = process.env.NEXT_PUBLIC_API_URL!;
  return (
    <main style={{ padding:24 }}>
      <h1>Register</h1>
      <input placeholder="email" value={email} onChange={e=>setEmail(e.target.value)} />
      <input placeholder="password" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
      <button onClick={async ()=>{
        const r = await fetch(`${api}/auth/register`, {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password})});
        const j = await r.json(); localStorage.setItem('token', j.token); location.href='/threads';
      }}>Create account</button>
    </main>
  );
}
