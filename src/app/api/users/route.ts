import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/auth'
import { createAuditLog, Actions } from '@/lib/audit'
import { z } from 'zod'

const CreateUserSchema = z.object({
  username: z.string().min(3),
  fullName: z.string().min(2),
  password: z.string().min(6),
  role:     z.enum(['ADMIN', 'USER', 'VIEWER']),
})

export async function GET() {
  const session = await getSession()
  if (!session || session.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const users = await prisma.user.findMany({ orderBy: { createdAt: 'asc' } })
  return NextResponse.json(users.map(({ password: _, ...u }) => u))
}

export async function POST(req: NextRequest) {
  const session = await getSession()
  if (!session || session.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  try {
    const body = await req.json()
    const data = CreateUserSchema.parse(body)

    const existing = await prisma.user.findUnique({ where: { username: data.username } })
    if (existing) return NextResponse.json({ error: 'این نام کاربری قبلاً ثبت شده است' }, { status: 400 })

    const hashed = await bcrypt.hash(data.password, 12)
    const user = await prisma.user.create({
      data: { ...data, password: hashed },
    })

    await createAuditLog({
      action: Actions.USER_CREATE,
      details: `کاربر ${data.username}`,
      entityType: 'User',
      entityId: user.id,
      userId: session.id,
    })

    const { password: _, ...safe } = user
    return NextResponse.json(safe, { status: 201 })
  } catch (e) {
    if (e instanceof z.ZodError) return NextResponse.json({ error: e.errors[0].message }, { status: 400 })
    return NextResponse.json({ error: 'خطای سرور' }, { status: 500 })
  }
}
