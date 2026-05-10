'use client'
import { SessionProvider } from 'next-auth/react'
import ProfileMenu from '@/components/ProfileMenu'
import { usePathname } from 'next/navigation'

const publicPaths = ['/', '/login', '/register', '/verify-email', '/pending']

export default function Providers({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const showProfileMenu = !publicPaths.includes(pathname)

  return (
    <SessionProvider>
      {showProfileMenu && <ProfileMenu />}
      {children}
    </SessionProvider>
  )
}
