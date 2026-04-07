import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const session = request.cookies.get('sidaz_session')
  const role = request.cookies.get('sidaz_role')?.value
  const isAuthPage = request.nextUrl.pathname.startsWith('/login') || 
                    request.nextUrl.pathname.startsWith('/signup') ||
                    request.nextUrl.pathname.startsWith('/forgot-password')

  const isProtectedPage = request.nextUrl.pathname.startsWith('/dashboard') || 
                          request.nextUrl.pathname.startsWith('/create') ||
                          request.nextUrl.pathname.startsWith('/admin') ||
                          request.nextUrl.pathname.startsWith('/campaigns') ||
                          request.nextUrl.pathname.startsWith('/reports') ||
                          request.nextUrl.pathname.startsWith('/settings')

  const isAdminPage = request.nextUrl.pathname.startsWith('/admin')

  // Redirect to login if accessing protected page without session
  if (isProtectedPage && !session) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  // Strict check for admin portal
  if (isAdminPage && role !== 'admin') {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  // Redirect to dashboard if accessing auth pages with active session
  if (isAuthPage && session) {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  return NextResponse.next()
}

// See "Matching Paths" below to learn more
export const config = {
  matcher: [
    '/dashboard/:path*',
    '/create/:path*',
    '/admin/:path*',
    '/campaigns/:path*',
    '/reports/:path*',
    '/settings/:path*',
    '/login',
    '/signup',
    '/forgot-password',
  ],
}
