'use client'
import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import Sidebar from '@/components/Sidebar'

const CATEGORIES = ['', 'Fiction', 'Non-Fiction', 'Science', 'Technology', 'History', 'Biography', 'Children', 'Comics', 'Self-Help', 'Academic', 'Other']

interface BrowseBook {
  id: string
  title: string
  author: string
  category: string
  condition: string
  description: string | null
  coverUrl: string | null
  openLibraryRating: number | null
  isAvailable: boolean
  flatAccount: { id: string; flatNumber: string; block: { name: string } }
  _count: { reviews: number }
  avgRating: number | null
  waitlistCount: number
}

export default function BrowseBooksPage() {
  const { data: session } = useSession()
  const currentFlatId = (session?.user as any)?.id
  const [books, setBooks] = useState<BrowseBook[]>([])
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [category, setCategory] = useState('')
  const [loading, setLoading] = useState(false)
  const [borrowing, setBorrowing] = useState<string | null>(null)
  const [message, setMessage] = useState('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal] = useState(0)

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search)
      setPage(1)
    }, 300)
    return () => clearTimeout(timer)
  }, [search])

  const load = () => {
    setLoading(true)
    const params = new URLSearchParams()
    if (debouncedSearch) params.set('search', debouncedSearch)
    if (category) params.set('category', category)
    params.set('page', String(page))
    params.set('limit', '12')
    fetch(`/api/browse?${params}`).then(r => r.json()).then(data => {
      setBooks(data.books || [])
      setTotalPages(data.totalPages || 1)
      setTotal(data.total || 0)
      setLoading(false)
    })
  }

  useEffect(() => { load() }, [debouncedSearch, category, page])

  const requestBorrow = async (bookId: string) => {
    setBorrowing(bookId)
    setMessage('')
    const memberId = localStorage.getItem('activeMemberId')
    const res = await fetch('/api/borrow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bookId, borrowerMemberId: memberId, borrowDuration: 7 }),
    })
    const data = await res.json()
    setBorrowing(null)
    if (!res.ok) {
      setMessage(data.error)
    } else {
      setMessage('Borrow request sent!')
      load()
    }
  }

  const joinWaitlist = async (bookId: string) => {
    setBorrowing(bookId)
    setMessage('')
    const memberId = localStorage.getItem('activeMemberId')
    const res = await fetch('/api/waitlist', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bookId, memberId }),
    })
    const data = await res.json()
    setBorrowing(null)
    if (!res.ok) {
      setMessage(data.error)
    } else {
      setMessage(data.message)
      load()
    }
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 p-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Browse Books</h1>

        <div className="flex gap-4 mb-6">
          <div className="flex-1">
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by title or author..."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg text-gray-900"
            />
          </div>
          <select
            value={category}
            onChange={e => { setCategory(e.target.value); setPage(1) }}
            className="px-4 py-2 border border-gray-300 rounded-lg text-gray-900"
          >
            <option value="">All Categories</option>
            {CATEGORIES.filter(Boolean).map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        {message && (
          <div className={`px-4 py-3 rounded-lg mb-4 text-sm ${message.includes('error') || message.includes('already') || message.includes('cannot')
            ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>
            {message}
          </div>
        )}

        {books.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-5xl mb-4">🔍</div>
            <p className="text-gray-500">{loading ? 'Loading...' : 'No books found. Try a different search.'}</p>
          </div>
        ) : (
          <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {books.map(book => (
              <div key={book.id} className={`bg-white rounded-xl border overflow-hidden ${!book.isAvailable ? 'border-amber-200' : 'border-gray-200'}`}>
                <div className="flex">
                  {/* Cover Image */}
                  <Link href={`/browse/${book.id}`} className="shrink-0">
                    {book.coverUrl ? (
                      <img src={book.coverUrl} alt={book.title} className="w-24 h-36 object-cover" />
                    ) : (
                      <div className="w-24 h-36 bg-gradient-to-br from-emerald-50 to-emerald-100 flex items-center justify-center">
                        <span className="text-3xl">📖</span>
                      </div>
                    )}
                  </Link>
                  {/* Book Info */}
                  <div className="flex-1 p-4 min-w-0">
                    <Link href={`/browse/${book.id}`} className="text-emerald-700 hover:text-emerald-800 hover:underline">
                      <h3 className="font-semibold mb-0.5 line-clamp-1">{book.title}</h3>
                    </Link>
                    <p className="text-sm text-gray-500 mb-2">by {book.author}</p>
                    <div className="flex flex-wrap gap-1.5 text-xs mb-2">
                      <span className="bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full">{book.category}</span>
                      {book.openLibraryRating && (
                        <span className="bg-amber-50 text-amber-600 px-2 py-0.5 rounded-full">⭐ {book.openLibraryRating.toFixed(1)}</span>
                      )}
                      {!book.openLibraryRating && book.avgRating && (
                        <span className="bg-amber-50 text-amber-600 px-2 py-0.5 rounded-full">★ {book.avgRating.toFixed(1)}</span>
                      )}
                      {!book.isAvailable && (
                        <span className="bg-red-50 text-red-600 px-2 py-0.5 rounded-full font-medium">Borrowed</span>
                      )}
                    </div>
                    {book.description && <p className="text-xs text-gray-400 line-clamp-2 mb-2">{book.description}</p>}
                  </div>
                </div>
                {/* Footer */}
                <div className="flex items-center justify-between px-4 py-2.5 border-t border-gray-100 bg-gray-50/50">
                  <Link href={`/profile/${book.flatAccount.id}`} className="text-xs text-gray-400 hover:text-emerald-600">
                    Block {book.flatAccount.block.name}, Flat {book.flatAccount.flatNumber}
                  </Link>
                  {book.flatAccount.id === currentFlatId ? (
                    <span className="text-xs text-gray-400 italic px-3 py-1.5">Self-listed</span>
                  ) : book.isAvailable ? (
                    <button
                      onClick={() => requestBorrow(book.id)}
                      disabled={borrowing === book.id}
                      className="bg-emerald-600 text-white px-4 py-1.5 rounded-lg text-sm hover:bg-emerald-700 disabled:opacity-50"
                    >
                      {borrowing === book.id ? 'Requesting...' : 'Borrow'}
                    </button>
                  ) : (
                    <button
                      onClick={() => joinWaitlist(book.id)}
                      disabled={borrowing === book.id}
                      className="bg-amber-500 text-white px-4 py-1.5 rounded-lg text-sm hover:bg-amber-600 disabled:opacity-50"
                    >
                      {borrowing === book.id ? 'Joining...' : `Waitlist${book.waitlistCount > 0 ? ` (${book.waitlistCount})` : ''}`}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-6">
              <p className="text-sm text-gray-500">
                Showing {(page - 1) * 12 + 1}–{Math.min(page * 12, total)} of {total} books
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  ← Previous
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1)
                  .filter(p => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
                  .reduce<(number | string)[]>((acc, p, i, arr) => {
                    if (i > 0 && p - (arr[i - 1] as number) > 1) acc.push('...')
                    acc.push(p)
                    return acc
                  }, [])
                  .map((p, i) =>
                    p === '...' ? (
                      <span key={`dot-${i}`} className="px-2 py-2 text-gray-400 text-sm">…</span>
                    ) : (
                      <button
                        key={p}
                        onClick={() => setPage(p as number)}
                        className={`px-3.5 py-2 rounded-lg text-sm ${page === p ? 'bg-emerald-600 text-white' : 'border border-gray-300 text-gray-700 hover:bg-gray-50'}`}
                      >
                        {p}
                      </button>
                    )
                  )}
                <button
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Next →
                </button>
              </div>
            </div>
          )}
          </>
        )}
      </main>
    </div>
  )
}
