'use client'
import { useEffect, useState } from 'react'
import Sidebar from '@/components/Sidebar'

interface SocietyOption {
  id: string
  name: string
  blocks: { id: string; name: string }[]
}

interface FlatUser {
  id: string
  email: string
  flatNumber: string
  phone: string | null
  bio: string | null
  interests: string | null
  status: string
  emailVerified: boolean
  createdAt: string
  society: { id: string; name: string }
  block: { id: string; name: string }
  members: { id: string; name: string; role: string; avatarColor: string }[]
  _count: { books: number }
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<FlatUser[]>([])
  const [societies, setSocieties] = useState<SocietyOption[]>([])
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [societyFilter, setSocietyFilter] = useState('')
  const [blockFilter, setBlockFilter] = useState('')
  const [flatFilter, setFlatFilter] = useState('')
  const [phoneFilter, setPhoneFilter] = useState('')
  const [editUser, setEditUser] = useState<FlatUser | null>(null)
  const [editForm, setEditForm] = useState({ flatNumber: '', phone: '', email: '', bio: '', interests: '', blockId: '' })
  const [editError, setEditError] = useState('')
  const [saving, setSaving] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState<FlatUser | null>(null)
  const [deleting, setDeleting] = useState(false)

  const load = () => {
    fetch('/api/admin/users').then(r => r.json()).then(setUsers)
  }
  useEffect(() => {
    load()
    fetch('/api/admin/societies').then(r => r.json()).then(setSocieties)
  }, [])

  useEffect(() => { setBlockFilter('') }, [societyFilter])

