import { prisma } from '@/lib/prisma'
import Link from 'next/link'

function formatDate(d: string | Date) {
  return new Date(d).toLocaleDateString('fa-IR')
}
function formatMoney(n: unknown) {
  return Number(n).toLocaleString('fa-IR')
}

export default async function CompletedPage({
  searchParams,
}: {
  searchParams: { page?: string; search?: string }
}) {
  const page  = Math.max(1, Number(searchParams.page || 1))
  const limit = 20
  const search = searchParams.search || ''

  const where = {
    status: 'DONE' as const,
    ...(search ? { customerName: { contains: search, mode: 'insensitive' as const } } : {}),
  }

  const [transfers, total] = await Promise.all([
    prisma.transfer.findMany({
      where,
      include: {
        assignedUser: { select: { fullName: true } },
        agent:        { select: { name: true } },
      },
      orderBy: { completedAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.transfer.count({ where }),
  ])

  const pages = Math.ceil(total / limit)

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-white">کارهای نهایی انجام‌شده</h1>
          <p className="text-slate-400 text-sm mt-1">{total} حواله تکمیل‌شده</p>
        </div>
        <form className="flex gap-2">
          <input
            name="search"
            defaultValue={search}
            placeholder="جستجو..."
            className="rounded-xl px-4 py-2 text-sm text-white placeholder-slate-500 focus:outline-none"
            style={{ background: 'var(--brand-card)', border: '1px solid var(--brand-border)' }}
          />
          <button type="submit" className="px-4 py-2 rounded-xl text-sm text-white"
            style={{ background: 'linear-gradient(135deg,#4f5ef7,#3a3dec)' }}>
            جستجو
          </button>
        </form>
      </div>

      <div className="rounded-2xl overflow-hidden" style={{ border: '1px solid var(--brand-border)' }}>
        <table className="w-full text-sm">
          <thead>
            <tr style={{ background: 'rgba(30,34,64,0.8)' }}>
              {['مشتری', 'مسئول', 'کارگزار', 'کارمزد پرداختی', 'کارمزد دریافتی', 'تاریخ شروع', 'تاریخ اتمام', 'وضعیت'].map(h => (
                <th key={h} className="text-right px-4 py-3 text-slate-400 font-medium whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {transfers.length === 0 && (
              <tr>
                <td colSpan={8} className="text-center py-12 text-slate-500">حواله‌ای یافت نشد</td>
              </tr>
            )}
            {transfers.map(t => (
              <tr key={t.id} className="row-done border-t" style={{ borderColor: 'var(--brand-border)' }}>
                <td className="px-4 py-3">
                  <div className="font-medium text-white">{t.customerName}</div>
                  {t.description && <div className="text-xs text-slate-500">{t.description}</div>}
                </td>
                <td className="px-4 py-3 text-slate-300">{t.assignedUser.fullName}</td>
                <td className="px-4 py-3 text-slate-300">{t.agent.name}</td>
                <td className="px-4 py-3 text-slate-300 font-mono">{formatMoney(t.feePaid)}</td>
                <td className="px-4 py-3 text-slate-300 font-mono">{formatMoney(t.feeReceived)}</td>
                <td className="px-4 py-3 text-slate-400">{formatDate(t.startDate)}</td>
                <td className="px-4 py-3 text-slate-400">{t.completedAt ? formatDate(t.completedAt) : '—'}</td>
                <td className="px-4 py-3">
                  <span className="text-xs px-2 py-1 rounded-full text-green-400"
                    style={{ background: 'rgba(34,197,94,0.15)' }}>
                    ✓ انجام شد
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* صفحه‌بندی */}
      {pages > 1 && (
        <div className="flex justify-center gap-2 mt-4">
          {Array.from({ length: pages }, (_, i) => i + 1).map(p => (
            <Link
              key={p}
              href={`?page=${p}${search ? `&search=${search}` : ''}`}
              className={`w-9 h-9 rounded-xl flex items-center justify-center text-sm transition-all ${
                p === page ? 'text-white' : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
              style={p === page ? { background: 'linear-gradient(135deg,#4f5ef7,#3a3dec)' } : {}}
            >
              {p}
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
