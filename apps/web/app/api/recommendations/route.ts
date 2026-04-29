import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { db } from '@/lib/db'

// MOCK MODE: Replace with real Anthropic SDK when user says "AHORA PRODUCCIÓN"
// import Anthropic from '@anthropic-ai/sdk'

interface WardrobeItemForAI {
  id: string
  name: string
  category: string
  type: string
  color: string
  season: string
}

interface RecommendationOutput {
  outfitName:      string
  reason:          string
  items:           string[]
  confidenceScore: number
  styleNote:       string
  topItemId?:      string | null
  bottomItemId?:   string | null
  shoesItemId?:    string | null
}

function mockRecommendations(
  occasion: string,
  mood: string,
  wardrobe: WardrobeItemForAI[]
): RecommendationOutput[] {
  const tops    = wardrobe.filter(i => i.category === 'top')
  const bottoms = wardrobe.filter(i => i.category === 'bottom')
  const shoes   = wardrobe.filter(i => i.category === 'shoes')

  const first  = <T extends WardrobeItemForAI>(arr: T[]) => arr[0]
  const last   = <T extends WardrobeItemForAI>(arr: T[]) => arr[arr.length - 1]
  const middle = <T extends WardrobeItemForAI>(arr: T[]) => arr[Math.floor(arr.length / 2)]

  return [
    {
      outfitName:      `${occasion} Classic`,
      reason:          `A timeless combination perfect for a ${mood} ${occasion}.`,
      items:           [first(tops)?.name ?? 'White Shirt', first(bottoms)?.name ?? 'Black Trousers', first(shoes)?.name ?? 'Black Shoes'],
      confidenceScore: 0.92,
      styleNote:       'Keep accessories minimal for a clean, professional look.',
      topItemId:       first(tops)?.id    ?? null,
      bottomItemId:    first(bottoms)?.id ?? null,
      shoesItemId:     first(shoes)?.id   ?? null,
    },
    {
      outfitName:      `${mood} Statement`,
      reason:          `Expresses your ${mood} energy with a bold pairing.`,
      items:           [middle(tops)?.name ?? 'Patterned Shirt', middle(bottoms)?.name ?? 'Slim Trousers', middle(shoes)?.name ?? 'White Sneakers'],
      confidenceScore: 0.85,
      styleNote:       'Let the top be the focal point — keep the rest neutral.',
      topItemId:       middle(tops)?.id    ?? null,
      bottomItemId:    middle(bottoms)?.id ?? null,
      shoesItemId:     middle(shoes)?.id   ?? null,
    },
    {
      outfitName:      'Casual Elevated',
      reason:          'Smart-casual balance that transitions from day to night.',
      items:           [last(tops)?.name ?? 'Grey Tee', last(bottoms)?.name ?? 'Dark Jeans', last(shoes)?.name ?? 'Loafers'],
      confidenceScore: 0.78,
      styleNote:       'Roll up the sleeves and add a watch to elevate the look.',
      topItemId:       last(tops)?.id    ?? null,
      bottomItemId:    last(bottoms)?.id ?? null,
      shoesItemId:     last(shoes)?.id   ?? null,
    },
  ]
}

export async function POST(req: NextRequest) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const user = await db.user.findUnique({ where: { clerkId: userId } })
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

  const body = await req.json()
  const { occasion = 'casual', weather = 'warm', mood = 'confident' } = body

  // Fetch wardrobe
  const wardrobe = await db.wardrobeItem.findMany({
    where: { userId: user.id, deletedAt: null },
    select: { id: true, name: true, category: true, type: true, color: true, season: true },
    take: 50,
  })

  const recommendations = mockRecommendations(occasion, mood, wardrobe as WardrobeItemForAI[])

  const context = JSON.stringify({ occasion, weather, mood, wardrobeSize: wardrobe.length })

  // Persist one recommendation record per suggestion
  await Promise.all(
    recommendations.map(r =>
      db.outfitRecommendation.create({
        data: {
          userId: user.id,
          contextJson: context,
          aiPromptUsed: `occasion=${occasion} weather=${weather} mood=${mood}`,
          aiResponse: JSON.stringify(r),
        },
      })
    )
  )

  return NextResponse.json({
    recommendations,
    meta: {
      occasion,
      weather,
      mood,
      wardrobeSize: wardrobe.length,
      model: 'mock-claude-3-5-sonnet',
      note: 'MOCK mode — real Claude API enabled on PRODUCCIÓN',
    },
  })
}

export async function GET(req: NextRequest) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const user = await db.user.findUnique({ where: { clerkId: userId } })
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

  const history = await db.outfitRecommendation.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'desc' },
    take: 20,
  })

  return NextResponse.json({ history })
}
