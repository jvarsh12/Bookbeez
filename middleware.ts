import { withAuth } from 'next-auth/middleware'
import { NextResponse } from 'next/server'

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token
    const path = req.nextUrl.pathname

    // Admin routes
    if (path.startsWith('/admin') && token?.role !== 'admin') {
      return NextResponse.redirect(new URL('/dashboard', req.url))
    }

    // Pending approval
    if (token?.status === 'pending' && !path.startsWith('/pending') && !path.startsWith('/api')) {
      return NextResponse.redirect(new URL('/pending', req.url))
    }

    // Force password change after temp password login
    if (token?.mustChangePassword && !path.startsWith('/change-password') && !path.startsWith('/api')) {
      return NextResponse.redirect(new URL('/change-password', req.url))
    }

    return NextResponse.next()
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
  }
)

export const config = {
  matcher: ['/dashboard/:path*', '/admin/:path*', '/books/:path*', '/borrow/:path*', '/family/:path*', '/browse/:path*', '/leaderboard/:path*', '/notifications/:path*', '/select-member', '/pending', '/change-password', '/profile/:path*', '/history/:path*', '/complaints/:path*'],
}
