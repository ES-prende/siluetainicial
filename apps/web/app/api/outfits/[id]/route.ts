import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { db } from '@/lib/db'

const OUTFIT_INCLUDE = {
  topItem:    true,
  bottomItem: true,
  shoesItem:  true,
} as const

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const user = await db.user.findUnique({ where: { clerkId: userId } })
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

  const { id } = await params
  const outfit = await db.outfit.findFirst({
    where: { id, userId: user.id },
    include: OUTFIT_INCLUDE,
  })

  if (!outfit) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  return NextResponse.json({ outfit })
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const user = await db.user.findUnique({ where: { clerkId: userId } })
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

  const { id } = await params
  const existing = await db.outfit.findFirst({ where: { id, userId: user.id } })
  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const body = await req.json()
  const {
    name, occasion, description,
    topItemId, bottomItemId, shoesItemId,
    mood, weatherCondition,
  } = body

  const updated = await db.outfit.update({
    where: { id },
    data: {
      ...(name             !== undefined ? { name }             : {}),
      ...(occasion         !== undefined ? { occasion }         : {}),
      ...(description      !== undefined ? { description }      : {}),
      ...(topItemId        !== undefined ? { topItemId }        : {}),
      ...(bottomItemId     !== undefined ? { bottomItemId }     : {}),
      ...(shoesItemId      !== undefined ? { shoesItemId }      : {}),
      ...(mood             !== undefined ? { mood }             : {}),
      ...(weatherCondition !== undefined ? { weatherCondition } : {}),
    },
    include: OUTFIT_INCLUDE,
  })

  return NextResponse.json({ outfit: updated })
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const user = await db.user.findUnique({ where: { clerkId: userId } })
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

  const { id } = await params
  const existing = await db.outfit.findFirst({ where: { id, userId: user.id } })
  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  await db.outfit.delete({ where: { id } })

  return NextResponse.json({ deleted: true })
}
