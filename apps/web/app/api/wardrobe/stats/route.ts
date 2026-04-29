import { NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { db } from '@/lib/db'

export async function GET() {
  const { userId: clerkId } = await auth()
  if (!clerkId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const user = await db.user.findUnique({ where: { clerkId } })
  if (!user) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const items = await db.wardrobeItem.findMany({
    where: { userId: user.id, deletedAt: null },
    select: { category: true, season: true, color: true },
  })

  const byCategory = items.reduce<Record<string, number>>((acc, i) => {
    acc[i.category] = (acc[i.category] ?? 0) + 1; return acc
  }, {})

  const bySeason = items.reduce<Record<string, number>>((acc, i) => {
    acc[i.season] = (acc[i.season] ?? 0) + 1; return acc
  }, {})

  const alerts = ['top','bottom','shoes','accessory'].flatMap(cat =>
    (!byCategory[cat] || byCategory[cat] < 2) ? [{
      type: 'missing_category', category: cat,
      severity: byCategory[cat] ? 'info' : 'warning',
      message: byCategory[cat]
        ? `Only ${byCategory[cat]} ${cat}(s) — consider adding variety`
        : `No ${cat}s in wardrobe!`,
    }] : []
  )

  return NextResponse.json({ total: items.length, byCategory, bySeason, alerts })
}
