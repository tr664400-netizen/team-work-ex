import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import { createAuditLog, Actions } from '@/lib/audit'

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getSession()
  if (!session || session.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { isActive } = await req.json()
  const user = await prisma.user.update({ where: { id: params.id }, data: { isActive } })

  await createAuditLog({
    action: isActive ? Actions.USER_UPDATE : Actions.USER_DEACTIVATE,
    entityType: 'User',
    entityId: params.id,
    userId: session.id,
  })

  const { password: _, ...safe } = user
  return NextResponse.json(safe)
}
