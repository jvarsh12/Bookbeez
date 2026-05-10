'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Sidebar from '@/components/Sidebar'

interface Stats {
  totalSocieties: number
  totalUsers: number
  pendingUsers: number
  totalBooks: number
  activeBorrows: number
  topCategories: { category: string; count: number }[]
  registrationTrend: { date: string; count: number }[]
  topLenders: { name: string; email: string; books: number }[]
  borrowsByStatus: { status: string; count: number }[]
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null)
  const router = useRouter()

  useEffect(() => {
    fetch('/api/admin/stats').then(r => r.json()).then(setStats)
  }, [])

  const cards = [
    { label: 'Societies', value: stats?.totalSocieties ?? '-', icon: '🏘️', color: 'bg-blue-50 text-blue-700 border-blue-200', href: '/admin/societies' },
    { label: 'Total Users', value: stats?.totalUsers ?? '-', icon: '👥', color: 'bg-emerald-50 text-emerald-700 border-emerald-200', href: '/admin/users' },
    { label: 'Pending Approval', value: stats?.pendingUsers ?? '-', icon: '⏳', color: 'bg-amber-50 text-amber-700 border-amber-200', href: '/admin/users' },
    { label: 'Total Books', value: stats?.totalBooks ?? '-', icon: '📚', color: 'bg-purple-50 text-purple-700 border-purple-200', href: '/admin/books' },
    { label: 'Active Borrows', value: stats?.activeBorrows ?? '-', icon: '🔄', color: 'bg-rose-50 text-rose-700 border-rose-200', href: '/admin/books' },
  ]

  const maxCategoryCount = stats?.topCategories ? Math.max(...stats.topCategories.map(c => c.count), 1) : 1
  const maxRegCount = stats?.registrationTrend ? Math.max(...stats.registrationTrend.map(r => r.count), 1) : 1
  const totalBorrows = stats?.borrowsByStatus ? stats.borrowsByStatus.reduce((s, b) => s + b.count, 0) : 0
  const statusColors: Record<string, string> = {
    pending: 'bg-amber-500', approved: 'bg-green-500', rejected: 'bg-red-500', returned: 'bg-blue-500',
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 p-4 sm:p-8 pt-16 lg:pt-8">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-800 mb-6">Admin Dashboard</h1>

        {/* Stat Cards — clickable */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
          {cards.map(stat => (
            <div key={stat.label} onClick={() => router.push(stat.href)}
              className={`${stat.color} rounded-xl p-5 border cursor-pointer hover:shadow-md transition-shadow`}>
              <div className="text-2xl mb-1">{stat.icon}</div>
              <div className="text-3xl font-bold">{stat.value}</div>
              <div className="text-sm opacity-75">{stat.label}</div>
            </div>
          ))}
        </div>

        {stats && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Top Categories Bar Chart */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">Books by Category</h2>
              {stats.topCategories.length === 0 ? (
                <p className="text-gray-400 text-sm">No books yet</p>
              ) : (
                <div className="space-y-3">
                  {stats.topCategories.map(c => (
                    <div key={c.category}>
                      <div className="flex items-center justify-between text-sm mb-1">
                        <span className="text-gray-700">{c.category}</span>
                        <span className="text-gray-500 font-medium">{c.count}</span>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-2.5">
                        <div className="bg-emerald-500 h-2.5 rounded-full transition-all" style={{ width: `${(c.count / maxCategoryCount) * 100}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Borrow Status Breakdown */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">Borrow Requests</h2>
              {totalBorrows === 0 ? (
                <p className="text-gray-400 text-sm">No borrow requests yet</p>
              ) : (
                <>
                  <div className="flex rounded-full h-4 overflow-hidden mb-4">
                    {stats.borrowsByStatus.map(b => (
                      <div key={b.status} className={`${statusColors[b.status] || 'bg-gray-400'}`}
                        style={{ width: `${(b.count / totalBorrows) * 100}%` }}
                        title={`${b.status}: ${b.count}`} />
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {stats.borrowsByStatus.map(b => (
                      <div key={b.status} className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full ${statusColors[b.status] || 'bg-gray-400'}`} />
                        <span className="text-sm text-gray-600 capitalize">{b.status}</span>
                        <span className="text-sm font-bold text-gray-800 ml-auto">{b.count}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Registration Trend */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">Registrations (Last 30 days)</h2>
              {stats.registrationTrend.length === 0 ? (
                <p className="text-gray-400 text-sm">No recent registrations</p>
              ) : (
                <div className="flex items-end gap-1 h-32">
                  {stats.registrationTrend.map(r => (
                    <div key={r.date} className="flex-1 flex flex-col items-center justify-end" title={`${r.date}: ${r.count}`}>
                      <div className="w-full bg-blue-500 rounded-t min-h-[4px]" style={{ height: `${(r.count / maxRegCount) * 100}%` }} />
                    </div>
                  ))}
                </div>
              )}
              <div className="flex justify-between text-xs text-gray-400 mt-2">
                <span>{stats.registrationTrend[0]?.date.slice(5) || ''}</span>
                <span>{stats.registrationTrend[stats.registrationTrend.length - 1]?.date.slice(5) || ''}</span>
              </div>
            </div>

            {/* Top Lenders */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">Top Lenders</h2>
              {stats.topLenders.length === 0 ? (
                <p className="text-gray-400 text-sm">No lenders yet</p>
              ) : (
                <div className="space-y-3">
                  {stats.topLenders.map((l, i) => (
                    <div key={l.email} className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold ${
                        i === 0 ? 'bg-yellow-500' : i === 1 ? 'bg-gray-400' : i === 2 ? 'bg-amber-700' : 'bg-gray-300'
                      }`}>{i + 1}</div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-gray-700 truncate">{l.name}</div>
                        <div className="text-xs text-gray-400 truncate">{l.email}</div>
                      </div>
                      <div className="text-sm font-bold text-emerald-600">{l.books} 📚</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
