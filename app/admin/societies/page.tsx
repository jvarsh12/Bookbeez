'use client'
import { useEffect, useState } from 'react'
import Sidebar from '@/components/Sidebar'

interface Society {
  id: string
  name: string
  address: string | null
  city: string | null
  isActive: boolean
  blocks: { id: string; name: string }[]
  _count: { flatAccounts: number }
}

export default function SocietiesPage() {
  const [societies, setSocieties] = useState<Society[]>([])
  const [showAdd, setShowAdd] = useState(false)
  const [form, setForm] = useState({ name: '', address: '', city: '', blocks: '' })
  const [error, setError] = useState('')
  const [addBlockSocietyId, setAddBlockSocietyId] = useState<string | null>(null)
  const [newBlockName, setNewBlockName] = useState('')

  const load = () => {
    fetch('/api/admin/societies').then(r => r.json()).then(setSocieties)
  }

  useEffect(() => { load() }, [])

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    const blocks = form.blocks.split(',').map(b => b.trim()).filter(Boolean)
    if (blocks.length === 0) { setError('Add at least one block'); return }

    const res = await fetch('/api/admin/societies', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, blocks }),
    })
    if (!res.ok) { setError((await res.json()).error); return }
    setForm({ name: '', address: '', city: '', blocks: '' })
    setShowAdd(false)
    load()
  }

  const toggleActive = async (id: string, isActive: boolean) => {
    await fetch(`/api/admin/societies/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: !isActive }),
    })
    load()
  }

  const addBlock = async (societyId: string) => {
    if (!newBlockName.trim()) return
    await fetch(`/api/admin/societies/${societyId}/blocks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newBlockName.trim() }),
    })
    setNewBlockName('')
    setAddBlockSocietyId(null)
    load()
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 p-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Manage Societies</h1>
          <button onClick={() => setShowAdd(true)} className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 text-sm">
            + Add Society
          </button>
        </div>

        <div className="space-y-4">
          {societies.map(s => (
            <div key={s.id} className="bg-white rounded-xl border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h2 className="text-lg font-semibold text-gray-800">{s.name}</h2>
                  <p className="text-sm text-gray-500">{[s.address, s.city].filter(Boolean).join(', ') || 'No address'}</p>
                  <p className="text-sm text-gray-400 mt-1">{s._count.flatAccounts} registered flats</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${s.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {s.isActive ? 'Active' : 'Inactive'}
                  </span>
                  <button
                    onClick={() => toggleActive(s.id, s.isActive)}
                    className="text-sm text-gray-500 hover:text-gray-700"
                  >
                    {s.isActive ? 'Deactivate' : 'Activate'}
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 mt-3">
                {s.blocks.map(b => (
                  <span key={b.id} className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm">{b.name}</span>
                ))}
                {addBlockSocietyId === s.id ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={newBlockName}
                      onChange={e => setNewBlockName(e.target.value)}
                      placeholder="Block name"
                      className="px-3 py-1 border border-gray-300 rounded-full text-sm w-32 text-gray-900"
                      onKeyDown={e => e.key === 'Enter' && addBlock(s.id)}
                    />
                    <button onClick={() => addBlock(s.id)} className="text-emerald-600 text-sm">Add</button>
                    <button onClick={() => setAddBlockSocietyId(null)} className="text-gray-400 text-sm">Cancel</button>
                  </div>
                ) : (
                  <button
                    onClick={() => setAddBlockSocietyId(s.id)}
                    className="bg-emerald-50 text-emerald-600 px-3 py-1 rounded-full text-sm hover:bg-emerald-100"
                  >
                    + Block
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {showAdd && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl p-6 w-full max-w-md">
              <h2 className="text-lg font-bold text-gray-800 mb-4">Add Society</h2>
              {error && <div className="bg-red-50 text-red-700 px-3 py-2 rounded-lg mb-3 text-sm">{error}</div>}
              <form onSubmit={handleAdd} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Society Name</label>
                  <input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg text-gray-900" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                  <input type="text" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg text-gray-900" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                  <input type="text" value={form.city} onChange={e => setForm({ ...form, city: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg text-gray-900" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Blocks (comma-separated)</label>
                  <input type="text" value={form.blocks} onChange={e => setForm({ ...form, blocks: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg text-gray-900"
                    placeholder="e.g. A, B, C, D" required />
                </div>
                <div className="flex gap-3">
                  <button type="button" onClick={() => setShowAdd(false)} className="flex-1 py-2 border border-gray-300 rounded-lg text-gray-700">Cancel</button>
                  <button type="submit" className="flex-1 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700">Create</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
