'use client'
import { useEffect, useState } from 'react'

interface HouseholdMember {
  householdId: string
  role:        string
  joinedAt:    string
  user: {
    id:        string
    firstName: string | null
    lastName:  string | null
    email:     string
  }
}

interface Household {
  id:        string
  name:      string
  createdBy: string
  createdAt: string
  members:   HouseholdMember[]
  myRole:    string
  isOwner:   boolean
}

export default function HouseholdPage() {
  const [household, setHousehold] = useState<Household | null>(null)
  const [loading,   setLoading]   = useState(true)
  const [creating,  setCreating]  = useState(false)
  const [hhName,    setHhName]    = useState('')
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviting,  setInviting]  = useState(false)
  const [inviteMsg, setInviteMsg] = useState('')

  useEffect(() => {
    fetch('/api/household')
      .then(r => r.json())
      .then(d => setHousehold(d.household))
      .finally(() => setLoading(false))
  }, [])

  const createHousehold = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!hhName.trim()) return
    setCreating(true)
    try {
      const res  = await fetch('/api/household', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: hhName }),
      })
      const data = await res.json()
      if (data.household) { setHousehold(data.household); setHhName('') }
    } finally {
      setCreating(false)
    }
  }

  const invite = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!inviteEmail.trim()) return
    setInviting(true)
    setInviteMsg('')
    try {
      const res  = await fetch('/api/household/invite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: inviteEmail }),
      })
      const data = await res.json()
      if (data.invited) {
        setInviteMsg(`✅ ${data.member.firstName ?? inviteEmail} joined the household!`)
        setHousehold(prev => prev ? {
          ...prev,
          members: [...prev.members, {
            householdId: prev.id,
            role: 'member',
            joinedAt: new Date().toISOString(),
            user: data.member,
          }],
        } : prev)
      } else {
        setInviteMsg(data.message ?? data.error ?? 'Something went wrong.')
      }
      setInviteEmail('')
    } finally {
      setInviting(false)
    }
  }

  const removeMember = async (memberId: string) => {
    await fetch('/api/household/invite', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ memberId }),
    })
    setHousehold(prev => prev ? {
      ...prev,
      members: prev.members.filter(m => m.user.id !== memberId),
    } : prev)
  }

  if (loading) return (
    <div className="max-w-2xl mx-auto py-20 text-center">
      <div className="text-4xl animate-bounce">🏠</div>
    </div>
  )

  return (
    <div className="max-w-2xl mx-auto py-10 px-4 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Household</h1>
        <p className="text-gray-500 text-sm mt-1">
          Share your wardrobe with family or roommates — Innovation 9.
        </p>
      </div>

      {/* No household yet */}
      {!household ? (
        <div className="space-y-6">
          <div className="bg-gray-50 rounded-2xl p-6 text-center space-y-3">
            <p className="text-4xl">🏠</p>
            <p className="font-bold text-lg">You're not in a household yet</p>
            <p className="text-gray-500 text-sm">
              Create a household to share wardrobes, plan outfits together, and get combined AI suggestions.
            </p>
          </div>

          <form onSubmit={createHousehold} className="space-y-3">
            <label className="block text-sm font-bold">Household name</label>
            <div className="flex gap-3">
              <input value={hhName} onChange={e => setHhName(e.target.value)}
                placeholder="The García Family · Our Apartment…"
                className="flex-1 border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-black" />
              <button type="submit" disabled={creating || !hhName.trim()}
                className="bg-black text-white px-5 py-2.5 rounded-xl font-bold text-sm hover:opacity-90 disabled:opacity-40">
                {creating ? '…' : 'Create'}
              </button>
            </div>
          </form>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Household card */}
          <div className="bg-black text-white rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-1">
              <p className="text-2xl">🏠</p>
              <p className="text-xl font-bold">{household.name}</p>
            </div>
            <p className="text-gray-400 text-sm">
              {household.members.length} member{household.members.length !== 1 ? 's' : ''} ·
              Created {new Date(household.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </p>
            <div className="mt-3">
              <span className={`text-xs font-bold px-2 py-1 rounded-full ${
                household.isOwner ? 'bg-white text-black' : 'bg-white/20 text-white'
              }`}>
                {household.isOwner ? '👑 Owner' : '👤 Member'}
              </span>
            </div>
          </div>

          {/* Members */}
          <div>
            <h2 className="font-bold mb-3">Members</h2>
            <div className="space-y-2">
              {household.members.map(m => {
                const name = [m.user.firstName, m.user.lastName].filter(Boolean).join(' ') || m.user.email
                const initials = (m.user.firstName?.[0] ?? m.user.email[0] ?? '?').toUpperCase()
                return (
                  <div key={m.user.id}
                    className="flex items-center gap-3 bg-white border border-gray-200 rounded-xl px-4 py-3">
                    <div className="w-9 h-9 rounded-full bg-black text-white flex items-center justify-center text-sm font-bold">
                      {initials}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold">{name}</p>
                      <p className="text-xs text-gray-400">{m.user.email}</p>
                    </div>
                    <span className={`text-xs font-bold px-2 py-1 rounded-full capitalize ${
                      m.role === 'owner' ? 'bg-black text-white' : 'bg-gray-100 text-gray-600'
                    }`}>
                      {m.role}
                    </span>
                    {household.isOwner && m.role !== 'owner' && (
                      <button onClick={() => removeMember(m.user.id)}
                        className="text-gray-300 hover:text-red-400 transition-colors text-lg ml-1">
                        ×
                      </button>
                    )}
                  </div>
                )
              })}
            </div>
          </div>

          {/* Invite — only owner */}
          {household.isOwner && (
            <div className="bg-gray-50 rounded-2xl p-5 space-y-3">
              <h2 className="font-bold">Invite a member</h2>
              <form onSubmit={invite} className="flex gap-3">
                <input value={inviteEmail} onChange={e => setInviteEmail(e.target.value)}
                  type="email" placeholder="family@example.com"
                  className="flex-1 border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-black" />
                <button type="submit" disabled={inviting || !inviteEmail.trim()}
                  className="bg-black text-white px-5 py-2.5 rounded-xl font-bold text-sm hover:opacity-90 disabled:opacity-40">
                  {inviting ? '…' : 'Invite'}
                </button>
              </form>
              {inviteMsg && (
                <p className={`text-sm ${inviteMsg.startsWith('✅') ? 'text-teal-600' : 'text-gray-500'}`}>
                  {inviteMsg}
                </p>
              )}
            </div>
          )}

          {/* Shared features CTA */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="bg-white border border-gray-200 rounded-2xl p-4">
              <p className="text-xl mb-2">👗</p>
              <p className="font-bold text-sm">Shared Wardrobe</p>
              <p className="text-xs text-gray-500 mt-1">
                Browse all members' wardrobes and borrow items.
              </p>
              <button className="mt-3 text-xs font-bold underline">Browse →</button>
            </div>
            <div className="bg-white border border-gray-200 rounded-2xl p-4">
              <p className="text-xl mb-2">🧍</p>
              <p className="font-bold text-sm">Household Try-On</p>
              <p className="text-xs text-gray-500 mt-1">
                Try anyone's item on your own avatar before borrowing.
              </p>
              <a href="/app/try-on" className="mt-3 text-xs font-bold underline block">Try now →</a>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
