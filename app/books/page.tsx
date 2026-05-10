'use client'
import { useEffect, useState, useRef } from 'react'
import Sidebar from '@/components/Sidebar'

const CATEGORIES = ['Fiction', 'Non-Fiction', 'Science', 'Technology', 'History', 'Biography', 'Children', 'Comics', 'Self-Help', 'Academic', 'Other']

interface Book {
  id: string
  title: string
  author: string
  isbn: string | null
  category: string
  condition: string
  description: string | null
  coverUrl: string | null
  openLibraryRating: number | null
  isAvailable: boolean
  createdAt: string
  _count: { borrowRequests: number; reviews: number }
}

interface ParsedRow {
  title: string
  author: string
  description?: string
  coverUrl?: string
  openLibraryRating?: number | null
  lookupDone?: boolean
  selected: boolean
}

export default function MyBooksPage() {
  const [books, setBooks] = useState<Book[]>([])
  const [showAdd, setShowAdd] = useState(false)
  const [showBulk, setShowBulk] = useState(false)
  const [form, setForm] = useState({ title: '', author: '', isbn: '', category: 'Fiction', condition: 'good', description: '', coverUrl: '', openLibraryRating: null as number | null })
  const [error, setError] = useState('')
  const [lookingUp, setLookingUp] = useState(false)
  const [parsedRows, setParsedRows] = useState<ParsedRow[]>([])
  const [uploading, setUploading] = useState(false)
  const [bulkSaving, setBulkSaving] = useState(false)
  const [bulkError, setBulkError] = useState('')
  const [bulkSuccess, setBulkSuccess] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  const load = () => { fetch('/api/books').then(r => r.json()).then(setBooks) }
  useEffect(() => { load() }, [])

  const lookupBook = async () => {
    if (!form.title) return
    setLookingUp(true)
    try {
      const params = new URLSearchParams({ title: form.title })
      if (form.author) params.set('author', form.author)
      const res = await fetch(`/api/books/lookup?${params}`)
      if (res.ok) {
        const data = await res.json()
        setForm(f => ({
          ...f,
          coverUrl: data.coverUrl || f.coverUrl,
          description: data.description || f.description,
          openLibraryRating: data.rating || f.openLibraryRating,
        }))
      }
    } catch { /* ignore */ }
    setLookingUp(false)
  }

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    const memberId = localStorage.getItem('activeMemberId') || ''
    const res = await fetch('/api/books', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-member-id': memberId },
      body: JSON.stringify(form),
    })
    if (!res.ok) { setError((await res.json()).error); return }
    setForm({ title: '', author: '', isbn: '', category: 'Fiction', condition: 'good', description: '', coverUrl: '', openLibraryRating: null })
    setShowAdd(false)
    load()
  }

  const toggleAvailability = async (id: string, isAvailable: boolean) => {
    await fetch(`/api/books/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isAvailable: !isAvailable }),
    })
    load()
  }

  const deleteBook = async (id: string) => {
    if (!confirm('Delete this book?')) return
    await fetch(`/api/books/${id}`, { method: 'DELETE' })
    load()
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    setBulkError('')
    setBulkSuccess('')
    const formData = new FormData()
    formData.append('file', file)
    const res = await fetch('/api/books/parse-excel', { method: 'POST', body: formData })
    const data = await res.json()
    setUploading(false)
    if (!res.ok) { setBulkError(data.error); return }
    const rows = data.map((r: any) => ({
      title: r.title || '',
      author: r.author || '',
      description: r.description || '',
      coverUrl: '',
      openLibraryRating: null,
      lookupDone: false,
      selected: true,
    }))
    setParsedRows(rows)
    if (fileRef.current) fileRef.current.value = ''

    // Auto-fetch from Open Library for each row
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i]
      if (!row.title) continue
      try {
        const params = new URLSearchParams({ title: row.title })
        if (row.author) params.set('author', row.author)
        const lookupRes = await fetch(`/api/books/lookup?${params}`)
        if (lookupRes.ok) {
          const lookupData = await lookupRes.json()
          setParsedRows(prev => {
            const copy = [...prev]
            copy[i] = {
              ...copy[i],
              coverUrl: lookupData.coverUrl || '',
              openLibraryRating: lookupData.rating || null,
              description: lookupData.description || copy[i].description,
              lookupDone: true,
            }
            return copy
          })
        }
      } catch { /* ignore lookup failures */ }
    }
  }

  const saveBulkBooks = async () => {
    const selected = parsedRows.filter(r => r.selected && r.title && r.author)
    if (selected.length === 0) { setBulkError('No valid books selected'); return }
    setBulkSaving(true)
    setBulkError('')
    setBulkSuccess('')
    const memberId = localStorage.getItem('activeMemberId') || ''
    let saved = 0
    for (const row of selected) {
      const res = await fetch('/api/books', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-member-id': memberId },
        body: JSON.stringify({
          title: row.title, author: row.author,
          category: 'Fiction', condition: 'good',
          description: row.description, isbn: '',
          coverUrl: row.coverUrl || null,
          openLibraryRating: row.openLibraryRating || null,
        }),
      })
      if (res.ok) saved++
    }
    setBulkSaving(false)
    setBulkSuccess(`Successfully added ${saved} of ${selected.length} books!`)
    setParsedRows([])
    load()
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 p-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-xl sm:text-2xl font-bold text-gray-800">My Books</h1>
          <div className="flex gap-2">
            <button onClick={() => { setShowBulk(true); setBulkError(''); setBulkSuccess(''); setParsedRows([]) }}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 text-sm">
              📄 Bulk Upload
            </button>
            <button onClick={() => setShowAdd(true)} className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 text-sm">
              + Add Book
            </button>
          </div>
        </div>

        {books.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-5xl mb-4">📖</div>
            <p className="text-gray-500">No books yet. Add books you&apos;d like to share!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {books.map(book => (
              <div key={book.id} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                <div className="flex">
                  {/* Cover */}
                  {book.coverUrl ? (
                    <img src={book.coverUrl} alt={book.title} className="w-20 h-28 object-cover shrink-0" />
                  ) : (
                    <div className="w-20 h-28 bg-gradient-to-br from-emerald-50 to-emerald-100 flex items-center justify-center shrink-0">
                      <span className="text-2xl">📖</span>
                    </div>
                  )}
                  <div className="flex-1 p-3 min-w-0">
                    <div className="flex items-start justify-between mb-1">
                      <h3 className="font-semibold text-gray-800 line-clamp-1 text-sm">{book.title}</h3>
                      <span className={`px-2 py-0.5 rounded-full text-xs shrink-0 ml-2 ${book.isAvailable ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {book.isAvailable ? 'Available' : 'Unavailable'}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mb-1">by {book.author}</p>
                    <div className="flex flex-wrap gap-1 text-xs mb-1">
                      <span className="bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full">{book.category}</span>
                      {book.openLibraryRating && (
                        <span className="bg-amber-50 text-amber-600 px-2 py-0.5 rounded-full">⭐ {book.openLibraryRating.toFixed(1)}</span>
                      )}
                    </div>
                    {book.description && <p className="text-xs text-gray-400 line-clamp-2">{book.description}</p>}
                  </div>
                </div>
                <div className="flex gap-3 px-3 py-2 border-t border-gray-100 bg-gray-50/50">
                  <button onClick={() => toggleAvailability(book.id, book.isAvailable)}
                    className="text-xs text-emerald-600 hover:text-emerald-800">
                    {book.isAvailable ? 'Mark Unavailable' : 'Mark Available'}
                  </button>
                  <button onClick={() => deleteBook(book.id)} className="text-xs text-red-500 hover:text-red-700">Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}

        {showAdd && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
              <h2 className="text-lg font-bold text-gray-800 mb-4">Add a Book</h2>
              {error && <div className="bg-red-50 text-red-700 px-3 py-2 rounded-lg mb-3 text-sm">{error}</div>}
              <form onSubmit={handleAdd} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
                  <input type="text" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg text-gray-900" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Author *</label>
                  <div className="flex gap-2">
                    <input type="text" value={form.author} onChange={e => setForm({ ...form, author: e.target.value })}
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-900" required />
                    <button type="button" onClick={lookupBook} disabled={lookingUp || !form.title}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 disabled:opacity-50 whitespace-nowrap"
                      title="Fetch cover image and description from the internet">
                      {lookingUp ? '🔍 Looking up...' : '🔍 Lookup'}
                    </button>
                  </div>
                </div>
                {form.coverUrl && (
                  <div className="flex items-start gap-3 bg-gray-50 rounded-lg p-3">
                    <img src={form.coverUrl} alt="Cover" className="w-16 h-24 object-cover rounded shadow" />
                    <div className="flex-1">
                      <p className="text-xs text-gray-500 mb-1">Cover found from Open Library</p>
                      <button type="button" onClick={() => setForm({ ...form, coverUrl: '' })}
                        className="text-xs text-red-500 hover:text-red-700">Remove cover</button>
                    </div>
                  </div>
                )}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">ISBN (optional)</label>
                  <input type="text" value={form.isbn} onChange={e => setForm({ ...form, isbn: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg text-gray-900" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
                    <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg text-gray-900">
                      {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Condition</label>
                    <select value={form.condition} onChange={e => setForm({ ...form, condition: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg text-gray-900">
                      <option value="new">New</option>
                      <option value="good">Good</option>
                      <option value="fair">Fair</option>
                      <option value="poor">Poor</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description (optional)</label>
                  <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg text-gray-900" rows={3} />
                </div>
                <div className="flex gap-3">
                  <button type="button" onClick={() => setShowAdd(false)} className="flex-1 py-2 border border-gray-300 rounded-lg text-gray-700">Cancel</button>
                  <button type="submit" className="flex-1 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700">Add Book</button>
                </div>
              </form>
            </div>
          </div>
        )}
        {showBulk && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl p-6 w-full max-w-3xl max-h-[90vh] overflow-y-auto">
              <h2 className="text-lg font-bold text-gray-800 mb-4">Bulk Upload Books</h2>

              {bulkError && <div className="bg-red-50 text-red-700 px-3 py-2 rounded-lg mb-3 text-sm">{bulkError}</div>}
              {bulkSuccess && <div className="bg-green-50 text-green-700 px-3 py-2 rounded-lg mb-3 text-sm">{bulkSuccess}</div>}

              {/* Step 1: Download template */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                <h3 className="text-sm font-semibold text-blue-800 mb-2">Step 1: Download Template</h3>
                <p className="text-xs text-blue-600 mb-3">Download the Excel template. You only need to fill in the <strong>Title</strong> and <strong>Author</strong> of each book. Description is optional — we'll automatically fetch book descriptions, cover images, and ratings from the internet.</p>
                <a href="/api/books/template" download
                  className="inline-flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700">
                  📥 Download Template
                </a>
              </div>

              {/* Step 2: Upload filled file */}
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-4">
                <h3 className="text-sm font-semibold text-gray-800 mb-2">Step 2: Upload Filled File</h3>
                <p className="text-xs text-gray-500 mb-3">Upload your file with Title and Author columns. We'll look up each book on Open Library to fetch cover images, descriptions, and ratings automatically.</p>
                <input ref={fileRef} type="file" accept=".xlsx,.xls" onChange={handleFileUpload}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100" />
                {uploading && <p className="text-xs text-gray-500 mt-2">Parsing file...</p>}
              </div>

              {/* Step 3: Preview & select */}
              {parsedRows.length > 0 && (
                <div className="mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-sm font-semibold text-gray-800">Step 3: Review & Save ({parsedRows.filter(r => r.selected).length} selected)</h3>
                    <div className="flex gap-2">
                      <button onClick={() => setParsedRows(parsedRows.map(r => ({ ...r, selected: true })))} className="text-xs text-blue-600 hover:underline">Select All</button>
                      <button onClick={() => setParsedRows(parsedRows.map(r => ({ ...r, selected: false })))} className="text-xs text-gray-500 hover:underline">Deselect All</button>
                    </div>
                  </div>
                  {parsedRows.some(r => !r.lookupDone) && (
                    <div className="bg-blue-50 text-blue-700 text-xs px-3 py-2 rounded-lg mb-2">
                      🔍 Looking up books on Open Library... ({parsedRows.filter(r => r.lookupDone).length}/{parsedRows.length} done)
                    </div>
                  )}
                  <div className="border border-gray-200 rounded-lg overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-3 py-2 text-left w-8">✓</th>
                          <th className="px-3 py-2 text-left w-12">Cover</th>
                          <th className="px-3 py-2 text-left">Title</th>
                          <th className="px-3 py-2 text-left">Author</th>
                          <th className="px-3 py-2 text-left">Rating</th>
                          <th className="px-3 py-2 text-left">Description</th>
                        </tr>
                      </thead>
                      <tbody>
                        {parsedRows.map((row, i) => (
                          <tr key={i} className={`border-t ${!row.title || !row.author ? 'bg-red-50' : ''}`}>
                            <td className="px-3 py-2">
                              <input type="checkbox" checked={row.selected}
                                onChange={() => { const copy = [...parsedRows]; copy[i].selected = !copy[i].selected; setParsedRows(copy) }} />
                            </td>
                            <td className="px-3 py-2">
                              {row.coverUrl ? (
                                <img src={row.coverUrl} alt="" className="w-8 h-12 object-cover rounded" />
                              ) : row.lookupDone ? (
                                <span className="text-gray-300 text-lg">📖</span>
                              ) : (
                                <span className="text-gray-300 text-xs">...</span>
                              )}
                            </td>
                            <td className="px-3 py-2 text-gray-800">{row.title || <span className="text-red-400">Missing</span>}</td>
                            <td className="px-3 py-2 text-gray-600">{row.author || <span className="text-red-400">Missing</span>}</td>
                            <td className="px-3 py-2 text-gray-600">
                              {row.openLibraryRating ? (
                                <span className="text-amber-600">⭐ {row.openLibraryRating.toFixed(1)}</span>
                              ) : row.lookupDone ? (
                                <span className="text-gray-300">—</span>
                              ) : (
                                <span className="text-gray-300">...</span>
                              )}
                            </td>
                            <td className="px-3 py-2 text-gray-500 text-xs max-w-[200px] truncate">{row.description || (row.lookupDone ? '—' : '...')}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              <div className="flex gap-3 mt-4">
                <button onClick={() => { setShowBulk(false); setParsedRows([]) }}
                  className="flex-1 py-2 border border-gray-300 rounded-lg text-gray-700">Close</button>
                {parsedRows.length > 0 && (
                  <button onClick={saveBulkBooks} disabled={bulkSaving || parsedRows.filter(r => r.selected).length === 0}
                    className="flex-1 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-50">
                    {bulkSaving ? 'Saving...' : `Save ${parsedRows.filter(r => r.selected).length} Books`}
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
