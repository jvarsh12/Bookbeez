'use client'
import { useEffect, useState } from 'react'
import Sidebar from '@/components/Sidebar'

interface BorrowRequest {
  id: string
  status: string
  borrowDuration: number
  borrowedAt: string | null
  dueDate: string | null
  returnedAt: string | null
  createdAt: string
  book: { title: string; author: string; flatAccount?: { flatNumber: string; block: { name: string } } }
  borrower: { name: string; role: string; avatarColor: string; flatAccount?: { flatNumber: string; block: { name: string } } }
}

export default function BorrowPage() {
  const [view, setView] = useState<'borrows' | 'lends'>('borrows')
  const [requests, setRequests] = useState<BorrowRequest[]>([])
  const [message, setMessage] = useState('')

  const load = () => {
    fetch(`/api/borrow?view=${view}`).then(r => r.json()).then(setRequests)
  }
  useEffect(() => { load() }, [view])

  const handleAction = async (id: string, action: string) => {
    setMessage('')
    const res = await fetch(`/api/borrow/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action }),
    })
    const data = await res.json()
    if (!res.ok) {
      setMessage(data.error)
    } else {
      if (data.points !== undefined) {
        setMessage(`${data.message}! ${data.points >= 0 ? '+' : ''}${data.points} points`)
      } else {
        setMessage(data.message)
      }
      load()
    }
  }

  const statusColor = (s: string) => {
    switch (s) {
      case 'pending': return 'bg-amber-100 text-amber-700'
      case 'approved': return 'bg-blue-100 text-blue-700'
      case 'return_pending': return 'bg-orange-100 text-orange-700'
      case 'returned': return 'bg-green-100 text-green-700'
      case 'rejected': return 'bg-red-100 text-red-700'
      default: return 'bg-gray-100 text-gray-700'
    }
  }

  const getDaysRemaining = (dueDate: string | null) => {
    if (!dueDate) return null
    const diff = Math.ceil((new Date(dueDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
    return diff
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 p-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">My Borrows</h1>

        <div className="flex gap-2 mb-6">
          <button onClick={() => setView('borrows')}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${view === 'borrows' ? 'bg-emerald-600 text-white' : 'bg-white border border-gray-300 text-gray-700'}`}>
            📋 Books I&apos;m Borrowing
          </button>
          <button onClick={() => setView('lends')}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${view === 'lends' ? 'bg-emerald-600 text-white' : 'bg-white border border-gray-300 text-gray-700'}`}>
            🤝 Lend Requests
          </button>
        </div>

        {message && (
          <div className={`px-4 py-3 rounded-lg mb-4 text-sm ${message.includes('-') ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>
            {message}
          </div>
        )}

        {requests.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            {view === 'borrows' ? 'No borrow requests yet' : 'No one has requested your books yet'}
          </div>
        ) : (
          <div className="space-y-3">
            {requests.map(req => {
              const daysLeft = getDaysRemaining(req.dueDate)
              return (
                <div key={req.id} className="bg-white rounded-xl border border-gray-200 p-5">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-800">{req.book.title}</h3>
                      <p className="text-sm text-gray-500">by {req.book.author}</p>

                      {view === 'borrows' && req.book.flatAccount && (
                        <p className="text-xs text-gray-400 mt-1">
                          Owner: Block {req.book.flatAccount.block.name}, Flat {req.book.flatAccount.flatNumber}
                        </p>
                      )}

                      {view === 'lends' && (
                        <div className="flex items-center gap-2 mt-2">
                          <div className="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold"
                            style={{ backgroundColor: req.borrower.avatarColor }}>
                            {req.borrower.name.charAt(0)}
                          </div>
                          <span className="text-sm text-gray-600">{req.borrower.name}</span>
                          {req.borrower.flatAccount && (
                            <span className="text-xs text-gray-400">
                              Block {req.borrower.flatAccount.block.name}, Flat {req.borrower.flatAccount.flatNumber}
                            </span>
                          )}
                        </div>
                      )}

                      {req.status === 'approved' && daysLeft !== null && (
                        <div className={`text-xs mt-2 ${daysLeft < 0 ? 'text-red-600 font-semibold' : daysLeft <= 2 ? 'text-amber-600 font-semibold' : 'text-gray-400'}`}>
                          {daysLeft < 0 ? `⚠️ Overdue by ${Math.abs(daysLeft)} days` : daysLeft <= 2 ? `⚠️ Due in ${daysLeft} day${daysLeft !== 1 ? 's' : ''} — please return soon` : `${daysLeft} days remaining`}
                        </div>
                      )}

                      {(req.status === 'approved' || req.status === 'return_pending' || req.status === 'returned') && (
                        <div className="flex gap-4 text-xs text-gray-400 mt-2">
                          {req.borrowedAt && <span>Borrowed: {new Date(req.borrowedAt).toLocaleDateString()}</span>}
                          {req.dueDate && <span>Due: {new Date(req.dueDate).toLocaleDateString()}</span>}
                          {req.returnedAt && <span>Returned: {new Date(req.returnedAt).toLocaleDateString()}</span>}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${statusColor(req.status)}`}>
                        {req.status}
                      </span>

                      {view === 'lends' && req.status === 'pending' && (
                        <>
                          <button onClick={() => handleAction(req.id, 'approve')}
                            className="px-3 py-1 bg-green-600 text-white rounded-lg text-xs hover:bg-green-700">
                            Approve
                          </button>
                          <button onClick={() => handleAction(req.id, 'reject')}
                            className="px-3 py-1 bg-red-100 text-red-700 rounded-lg text-xs hover:bg-red-200">
                            Reject
                          </button>
                        </>
                      )}

                      {view === 'borrows' && req.status === 'approved' && (
                        <button onClick={() => handleAction(req.id, 'request_return')}
                          className="px-3 py-1 bg-emerald-600 text-white rounded-lg text-xs hover:bg-emerald-700">
                          Mark Returned
                        </button>
                      )}

                      {view === 'borrows' && req.status === 'return_pending' && (
                        <span className="text-xs text-orange-600 font-medium">Awaiting lender confirmation</span>
                      )}

                      {view === 'lends' && req.status === 'return_pending' && (
                        <button onClick={() => handleAction(req.id, 'approve_return')}
                          className="px-3 py-1 bg-emerald-600 text-white rounded-lg text-xs hover:bg-emerald-700">
                          Confirm Return
                        </button>
                      )}

                      {view === 'lends' && req.status === 'approved' && (
                        <button onClick={() => handleAction(req.id, 'return')}
                          className="px-3 py-1 bg-emerald-600 text-white rounded-lg text-xs hover:bg-emerald-700">
                          Mark Returned
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}
