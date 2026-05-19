'use client'

import { SessionUser } from '@/types'

const roleLabels: Record<string, { label: string; color: string }> = {
  ADMIN:  { label: 'مدیر سیستم',   color: 'rgba(79,94,247,0.2)'  },
  USER:   { label: 'کاربر',         color: 'rgba(34,197,94,0.15)' },
  VIEWER: { label: 'مشاهده‌کننده', color: 'rgba(234,179,8,0.15)' },
}

export default function TopBar({ user }: { user: SessionUser }) {
  const role = roleLabels[user.role]

  return (
    <header
      className="h-16 flex items-center justify-between px-6 shrink-0"
      style={{ borderBottom: '1px solid var(--brand-border)', background: 'var(--brand-card)' }}
    >
      <div className="text-slate-400 text-sm" id="page-title" />

      <div className="flex items-center gap-3">
        <span
          className="text-xs px-3 py-1 rounded-full"
          style={{ background: role.color, color: '#e2e8f0' }}
        >
          {role.label}
        </span>
        <div className="flex items-center gap-2">
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-medium shrink-0"
            style={{ background: 'linear-gradient(135deg,#4f5ef7,#3a3dec)' }}
          >
            {user.fullName.charAt(0)}
          </div>
          <span className="text-sm text-white font-medium">{user.fullName}</span>
        </div>
      </div>
    </header>
  )
}
