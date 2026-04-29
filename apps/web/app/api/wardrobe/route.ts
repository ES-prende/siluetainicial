import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { db } from '@/lib/db'

// ─── GET /api/wardrobe ────────────────────────────────────────────────────────
export async function GET(req: NextRequest) {
  const { userId: clerkId } = await auth()
  if (!clerkId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const category = searchParams.get('category')
  const season   = searchParams.get('season')
  const color    = searchParams.get('color')
  const search   = searchParams.get('search')
  const page     = Number(searchParams.get('page') ?? '1')
  const limit    = Number(searchParams.get('limit') ?? '20')

  const user = await db.user.findUnique({ where: { clerkId } })
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

  const where = {
    userId:    user.id,
    deletedAt: null,
    ...(category && { category }),
    ...(season   && { season }),
    ...(color    && { color }),
    ...(search   && {
      OR: [
        { name:  { contains: search, mode: 'insensitive' as const } },
        { brand: { contains: search, mode: 'insensitive' as const } },
        { type:  { contains: search, mode: 'insensitive' as const } },
      ],
    }),
  }

  const [items, total] = await Promise.all([
    db.wardrobeItem.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    db.wardrobeItem.count({ where }),
  ])

  return NextResponse.json({ items, total, page, limit, pages: Math.ceil(total / limit) })
}

// ─── POST /api/wardrobe ───────────────────────────────────────────────────────
export async function POST(req: NextRequest) {
  const { userId: clerkId } = await auth()
  if (!clerkId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const user = await db.user.findUnique({ where: { clerkId } })
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

  const body = await req.json()

  const item = await db.wardrobeItem.create({
    data: {
      userId:            user.id,
      name:              body.name,
      category:          body.category,
      type:              body.type,
      color:             body.color,
      colorHex:          body.colorHex,
      season:            body.season ?? 'all_season',
      photoUrl:          body.photoUrl,
      sizeLabel:         body.sizeLabel,
      brand:             body.brand,
      aiDetectedCategory: body.aiDetectedCategory,
      aiConfidence:      body.aiConfidence,
    },
  })

  return NextResponse.json({ item }, { status: 201 })
}
