import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import ExcelJS from 'exceljs'

export async function GET(req: NextRequest) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = req.nextUrl
  const format = searchParams.get('format') || 'json'
  const status = searchParams.get('status') || undefined
  const from   = searchParams.get('from')
  const to     = searchParams.get('to')

  const where: Record<string, unknown> = {}
  if (status) where.status = status
  if (from || to) {
    where.startDate = {}
    if (from) (where.startDate as Record<string,unknown>).gte = new Date(from)
    if (to)   (where.startDate as Record<string,unknown>).lte = new Date(to)
  }

  const transfers = await prisma.transfer.findMany({
    where,
    include: {
      assignedUser: { select: { fullName: true } },
      agent: { select: { name: true } },
    },
    orderBy: { createdAt: 'desc' },
  })

  if (format === 'excel') {
    const wb = new ExcelJS.Workbook()
    wb.creator = 'TeamWork Transfer'
    const ws = wb.addWorksheet('حواله‌ها', { views: [{ rightToLeft: true }] })

    ws.columns = [
      { header: 'نام مشتری',      key: 'customerName',  width: 20 },
      { header: 'مسئول',          key: 'assignedUser',  width: 16 },
      { header: 'کارگزار',        key: 'agent',         width: 16 },
      { header: 'کارمزد پرداختی', key: 'feePaid',       width: 18 },
      { header: 'کارمزد دریافتی', key: 'feeReceived',   width: 18 },
      { header: 'وضعیت',          key: 'status',        width: 12 },
      { header: 'تاریخ شروع',     key: 'startDate',     width: 14 },
      { header: 'تاریخ اتمام',    key: 'completedAt',   width: 14 },
    ]

    // استایل هدر
    ws.getRow(1).eachCell(cell => {
      cell.fill   = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1e2240' } }
      cell.font   = { bold: true, color: { argb: 'FFe2e8f0' }, name: 'Vazirmatn' }
      cell.alignment = { horizontal: 'right', vertical: 'middle' }
    })

    transfers.forEach(t => {
      ws.addRow({
        customerName: t.customerName,
        assignedUser: t.assignedUser.fullName,
        agent:        t.agent.name,
        feePaid:      Number(t.feePaid),
        feeReceived:  Number(t.feeReceived),
        status:       t.status === 'ACTIVE' ? 'در جریان' : 'انجام شد',
        startDate:    t.startDate.toLocaleDateString('fa-IR'),
        completedAt:  t.completedAt?.toLocaleDateString('fa-IR') || '',
      })
    })

    const buf = await wb.xlsx.writeBuffer()
    return new NextResponse(buf, {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="transfers-${Date.now()}.xlsx"`,
      },
    })
  }

  // JSON summary
  const totalFeeReceived = transfers.reduce((s, t) => s + Number(t.feeReceived), 0)
  const totalFeePaid     = transfers.reduce((s, t) => s + Number(t.feePaid), 0)

  return NextResponse.json({
    total:   transfers.length,
    active:  transfers.filter(t => t.status === 'ACTIVE').length,
    done:    transfers.filter(t => t.status === 'DONE').length,
    totalFeeReceived,
    totalFeePaid,
    profit:  totalFeeReceived - totalFeePaid,
    transfers,
  })
}
