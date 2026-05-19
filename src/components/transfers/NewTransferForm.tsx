'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

interface Props {
  users: { id: string; fullName: string }[]
  agents: { id: string; name: string }[]
  currentUserId: string
}

export default function NewTransferForm({ users, agents, currentUserId }: Props) {
  const router = useRouter()
  const [form, setForm] = useState({
    customerName:   '',
    description:    '',
    feePaid:        '',
    feeReceived:    '',
    startDate:      new Date().toISOString().split('T')[0],
    endDate:        '',
    assignedUserId: currentUserId,
    agentId:        agents[0]?.id || '',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function set(k: string, v: string) {
    setForm(p => ({ ...p, [k]: v }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const res = await fetch('/api/transfers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          feePaid:    Number(form.feePaid),
          feeReceived: Number(form.feeReceived),
          endDate:    form.endDate || null,
        }),
      })

      if (res.ok) {
        router.push('/dashboard/active')
        router.refresh()
      } else {
        const d = await res.json()
        setError(d.error || 'خطا در ثبت')
      }
    } finally {
      setLoading(false)
    }
  }

  const inputCls = "w-full rounded-xl px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none transition-all text-sm"
  const inputStyle = { background: 'rgba(255,255,255,0.04)', border: '1px solid var(--brand-border)' }
  const labelCls = "block text-sm text-slate-400 mb-1.5"

  return (
    <form onSubmit={handleSubmit}>
      <div className="rounded-2xl p-6 space-y-5" style={{ background: 'var(--brand-card)', border: '1px solid var(--brand-border)' }}>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className={labelCls}>نام مشتری *</label>
            <input type="text" required placeholder="محمد حسینی" value={form.customerName}
              onChange={e => set('customerName', e.target.value)} className={inputCls} style={inputStyle} />
          </div>
          <div>
            <label className={labelCls}>توضیحات</label>
            <input type="text" placeholder="انتقال به ترکیه..." value={form.description}
              onChange={e => set('description', e.target.value)} className={inputCls} style={inputStyle} />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className={labelCls}>کارمزد پرداختی (ریال) *</label>
            <input type="number" required min="0" placeholder="500000" value={form.feePaid}
              onChange={e => set('feePaid', e.target.value)} className={inputCls} style={inputStyle} />
          </div>
          <div>
            <label className={labelCls}>کارمزد دریافتی (ریال) *</label>
            <input type="number" required min="0" placeholder="450000" value={form.feeReceived}
              onChange={e => set('feeReceived', e.target.value)} className={inputCls} style={inputStyle} />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className={labelCls}>تاریخ شروع *</label>
            <input type="date" required value={form.startDate}
              onChange={e => set('startDate', e.target.value)} className={inputCls} style={inputStyle} />
          </div>
          <div>
            <label className={labelCls}>تاریخ تخمینی اتمام</label>
            <input type="date" value={form.endDate}
              onChange={e => set('endDate', e.target.value)} className={inputCls} style={inputStyle} />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className={labelCls}>کاربر مسئول *</label>
            <select required value={form.assignedUserId}
              onChange={e => set('assignedUserId', e.target.value)} className={inputCls} style={inputStyle}>
              {users.map(u => <option key={u.id} value={u.id}>{u.fullName}</option>)}
            </select>
          </div>
          <div>
            <label className={labelCls}>کارگزار *</label>
            <select required value={form.agentId}
              onChange={e => set('agentId', e.target.value)} className={inputCls} style={inputStyle}>
              <option value="">انتخاب کارگزار...</option>
              {agents.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
            </select>
          </div>
        </div>

        {error && (
          <div className="rounded-xl px-4 py-3 text-sm text-red-300"
            style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)' }}>
            {error}
          </div>
        )}

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 py-2.5 rounded-xl text-white font-medium transition-all disabled:opacity-50"
            style={{ background: 'linear-gradient(135deg,#4f5ef7,#3a3dec)' }}
          >
            {loading ? 'در حال ثبت...' : 'ثبت حواله'}
          </button>
          <button
            type="button"
            onClick={() => router.back()}
            className="px-6 py-2.5 rounded-xl text-slate-400 hover:text-white transition-all"
            style={{ border: '1px solid var(--brand-border)' }}
          >
            انصراف
          </button>
        </div>
      </div>
    </form>
  )
}
