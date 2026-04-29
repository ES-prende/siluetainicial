import { db } from '@/lib/db'
import { currentUser } from '@/lib/auth/current-user'
import Link from 'next/link'
import { WardrobeGrid } from '@/components/wardrobe/wardrobe-grid'

const CATEGORY_META: Record<string, { icon: string; label: string }> = {
  top:       { icon: '👔', label: 'Tops' },
  bottom:    { icon: '👖', label: 'Bottoms' },
  shoes:     { icon: '👟', label: 'Shoes' },
  outerwear: { icon: '🧥', label: 'Outerwear' },
  accessory: { icon: '💍', label: 'Accessories' },
  dress:     { icon: '👗', label: 'Dresses' },
  other:     { icon: '🗂️', label: 'Other' },
}

const SEASON_META: Record<string, { icon: string; label: string }> = {
  all_season: { icon: '🔄', label: 'All Season' },
  summer:     { icon: '☀️', label: 'Summer' },
  winter:     { icon: '❄️', label: 'Winter' },
  spring:     { icon: '🌸', label: 'Spring' },
  fall:       { icon: '🍂', label: 'Fall' },
}

export default async function WardrobePage() {
  const user = await currentUser()

  const items = user ? await db.wardrobeItem.findMany({
    where: { userId: user.id, deletedAt: null },
    orderBy: { createdAt: 'desc' },
    take: 100,
  }) : []

  const byCategory = items.reduce<Record<string, number>>((acc, i) => {
    acc[i.category] = (acc[i.category] ?? 0) + 1
    return acc
  }, {})

  const bySeason = items.reduce<Record<string, number>>((acc, i) => {
    acc[i.season] = (acc[i.season] ?? 0) + 1
    return acc
  }, {})

  return (
    <div className="max-w-5xl mx-auto py-10 px-4 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">My Wardrobe</h1>
          <p className="text-gray-500 text-sm mt-1">
            {items.length} items organized by category and season
          </p>
        </div>
        <Link href="/app/wardrobe/upload"
          className="bg-black text-white px-5 py-2 rounded-xl font-bold hover:opacity-90 text-sm">
          + Add Item
        </Link>
      </div>

      {/* Category overview */}
      <div>
        <h2 className="font-bold mb-3 text-sm text-gray-500 uppercase tracking-wider">By Category</h2>
        <div className="grid grid-cols-4 sm:grid-cols-7 gap-3">
          {Object.entries(CATEGORY_META).map(([key, meta]) => {
            const count = byCategory[key] ?? 0
            return (
              <div key={key}
                className={`rounded-2xl p-3 text-center border-2 transition-all ${
                  count > 0
                    ? 'border-black bg-black text-white'
                    : 'border-gray-200 bg-white text-gray-400'
                }`}>
                <p className="text-2xl">{meta.icon}</p>
                <p className="text-xs font-bold mt-1">{meta.label}</p>
                <p className={`text-lg font-bold ${count === 0 ? 'text-gray-300' : ''}`}>{count}</p>
              </div>
            )
          })}
        </div>
      </div>

      {/* Season overview */}
      <div>
        <h2 className="font-bold mb-3 text-sm text-gray-500 uppercase tracking-wider">By Season</h2>
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
          {Object.entries(SEASON_META).map(([key, meta]) => {
            const count = bySeason[key] ?? 0
            return (
              <div key={key}
                className="bg-white border border-gray-200 rounded-2xl p-3 text-center hover:border-gray-400 transition-all">
                <p className="text-xl">{meta.icon}</p>
                <p className="text-xs font-medium text-gray-500 mt-0.5">{meta.label}</p>
                <p className="font-bold text-lg">{count}</p>
              </div>
            )
          })}
        </div>
      </div>

      {/* Quick actions */}
      <div className="flex gap-3 flex-wrap">
        <Link href="/app/try-on"
          className="flex items-center gap-2 bg-black text-white px-4 py-2 rounded-xl text-sm font-bold hover:opacity-90">
          🧍 Try On
        </Link>
        <Link href="/app/sustainability"
          className="flex items-center gap-2 border-2 border-gray-200 px-4 py-2 rounded-xl text-sm font-bold hover:border-black">
          🌿 Eco Score
        </Link>
        <Link href="/app/calendar"
          className="flex items-center gap-2 border-2 border-gray-200 px-4 py-2 rounded-xl text-sm font-bold hover:border-black">
          📅 Plan Week
        </Link>
        <Link href="/app/recommendations"
          className="flex items-center gap-2 border-2 border-gray-200 px-4 py-2 rounded-xl text-sm font-bold hover:border-black">
          ✨ AI Stylist
        </Link>
      </div>

      {/* Grid with filters */}
      <div>
        <h2 className="font-bold mb-4">All Items</h2>
        <WardrobeGrid initialItems={items as Parameters<typeof WardrobeGrid>[0]['initialItems']} />
      </div>

      {/* Empty state */}
      {items.length === 0 && (
        <div className="text-center py-20 space-y-4">
          <p className="text-6xl">👔</p>
          <p className="text-xl font-bold">Your wardrobe is empty</p>
          <p className="text-gray-500">Upload your first clothing item to get started.</p>
          <Link href="/app/wardrobe/upload"
            className="inline-block bg-black text-white px-6 py-3 rounded-xl font-bold hover:opacity-90">
            + Add First Item
          </Link>
        </div>
      )}
    </div>
  )
}
