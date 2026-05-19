'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Role } from '@/types'

interface NavItem {
  href: string
  label: string
  icon: React.ReactNode
  adminOnly?: boolean
}

const Icon = ({ d }: { d: string }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
)

const navItems: NavItem[] = [
  { href: '/dashboard',           label: 'داشبورد',             icon: <Icon d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /> },
  { href: '/dashboard/transfers/new', label: 'ثبت حواله جدید', icon: <Icon d="M12 5v14M5 12h14" /> },
  { href: '/dashboard/active',    label: 'کارهای در جریان',     icon: <Icon d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4" /> },
  { href: '/dashboard/completed', label: 'کارهای انجام‌شده',    icon: <Icon d="M20 6L9 17l-5-5" /> },
  { href: '/dashboard/reports',   label: 'گزارش‌گیری',          icon: <Icon d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6 M16 13H8 M16 17H8 M10 9H8" /> },
  { href: '/dashboard/users',     label: 'مدیریت کاربران',      icon: <Icon d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2 M23 21v-2a4 4 0 0 0-3-3.87 M16 3.13a4 4 0 0 1 0 7.75" />, adminOnly: true },
  { href: '/dashboard/agents',    label: 'مدیریت کارگزاران',    icon: <Icon d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z M12 7v3M12 13h.01" /> },
]

export default function Sidebar({ role }: { role: Role }) {
  const pathname = usePathname()
  const router = useRouter()

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/login')
  }

  const visible = navItems.filter(n => !n.adminOnly || role === 'ADMIN')

  return (
    <aside
      className="w-64 flex flex-col py-6 shrink-0"
      style={{ background: 'var(--brand-card)', borderLeft: '1px solid var(--brand-border)' }}
    >
      {/* لوگو */}
      <div className="px-6 mb-8">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
            style={{ background: 'linear-gradient(135deg,#4f5ef7,#3a3dec)' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17 1l4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/>
              <path d="M7 23l-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>
            </svg>
          </div>
          <div>
            <div className="text-white font-semibold text-sm leading-tight">TeamWork</div>
            <div className="text-slate-500 text-xs">Transfer System</div>
          </div>
        </div>
      </div>

      {/* منو */}
      <nav className="flex-1 px-3 space-y-1">
        {visible.map(item => {
          const active = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href))
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all duration-200 group ${
                active
                  ? 'text-white font-medium'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
              }`}
              style={active ? { background: 'rgba(79,94,247,0.2)', border: '1px solid rgba(79,94,247,0.3)' } : {}}
            >
              <span className={active ? 'text-primary-400' : 'text-slate-600 group-hover:text-slate-400'}>
                {item.icon}
              </span>
              {item.label}
            </Link>
          )
        })}
      </nav>

      {/* خروج */}
      <div className="px-3 pt-4" style={{ borderTop: '1px solid var(--brand-border)' }}>
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all duration-200"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
          </svg>
          خروج از سیستم
        </button>
      </div>
    </aside>
  )
}
