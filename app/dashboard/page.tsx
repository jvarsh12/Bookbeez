'use client'
import { useSession } from 'next-auth/react'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import Sidebar from '@/components/Sidebar'

interface PendingLendDetail {
  id: string
  status: string
  book: { title: string }
  borrower: { name: string; flatAccount?: { flatNumber: string; block: { name: string } } }
}

interface DueSoonBook {
  id: string
  dueDate: string
  book: { title: string; author: string }
  borrower: { name: string }
}

interface Stats {
  myBooks: number
  myBorrows: number
  myLends: number
  totalBooksInSociety: number
  totalMembers: number
  pendingLendRequests: number
  returnPendingRequests: number
  pendingLendDetails: PendingLendDetail[]
  dueSoonBooks: DueSoonBook[]
}

export default function DashboardPage() {
  const { data: session } = useSession()
  const [stats, setStats] = useState<Stats | null>(null)

  useEffect(() => {
    fetch('/api/dashboard').then(r => r.json()).then(setStats)
  }, [])

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 p-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Dashboard</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'My Books', value: stats?.myBooks ?? '-', icon: '📖', color: 'bg-blue-50 text-blue-700', href: '/books' },
            { label: 'Active Borrows', value: stats?.myBorrows ?? '-', icon: '📋', color: 'bg-amber-50 text-amber-700', href: '/borrow' },
            { label: 'Books Lent', value: stats?.myLends ?? '-', icon: '🤝', color: 'bg-purple-50 text-purple-700', href: '/borrow?view=lends' },
            { label: 'Available in Society', value: stats?.totalBooksInSociety ?? '-', icon: '📚', color: 'bg-emerald-50 text-emerald-700', href: '/browse' },
          ].map(stat => (
            <Link key={stat.label} href={stat.href}
              className={`${stat.color} rounded-xl p-6 hover:shadow-md transition-shadow cursor-pointer block`}>
              <div className="text-2xl mb-2">{stat.icon}</div>
              <div className="text-3xl font-bold">{stat.value}</div>
              <div className="text-sm opacity-75">{stat.label}</div>
            </Link>
          ))}
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Welcome to Bookbeez!</h2>
          <p className="text-gray-500">
            Start by adding books to your library, then browse what your neighbours have to offer.
            Each family member can borrow one book at a time.
          </p>
        </div>

        {/* Pending Lend Requests Alert */}
        {stats && (stats.pendingLendRequests > 0 || stats.returnPendingRequests > 0) && (
          <div className="mt-6 bg-amber-50 border border-amber-200 rounded-xl p-5">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xl">📨</span>
              <h2 className="text-lg font-semibold text-amber-800">Action Required</h2>
              <span className="bg-amber-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                {stats.pendingLendRequests + stats.returnPendingRequests}
              </span>
            </div>
            {stats.pendingLendDetails.length > 0 && (
              <div className="space-y-2 mb-3">
                {stats.pendingLendDetails.map(req => (
                  <div key={req.id} className="flex items-center justify-between bg-white rounded-lg p-3 border border-amber-100">
                    <div>
                      <span className="font-medium text-gray-800">{req.book.title}</span>
                      <span className="text-gray-400 mx-2">·</span>
                      <span className="text-sm text-gray-500">
                        {req.status === 'pending' ? `Borrow request from ${req.borrower.name}` : `Return pending from ${req.borrower.name}`}
                      </span>
                    </div>
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${req.status === 'pending' ? 'bg-amber-100 text-amber-700' : 'bg-orange-100 text-orange-700'}`}>
                      {req.status === 'pending' ? 'Lend Request' : 'Return Request'}
                    </span>
                  </div>
                ))}
              </div>
            )}
            <Link href="/borrow?view=lends"
              className="inline-flex items-center text-sm font-semibold text-amber-700 hover:text-amber-800">
              View all lend requests →
            </Link>
          </div>
        )}

        {/* Due Soon / Overdue Alert */}
        {stats && stats.dueSoonBooks && stats.dueSoonBooks.length > 0 && (
          <div className="mt-6 bg-red-50 border border-red-200 rounded-xl p-5">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xl">⏰</span>
              <h2 className="text-lg font-semibold text-red-800">Return Reminder</h2>
            </div>
            <div className="space-y-2 mb-3">
              {stats.dueSoonBooks.map(req => {
                const daysLeft = Math.ceil((new Date(req.dueDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
                return (
                  <div key={req.id} className="flex items-center justify-between bg-white rounded-lg p-3 border border-red-100">
                    <div>
                      <span className="font-medium text-gray-800">{req.book.title}</span>
                      <span className="text-gray-400 mx-2">·</span>
                      <span className="text-sm text-gray-500">by {req.book.author}</span>
                    </div>
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${daysLeft < 0 ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>
                      {daysLeft < 0 ? `Overdue by ${Math.abs(daysLeft)} day${Math.abs(daysLeft) !== 1 ? 's' : ''}` : daysLeft === 0 ? 'Due today' : `Due in ${daysLeft} day${daysLeft !== 1 ? 's' : ''}`}
                    </span>
                  </div>
                )
              })}
            </div>
            <Link href="/borrow"
              className="inline-flex items-center text-sm font-semibold text-red-700 hover:text-red-800">
              View my borrows →
            </Link>
          </div>
        )}
      </main>
    </div>
  )
}
