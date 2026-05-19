import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import { createAuditLog, Actions } from '@/lib/audit'

export async function GET() {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const agents = await prisma.agent.findMany({ orderBy: { name: 'asc' } })
  return NextResponse.json(agents)
}

export async function POST(req: NextRequest) {
  const session = await getSession()
  if (!session || session.role === 'VIEWER') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { name, phone, email } = await req.json()
  if (!name) return NextResponse.json({ error: 'نام کارگزار الزامی است' }, { status: 400 })

  const agent = await prisma.agent.create({ data: { name, phone: phone || null, email: email || null } })

  await createAuditLog({
    action: Actions.AGENT_CREATE,
    details: `کارگزار ${name}`,
    entityType: 'Agent',
    entityId: agent.id,
    userId: session.id,
  })

  return NextResponse.json(agent, { status: 201 })
}
