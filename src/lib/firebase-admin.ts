import { initializeApp, getApps, cert, type App } from 'firebase-admin/app'
import { getAuth, type DecodedIdToken } from 'firebase-admin/auth'
import { getFirestore } from 'firebase-admin/firestore'

const PROJECT_ID = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || 'diuec-1'

let hasServiceAccount = false

function getAdminApp(): App {
  if (getApps().length > 0) {
    return getApps()[0]
  }

  const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT_KEY
  if (serviceAccountJson) {
    try {
      const parsed = JSON.parse(serviceAccountJson)
      hasServiceAccount = true
      return initializeApp({
        credential: cert(parsed),
        projectId: parsed.project_id || PROJECT_ID,
      })
    } catch (error) {
      console.error('[SECURITY] Failed to parse FIREBASE_SERVICE_ACCOUNT_KEY:', error)
    }
  }

  // Project-ID-only initialization allows verifying Firebase ID tokens via Google's public JWKS
  return initializeApp({
    projectId: PROJECT_ID,
  })
}

export function getAdminAuth() {
  return getAuth(getAdminApp())
}

export function getAdminDb() {
  return getFirestore(getAdminApp())
}

export function isServiceAccountConfigured(): boolean {
  getAdminApp()
  return hasServiceAccount
}

export interface VerifiedUser {
  uid: string
  email?: string
  emailVerified: boolean
  isAdmin: boolean
  token: DecodedIdToken
}

/**
 * Verifies the Firebase ID token from the Authorization Bearer header.
 * Returns null if the token is missing, malformed, expired, or invalid.
 */
export async function verifyBearerToken(request: Request): Promise<VerifiedUser | null> {
  const authHeader = request.headers.get('authorization')
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null
  }

  const idToken = authHeader.slice(7).trim()
  if (!idToken || idToken.length > 4096) {
    return null
  }

  try {
    const adminAuth = getAdminAuth()
    const checkRevoked = isServiceAccountConfigured()
    const decoded = await adminAuth.verifyIdToken(idToken, checkRevoked)

    let isAdmin =
      decoded.admin === true ||
      decoded.role === 'admin' ||
      (decoded.email === 'asifmahmud053@gmail.com' && decoded.email_verified === true)

    // If not in custom claims and service account is available, check Firestore role
    if (!isAdmin && isServiceAccountConfigured()) {
      try {
        const userSnap = await getAdminDb().collection('users').doc(decoded.uid).get()
        if (userSnap.exists && userSnap.data()?.role === 'admin') {
          isAdmin = true
        }
      } catch {
        // Ignore Firestore lookup failure if ADC is unavailable
      }
    }

    return {
      uid: decoded.uid,
      email: decoded.email,
      emailVerified: Boolean(decoded.email_verified),
      isAdmin,
      token: decoded,
    }
  } catch {
    return null
  }
}
