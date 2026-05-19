import { getSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import Link from 'next/link'

interface AppIcon {
  href: string
  label: string
  sublabel?: string
  gradient: string
  icon: React.ReactNode
  badge?: number | string
  adminOnly?: boolean
}

const Ico = ({ d, d2 }: { d: string; d2?: string }) => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />{d2 && <path d={d2} />}
  </svg>
)

export default async function DashboardPage() {
  const session = await getSession()
  const [activeCount, doneCount, userCount, agentCount] = await Promise.all([
    prisma.transfer.count({ where: { status: 'ACTIVE' } }),
    prisma.transfer.count({ where: { status: 'DONE' } }),
    prisma.user.count({ where: { isActive: true } }),
    prisma.agent.count({ where: { isActive: true } }),
  ])

  const now = new Date()
  const dateStr = now.toLocaleDateString('fa-IR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })

  const icons: AppIcon[] = [
    {
      href: '/dashboard/transfers/new',
      label: 'ثبت حواله',
      sublabel: 'جدید',
      gradient: 'linear-gradient(135deg,#4f5ef7,#6366f1)',
      icon: <Ico d="M12 5v14M5 12h14" />,
    },
    {
      href: '/dashboard/active',
      label: 'در جریان',
      sublabel: `${activeCount} حواله`,
      gradient: 'linear-gradient(135deg,#ef4444,#dc2626)',
      icon: <Ico d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4" />,
      badge: activeCount,
    },
    {
      href: '/dashboard/completed',
      label: 'انجام‌شده',
      sublabel: `${doneCount} حواله`,
      gradient: 'linear-gradient(135deg,#22c55e,#16a34a)',
      icon: <Ico d="M20 6L9 17l-5-5" />,
    },
    {
      href: '/dashboard/reports',
      label: 'گزارش‌گیری',
      sublabel: 'Excel · PDF',
      gradient: 'linear-gradient(135deg,#f59e0b,#d97706)',
      icon: <Ico d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" d2="M14 2v6h6M16 13H8M16 17H8M10 9H8" />,
    },
    {
      href: '/dashboard/users',
      label: 'کاربران',
      sublabel: `${userCount} کاربر`,
      gradient: 'linear-gradient(135deg,#8b5cf6,#7c3aed)',
      icon: <Ico d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" d2="M9 7m0 4a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" />,
      adminOnly: true,
    },
    {
      href: '/dashboard/agents',
      label: 'کارگزاران',
      sublabel: `${agentCount} کارگزار`,
      gradient: 'linear-gradient(135deg,#06b6d4,#0891b2)',
      icon: <Ico d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" d2="M12 7v3M12 13h.01" />,
    },
  ]

  const visibleIcons = icons.filter(i => !i.adminOnly || session?.role === 'ADMIN')

  return (
    <div className="animate-fade-in">
      {/* خوشامد */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">
          سلام، {session?.fullName} 👋
        </h1>
        <p className="text-slate-400 text-sm mt-1">{dateStr}</p>
      </div>

      {/* کارت‌های آمار سریع */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        {[
          { label: 'در جریان', value: activeCount, color: '#ef4444' },
          { label: 'انجام‌شده', value: doneCount, color: '#22c55e' },
          { label: 'کاربران فعال', value: userCount, color: '#4f5ef7' },
          { label: 'کارگزاران', value: agentCount, color: '#f59e0b' },
        ].map(s => (
          <div
            key={s.label}
            className="rounded-2xl p-4"
            style={{ background: 'var(--brand-card)', border: '1px solid var(--brand-border)' }}
          >
            <div className="text-3xl font-bold mb-1" style={{ color: s.color }}>{s.value}</div>
            <div className="text-slate-400 text-sm">{s.label}</div>
          </div>
        ))}
      </div>

      {/* آیکون‌های iOS */}
      <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-5">
        {visibleIcons.map((icon, i) => (
          <Link
            key={icon.href}
            href={icon.href}
            className="flex flex-col items-center gap-2 group animate-slide-up"
            style={{ animationDelay: `${i * 60}ms` }}
          >
            <div className="relative">
              {icon.badge ? (
                <span
                  className="absolute -top-1 -left-1 w-5 h-5 rounded-full text-white text-xs flex items-center justify-center z-10 font-bold"
                  style={{ background: '#ef4444', fontSize: '10px' }}
                >
                  {icon.badge > 9 ? '9+' : icon.badge}
                </span>
              ) : null}
              <div
                className="w-16 h-16 rounded-2xl flex items-center justify-center transition-all duration-200 group-hover:scale-110 group-active:scale-95 shadow-lg"
                style={{ background: icon.gradient }}
              >
                {icon.icon}
              </div>
            </div>
            <div className="text-center">
              <div className="text-xs text-white font-medium leading-tight">{icon.label}</div>
              {icon.sublabel && (
                <div className="text-xs text-slate-500 leading-tight mt-0.5">{icon.sublabel}</div>
              )}
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
