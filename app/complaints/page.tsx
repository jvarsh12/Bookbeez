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
  messages: ComplaintMessage[]
}

export default function ComplaintsPage() {
  const [complaints, setComplaints] = useState<Complaint[]>([])
  const [showNew, setShowNew] = useState(false)
  const [form, setForm] = useState({ subject: '', message: '' })
  const [replyTo, setReplyTo] = useState<string | null>(null)
  const [replyMsg, setReplyMsg] = useState('')
  const [error, setError] = useState('')
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const load = () => { fetch('/api/complaints').then(r => r.json()).then(setComplaints) }
  useEffect(() => { load() }, [])

  const handleNew = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    const res = await fetch('/api/complaints', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    if (!res.ok) { setError((await res.json()).error); return }
    setForm({ subject: '', message: '' })
    setShowNew(false)
    load()
  }

  const handleReply = async (complaintId: string) => {
    if (!replyMsg.trim()) return
    await fetch(`/api/complaints/${complaintId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: replyMsg }),
    })
    setReplyMsg('')
    setReplyTo(null)
    load()
  }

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
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-xl sm:text-2xl font-bold text-gray-800">My Complaints</h1>
          <button onClick={() => setShowNew(true)} className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 text-sm">
            + New Complaint
          </button>
        </div>

        {complaints.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <div className="text-5xl mb-4">📝</div>
            No complaints filed yet
          </div>
        ) : (
          <div className="space-y-3">
            {complaints.map(c => (
              <div key={c.id} className="bg-white rounded-xl border border-gray-200 p-4 sm:p-5">
                <div className="flex items-start justify-between cursor-pointer" onClick={() => setExpandedId(expandedId === c.id ? null : c.id)}>
                  <div>
                    <h3 className="font-semibold text-gray-800">{c.subject}</h3>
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
                        <div key={m.id} className={`flex ${m.senderType === 'user' ? 'justify-end' : 'justify-start'}`}>
                          <div className={`max-w-[80%] rounded-lg px-4 py-2 text-sm ${
                            m.senderType === 'user' ? 'bg-emerald-50 text-emerald-800' : 'bg-gray-100 text-gray-800'
                          }`}>
                            <div className="text-xs font-medium mb-1">{m.senderType === 'admin' ? '🛡️ Admin' : 'You'}</div>
                            {m.message}
                            <div className="text-xs opacity-50 mt-1">{new Date(m.createdAt).toLocaleString()}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                    {c.status !== 'closed' && c.status !== 'resolved' && (
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={replyTo === c.id ? replyMsg : ''}
                          onChange={e => { setReplyTo(c.id); setReplyMsg(e.target.value) }}
                          onFocus={() => setReplyTo(c.id)}
                          placeholder="Type a reply..."
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900"
                          onKeyDown={e => e.key === 'Enter' && handleReply(c.id)}
                        />
                        <button onClick={() => handleReply(c.id)}
                          className="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm hover:bg-emerald-700">
                          Send
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {showNew && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl p-6 w-full max-w-md">
              <h2 className="text-lg font-bold text-gray-800 mb-4">New Complaint</h2>
              {error && <div className="bg-red-50 text-red-700 px-3 py-2 rounded-lg mb-3 text-sm">{error}</div>}
              <form onSubmit={handleNew} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
                  <input type="text" value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg text-gray-900" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
                  <textarea value={form.message} onChange={e => setForm({ ...form, message: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg text-gray-900" rows={4} required />
                </div>
                <div className="flex gap-3">
                  <button type="button" onClick={() => setShowNew(false)} className="flex-1 py-2 border border-gray-300 rounded-lg text-gray-700">Cancel</button>
                  <button type="submit" className="flex-1 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700">Submit</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
