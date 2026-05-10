'use client'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

interface Member {
  id: string
  name: string
  role: string
  avatarColor: string
  points: number
}

export default function SelectMemberPage() {
  const { data: session } = useSession()
  const router = useRouter()
  const [members, setMembers] = useState<Member[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!session) return
    fetch('/api/family')
      .then(r => r.json())
      .then(data => { setMembers(data); setLoading(false) })
  }, [session])

  const selectMember = (memberId: string) => {
    localStorage.setItem('activeMemberId', memberId)
    const member = members.find(m => m.id === memberId)
    if (member) localStorage.setItem('activeMemberName', member.name)
    const isAdmin = (session?.user as any)?.role === 'admin'
    router.push(isAdmin ? '/admin' : '/dashboard')
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-500">Loading...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-600 to-teal-700 flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-lg">
        <div className="text-center mb-8">
          <div className="text-4xl mb-2">📚</div>
          <h1 className="text-2xl font-bold text-gray-800">Who&apos;s Reading?</h1>
          <p className="text-gray-500 text-sm">
            Flat {(session?.user as any)?.flatNumber} &middot; {(session?.user as any)?.blockName} &middot; {(session?.user as any)?.societyName}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {members.map(member => (
            <button
              key={member.id}
              onClick={() => selectMember(member.id)}
              className="flex flex-col items-center p-6 rounded-xl border-2 border-gray-200 hover:border-emerald-500 hover:bg-emerald-50 transition group"
            >
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center text-white text-2xl font-bold mb-3"
                style={{ backgroundColor: member.avatarColor }}
              >
                {member.name.charAt(0).toUpperCase()}
              </div>
              <span className="font-semibold text-gray-800 group-hover:text-emerald-700">{member.name}</span>
              <span className="text-xs text-gray-400 capitalize">{member.role}</span>
              <span className="text-xs text-emerald-600 mt-1">{member.points} pts</span>
            </button>
          ))}
        </div>

        {members.length < 4 && (
          <button
            onClick={() => router.push('/family')}
            className="w-full mt-6 py-3 border-2 border-dashed border-gray-300 rounded-xl text-gray-500 hover:border-emerald-500 hover:text-emerald-600 transition"
          >
            + Add Family Member
          </button>
        )}
      </div>
    </div>
  )
}
