'use client'

import { useState } from 'react'

interface Agent {
  id: string; name: string; phone: string | null; email: string | null; isActive: boolean
}

export default function AgentsClient({ initialAgents, canEdit }: { initialAgents: Agent[]; canEdit: boolean }) {
  const [agents, setAgents] = useState(initialAgents)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ name: '', phone: '', email: '' })
  const [loading, setLoading] = useState(false)

  async function addAgent(e: React.FormEvent) {
    e.preventDefault(); setLoading(true)
    const res = await fetch('/api/agents', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    if (res.ok) {
      const a = await res.json()
      setAgents(p => [...p, a])
      setShowForm(false); setForm({ name: '', phone: '', email: '' })
    }
    setLoading(false)
  }

  async function toggleAgent(id: string, current: boolean) {
    const res = await fetch(`/api/agents/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: !current }),
    })
    if (res.ok) setAgents(p => p.map(a => a.id === id ? { ...a, isActive: !current } : a))
  }

  const inputCls = "w-full rounded-xl px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none text-sm"
  const inputStyle = { background: 'rgba(255,255,255,0.04)', border: '1px solid var(--brand-border)' }

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-white">مدیریت کارگزاران</h1>
          <p className="text-slate-400 text-sm mt-1">{agents.length} کارگزار</p>
        </div>
        {canEdit && (
          <button onClick={() => setShowForm(!showForm)}
            className="px-4 py-2 rounded-xl text-white text-sm flex items-center gap-2"
            style={{ background: 'linear-gradient(135deg,#4f5ef7,#3a3dec)' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            کارگزار جدید
          </button>
        )}
      </div>

      {showForm && canEdit && (
        <form onSubmit={addAgent} className="rounded-2xl p-5 mb-5 animate-slide-up"
          style={{ background: 'var(--brand-card)', border: '1px solid rgba(79,94,247,0.3)' }}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div>
              <label className="block text-xs text-slate-400 mb-1.5">نام کارگزار *</label>
              <input required value={form.name} onChange={e => setForm(p => ({...p, name: e.target.value}))}
                className={inputCls} style={inputStyle} placeholder="بانک ملت" />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1.5">تلفن</label>
              <input value={form.phone} onChange={e => setForm(p => ({...p, phone: e.target.value}))}
                className={inputCls} style={inputStyle} placeholder="021-12345678" />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1.5">ایمیل</label>
              <input type="email" value={form.email} onChange={e => setForm(p => ({...p, email: e.target.value}))}
                className={inputCls} style={inputStyle} placeholder="info@bank.ir" />
            </div>
          </div>
          <div className="flex gap-3">
            <button type="submit" disabled={loading}
              className="px-5 py-2 rounded-xl text-white text-sm disabled:opacity-50"
              style={{ background: 'linear-gradient(135deg,#4f5ef7,#3a3dec)' }}>
              {loading ? '...' : 'ثبت کارگزار'}
            </button>
            <button type="button" onClick={() => setShowForm(false)}
              className="px-4 py-2 rounded-xl text-slate-400 text-sm" style={{ border: '1px solid var(--brand-border)' }}>
              انصراف
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {agents.map(a => (
          <div key={a.id} className="rounded-2xl p-4"
            style={{ background: 'var(--brand-card)', border: '1px solid var(--brand-border)' }}>
            <div className="flex items-start justify-between mb-3">
              <div>
                <div className="font-medium text-white">{a.name}</div>
                <span className={`text-xs px-2 py-0.5 rounded-full mt-1 inline-block ${a.isActive ? 'text-green-400' : 'text-red-400'}`}
                  style={{ background: a.isActive ? 'rgba(34,197,94,0.15)' : 'rgba(239,68,68,0.15)' }}>
                  {a.isActive ? 'فعال' : 'غیرفعال'}
                </span>
              </div>
              {canEdit && (
                <button onClick={() => toggleAgent(a.id, a.isActive)}
                  className="text-xs text-slate-500 hover:text-slate-300 transition-colors">
                  {a.isActive ? 'غیرفعال' : 'فعال'}
                </button>
              )}
            </div>
            {a.phone && <div className="text-sm text-slate-400 flex items-center gap-2 mb-1">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.93 13.5 19.79 19.79 0 0 1 1.85 5 2 2 0 0 1 3.83 3h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 10.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 17z"/></svg>
              {a.phone}
            </div>}
            {a.email && <div className="text-sm text-slate-400 flex items-center gap-2">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
              {a.email}
            </div>}
          </div>
        ))}
      </div>
    </div>
  )
}
