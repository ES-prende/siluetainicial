import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { db } from '@/lib/db'

async function getOwned(clerkId: string, id: string) {
  const user = await db.user.findUnique({ where: { clerkId } })
  if (!user) return null
  return db.wardrobeItem.findFirst({ where: { id, userId: user.id, deletedAt: null } })
}

export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { userId: clerkId } = await auth()
  if (!clerkId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { id } = await params
  const item = await getOwned(clerkId, id)
  if (!item) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json({ item })
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { userId: clerkId } = await auth()
  if (!clerkId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { id } = await params
  const existing = await getOwned(clerkId, id)
  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  const body = await req.json()
  const item = await db.wardrobeItem.update({
    where: { id },
    data: {
      name: body.name, category: body.category, type: body.type,
      color: body.color, colorHex: body.colorHex, season: body.season,
      brand: body.brand, condition: body.condition, notes: body.notes, tags: body.tags,
    },
  })
  return NextResponse.json({ item })
}

export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { userId: clerkId } = await auth()
  if (!clerkId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { id } = await params
  const existing = await getOwned(clerkId, id)
  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  await db.wardrobeItem.update({ where: { id }, data: { deletedAt: new Date() } })
  return NextResponse.json({ success: true })
}
