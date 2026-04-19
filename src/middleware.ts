import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // 1. Skip middleware for API routes and internal Next.js files
  if (
    pathname.startsWith('/api') || 
    pathname.startsWith('/_next') || 
    pathname.includes('/favicon.ico')
  ) {
    return NextResponse.next()
  }

  // ── Session Detection ──────────────────────────────────────────────────────
  const session = request.cookies.get('next-auth.session-token') || 
                  request.cookies.get('__Secure-next-auth.session-token');
  
  const isAuthPage = pathname.startsWith('/login') || 
                    pathname.startsWith('/signup') ||
                    pathname.startsWith('/forgot-password')

  const isProtectedPage = pathname.startsWith('/dashboard') || 
                          pathname.startsWith('/create') ||
                          pathname.startsWith('/admin') ||
                          pathname.startsWith('/campaigns') ||
                          pathname.startsWith('/reports') ||
                          pathname.startsWith('/settings') ||
                          pathname.startsWith('/analytics') ||
                          pathname.startsWith('/posts')

  // Redirect to login if accessing protected page without session
  if (isProtectedPage && !session) {
    const loginUrl = new URL('/login', request.url)
    // Optional: add callback URL
    // loginUrl.searchParams.set('callbackUrl', pathname)
    return NextResponse.redirect(loginUrl)
  }

  // Redirect to dashboard if accessing auth pages with active session
  if (isAuthPage && session) {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (handled in middleware directly)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
}
