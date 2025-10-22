import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Login(){
  const [u,setU] = useState("");
  const [p,setP] = useState("");
  const [err,setErr] = useState("");
  const nav = useNavigate();

  async function submit(e){
    e.preventDefault();
    setErr("");
    try {
      const r = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type":"application/json" },
        body: JSON.stringify({ username: u, password: p })
      });
      const data = await r.json();
      if(!r.ok) { setErr(data.error || data.message || "Login failed"); return; }
      localStorage.setItem("token", data.token);
      nav("/admin");
    } catch (err) { setErr("Network error"); }
  }

  return (
    <div className="flex items-center justify-center h-screen">
      <form onSubmit={submit} className="card w-96">
        <h2 className="text-xl font-bold mb-4">Admin Login</h2>
        {err && <div className="text-red-600 mb-2">{err}</div>}
        <input value={u} onChange={e=>setU(e.target.value)} placeholder="username" className="w-full border p-2 mb-2 rounded" />
        <input value={p} onChange={e=>setP(e.target.value)} placeholder="password" type="password" className="w-full border p-2 mb-4 rounded"/>
        <button className="w-full bg-blue-600 text-white py-2 rounded">Login</button>
      </form>
    </div>
  );
}
