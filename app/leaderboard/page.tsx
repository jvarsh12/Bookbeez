'use client'
import { useEffect, useState } from 'react'
import Sidebar from '@/components/Sidebar'

interface MemberEntry {
  id: string
  name: string
  role: string
  points: number
  monthlyPoints?: number
  avatarColor: string
  flatAccount: { flatNumber: string; block: { name: string } }
  badges: { badgeType: string }[]
  _count: { borrowRequests: number; bookReviews: number }
}

interface FlatEntry {
  flatNumber: string
  blockName: string
  totalPoints: number
  memberCount: number
}

const BADGE_EMOJI: Record<string, string> = {
  first_borrow: '👣', bookworm: '🐛', speed_reader: '⚡',
  generous_lender: '🤝', critic: '✍️', century_club: '💯',
  on_time_streak: '⏰', first_review: '⭐',
}

export default function LeaderboardPage() {
  const [members, setMembers] = useState<MemberEntry[]>([])
  const [flats, setFlats] = useState<FlatEntry[]>([])
  const [tab, setTab] = useState<'members' | 'flats'>('members')
  const [period, setPeriod] = useState<'all' | 'month'>('all')

  useEffect(() => {
    fetch(`/api/leaderboard?period=${period}`).then(r => r.json()).then(data => {
      setMembers(data.members)
      setFlats(data.flats)
    })
  }, [period])

  const medalColor = (i: number) => {
    if (i === 0) return 'text-yellow-500'
    if (i === 1) return 'text-gray-400'
    if (i === 2) return 'text-amber-600'
    return 'text-gray-300'
  }

  const medalIcon = (i: number) => {
    if (i === 0) return '🥇'
    if (i === 1) return '🥈'
    if (i === 2) return '🥉'
    return `${i + 1}`
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 p-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Leaderboard</h1>

        <div className="flex gap-4 mb-6">
          <div className="flex bg-white border border-gray-200 rounded-lg overflow-hidden">
            <button
              onClick={() => setTab('members')}
              className={`px-4 py-2 text-sm ${tab === 'members' ? 'bg-emerald-600 text-white' : 'text-gray-600 hover:bg-gray-50'}`}
            >
              Members
            </button>
            <button
              onClick={() => setTab('flats')}
              className={`px-4 py-2 text-sm ${tab === 'flats' ? 'bg-emerald-600 text-white' : 'text-gray-600 hover:bg-gray-50'}`}
            >
              Flat Rankings
            </button>
          </div>
          {tab === 'members' && (
            <div className="flex bg-white border border-gray-200 rounded-lg overflow-hidden">
              <button
                onClick={() => setPeriod('all')}
                className={`px-4 py-2 text-sm ${period === 'all' ? 'bg-emerald-600 text-white' : 'text-gray-600 hover:bg-gray-50'}`}
              >
                All Time
              </button>
              <button
                onClick={() => setPeriod('month')}
                className={`px-4 py-2 text-sm ${period === 'month' ? 'bg-emerald-600 text-white' : 'text-gray-600 hover:bg-gray-50'}`}
              >
                This Month
              </button>
            </div>
          )}
        </div>

        {tab === 'members' ? (
          <div className="space-y-2">
            {members.map((m, i) => (
              <div key={m.id} className="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-4">
                <div className={`w-10 text-center text-lg font-bold ${medalColor(i)}`}>
                  {medalIcon(i)}
                </div>
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm"
                  style={{ backgroundColor: m.avatarColor }}
                >
                  {m.name.charAt(0)}
                </div>
                <div className="flex-1">
                  <div className="font-medium text-gray-800">{m.name}</div>
                  <div className="text-xs text-gray-400">
                    Block {m.flatAccount.block.name}, Flat {m.flatAccount.flatNumber}
                    {' · '}{m._count.borrowRequests} books read · {m._count.bookReviews} reviews
                  </div>
                </div>
                <div className="flex gap-1">
                  {m.badges.map(b => (
                    <span key={b.badgeType} className="text-lg" title={b.badgeType}>
                      {BADGE_EMOJI[b.badgeType] || '🏅'}
                    </span>
                  ))}
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold text-emerald-600">
                    {period === 'month' ? (m.monthlyPoints || 0) : m.points}
                  </div>
                  <div className="text-xs text-gray-400">points</div>
                </div>
              </div>
            ))}
            {members.length === 0 && (
              <div className="text-center py-16 text-gray-400">
                <div className="text-5xl mb-4">🏆</div>
                No members yet
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-2">
            {flats.map((f, i) => (
              <div key={`${f.blockName}-${f.flatNumber}`} className="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-4">
                <div className={`w-10 text-center text-lg font-bold ${medalColor(i)}`}>
                  {medalIcon(i)}
                </div>
                <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 font-bold text-sm">
                  🏠
                </div>
                <div className="flex-1">
                  <div className="font-medium text-gray-800">
                    Block {f.blockName}, Flat {f.flatNumber}
                  </div>
                  <div className="text-xs text-gray-400">{f.memberCount} members</div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold text-emerald-600">{f.totalPoints}</div>
                  <div className="text-xs text-gray-400">total points</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
