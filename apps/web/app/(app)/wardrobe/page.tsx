import { WardrobeGrid } from '@/components/wardrobe/wardrobe-grid'
import { db } from '@/lib/db'
import { currentUser } from '@/lib/auth/current-user'
import Link from 'next/link'

export default async function WardrobePage() {
  const user = await currentUser()

  // SSR: load first page of items
  const items = user ? await db.wardrobeItem.findMany({
    where: { userId: user.id, deletedAt: null },
    orderBy: { createdAt: 'desc' },
    take: 20,
  }) : []

  const stats = items.reduce<Record<string, number>>((acc, i) => {
    acc[i.category] = (acc[i.category] ?? 0) + 1; return acc
  }, {})

  return (
    <div className="max-w-5xl mx-auto py-10 px-4">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">My Wardrobe</h1>
          <p className="text-gray-500 text-sm mt-1">
            {items.length} items ·{' '}
            {Object.entries(stats).map(([k, v]) => `${v} ${k}s`).join(' · ')}
          </p>
        </div>
        <Link href="/app/onboarding/clothing-upload"
          className="bg-black text-white px-5 py-2 rounded-xl font-bold hover:opacity-90 text-sm">
          + Add Item
        </Link>
      </div>

      <WardrobeGrid initialItems={items as Parameters<typeof WardrobeGrid>[0]['initialItems']} />
    </div>
  )
}
