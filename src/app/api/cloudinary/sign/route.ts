import { NextResponse } from 'next/server'
import crypto from 'crypto'
import { verifyBearerToken } from '@/lib/firebase-admin'
import { checkRateLimit, getClientIp } from '@/lib/security/rate-limiter'
import { cloudinarySignRequestSchema } from '@/lib/security/validation'
import { logSecurityEvent } from '@/lib/security/audit-logger'

const CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME
const API_SECRET = process.env.CLOUDINARY_API_SECRET
const API_KEY = process.env.CLOUDINARY_API_KEY

const MAX_TIMESTAMP_DRIFT_SECONDS = 300 // 5 minutes

export async function POST(request: Request) {
  const ip = getClientIp(request)

  try {
    // 1. Verify Firebase ID Token (Authentication required)
    const verifiedUser = await verifyBearerToken(request)
    if (!verifiedUser) {
      logSecurityEvent({
        type: 'AUTH_UNAUTHORIZED_ACCESS',
        severity: 'WARN',
        ip,
        path: '/api/cloudinary/sign',
        details: { reason: 'Missing or invalid Bearer token' },
      })
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    // 2. Rate limiting (20 upload signatures per minute per user/IP)
    const rateLimit = checkRateLimit(`cloudinary:${verifiedUser.uid}:${ip}`, {
      limit: 20,
      windowMs: 60_000,
    })

    if (!rateLimit.allowed) {
      logSecurityEvent({
        type: 'RATE_LIMIT_EXCEEDED',
        severity: 'WARN',
        uid: verifiedUser.uid,
        ip,
        path: '/api/cloudinary/sign',
      })
      return NextResponse.json(
        { error: 'Too many upload requests. Please try again later.' },
        {
          status: 429,
          headers: { 'Retry-After': String(rateLimit.retryAfterSeconds) },
        }
      )
    }

    // 3. Validate server configuration without leaking internal details
    if (!API_SECRET || !API_KEY || !CLOUD_NAME) {
      console.error('[SECURITY] Missing Cloudinary server environment variables')
      return NextResponse.json(
        { error: 'Upload service is temporarily unavailable' },
        { status: 500 }
      )
    }

    // 4. Enforce payload size limit (< 4KB)
    const rawBody = await request.text()
    if (rawBody.length > 4096) {
      return NextResponse.json(
        { error: 'Request payload too large' },
        { status: 413 }
      )
    }

    let parsedJson: unknown
    try {
      parsedJson = JSON.parse(rawBody)
    } catch {
      return NextResponse.json(
        { error: 'Invalid JSON payload' },
        { status: 400 }
      )
    }

    // 5. Zod input validation & folder allowlist
    const validation = cloudinarySignRequestSchema.safeParse(parsedJson)
    if (!validation.success) {
      logSecurityEvent({
        type: 'UPLOAD_REJECTED',
        severity: 'WARN',
        uid: verifiedUser.uid,
        ip,
        path: '/api/cloudinary/sign',
        details: { issues: validation.error.issues.map((i) => i.message) },
      })
      return NextResponse.json(
        { error: 'Invalid upload parameters' },
        { status: 400 }
      )
    }

    const { paramsToSign } = validation.data

    // 6. Verify timestamp freshness to prevent signature replay
    const nowSeconds = Math.floor(Date.now() / 1000)
    if (Math.abs(nowSeconds - paramsToSign.timestamp) > MAX_TIMESTAMP_DRIFT_SECONDS) {
      return NextResponse.json(
        { error: 'Upload timestamp expired. Please retry.' },
        { status: 400 }
      )
    }

    // 7. Build canonical signing object (only allowlisted keys)
    const canonicalParams: Record<string, string | number> = {
      timestamp: paramsToSign.timestamp,
    }
    if (paramsToSign.folder) {
      canonicalParams.folder = paramsToSign.folder
    }

    const signature = generateSignature(canonicalParams, API_SECRET)

    logSecurityEvent({
      type: 'UPLOAD_SIGNED',
      severity: 'INFO',
      uid: verifiedUser.uid,
      ip,
      path: '/api/cloudinary/sign',
      details: { folder: paramsToSign.folder ?? 'default' },
    })

    return NextResponse.json({
      signature,
      apiKey: API_KEY,
      cloudName: CLOUD_NAME,
    })
  } catch {
    return NextResponse.json(
      { error: 'Failed to process upload request' },
      { status: 500 }
    )
  }
}

function generateSignature(paramsToSign: Record<string, string | number>, apiSecret: string) {
  const sortedKeys = Object.keys(paramsToSign).sort()
  const stringToSign = sortedKeys
    .map((key) => `${key}=${paramsToSign[key]}`)
    .join('&')
    .concat(apiSecret)

  return crypto.createHash('sha1').update(stringToSign).digest('hex')
}
