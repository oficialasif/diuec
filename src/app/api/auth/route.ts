import { NextResponse } from 'next/server'
import crypto from 'crypto'
import { z } from 'zod'
import { verifyBearerToken, getAdminAuth, isServiceAccountConfigured } from '@/lib/firebase-admin'
import { checkRateLimit, getClientIp } from '@/lib/security/rate-limiter'
import { logSecurityEvent } from '@/lib/security/audit-logger'

const SESSION_COOKIE_NAME = 'session'
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 5 // 5 days

const sessionRequestSchema = z.object({
  idToken: z.string().min(20).max(4096).optional(),
})

function getSessionSecret(): string {
  return (
    process.env.SESSION_SECRET ||
    process.env.CLOUDINARY_API_SECRET ||
    process.env.CLERK_SECRET_KEY ||
    crypto.createHash('sha256').update(process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'diuec-1').digest('hex')
  )
}

function signSessionPayload(payload: { uid: string; isAdmin: boolean; exp: number }): string {
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url')
  const sig = crypto.createHmac('sha256', getSessionSecret()).update(encoded).digest('base64url')
  return `${encoded}.${sig}`
}

export async function POST(request: Request) {
  const ip = getClientIp(request)

  // Rate limit login/session creation attempts (15 per minute per IP)
  const rateLimit = checkRateLimit(`auth-session:${ip}`, {
    limit: 15,
    windowMs: 60_000,
  })

  if (!rateLimit.allowed) {
    logSecurityEvent({
      type: 'RATE_LIMIT_EXCEEDED',
      severity: 'WARN',
      ip,
      path: '/api/auth',
    })
    return NextResponse.json(
      { success: false, error: 'Too many authentication attempts. Please try again later.' },
      { status: 429, headers: { 'Retry-After': String(rateLimit.retryAfterSeconds) } }
    )
  }

  try {
    let tokenRequest = request
    const authHeader = request.headers.get('authorization')

    if (!authHeader) {
      const raw = await request.text()
      if (raw.length > 8192) {
        return NextResponse.json({ success: false, error: 'Payload too large' }, { status: 413 })
      }
      if (raw) {
        const parsed = sessionRequestSchema.safeParse(JSON.parse(raw))
        if (!parsed.success || !parsed.data.idToken) {
          return NextResponse.json({ success: false, error: 'Invalid authentication payload' }, { status: 400 })
        }
        const headers = new Headers(request.headers)
        headers.set('authorization', `Bearer ${parsed.data.idToken}`)
        tokenRequest = new Request(request.url, { headers })
      }
    }

    const verifiedUser = await verifyBearerToken(tokenRequest)
    if (!verifiedUser) {
      logSecurityEvent({
        type: 'AUTH_LOGIN_FAILED',
        severity: 'WARN',
        ip,
        path: '/api/auth',
      })
      return NextResponse.json(
        { success: false, error: 'Invalid or expired authentication token' },
        { status: 401 }
      )
    }

    const idToken = tokenRequest.headers.get('authorization')!.slice(7).trim()
    let cookieValue: string

    if (isServiceAccountConfigured()) {
      cookieValue = await getAdminAuth().createSessionCookie(idToken, {
        expiresIn: SESSION_MAX_AGE_SECONDS * 1000,
      })
    } else {
      cookieValue = signSessionPayload({
        uid: verifiedUser.uid,
        isAdmin: verifiedUser.isAdmin,
        exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE_SECONDS,
      })
    }

    logSecurityEvent({
      type: 'AUTH_LOGIN_SUCCESS',
      severity: 'INFO',
      uid: verifiedUser.uid,
      email: verifiedUser.email,
      ip,
      path: '/api/auth',
      details: { isAdmin: verifiedUser.isAdmin },
    })

    const response = NextResponse.json({
      success: true,
      user: {
        uid: verifiedUser.uid,
        email: verifiedUser.email,
        emailVerified: verifiedUser.emailVerified,
        isAdmin: verifiedUser.isAdmin,
      },
    })

    response.cookies.set(SESSION_COOKIE_NAME, cookieValue, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: SESSION_MAX_AGE_SECONDS,
    })

    return response
  } catch {
    return NextResponse.json(
      { success: false, error: 'Authentication failed' },
      { status: 401 }
    )
  }
}

export async function DELETE(request: Request) {
  const ip = getClientIp(request)
  logSecurityEvent({
    type: 'AUTH_LOGOUT',
    severity: 'INFO',
    ip,
    path: '/api/auth',
  })

  const response = NextResponse.json({ success: true })
  response.cookies.set(SESSION_COOKIE_NAME, '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  })
  return response
}
