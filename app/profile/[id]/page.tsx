'use client'
import { useEffect, useState, useRef } from 'react'
import { useParams } from 'next/navigation'
import { useSession } from 'next-auth/react'
import Sidebar from '@/components/Sidebar'

const INTEREST_OPTIONS = [
  'Fiction', 'Non-Fiction', 'Science', 'Technology', 'History', 'Biography',
  'Children', 'Comics', 'Self-Help', 'Academic', 'Mystery', 'Romance',
  'Fantasy', 'Philosophy', 'Poetry', 'Travel', 'Cooking', 'Health & Fitness',
  'Business', 'Art & Design', 'Other',
]

interface ProfileData {
  id: string
  flatNumber: string
  email?: string
  phone?: string
  bio: string | null
  interests: string | null
  avatarUrl: string | null
  createdAt: string
  society: { name: string }
  block: { name: string }
  members: { id: string; name: string; role: string; avatarColor: string; points: number }[]
  _count: { books: number }
}

export default function ProfilePage() {
  const { id } = useParams()
  const { data: session } = useSession()
  const [profile, setProfile] = useState<ProfileData | null>(null)
  const [isOwn, setIsOwn] = useState(false)
  const [editing, setEditing] = useState(false)
  const [editForm, setEditForm] = useState({ bio: '', interests: '' as string, phone: '' })
  const [selectedInterests, setSelectedInterests] = useState<string[]>([])
  const [otherInterest, setOtherInterest] = useState('')
  const [showOtherInput, setShowOtherInput] = useState(false)
  const [saving, setSaving] = useState(false)
  const [uploadingAvatar, setUploadingAvatar] = useState(false)
  const [message, setMessage] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const loadProfile = () => {
    fetch(`/api/profile/${id}`).then(r => {
      if (r.ok) return r.json()
      throw new Error('Not found')
    }).then(data => {
      setProfile(data)
      const currentUserId = (session?.user as any)?.id
      if (currentUserId === id) {
        setIsOwn(true)
      }
    }).catch(() => {})
  }

  useEffect(() => {
    if (session) loadProfile()
  }, [id, session])

  useEffect(() => {
    if (profile && isOwn) {
      const currentInterests = profile.interests ? profile.interests.split(',').map(i => i.trim()) : []
      const knownInterests = currentInterests.filter(i => INTEREST_OPTIONS.includes(i))
      const otherInterests = currentInterests.filter(i => !INTEREST_OPTIONS.includes(i) && i !== 'Other')

      setEditForm({
        bio: profile.bio || '',
        interests: profile.interests || '',
        phone: profile.phone || '',
      })
      setSelectedInterests(knownInterests)
      if (otherInterests.length > 0) {
        setShowOtherInput(true)
        setOtherInterest(otherInterests.join(', '))
      }
    }
  }, [profile, isOwn])

  const toggleInterest = (interest: string) => {
    if (interest === 'Other') {
      setShowOtherInput(!showOtherInput)
      if (showOtherInput) setOtherInterest('')
      return
    }
    setSelectedInterests(prev =>
      prev.includes(interest) ? prev.filter(i => i !== interest) : [...prev, interest]
    )
  }

  const getInterestsString = () => {
    const all = [...selectedInterests]
    if (showOtherInput && otherInterest.trim()) {
      all.push(...otherInterest.split(',').map(i => i.trim()).filter(Boolean))
    }
    return all.join(', ')
  }

  const saveProfile = async () => {
    setSaving(true)
    setMessage('')
    const interests = getInterestsString()
    const res = await fetch(`/api/profile/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bio: editForm.bio, interests, phone: editForm.phone }),
    })
    setSaving(false)
    if (res.ok) {
      setEditing(false)
      setMessage('Profile updated!')
      loadProfile()
      setTimeout(() => setMessage(''), 3000)
    }
  }

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingAvatar(true)
    setMessage('')

    const formData = new FormData()
    formData.append('avatar', file)

    const res = await fetch(`/api/profile/${id}`, {
      method: 'PATCH',
      body: formData,
    })
    const data = await res.json()
    setUploadingAvatar(false)

    if (res.ok) {
      setMessage('Profile photo updated!')
      loadProfile()
      window.dispatchEvent(new Event('avatar-updated'))
      setTimeout(() => setMessage(''), 3000)
    } else {
      setMessage(data.error || 'Failed to upload image')
    }
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const memberSince = profile?.createdAt ? new Date(profile.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long' }) : ''
  const totalPoints = profile?.members?.reduce((sum, m) => sum + m.points, 0) || 0

  if (!profile) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <Sidebar />
        <main className="flex-1 p-8 pt-16 lg:pt-8">
          <div className="text-gray-400 text-center py-16">Loading profile...</div>
        </main>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 p-4 sm:p-8 pt-16 lg:pt-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">
          {isOwn ? 'My Profile' : `${profile.block.name} - Flat ${profile.flatNumber}`}
        </h1>

        {message && (
          <div className={`px-4 py-3 rounded-lg mb-4 text-sm ${message.includes('Failed') || message.includes('Invalid') || message.includes('too large') ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>
            {message}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Avatar & Info */}
          <div className="lg:col-span-1 space-y-4">
            {/* Avatar Card */}
            <div className="bg-white rounded-xl border border-gray-200 p-6 text-center">
              <div className="relative inline-block mb-4">
                {profile.avatarUrl ? (
                  <img
                    src={profile.avatarUrl}
                    alt="Profile"
                    className="w-24 h-24 rounded-full object-cover border-4 border-emerald-100"
                  />
                ) : (
                  <div className="w-24 h-24 rounded-full bg-emerald-100 flex items-center justify-center border-4 border-emerald-50">
                    <svg className="w-12 h-12 text-emerald-400" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
                    </svg>
                  </div>
                )}
                {isOwn && (
                  <>
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploadingAvatar}
                      className="absolute bottom-0 right-0 w-8 h-8 bg-emerald-600 text-white rounded-full flex items-center justify-center hover:bg-emerald-700 transition shadow-md"
                      title="Change photo"
                    >
                      {uploadingAvatar ? (
                        <span className="text-xs">...</span>
                      ) : (
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 0 1 5.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 0 0-1.134-.175 2.31 2.31 0 0 1-1.64-1.055l-.822-1.316a2.192 2.192 0 0 0-1.736-1.039 48.774 48.774 0 0 0-5.232 0 2.192 2.192 0 0 0-1.736 1.039l-.821 1.316Z" />
                          <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0Z" />
                        </svg>
                      )}
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      onChange={handleAvatarUpload}
                      className="hidden"
                    />
                  </>
                )}
              </div>

              <h2 className="text-lg font-bold text-gray-800">
                Block {profile.block.name}, Flat {profile.flatNumber}
              </h2>
              <p className="text-sm text-gray-500">{profile.society.name}</p>

              {isOwn && profile.email && (
                <p className="text-xs text-gray-400 mt-2">{profile.email}</p>
              )}
            </div>

            {/* Stats Card */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h3 className="text-xs font-semibold text-gray-400 uppercase mb-3">Stats</h3>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-emerald-50 rounded-lg p-3 text-center">
                  <div className="text-xl font-bold text-emerald-700">{profile._count.books}</div>
                  <div className="text-xs text-emerald-600">Books Shared</div>
                </div>
                <div className="bg-purple-50 rounded-lg p-3 text-center">
                  <div className="text-xl font-bold text-purple-700">{totalPoints}</div>
                  <div className="text-xs text-purple-600">Total Points</div>
                </div>
                <div className="bg-blue-50 rounded-lg p-3 text-center">
                  <div className="text-xl font-bold text-blue-700">{profile.members.length}</div>
                  <div className="text-xs text-blue-600">Family Members</div>
                </div>
                <div className="bg-amber-50 rounded-lg p-3 text-center">
                  <div className="text-xs font-medium text-amber-700 mt-1">{memberSince}</div>
                  <div className="text-xs text-amber-600">Member Since</div>
                </div>
              </div>
            </div>

            {/* Family Members */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h3 className="text-xs font-semibold text-gray-400 uppercase mb-3">Family Members</h3>
              <div className="space-y-3">
                {profile.members.map(m => (
                  <div key={m.id} className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold"
                      style={{ backgroundColor: m.avatarColor }}>{m.name.charAt(0)}</div>
                    <div className="flex-1">
                      <div className="text-sm font-medium text-gray-700">{m.name}</div>
                      <div className="text-xs text-gray-400 capitalize">{m.role} · {m.points} pts</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column - Bio, Interests, Edit */}
          <div className="lg:col-span-2 space-y-4">
            {/* About & Interests Card */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-800">About</h2>
                {isOwn && !editing && (
                  <button onClick={() => setEditing(true)}
                    className="text-sm text-emerald-600 hover:text-emerald-700 font-medium">
                    Edit Profile
                  </button>
                )}
              </div>

              {!editing ? (
                <>
                  <div className="mb-6">
                    <h3 className="text-xs font-semibold text-gray-400 uppercase mb-2">Bio</h3>
                    <p className="text-sm text-gray-600 leading-relaxed">
                      {profile.bio || (isOwn ? 'Tell your neighbours about yourself...' : 'No bio yet.')}
                    </p>
                  </div>

                  <div className="mb-6">
                    <h3 className="text-xs font-semibold text-gray-400 uppercase mb-2">Interests</h3>
                    {profile.interests ? (
                      <div className="flex flex-wrap gap-2">
                        {profile.interests.split(',').map((interest, i) => (
                          <span key={i} className="bg-emerald-50 text-emerald-700 text-sm px-3 py-1 rounded-full border border-emerald-100">
                            {interest.trim()}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-gray-400">{isOwn ? 'Add your reading interests...' : 'No interests listed.'}</p>
                    )}
                  </div>

                  {isOwn && (
                    <div>
                      <h3 className="text-xs font-semibold text-gray-400 uppercase mb-2">Contact</h3>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm">
                          <span className="text-gray-400">📧</span>
                          <span className="text-gray-600">{profile.email}</span>
                          <span className="text-xs text-gray-300">(not editable)</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <span className="text-gray-400">📱</span>
                          <span className="text-gray-600">{editForm.phone || 'Not set'}</span>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="space-y-5">
                  {/* Bio */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
                    <textarea
                      value={editForm.bio}
                      onChange={e => setEditForm({ ...editForm, bio: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                      rows={3}
                      placeholder="Tell your neighbours about yourself, your reading habits..."
                    />
                  </div>

                  {/* Interests Dropdown */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Reading Interests</label>
                    <div className="flex flex-wrap gap-2 mb-2">
                      {INTEREST_OPTIONS.map(interest => (
                        <button
                          key={interest}
                          type="button"
                          onClick={() => toggleInterest(interest)}
                          className={`px-3 py-1.5 rounded-full text-sm border transition ${
                            interest === 'Other'
                              ? showOtherInput
                                ? 'bg-amber-100 border-amber-300 text-amber-700'
                                : 'bg-gray-50 border-gray-200 text-gray-600 hover:border-amber-300'
                              : selectedInterests.includes(interest)
                                ? 'bg-emerald-100 border-emerald-300 text-emerald-700'
                                : 'bg-gray-50 border-gray-200 text-gray-600 hover:border-emerald-300'
                          }`}
                        >
                          {interest === 'Other' ? '+ Other' : interest}
                        </button>
                      ))}
                    </div>
                    {showOtherInput && (
                      <input
                        type="text"
                        value={otherInterest}
                        onChange={e => setOtherInterest(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                        placeholder="Enter your interests, comma-separated"
                      />
                    )}
                  </div>

                  {/* Phone */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                    <input
                      type="tel"
                      value={editForm.phone}
                      onChange={e => setEditForm({ ...editForm, phone: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                      placeholder="+91..."
                    />
                  </div>

                  {/* Email (read-only) */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                    <input
                      type="email"
                      value={profile.email || ''}
                      disabled
                      className="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-400 bg-gray-50 cursor-not-allowed"
                    />
                    <p className="text-xs text-gray-400 mt-1">Email address cannot be changed</p>
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button onClick={() => setEditing(false)}
                      className="flex-1 py-2.5 border border-gray-300 rounded-lg text-gray-700 text-sm hover:bg-gray-50 transition">
                      Cancel
                    </button>
                    <button onClick={saveProfile} disabled={saving}
                      className="flex-1 py-2.5 bg-emerald-600 text-white rounded-lg text-sm hover:bg-emerald-700 disabled:opacity-50 transition">
                      {saving ? 'Saving...' : 'Save Profile'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
