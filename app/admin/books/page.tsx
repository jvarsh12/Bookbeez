'use client'
import { useEffect, useState } from 'react'
import Sidebar from '@/components/Sidebar'

interface AdminBook {
  id: string
  title: string
  author: string
  category: string
  condition: string
  isAvailable: boolean
  createdAt: string
  flatAccount: { email: string; flatNumber: string; society: { name: string }; block: { name: string } }
}

export default function AdminBooksPage() {
  const [books, setBooks] = useState<AdminBook[]>([])

  useEffect(() => {
    fetch('/api/admin/books').then(r => r.json()).then(setBooks)
  }, [])

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 p-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">All Books ({books.length})</h1>

        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-700">Book</th>
                <th className="text-left px-4 py-3 font-medium text-gray-700">Category</th>
                <th className="text-left px-4 py-3 font-medium text-gray-700">Owner</th>
                <th className="text-left px-4 py-3 font-medium text-gray-700">Status</th>
                <th className="text-left px-4 py-3 font-medium text-gray-700">Added</th>
              </tr>
            </thead>
            <tbody>
              {books.map(book => (
                <tr key={book.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="font-medium text-gray-800">{book.title}</div>
                    <div className="text-gray-500 text-xs">by {book.author}</div>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{book.category}</td>
                  <td className="px-4 py-3 text-gray-600 text-xs">
                    {book.flatAccount.society.name}<br />
                    Block {book.flatAccount.block.name}, Flat {book.flatAccount.flatNumber}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs ${book.isAvailable ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {book.isAvailable ? 'Available' : 'Unavailable'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-400 text-xs">{new Date(book.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {books.length === 0 && <div className="text-center text-gray-400 py-8">No books listed yet</div>}
        </div>
      </main>
    </div>
  )
}
