import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import ActiveTransfersList from '@/components/transfers/ActiveTransfersList'

export default async function ActivePage() {
  const session = await getSession()

  const [transfers, users, agents] = await Promise.all([
    prisma.transfer.findMany({
      where: { status: 'ACTIVE' },
      include: {
        assignedUser: { select: { id: true, fullName: true } },
        agent:        { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.user.findMany({ where: { isActive: true }, select: { id: true, fullName: true } }),
    prisma.agent.findMany({ where: { isActive: true }, select: { id: true, name: true } }),
  ])

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-white">کارهای در حال اجرا</h1>
          <p className="text-slate-400 text-sm mt-1">{transfers.length} حواله فعال</p>
        </div>
      </div>
      <ActiveTransfersList
        initialTransfers={JSON.parse(JSON.stringify(transfers))}
        users={users}
        agents={agents}
        canEdit={session?.role !== 'VIEWER'}
      />
    </div>
  )
}
