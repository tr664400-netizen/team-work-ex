import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import { createAuditLog, Actions } from '@/lib/audit'

const include = {
  assignedUser: { select: { id: true, fullName: true } },
  agent: { select: { id: true, name: true } },
}

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const transfer = await prisma.transfer.findUnique({ where: { id: params.id }, include })
  if (!transfer) return NextResponse.json({ error: 'پیدا نشد' }, { status: 404 })
  return NextResponse.json(transfer)
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (session.role === 'VIEWER') return NextResponse.json({ error: 'دسترسی ندارید' }, { status: 403 })

  try {
    const body = await req.json()
    const { action, ...fields } = body

    let data: Record<string, unknown> = {}
    let logAction = Actions.TRANSFER_UPDATE

    if (action === 'complete') {
      data = {
        isCompleted:       true,
        status:            'DONE',
        completedAt:       new Date(),
        documentsReceived: true,
        finalSheetSent:    true,
        customerConfirmed: true,
      }
      logAction = Actions.TRANSFER_COMPLETE
    } else if (action === 'docs_received') {
      data = { documentsReceived: true }
      logAction = Actions.DOCS_RECEIVED
    } else if (action === 'final_sent') {
      data = { finalSheetSent: true }
      logAction = Actions.FINAL_SHEET_SENT
    } else if (action === 'customer_confirmed') {
      data = { customerConfirmed: true }
      logAction = Actions.CUSTOMER_CONFIRMED
    } else {
      // ویرایش عادی
      if (fields.feePaid !== undefined)    data.feePaid    = fields.feePaid
      if (fields.feeReceived !== undefined) data.feeReceived = fields.feeReceived
      if (fields.customerName)  data.customerName  = fields.customerName
      if (fields.description !== undefined) data.description = fields.description
      if (fields.agentId)       data.agentId       = fields.agentId
      if (fields.assignedUserId) data.assignedUserId = fields.assignedUserId
      if (fields.endDate)       data.endDate       = new Date(fields.endDate)
    }

    const transfer = await prisma.transfer.update({ where: { id: params.id }, data, include })

    await createAuditLog({
      action: logAction,
      entityType: 'Transfer',
      entityId: params.id,
      userId: session.id,
      transferId: params.id,
    })

    return NextResponse.json(transfer)
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'خطای سرور' }, { status: 500 })
  }
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  const session = await getSession()
  if (!session || session.role !== 'ADMIN') {
    return NextResponse.json({ error: 'فقط مدیر می‌تواند حذف کند' }, { status: 403 })
  }

  await prisma.transfer.delete({ where: { id: params.id } })

  await createAuditLog({
    action: Actions.TRANSFER_DELETE,
    entityType: 'Transfer',
    entityId: params.id,
    userId: session.id,
  })

  return NextResponse.json({ ok: true })
}
