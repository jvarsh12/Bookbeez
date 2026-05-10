'use client'
import { useEffect, useState } from 'react'
import Sidebar from '@/components/Sidebar'

interface HistoryItem {
  id: string
  status: string
  borrowDuration: number
  borrowedAt: string | null
  dueDate: string | null
  returnedAt: string | null
  createdAt: string
  book: { title: string; author: string; flatAccount?: { flatNumber: string; block: { name: string } } }
  borrower: { name: string; avatarColor: string; flatAccount?: { flatNumber: string; block: { name: string } } }
}

export default function HistoryPage() {
  const [view, setView] = useState<'given' | 'borrowed'>('given')
  const [history, setHistory] = useState<HistoryItem[]>([])

  const load = () => {
    fetch(`/api/history?view=${view}`).then(r => r.json()).then(setHistory)
  }
  useEffect(() => { load() }, [view])

  const statusColor = (s: string) => {
    switch (s) {
      case 'approved': return 'bg-blue-100 text-blue-700'
      case 'returned': return 'bg-green-100 text-green-700'
      case 'rejected': return 'bg-red-100 text-red-700'
      default: return 'bg-gray-100 text-gray-700'
    }
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 p-4 sm:p-8 pt-16 lg:pt-8">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-800 mb-6">Book History</h1>

        <div className="flex gap-2 mb-6">
          <button onClick={() => setView('given')}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${view === 'given' ? 'bg-emerald-600 text-white' : 'bg-white border border-gray-300 text-gray-700'}`}>
            📤 Books I&apos;ve Given
          </button>
          <button onClick={() => setView('borrowed')}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${view === 'borrowed' ? 'bg-emerald-600 text-white' : 'bg-white border border-gray-300 text-gray-700'}`}>
            📥 Books I&apos;ve Borrowed
          </button>
        </div>

        {history.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <div className="text-5xl mb-4">📜</div>
            No history yet
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-gray-200 overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-4 py-3 font-medium text-gray-700">Book</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-700">{view === 'given' ? 'Borrower' : 'Owner'}</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-700">Requested</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-700">Borrowed</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-700">Returned</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-700">Status</th>
                </tr>
              </thead>
              <tbody>
                {history.map(h => (
                  <tr key={h.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div className="font-medium text-gray-800">{h.book.title}</div>
                      <div className="text-xs text-gray-500">by {h.book.author}</div>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-600">
                      {view === 'given' ? (
                        <>
                          <div className="font-medium">{h.borrower.name}</div>
                          {h.borrower.flatAccount && (
                            <div>Block {h.borrower.flatAccount.block.name}, Flat {h.borrower.flatAccount.flatNumber}</div>
                          )}
                        </>
                      ) : (
                        h.book.flatAccount && (
                          <div>Block {h.book.flatAccount.block.name}, Flat {h.book.flatAccount.flatNumber}</div>
                        )
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-400">
                      {new Date(h.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-400">
                      {h.borrowedAt ? new Date(h.borrowedAt).toLocaleDateString() : '-'}
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-400">
                      {h.returnedAt ? new Date(h.returnedAt).toLocaleDateString() : '-'}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium capitalize ${statusColor(h.status)}`}>
                        {h.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  )
}
