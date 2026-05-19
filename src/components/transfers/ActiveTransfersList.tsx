'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

interface Transfer {
  id: string
  customerName: string
  description: string | null
  feePaid: number
  feeReceived: number
  startDate: string
  endDate: string | null
  status: string
  documentsReceived: boolean
  finalSheetSent: boolean
  customerConfirmed: boolean
  isCompleted: boolean
  assignedUser: { id: string; fullName: string }
  agent: { id: string; name: string }
}

interface Props {
  initialTransfers: Transfer[]
  users: { id: string; fullName: string }[]
  agents: { id: string; name: string }[]
  canEdit: boolean
}

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('fa-IR')
}
function formatMoney(n: number) {
  return Number(n).toLocaleString('fa-IR')
}

function CheckStep({
  done, label, action, transferId, onUpdate, canEdit
}: {
  done: boolean; label: string; action: string; transferId: string
  onUpdate: (id: string, action: string) => void; canEdit: boolean
}) {
  return (
    <button
      onClick={() => !done && canEdit && onUpdate(transferId, action)}
      disabled={done || !canEdit}
      className={`flex items-center gap-1.5 text-xs px-2 py-1 rounded-lg transition-all ${
        done
          ? 'text-green-400 cursor-default'
          : canEdit
            ? 'text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer'
            : 'text-slate-600 cursor-default'
      }`}
    >
      <span className={`w-4 h-4 rounded flex items-center justify-center shrink-0 ${
        done ? 'bg-green-500/20 text-green-400' : 'border border-slate-600'
      }`}>
        {done && (
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
        )}
      </span>
      {label}
    </button>
  )
}

export default function ActiveTransfersList({ initialTransfers, users, agents, canEdit }: Props) {
  const router = useRouter()
  const [transfers, setTransfers] = useState(initialTransfers)
  const [search, setSearch] = useState('')
  const [filterUser, setFilterUser] = useState('')
  const [filterAgent, setFilterAgent] = useState('')
  const [completing, setCompleting] = useState<string | null>(null)
  const [loading, setLoading] = useState<string | null>(null)

  const filtered = transfers.filter(t => {
    if (search && !t.customerName.includes(search)) return false
    if (filterUser && t.assignedUser.id !== filterUser) return false
    if (filterAgent && t.agent.id !== filterAgent) return false
    return true
  })

  async function handleAction(id: string, action: string) {
    setLoading(id + action)
    try {
      const res = await fetch(`/api/transfers/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      })
      if (res.ok) {
        const updated = await res.json()
        setTransfers(prev =>
          action === 'complete'
            ? prev.filter(t => t.id !== id)
            : prev.map(t => t.id === id ? { ...t, ...updated } : t)
        )
        if (action === 'complete') router.refresh()
      }
    } finally {
      setLoading(null)
      setCompleting(null)
    }
  }

  return (
    <div>
      {/* فیلترها */}
      <div className="flex flex-wrap gap-3 mb-5">
        <input
          type="text"
          placeholder="جستجوی نام مشتری..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="rounded-xl px-4 py-2 text-sm text-white placeholder-slate-500 focus:outline-none min-w-[200px]"
          style={{ background: 'var(--brand-card)', border: '1px solid var(--brand-border)' }}
        />
        <select
          value={filterUser}
          onChange={e => setFilterUser(e.target.value)}
          className="rounded-xl px-4 py-2 text-sm text-white focus:outline-none"
          style={{ background: 'var(--brand-card)', border: '1px solid var(--brand-border)' }}
        >
          <option value="">همه کاربران</option>
          {users.map(u => <option key={u.id} value={u.id}>{u.fullName}</option>)}
        </select>
        <select
          value={filterAgent}
          onChange={e => setFilterAgent(e.target.value)}
          className="rounded-xl px-4 py-2 text-sm text-white focus:outline-none"
          style={{ background: 'var(--brand-card)', border: '1px solid var(--brand-border)' }}
        >
          <option value="">همه کارگزاران</option>
          {agents.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
        </select>
      </div>

      {/* جدول */}
      <div className="rounded-2xl overflow-hidden" style={{ border: '1px solid var(--brand-border)' }}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ background: 'rgba(30,34,64,0.8)' }}>
                {['مشتری', 'مسئول', 'کارگزار', 'کارمزد پرداختی', 'کارمزد دریافتی', 'تاریخ شروع', 'مراحل', 'اقدام'].map(h => (
                  <th key={h} className="text-right px-4 py-3 text-slate-400 font-medium whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className="text-center py-12 text-slate-500">
                    حواله‌ای یافت نشد
                  </td>
                </tr>
              )}
              {filtered.map((t, i) => (
                <tr
                  key={t.id}
                  className="row-active border-t transition-colors"
                  style={{ borderColor: 'var(--brand-border)', animationDelay: `${i * 30}ms` }}
                >
                  <td className="px-4 py-3">
                    <div className="font-medium text-white">{t.customerName}</div>
                    {t.description && <div className="text-xs text-slate-500 mt-0.5">{t.description}</div>}
                  </td>
                  <td className="px-4 py-3 text-slate-300 whitespace-nowrap">{t.assignedUser.fullName}</td>
                  <td className="px-4 py-3 text-slate-300 whitespace-nowrap">{t.agent.name}</td>
                  <td className="px-4 py-3 text-slate-300 whitespace-nowrap font-mono">{formatMoney(t.feePaid)}</td>
                  <td className="px-4 py-3 text-slate-300 whitespace-nowrap font-mono">{formatMoney(t.feeReceived)}</td>
                  <td className="px-4 py-3 text-slate-400 whitespace-nowrap">{formatDate(t.startDate)}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-col gap-1">
                      <CheckStep done={t.documentsReceived} label="دریافت مدارک"       action="docs_received"       transferId={t.id} onUpdate={handleAction} canEdit={canEdit} />
                      <CheckStep done={t.finalSheetSent}    label="ارسال برگه نهایی"  action="final_sent"          transferId={t.id} onUpdate={handleAction} canEdit={canEdit} />
                      <CheckStep done={t.customerConfirmed} label="تایید مشتری"        action="customer_confirmed"  transferId={t.id} onUpdate={handleAction} canEdit={canEdit} />
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    {canEdit && (
                      completing === t.id ? (
                        <div className="flex flex-col gap-2">
                          <p className="text-xs text-yellow-400">اتمام کار تایید می‌شود؟</p>
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleAction(t.id, 'complete')}
                              disabled={loading === t.id + 'complete'}
                              className="text-xs px-3 py-1.5 rounded-lg bg-green-500/20 text-green-400 hover:bg-green-500/30 transition-all"
                            >
                              {loading === t.id + 'complete' ? '...' : 'بله'}
                            </button>
                            <button
                              onClick={() => setCompleting(null)}
                              className="text-xs px-3 py-1.5 rounded-lg bg-slate-700 text-slate-300 hover:bg-slate-600 transition-all"
                            >
                              خیر
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          onClick={() => setCompleting(t.id)}
                          className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg text-slate-400 hover:text-green-400 hover:bg-green-500/10 transition-all whitespace-nowrap"
                          style={{ border: '1px solid var(--brand-border)' }}
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="20 6 9 17 4 12"/></svg>
                          تکمیل کار
                        </button>
                      )
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
