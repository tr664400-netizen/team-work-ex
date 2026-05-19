import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import { createAuditLog, Actions } from '@/lib/audit'
import { z } from 'zod'

const TransferSchema = z.object({
  customerName:  z.string().min(2, 'نام مشتری الزامی است'),
  description:   z.string().optional(),
  feePaid:       z.number().min(0),
  feeReceived:   z.number().min(0),
  startDate:     z.string(),
  endDate:       z.string().optional().nullable(),
  assignedUserId: z.string().min(1),
  agentId:       z.string().min(1),
})

const include = {
  assignedUser: { select: { id: true, fullName: true } },
  agent:        { select: { id: true, name: true } },
}

export async function GET(req: NextRequest) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = req.nextUrl
  const status    = searchParams.get('status')
  const search    = searchParams.get('search') || ''
  const agentId   = searchParams.get('agentId')
  const userId    = searchParams.get('userId')
  const from      = searchParams.get('from')
  const to        = searchParams.get('to')
  const page      = Math.max(1, Number(searchParams.get('page') || 1))
  const limit     = Math.min(50, Number(searchParams.get('limit') || 20))

  const where: Record<string, unknown> = {}
  if (status)  where.status  = status
  if (agentId) where.agentId = agentId
  if (userId)  where.assignedUserId = userId
  if (search)  where.customerName = { contains: search, mode: 'insensitive' }
  if (from || to) {
    where.startDate = {}
    if (from) (where.startDate as Record<string,unknown>).gte = new Date(from)
    if (to)   (where.startDate as Record<string,unknown>).lte = new Date(to)
  }

  const [items, total] = await Promise.all([
    prisma.transfer.findMany({ where, include, orderBy: { createdAt: 'desc' }, skip: (page - 1) * limit, take: limit }),
    prisma.transfer.count({ where }),
  ])

  return NextResponse.json({ items, total, page, pages: Math.ceil(total / limit) })
}

export async function POST(req: NextRequest) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (session.role === 'VIEWER') return NextResponse.json({ error: 'دسترسی ندارید' }, { status: 403 })

  try {
    const body = await req.json()
    const data = TransferSchema.parse(body)

    const transfer = await prisma.transfer.create({
      data: {
        ...data,
        feePaid:    data.feePaid,
        feeReceived: data.feeReceived,
        startDate:  new Date(data.startDate),
        endDate:    data.endDate ? new Date(data.endDate) : null,
      },
      include,
    })

    await createAuditLog({
      action: Actions.TRANSFER_CREATE,
      details: `حواله برای ${data.customerName}`,
      entityType: 'Transfer',
      entityId: transfer.id,
      userId: session.id,
      transferId: transfer.id,
    })

    return NextResponse.json(transfer, { status: 201 })
  } catch (e) {
    if (e instanceof z.ZodError) return NextResponse.json({ error: e.errors[0].message }, { status: 400 })
    console.error(e)
    return NextResponse.json({ error: 'خطای سرور' }, { status: 500 })
  }
}
