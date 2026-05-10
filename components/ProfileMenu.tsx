'use client'
import { useSession, signOut } from 'next-auth/react'
import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'

export default function ProfileMenu() {
  const { data: session } = useSession()
  const [open, setOpen] = useState(false)
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Fetch avatar URL
  const fetchAvatar = () => {
    if (!session) return
    const userId = (session.user as any)?.id
    if (!userId) return
    fetch(`/api/profile/${userId}`)
      .then(r => r.ok ? r.json() : null)
      .then(data => { if (data?.avatarUrl) setAvatarUrl(data.avatarUrl) })
      .catch(() => {})
  }

  useEffect(() => { fetchAvatar() }, [session])

  // Listen for avatar updates from profile page
  useEffect(() => {
    const handler = () => fetchAvatar()
    window.addEventListener('avatar-updated', handler)
    return () => window.removeEventListener('avatar-updated', handler)
  }, [session])

  if (!session) return null

  const user = session.user as any

  return (
    <div className="fixed top-4 right-4 z-50" ref={menuRef}>
      <button
        onClick={() => setOpen(!open)}
        className="w-10 h-10 rounded-full flex items-center justify-center transition shadow-md overflow-hidden border-2 border-white hover:border-emerald-200"
        title="Profile menu"
      >
        {avatarUrl ? (
          <img src={avatarUrl} alt="Profile" className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full bg-emerald-600 flex items-center justify-center">
            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
            </svg>
          </div>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-200 py-2">
          <div className="px-4 py-2 border-b border-gray-100">
            <p className="text-sm font-medium text-gray-800">Flat {user.flatNumber}</p>
            <p className="text-xs text-gray-400">{user.email}</p>
          </div>
          <Link
            href={`/profile/${user.id}`}
            onClick={() => setOpen(false)}
            className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition"
          >
            <span>👤</span> My Profile
          </Link>
          <Link
            href="/change-password"
            onClick={() => setOpen(false)}
            className="flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition"
          >
            <span>🔑</span> Change Password
          </Link>
          <button
            onClick={() => {
              localStorage.removeItem('activeMemberId')
              localStorage.removeItem('activeMemberName')
              signOut({ callbackUrl: '/login' })
            }}
            className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition"
          >
            <span>🚪</span> Sign Out
          </button>
        </div>
      )}
    </div>
  )
}
