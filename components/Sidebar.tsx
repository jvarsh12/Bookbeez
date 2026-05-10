'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { useEffect, useState } from 'react'

const userLinks = [
  { href: '/dashboard', label: 'Dashboard', icon: '🏠' },
  { href: '/books', label: 'My Books', icon: '📖' },
  { href: '/browse', label: 'Browse Books', icon: '🔍' },
  { href: '/borrow', label: 'My Borrows', icon: '📋' },
  { href: '/family', label: 'My Family', icon: '👨‍👩‍👧‍👦' },
  { href: '/leaderboard', label: 'Leaderboard', icon: '🏆' },
  { href: '/notifications', label: 'Notifications', icon: '🔔' },
  { href: '/history', label: 'History', icon: '📜' },
]

const adminLinks = [
  { href: '/admin', label: 'Dashboard', icon: '📊' },
  { href: '/admin/societies', label: 'Societies', icon: '🏘️' },
  { href: '/admin/users', label: 'Users', icon: '👥' },
  { href: '/admin/books', label: 'All Books', icon: '📚' },
]

export default function Sidebar() {
  const pathname = usePathname()
  const { data: session } = useSession()
  const isAdmin = (session?.user as any)?.role === 'admin'
  const [activeMember, setActiveMember] = useState<string>('')

  useEffect(() => {
    setActiveMember(localStorage.getItem('activeMemberName') || '')
  }, [])

  return (
    <aside className="w-64 bg-white border-r border-gray-200 min-h-screen flex flex-col">
      <div className="p-6 border-b border-gray-200">
        <Link href="/dashboard" className="flex items-center gap-2">
          <span className="text-2xl">📚</span>
          <span className="text-lg font-bold text-emerald-700">Bookbeez</span>
        </Link>
      </div>

      {activeMember && (
        <Link href="/select-member" className="mx-4 mt-4 p-3 bg-emerald-50 rounded-lg border border-emerald-200 hover:bg-emerald-100 transition">
          <div className="text-xs text-emerald-600 font-medium">Reading as</div>
          <div className="font-semibold text-emerald-800">{activeMember}</div>
          <div className="text-xs text-emerald-500">Flat {(session?.user as any)?.flatNumber} · {(session?.user as any)?.blockName}</div>
        </Link>
      )}

      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {isAdmin && (
          <>
            <div className="px-3 pt-2 pb-1 text-xs font-bold text-gray-400 uppercase tracking-wider">
              Admin
            </div>
            {adminLinks.map(link => (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition ${
                  pathname === link.href
                    ? 'bg-orange-100 text-orange-800 font-semibold'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <span>{link.icon}</span>
                {link.label}
              </Link>
            ))}
            <div className="my-3 border-t border-gray-200" />
            <div className="px-3 pb-1 text-xs font-bold text-gray-400 uppercase tracking-wider">
              My Library
            </div>
          </>
        )}
        {userLinks.map(link => (
          <Link
            key={link.href}
            href={link.href}
            className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition ${
              pathname === link.href
                ? 'bg-emerald-100 text-emerald-800 font-semibold'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <span>{link.icon}</span>
            {link.label}
          </Link>
        ))}
      </nav>
    </aside>
  )
}
