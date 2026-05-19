'use client'

import { useState, useEffect } from 'react'

interface ReportData {
  total: number
  active: number
  done: number
  totalFeeReceived: number
  totalFeePaid: number
  profit: number
}

function fmt(n: number) { return n.toLocaleString('fa-IR') }

export default function ReportsPage() {
  const [data, setData] = useState<ReportData | null>(null)
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [status, setStatus] = useState('')
  const [loading, setLoading] = useState(false)

  async function fetchReport() {
    setLoading(true)
    const p = new URLSearchParams()
    if (from) p.set('from', from)
    if (to)   p.set('to', to)
    if (status) p.set('status', status)
    const res = await fetch(`/api/reports?${p}`)
    const d = await res.json()
    setData(d)
    setLoading(false)
  }

  useEffect(() => { fetchReport() }, [])

  async function exportExcel() {
    const p = new URLSearchParams({ format: 'excel' })
    if (from) p.set('from', from)
    if (to)   p.set('to', to)
    if (status) p.set('status', status)
    const res = await fetch(`/api/reports?${p}`)
    const blob = await res.blob()
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a'); a.href = url
    a.download = `transfers-${Date.now()}.xlsx`; a.click()
    URL.revokeObjectURL(url)
  }

  const inputCls = "rounded-xl px-4 py-2 text-sm text-white placeholder-slate-500 focus:outline-none"
  const inputStyle = { background: 'var(--brand-card)', border: '1px solid var(--brand-border)' }

  return (
    <div className="animate-fade-in">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-white">گزارش‌گیری</h1>
        <p className="text-slate-400 text-sm mt-1">آمار و خروجی حواله‌ها</p>
      </div>

      {/* فیلترها */}
      <div className="rounded-2xl p-5 mb-6 flex flex-wrap gap-4 items-end"
        style={{ background: 'var(--brand-card)', border: '1px solid var(--brand-border)' }}>
        <div>
          <label className="block text-xs text-slate-400 mb-1.5">از تاریخ</label>
          <input type="date" value={from} onChange={e => setFrom(e.target.value)} className={inputCls} style={inputStyle} />
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1.5">تا تاریخ</label>
          <input type="date" value={to} onChange={e => setTo(e.target.value)} className={inputCls} style={inputStyle} />
        </div>
        <div>
          <label className="block text-xs text-slate-400 mb-1.5">وضعیت</label>
          <select value={status} onChange={e => setStatus(e.target.value)} className={inputCls} style={inputStyle}>
            <option value="">همه</option>
            <option value="ACTIVE">در جریان</option>
            <option value="DONE">انجام‌شده</option>
          </select>
        </div>
        <button onClick={fetchReport} disabled={loading}
          className="px-5 py-2 rounded-xl text-white text-sm transition-all disabled:opacity-50"
          style={{ background: 'linear-gradient(135deg,#4f5ef7,#3a3dec)' }}>
          {loading ? 'در حال بارگذاری...' : 'نمایش گزارش'}
        </button>
        <button onClick={exportExcel}
          className="px-5 py-2 rounded-xl text-sm text-slate-300 hover:text-white transition-all flex items-center gap-2"
          style={{ border: '1px solid var(--brand-border)' }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
          دانلود Excel
        </button>
      </div>

      {/* کارت‌های آمار */}
      {data && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {[
            { label: 'کل حواله‌ها',       value: fmt(data.total),             color: '#4f5ef7' },
            { label: 'در جریان',           value: fmt(data.active),            color: '#ef4444' },
            { label: 'انجام‌شده',          value: fmt(data.done),              color: '#22c55e' },
            { label: 'کارمزد دریافتی',    value: fmt(data.totalFeeReceived),   color: '#f59e0b' },
            { label: 'کارمزد پرداختی',    value: fmt(data.totalFeePaid),       color: '#8b5cf6' },
            { label: 'سود خالص',           value: fmt(data.profit),            color: data.profit >= 0 ? '#22c55e' : '#ef4444' },
          ].map(s => (
            <div key={s.label} className="rounded-2xl p-5"
              style={{ background: 'var(--brand-card)', border: '1px solid var(--brand-border)' }}>
              <div className="text-2xl font-bold mb-1" style={{ color: s.color }}>{s.value}</div>
              <div className="text-slate-400 text-sm">{s.label}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
