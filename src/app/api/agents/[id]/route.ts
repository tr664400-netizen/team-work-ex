import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getSession()
  if (!session || session.role === 'VIEWER') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const body = await req.json()
  const agent = await prisma.agent.update({ where: { id: params.id }, data: body })
  return NextResponse.json(agent)
}
