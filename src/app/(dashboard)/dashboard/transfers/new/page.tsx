import { prisma } from '@/lib/prisma'
import NewTransferForm from '@/components/transfers/NewTransferForm'
import { getSession } from '@/lib/auth'
import { redirect } from 'next/navigation'

export default async function NewTransferPage() {
  const session = await getSession()
  if (session?.role === 'VIEWER') redirect('/dashboard')

  const [users, agents] = await Promise.all([
    prisma.user.findMany({ where: { isActive: true }, select: { id: true, fullName: true } }),
    prisma.agent.findMany({ where: { isActive: true }, select: { id: true, name: true } }),
  ])

  return (
    <div className="animate-fade-in max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-white">ثبت حواله جدید</h1>
        <p className="text-slate-400 text-sm mt-1">اطلاعات حواله را وارد کنید</p>
      </div>
      <NewTransferForm users={users} agents={agents} currentUserId={session!.id} />
    </div>
  )
}
