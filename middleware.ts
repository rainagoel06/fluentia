import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
export function middleware(r: NextRequest) {
  if (!r.cookies.get('fl_auth')) return NextResponse.redirect(new URL('/login', r.url))
  return NextResponse.next()
}
export const config = { matcher: ['/dashboard/:path*', '/documents/:path*', '/history/:path*', '/settings/:path*'] }
