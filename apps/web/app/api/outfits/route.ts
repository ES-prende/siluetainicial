import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { db } from '@/lib/db'

const OUTFIT_INCLUDE = {
  topItem:    true,
  bottomItem: true,
  shoesItem:  true,
} as const

export async function GET(req: NextRequest) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const user = await db.user.findUnique({ where: { clerkId: userId } })
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

  const { searchParams } = new URL(req.url)
  const occasion = searchParams.get('occasion') || undefined
  const page     = parseInt(searchParams.get('page')  || '1')
  const limit    = parseInt(searchParams.get('limit') || '20')
  const skip     = (page - 1) * limit

  const where = {
    userId: user.id,
    ...(occasion ? { occasion } : {}),
  }

  const [outfits, total] = await Promise.all([
    db.outfit.findMany({
      where,
      include: OUTFIT_INCLUDE,
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    db.outfit.count({ where }),
  ])

  return NextResponse.json({
    outfits,
    pagination: { total, page, limit, pages: Math.ceil(total / limit) },
  })
}

export async function POST(req: NextRequest) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const user = await db.user.findUnique({ where: { clerkId: userId } })
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

  const body = await req.json()
  const {
    name,
    occasion,
    description,
    topItemId,
    bottomItemId,
    shoesItemId,
    mood,
    weatherCondition,
  } = body

  const outfit = await db.outfit.create({
    data: {
      userId: user.id,
      name: name || null,
      occasion: occasion || null,
      description: description || null,
      topItemId: topItemId || null,
      bottomItemId: bottomItemId || null,
      shoesItemId: shoesItemId || null,
      mood: mood || null,
      weatherCondition: weatherCondition || null,
    },
    include: OUTFIT_INCLUDE,
  })

  return NextResponse.json({ outfit }, { status: 201 })
}
