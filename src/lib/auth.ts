import { SignJWT, jwtVerify } from 'jose'
import { cookies } from 'next/headers'
import { SessionUser } from '@/types'

const SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'teamwork-transfer-secret-2024-change-in-production'
)
const COOKIE_NAME = 'tw_session'

export async function createSession(user: SessionUser) {
  const token = await new SignJWT({ user })
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime('8h')
    .setIssuedAt()
    .sign(SECRET)

  cookies().set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 8, // 8 hours
    path: '/',
  })
}

export async function getSession(): Promise<SessionUser | null> {
  const token = cookies().get(COOKIE_NAME)?.value
  if (!token) return null

  try {
    const { payload } = await jwtVerify(token, SECRET)
    return payload.user as SessionUser
  } catch {
    return null
  }
}

export async function deleteSession() {
  cookies().delete(COOKIE_NAME)
}

export function canManage(role: string) {
  return role === 'ADMIN' || role === 'USER'
}

export function isAdmin(role: string) {
  return role === 'ADMIN'
}
