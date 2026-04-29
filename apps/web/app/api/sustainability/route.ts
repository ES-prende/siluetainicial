import { NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { db } from '@/lib/db'

export async function GET() {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const user = await db.user.findUnique({ where: { clerkId: userId } })
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

  const items = await db.wardrobeItem.findMany({
    where: { userId: user.id, deletedAt: null },
    include: {
      sustainabilityScore: true,
      circularListings: { where: { status: 'active' } },
    },
    orderBy: { createdAt: 'desc' },
  })

  const withScores = items.map(item => {
    // MOCK sustainability score if not yet calculated
    const score = item.sustainabilityScore ?? {
      co2KgEstimate:       (Math.random() * 20 + 2).toFixed(2),
      waterLitersEstimate: (Math.random() * 3000 + 500).toFixed(0),
      materialType:        ['cotton', 'polyester', 'wool', 'linen', 'recycled'][Math.floor(Math.random() * 5)],
      recyclable:          Math.random() > 0.4,
      sourceScore:         Math.floor(Math.random() * 40 + 60),
    }

    return {
      id:          item.id,
      name:        item.name,
      category:    item.category,
      color:       item.color,
      score,
      listed:      item.circularListings.length > 0,
    }
  })

  // Aggregate stats
  const totalCo2     = withScores.reduce((s, i) => s + parseFloat(String(i.score.co2KgEstimate ?? 0)), 0)
  const totalWater   = withScores.reduce((s, i) => s + parseFloat(String(i.score.waterLitersEstimate ?? 0)), 0)
  const avgSource    = withScores.length
    ? Math.round(withScores.reduce((s, i) => s + (i.score.sourceScore ?? 0), 0) / withScores.length)
    : 0
  const recyclable   = withScores.filter(i => i.score.recyclable).length
  const listedCount  = withScores.filter(i => i.listed).length

  return NextResponse.json({
    items: withScores,
    summary: {
      totalItems:    items.length,
      totalCo2Kg:    totalCo2.toFixed(1),
      totalWaterL:   Math.round(totalWater),
      avgSourceScore: avgSource,
      recyclableCount: recyclable,
      circularListings: listedCount,
    },
  })
}
