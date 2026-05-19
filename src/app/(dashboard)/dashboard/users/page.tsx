import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import { redirect } from 'next/navigation'
import UsersClient from './UsersClient'

export default async function UsersPage() {
  const session = await getSession()
  if (session?.role !== 'ADMIN') redirect('/dashboard')

  const users = await prisma.user.findMany({ orderBy: { createdAt: 'asc' } })
  return <UsersClient initialUsers={JSON.parse(JSON.stringify(users))} />
}
