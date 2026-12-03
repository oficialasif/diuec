import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { sanitizeRedirectPath } from '@/lib/security/validation'

const protectedPaths = [
  '/dashboard',
  '/teams/create',
  '/teams/my-team',
]

export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname
  const sessionCookie = request.cookies.get('session')?.value

  // Validate redirect query param to prevent Open Redirects
  const nextParam = request.nextUrl.searchParams.get('next')
  if (nextParam && sanitizeRedirectPath(nextParam, '') === '') {
    const cleanUrl = request.nextUrl.clone()
    cleanUrl.searchParams.delete('next')
    return NextResponse.redirect(cleanUrl)
  }

  // Protect admin dashboard routes (requires session cookie; role is verified in layout + Firestore Rules)
  if (pathname.startsWith('/diuec/dashboard')) {
    if (!sessionCookie) {
      return NextResponse.redirect(new URL('/diuec', request.url))
    }
  }

  // Protect user dashboard and team creation routes
  const isProtectedPath = protectedPaths.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`)
  )
  if (isProtectedPath && !sessionCookie) {
    const loginUrl = new URL('/auth/login', request.url)
    loginUrl.searchParams.set('next', sanitizeRedirectPath(pathname))
    return NextResponse.redirect(loginUrl)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|sw.js|workbox-.*\\.js|manifest.json).*)'],
}
