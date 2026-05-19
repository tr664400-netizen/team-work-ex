'use client'

import { useState } from 'react'

interface User {
  id: string; username: string; fullName: string
  role: string; isActive: boolean; createdAt: string
}

const roleLabels: Record<string, string> = { ADMIN: 'مدیر', USER: 'کاربر', VIEWER: 'مشاهده‌کننده' }
const roleColors: Record<string, string> = {
  ADMIN:  'rgba(79,94,247,0.2)',
  USER:   'rgba(34,197,94,0.15)',
  VIEWER: 'rgba(234,179,8,0.15)',
}

export default function UsersClient({ initialUsers }: { initialUsers: User[] }) {
  const [users, setUsers] = useState(initialUsers)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ username: '', fullName: '', password: '', role: 'USER' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function addUser(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true); setError('')
    const res = await fetch('/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    if (res.ok) {
      const u = await res.json()
      setUsers(p => [...p, u])
      setShowForm(false)
      setForm({ username: '', fullName: '', password: '', role: 'USER' })
    } else {
      const d = await res.json(); setError(d.error)
    }
    setLoading(false)
  }

  async function toggleUser(id: string, current: boolean) {
    const res = await fetch(`/api/users/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: !current }),
    })
    if (res.ok) setUsers(p => p.map(u => u.id === id ? { ...u, isActive: !current } : u))
  }

  const inputCls = "w-full rounded-xl px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none text-sm"
  const inputStyle = { background: 'rgba(255,255,255,0.04)', border: '1px solid var(--brand-border)' }

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-white">مدیریت کاربران</h1>
          <p className="text-slate-400 text-sm mt-1">{users.length} کاربر</p>
        </div>
        <button onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 rounded-xl text-white text-sm flex items-center gap-2"
          style={{ background: 'linear-gradient(135deg,#4f5ef7,#3a3dec)' }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          کاربر جدید
        </button>
      </div>

      {showForm && (
        <form onSubmit={addUser} className="rounded-2xl p-5 mb-5 animate-slide-up"
          style={{ background: 'var(--brand-card)', border: '1px solid rgba(79,94,247,0.3)' }}>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
            <div>
              <label className="block text-xs text-slate-400 mb-1.5">نام کاربری</label>
              <input required value={form.username} onChange={e => setForm(p => ({...p, username: e.target.value}))}
                className={inputCls} style={inputStyle} placeholder="ahmad" />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1.5">نام کامل</label>
              <input required value={form.fullName} onChange={e => setForm(p => ({...p, fullName: e.target.value}))}
                className={inputCls} style={inputStyle} placeholder="احمد رضایی" />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1.5">رمز عبور</label>
              <input required type="password" value={form.password} onChange={e => setForm(p => ({...p, password: e.target.value}))}
                className={inputCls} style={inputStyle} placeholder="••••••" />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1.5">نقش</label>
              <select value={form.role} onChange={e => setForm(p => ({...p, role: e.target.value}))}
                className={inputCls} style={inputStyle}>
                <option value="USER">کاربر عادی</option>
                <option value="ADMIN">مدیر</option>
                <option value="VIEWER">مشاهده‌کننده</option>
              </select>
            </div>
          </div>
          {error && <p className="text-sm text-red-400 mb-3">{error}</p>}
          <div className="flex gap-3">
            <button type="submit" disabled={loading}
              className="px-5 py-2 rounded-xl text-white text-sm disabled:opacity-50"
              style={{ background: 'linear-gradient(135deg,#4f5ef7,#3a3dec)' }}>
              {loading ? '...' : 'ثبت کاربر'}
            </button>
            <button type="button" onClick={() => setShowForm(false)}
              className="px-4 py-2 rounded-xl text-slate-400 text-sm" style={{ border: '1px solid var(--brand-border)' }}>
              انصراف
            </button>
          </div>
        </form>
      )}

      <div className="rounded-2xl overflow-hidden" style={{ border: '1px solid var(--brand-border)' }}>
        <table className="w-full text-sm">
          <thead>
            <tr style={{ background: 'rgba(30,34,64,0.8)' }}>
              {['کاربر', 'نام کاربری', 'نقش', 'وضعیت', 'اقدام'].map(h => (
                <th key={h} className="text-right px-4 py-3 text-slate-400 font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id} className="border-t" style={{ borderColor: 'var(--brand-border)' }}>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-medium shrink-0"
                      style={{ background: 'linear-gradient(135deg,#4f5ef7,#3a3dec)' }}>
                      {u.fullName.charAt(0)}
                    </div>
                    <span className="text-white font-medium">{u.fullName}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-slate-400 font-mono">{u.username}</td>
                <td className="px-4 py-3">
                  <span className="text-xs px-2 py-1 rounded-full text-slate-300"
                    style={{ background: roleColors[u.role] }}>
                    {roleLabels[u.role]}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-1 rounded-full ${u.isActive ? 'text-green-400' : 'text-red-400'}`}
                    style={{ background: u.isActive ? 'rgba(34,197,94,0.15)' : 'rgba(239,68,68,0.15)' }}>
                    {u.isActive ? 'فعال' : 'غیرفعال'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <button onClick={() => toggleUser(u.id, u.isActive)}
                    className={`text-xs px-3 py-1.5 rounded-lg transition-all ${
                      u.isActive
                        ? 'text-red-400 hover:bg-red-500/10'
                        : 'text-green-400 hover:bg-green-500/10'
                    }`} style={{ border: '1px solid var(--brand-border)' }}>
                    {u.isActive ? 'غیرفعال کردن' : 'فعال کردن'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
