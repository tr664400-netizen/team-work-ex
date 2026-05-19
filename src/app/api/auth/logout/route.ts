import { NextResponse } from 'next/server'
import { deleteSession, getSession } from '@/lib/auth'
import { createAuditLog, Actions } from '@/lib/audit'

export async function POST() {
  const session = await getSession()
  if (session) {
    await createAuditLog({
      action: Actions.LOGOUT,
      entityType: 'User',
      entityId: session.id,
      userId: session.id,
    })
  }
  await deleteSession()
  return NextResponse.json({ ok: true })
}
