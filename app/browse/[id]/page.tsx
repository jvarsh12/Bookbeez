'use client'
import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import Sidebar from '@/components/Sidebar'

interface Review {
  id: string
  rating: number
  comment: string | null
  createdAt: string
  member: { name: string; avatarColor: string }
}

interface BookDetail {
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
  avgRating: number | null
  _count: { reviews: number }
}

interface AuthorInfo {
  name: string
  bio: string | null
  photoUrl: string | null
  birthDate: string | null
  works: { title: string; coverUrl: string | null; year: number | null }[]
}

export default function BookDetailPage() {
  const { id } = useParams()
  const router = useRouter()
  const { data: session } = useSession()
  const [book, setBook] = useState<BookDetail | null>(null)
  const [reviews, setReviews] = useState<Review[]>([])
  const [authorInfo, setAuthorInfo] = useState<AuthorInfo | null>(null)
  const [loadingAuthor, setLoadingAuthor] = useState(false)
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState('')
  const [borrowing, setBorrowing] = useState(false)

  const currentFlatId = (session?.user as any)?.id
  const isOwnBook = book?.flatAccount.id === currentFlatId

  const loadBook = () => {
    fetch(`/api/browse?bookId=${id}`).then(r => r.json()).then(data => {
      if (Array.isArray(data) && data.length > 0) setBook(data[0])
    })
  }

  const loadReviews = () => {
    fetch(`/api/books/${id}/reviews`).then(r => r.json()).then(setReviews)
  }

  useEffect(() => {
    loadBook()
    loadReviews()
  }, [id])

  // Fetch author info when book loads
  useEffect(() => {
    if (!book?.author) return
    setLoadingAuthor(true)
    fetch(`/api/books/author?author=${encodeURIComponent(book.author)}`)
      .then(r => r.ok ? r.json() : null)
      .then(data => { if (data) setAuthorInfo(data) })
      .catch(() => {})
      .finally(() => setLoadingAuthor(false))
  }, [book?.author])

  const submitReview = async () => {
    setSubmitting(true)
    setMessage('')
    const memberId = localStorage.getItem('activeMemberId')
    const res = await fetch(`/api/books/${id}/reviews`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ memberId, rating, comment }),
    })
    const data = await res.json()
    setSubmitting(false)
    if (!res.ok) {
      setMessage(data.error)
    } else {
      setMessage('Review submitted! (+5 points)')
      setComment('')
      loadReviews()
    }
  }

  const requestBorrow = async () => {
    setBorrowing(true)
    setMessage('')
    const memberId = localStorage.getItem('activeMemberId')
    const res = await fetch('/api/borrow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bookId: id, borrowerMemberId: memberId, borrowDuration: 14 }),
    })
    const data = await res.json()
    setBorrowing(false)
    if (!res.ok) {
      setMessage(data.error)
    } else {
      setMessage('Borrow request sent!')
      loadBook()
    }
  }

  if (!book) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <Sidebar />
        <main className="flex-1 p-8">
          <div className="text-gray-400 text-center py-16">Loading...</div>
        </main>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 p-8 max-w-4xl">
        <button onClick={() => router.back()} className="text-sm text-emerald-600 hover:text-emerald-800 mb-4 inline-block">
          ← Back
        </button>

        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
          <div className="flex gap-6">
            {/* Cover Image */}
            {book.coverUrl ? (
              <img src={book.coverUrl} alt={book.title} className="w-32 h-48 object-cover rounded-lg shadow shrink-0" />
            ) : (
              <div className="w-32 h-48 bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-lg flex items-center justify-center shrink-0">
                <span className="text-5xl">📖</span>
              </div>
            )}

            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between">
                <div>
                  <h1 className="text-2xl font-bold text-gray-800">{book.title}</h1>
                  <p className="text-gray-500 mt-1">by {book.author}</p>
                  <div className="flex flex-wrap gap-2 mt-3">
                    <span className="bg-emerald-50 text-emerald-700 text-xs px-3 py-1 rounded-full">{book.category}</span>
                    {book.openLibraryRating && (
                      <span className="bg-amber-50 text-amber-600 text-xs px-3 py-1 rounded-full">
                        ⭐ {book.openLibraryRating.toFixed(1)} (Open Library)
                      </span>
                    )}
                    {book.avgRating && (
                      <span className="bg-amber-50 text-amber-600 text-xs px-3 py-1 rounded-full">
                        ★ {book.avgRating.toFixed(1)} ({book._count.reviews} community {book._count.reviews === 1 ? 'review' : 'reviews'})
                      </span>
                    )}
                  </div>
                  {book.description && (
                    <p className="mt-4 text-gray-600 text-sm leading-relaxed">{book.description}</p>
                  )}
                  <p className="mt-3 text-xs text-gray-400">
                    Shared by{' '}
                    <a href={`/profile/${book.flatAccount.id}`}
                      className="text-emerald-600 hover:text-emerald-800 hover:underline">
                      Block {book.flatAccount.block.name}, Flat {book.flatAccount.flatNumber}
                    </a>
                  </p>
                </div>
                <div className="shrink-0 ml-4">
                  {isOwnBook ? (
                    <span className="text-sm text-gray-400 italic">Your book</span>
                  ) : book.isAvailable ? (
                    <button
                      onClick={requestBorrow}
                      disabled={borrowing}
                      className="bg-emerald-600 text-white px-6 py-2 rounded-lg hover:bg-emerald-700 disabled:opacity-50"
                    >
                      {borrowing ? 'Requesting...' : 'Borrow This Book'}
                    </button>
                  ) : (
                    <span className="bg-gray-100 text-gray-500 px-4 py-2 rounded-lg text-sm">Currently Borrowed</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Author Section */}
        {authorInfo && (authorInfo.bio || authorInfo.works.length > 0) && (
          <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
            <h2 className="font-semibold text-gray-800 mb-4">About the Author</h2>
            <div className="flex gap-4 mb-4">
              {authorInfo.photoUrl && (
                <img src={authorInfo.photoUrl} alt={authorInfo.name} className="w-16 h-20 object-cover rounded-lg shrink-0" />
              )}
              <div>
                <h3 className="font-medium text-gray-800">{authorInfo.name}</h3>
                {authorInfo.birthDate && (
                  <p className="text-xs text-gray-400 mb-2">Born: {authorInfo.birthDate}</p>
                )}
                {authorInfo.bio && (
                  <p className="text-sm text-gray-600 leading-relaxed line-clamp-4">{authorInfo.bio}</p>
                )}
              </div>
            </div>
            {authorInfo.works.length > 0 && (
              <div>
                <h3 className="text-xs font-semibold text-gray-400 uppercase mb-3">Other Works by {authorInfo.name}</h3>
                <div className="flex gap-3 overflow-x-auto pb-2">
                  {authorInfo.works
                    .filter(w => w.title !== book.title)
                    .slice(0, 5)
                    .map((w, i) => (
                    <div key={i} className="shrink-0 w-24 text-center">
                      {w.coverUrl ? (
                        <img src={w.coverUrl} alt={w.title} className="w-16 h-24 object-cover rounded shadow mx-auto mb-1" />
                      ) : (
                        <div className="w-16 h-24 bg-gray-100 rounded flex items-center justify-center mx-auto mb-1">
                          <span className="text-lg">📕</span>
                        </div>
                      )}
                      <p className="text-xs text-gray-600 line-clamp-2">{w.title}</p>
                      {w.year && <p className="text-xs text-gray-300">{w.year}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
        {loadingAuthor && (
          <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
            <p className="text-sm text-gray-400">Loading author information...</p>
          </div>
        )}

        {message && (
          <div className={`px-4 py-3 rounded-lg mb-4 text-sm ${
            message.includes('error') || message.includes('cannot') || message.includes('Cannot') || message.includes('only')
              ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'
          }`}>
            {message}
          </div>
        )}

        {/* Write Review */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
          <h2 className="font-semibold text-gray-800 mb-4">Write a Review</h2>
          <div className="flex gap-2 mb-3">
            {[1, 2, 3, 4, 5].map(star => (
              <button
                key={star}
                onClick={() => setRating(star)}
                className={`text-2xl ${star <= rating ? 'text-amber-400' : 'text-gray-300'}`}
              >
                ★
              </button>
            ))}
          </div>
          <textarea
            value={comment}
            onChange={e => setComment(e.target.value)}
            placeholder="Share your thoughts about this book..."
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 mb-3"
            rows={3}
          />
          <button
            onClick={submitReview}
            disabled={submitting}
            className="bg-emerald-600 text-white px-6 py-2 rounded-lg text-sm hover:bg-emerald-700 disabled:opacity-50"
          >
            {submitting ? 'Submitting...' : 'Submit Review'}
          </button>
        </div>

        {/* Reviews List */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="font-semibold text-gray-800 mb-4">
            Reviews ({reviews.length})
          </h2>
          {reviews.length === 0 ? (
            <p className="text-gray-400 text-sm">No reviews yet. Be the first!</p>
          ) : (
            <div className="space-y-4">
              {reviews.map(r => (
                <div key={r.id} className="border-b border-gray-100 pb-4 last:border-0">
                  <div className="flex items-center gap-2 mb-1">
                    <div
                      className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold"
                      style={{ backgroundColor: r.member.avatarColor }}
                    >
                      {r.member.name.charAt(0)}
                    </div>
                    <span className="font-medium text-sm text-gray-800">{r.member.name}</span>
                    <span className="text-amber-400 text-sm">
                      {'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}
                    </span>
                    <span className="text-xs text-gray-400">
                      {new Date(r.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  {r.comment && <p className="text-sm text-gray-600 ml-9">{r.comment}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