  const updateStatus = async (id: string, status: string) => {
    await fetch('/api/admin/users', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    })
    load()
  }

  const openEdit = (user: FlatUser) => {
    setEditUser(user)
    setEditForm({
      flatNumber: user.flatNumber,
      phone: user.phone || '',
      email: user.email,
      bio: user.bio || '',
      interests: user.interests || '',
      blockId: user.block.id,
    })
    setEditError('')
  }

  const saveEdit = async () => {
    if (!editUser) return
    setSaving(true)
    setEditError('')
    const res = await fetch('/api/admin/users', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: editUser.id, ...editForm }),
    })
    setSaving(false)
    if (!res.ok) {
      const data = await res.json()
      setEditError(data.error || 'Update failed')
    } else {
      setEditUser(null)
      load()
    }
  }

  const deleteUser = async (id: string) => {
    setDeleting(true)
    const res = await fetch(`/api/admin/users?id=${id}`, { method: 'DELETE' })
    setDeleting(false)
    if (res.ok) {
      setDeleteConfirm(null)
      load()
    } else {
      const data = await res.json()
      alert(data.error || 'Failed to delete user')
    }
  }

  const selectedSociety = societies.find(s => s.id === societyFilter)
  const availableBlocks = selectedSociety
    ? selectedSociety.blocks.map(b => b.name).sort()
    : [...new Set(users.map(u => u.block.name))].sort()

  const editUserSociety = editUser ? societies.find(s => s.id === editUser.society.id) : null
  const editBlocks = editUserSociety ? editUserSociety.blocks : []

  const filtered = filter === 'all' ? users.filter(u => {
    if (search) {
      const q = search.toLowerCase()
      const nameMatch = u.members.some(m => m.name.toLowerCase().includes(q))
      const emailMatch = u.email.toLowerCase().includes(q)
      if (!nameMatch && !emailMatch) return false
    }
    if (societyFilter && u.society.id !== societyFilter) return false
    if (blockFilter && u.block.name !== blockFilter) return false
    if (flatFilter && !u.flatNumber.includes(flatFilter)) return false
    if (phoneFilter && !(u.phone || '').includes(phoneFilter)) return false
    return true
  }) : users.filter(u => {
    if (u.status !== filter) return false
    if (search) {
      const q = search.toLowerCase()
      const nameMatch = u.members.some(m => m.name.toLowerCase().includes(q))
      const emailMatch = u.email.toLowerCase().includes(q)
      if (!nameMatch && !emailMatch) return false
    }
    if (societyFilter && u.society.id !== societyFilter) return false
    if (blockFilter && u.block.name !== blockFilter) return false
    if (flatFilter && !u.flatNumber.includes(flatFilter)) return false
    if (phoneFilter && !(u.phone || '').includes(phoneFilter)) return false
    return true
  })

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 p-4 sm:p-8 pt-16 lg:pt-8">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-800 mb-6">Manage Users</h1>

        <div className="flex flex-wrap gap-2 mb-4">
          {['all', 'pending', 'approved', 'blocked'].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg text-sm font-medium capitalize ${
                filter === f ? 'bg-emerald-600 text-white' : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
              }`}>
              {f} {f !== 'all' && `(${users.filter(u => u.status === f).length})`}
            </button>
          ))}
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <input type="text" placeholder="Search by name or email..." value={search}
              onChange={e => setSearch(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900" />
            <select value={societyFilter} onChange={e => setSocietyFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900">
              <option value="">All Societies</option>
              {societies.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            <select value={blockFilter} onChange={e => setBlockFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900">
              <option value="">All Blocks</option>
              {availableBlocks.map(b => <option key={b} value={b}>{b}</option>)}
            </select>
            <input type="text" placeholder="Filter by flat..." value={flatFilter}
              onChange={e => setFlatFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900" />
            <input type="text" placeholder="Filter by mobile..." value={phoneFilter}
              onChange={e => setPhoneFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900" />
          </div>
          {(search || societyFilter || blockFilter || flatFilter || phoneFilter) && (
            <button onClick={() => { setSearch(''); setSocietyFilter(''); setBlockFilter(''); setFlatFilter(''); setPhoneFilter('') }}
              className="text-xs text-gray-500 hover:text-gray-700 mt-2">Clear all filters</button>
          )}
        </div>

        <p className="text-sm text-gray-500 mb-3">Showing {filtered.length} of {users.length} users</p>

        <div className="space-y-3">
          {filtered.map(user => (
            <div key={user.id} className="bg-white rounded-xl border border-gray-200 p-4 sm:p-5">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-gray-800">{user.email}</span>
                    {user.emailVerified ? (
                      <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-700">✓ Verified</span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-500">Unverified</span>
                    )}
                  </div>
                  <div className="text-sm text-gray-500">
                    {user.society.name} &middot; Block {user.block.name} &middot; Flat {user.flatNumber}
                    {user.phone && ` · ${user.phone}`}
                  </div>
                  <div className="text-xs text-gray-400 mt-1">
                    Registered {new Date(user.createdAt).toLocaleDateString()} &middot; {user._count.books} books listed
                  </div>
                  {user.interests && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {user.interests.split(',').map((t, i) => (
                        <span key={i} className="bg-blue-50 text-blue-600 text-xs px-2 py-0.5 rounded-full">{t.trim()}</span>
                      ))}
                    </div>
                  )}
                  <div className="flex flex-wrap gap-2 mt-3">
                    {user.members.map(m => (
                      <div key={m.id} className="flex items-center gap-1">
                        <div className="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold"
                          style={{ backgroundColor: m.avatarColor }}>{m.name.charAt(0)}</div>
                        <span className="text-xs text-gray-500">{m.name} ({m.role})</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    user.status === 'approved' ? 'bg-green-100 text-green-700' :
                    user.status === 'pending' ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
                  }`}>{user.status}</span>
                  {user.status === 'pending' && (<>
                    <button onClick={() => updateStatus(user.id, 'approved')} className="px-3 py-1 bg-green-600 text-white rounded-lg text-xs hover:bg-green-700">Approve</button>
                    <button onClick={() => updateStatus(user.id, 'blocked')} className="px-3 py-1 bg-red-600 text-white rounded-lg text-xs hover:bg-red-700">Block</button>
                  </>)}
                  {user.status === 'approved' && (
                    <button onClick={() => updateStatus(user.id, 'blocked')} className="px-3 py-1 bg-red-100 text-red-700 rounded-lg text-xs hover:bg-red-200">Block</button>
                  )}
                  {user.status === 'blocked' && (
                    <button onClick={() => updateStatus(user.id, 'approved')} className="px-3 py-1 bg-green-100 text-green-700 rounded-lg text-xs hover:bg-green-200">Unblock</button>
                  )}
                  <button onClick={() => openEdit(user)} className="px-3 py-1 bg-blue-50 text-blue-600 rounded-lg text-xs hover:bg-blue-100" title="Edit">✏️</button>
                  <button onClick={() => setDeleteConfirm(user)} className="px-3 py-1 bg-gray-100 text-gray-500 rounded-lg text-xs hover:bg-red-100 hover:text-red-700" title="Delete">🗑</button>
                </div>
              </div>
            </div>
          ))}
          {filtered.length === 0 && <div className="text-center text-gray-400 py-12">No users found</div>}
        </div>

        {editUser && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
              <h2 className="text-lg font-bold text-gray-800 mb-4">Edit User — {editUser.email}</h2>
              {editError && <div className="bg-red-50 text-red-700 px-3 py-2 rounded-lg mb-3 text-sm">{editError}</div>}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <input type="email" value={editForm.email} onChange={e => setEditForm({ ...editForm, email: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg text-gray-900" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Flat Number</label>
                    <input type="text" value={editForm.flatNumber} onChange={e => setEditForm({ ...editForm, flatNumber: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg text-gray-900" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                    <input type="text" value={editForm.phone} onChange={e => setEditForm({ ...editForm, phone: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg text-gray-900" placeholder="+91..." />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Block</label>
                  <select value={editForm.blockId} onChange={e => setEditForm({ ...editForm, blockId: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg text-gray-900">
                    {editBlocks.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
                  <textarea value={editForm.bio} onChange={e => setEditForm({ ...editForm, bio: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg text-gray-900" rows={2} placeholder="Short bio..." />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Interests (comma-separated)</label>
                  <input type="text" value={editForm.interests} onChange={e => setEditForm({ ...editForm, interests: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg text-gray-900" placeholder="Fiction, Science, History" />
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button onClick={() => setEditUser(null)} className="flex-1 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50">Cancel</button>
                <button onClick={saveEdit} disabled={saving} className="flex-1 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50">
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </div>
          </div>
        )}

        {deleteConfirm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl p-6 w-full max-w-md">
              <h2 className="text-lg font-bold text-gray-800 mb-2">Delete User</h2>
              <p className="text-sm text-gray-600 mb-1">Permanently delete this user?</p>
              <div className="bg-red-50 rounded-lg p-3 mb-4">
                <p className="text-sm font-medium text-red-800">{deleteConfirm.email}</p>
                <p className="text-xs text-red-600">{deleteConfirm.society.name} &middot; Block {deleteConfirm.block.name} &middot; Flat {deleteConfirm.flatNumber}</p>
                <p className="text-xs text-red-600 mt-1">This will delete {deleteConfirm.members.length} member(s) and {deleteConfirm._count.books} book(s).</p>
              </div>
              <div className="flex gap-3">
                <button onClick={() => setDeleteConfirm(null)} disabled={deleting} className="flex-1 py-2 border border-gray-300 rounded-lg text-gray-700">Cancel</button>
                <button onClick={() => deleteUser(deleteConfirm.id)} disabled={deleting}
                  className="flex-1 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50">
                  {deleting ? 'Deleting...' : 'Delete Permanently'}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
