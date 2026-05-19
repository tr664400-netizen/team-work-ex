import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'
import { createSession } from '@/lib/auth'
import { createAuditLog, Actions } from '@/lib/audit'

export async function POST(req: NextRequest) {
  try {
    const { username, password } = await req.json()

    if (!username || !password) {
      return NextResponse.json({ error: 'نام کاربری و رمز عبور الزامی است' }, { status: 400 })
    }

    const user = await prisma.user.findUnique({ where: { username } })

    if (!user || !user.isActive) {
      return NextResponse.json({ error: 'نام کاربری یا رمز عبور اشتباه است' }, { status: 401 })
    }

    const valid = await bcrypt.compare(password, user.password)
    if (!valid) {
      return NextResponse.json({ error: 'نام کاربری یا رمز عبور اشتباه است' }, { status: 401 })
    }

    await createSession({ id: user.id, username: user.username, fullName: user.fullName, role: user.role })

    await createAuditLog({
      action: Actions.LOGIN,
      entityType: 'User',
      entityId: user.id,
      userId: user.id,
    })

    return NextResponse.json({ ok: true, user: { id: user.id, fullName: user.fullName, role: user.role } })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'خطای سرور' }, { status: 500 })
  }
}
