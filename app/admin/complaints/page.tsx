'use client'
import { useEffect, useState } from 'react'
import Sidebar from '@/components/Sidebar'

interface ComplaintMessage {
  id: string
  senderType: string
  message: string
  createdAt: string
}

interface Complaint {
  id: string
  subject: string
  status: string
  createdAt: string
  flatAccount: {
    email: string
    flatNumber: string
    block: { name: string }
    society: { name: string }
    members: { name: string }[]
  }
  messages: ComplaintMessage[]
}

export default function AdminComplaintsPage() {
  const [complaints, setComplaints] = useState<Complaint[]>([])
  const [filter, setFilter] = useState('all')
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [replyTo, setReplyTo] = useState<string | null>(null)
  const [replyMsg, setReplyMsg] = useState('')

  const load = () => { fetch('/api/admin/complaints').then(r => r.json()).then(setComplaints) }
  useEffect(() => { load() }, [])

  const handleReply = async (complaintId: string) => {
    if (!replyMsg.trim()) return
    await fetch('/api/admin/complaints', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: complaintId, message: replyMsg }),
    })
    setReplyMsg('')
    setReplyTo(null)
    load()
  }

  const updateStatus = async (id: string, status: string) => {
    await fetch('/api/admin/complaints', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    })
    load()
  }

  const filtered = filter === 'all' ? complaints : complaints.filter(c => c.status === filter)

  const statusColor = (s: string) => {
    switch (s) {
      case 'open': return 'bg-blue-100 text-blue-700'
      case 'in_progress': return 'bg-amber-100 text-amber-700'
      case 'resolved': return 'bg-green-100 text-green-700'
      case 'closed': return 'bg-gray-100 text-gray-700'
      default: return 'bg-gray-100 text-gray-700'
    }
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 p-4 sm:p-8 pt-16 lg:pt-8">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-800 mb-6">Manage Complaints ({complaints.length})</h1>

        <div className="flex flex-wrap gap-2 mb-6">
          {['all', 'open', 'in_progress', 'resolved', 'closed'].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg text-sm font-medium capitalize ${
                filter === f ? 'bg-emerald-600 text-white' : 'bg-white border border-gray-300 text-gray-700'
              }`}>
              {f.replace('_', ' ')} {f !== 'all' && `(${complaints.filter(c => c.status === f).length})`}
            </button>
          ))}
        </div>

        <div className="space-y-3">
          {filtered.map(c => (
            <div key={c.id} className="bg-white rounded-xl border border-gray-200 p-4 sm:p-5">
              <div className="flex items-start justify-between cursor-pointer" onClick={() => setExpandedId(expandedId === c.id ? null : c.id)}>
                <div>
                  <h3 className="font-semibold text-gray-800">{c.subject}</h3>
                  <div className="text-sm text-gray-500">
                    {c.flatAccount.members?.[0]?.name || c.flatAccount.email} ·
                    Block {c.flatAccount.block.name}, Flat {c.flatAccount.flatNumber}
                  </div>
                  <div className="text-xs text-gray-400 mt-1">
                    {new Date(c.createdAt).toLocaleDateString()} · {c.messages.length} messages
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${statusColor(c.status)}`}>
                    {c.status.replace('_', ' ')}
                  </span>
                  <span className="text-gray-400">{expandedId === c.id ? '▲' : '▼'}</span>
                </div>
              </div>

              {expandedId === c.id && (
                <div className="mt-4 border-t border-gray-100 pt-4">
                  <div className="space-y-3 max-h-64 overflow-y-auto mb-4">
                    {c.messages.map(m => (
                      <div key={m.id} className={`flex ${m.senderType === 'admin' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[80%] rounded-lg px-4 py-2 text-sm ${
                          m.senderType === 'admin' ? 'bg-orange-50 text-orange-800' : 'bg-gray-100 text-gray-800'
                        }`}>
                          <div className="text-xs font-medium mb-1">{m.senderType === 'admin' ? '🛡️ Admin' : '👤 User'}</div>
                          {m.message}
                          <div className="text-xs opacity-50 mt-1">{new Date(m.createdAt).toLocaleString()}</div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex gap-2 mb-3">
                    <input
                      type="text"
                      value={replyTo === c.id ? replyMsg : ''}
                      onChange={e => { setReplyTo(c.id); setReplyMsg(e.target.value) }}
                      onFocus={() => setReplyTo(c.id)}
                      placeholder="Type admin reply..."
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900"
                      onKeyDown={e => e.key === 'Enter' && handleReply(c.id)}
                    />
                    <button onClick={() => handleReply(c.id)}
                      className="px-4 py-2 bg-orange-600 text-white rounded-lg text-sm hover:bg-orange-700">
                      Reply
                    </button>
                  </div>

                  <div className="flex gap-2">
                    {c.status !== 'resolved' && (
                      <button onClick={() => updateStatus(c.id, 'resolved')}
                        className="px-3 py-1 bg-green-100 text-green-700 rounded-lg text-xs hover:bg-green-200">
                        Mark Resolved
                      </button>
                    )}
                    {c.status !== 'closed' && (
                      <button onClick={() => updateStatus(c.id, 'closed')}
                        className="px-3 py-1 bg-gray-100 text-gray-700 rounded-lg text-xs hover:bg-gray-200">
                        Close
                      </button>
                    )}
                    {(c.status === 'resolved' || c.status === 'closed') && (
                      <button onClick={() => updateStatus(c.id, 'open')}
                        className="px-3 py-1 bg-blue-100 text-blue-700 rounded-lg text-xs hover:bg-blue-200">
                        Reopen
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
          {filtered.length === 0 && <div className="text-center text-gray-400 py-12">No complaints found</div>}
        </div>
      </main>
    </div>
  )
}
