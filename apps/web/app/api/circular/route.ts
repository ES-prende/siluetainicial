import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { db } from '@/lib/db'

export async function POST(req: NextRequest) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const user = await db.user.findUnique({ where: { clerkId: userId } })
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

  const body = await req.json()
  const { wardrobeItemId, listingType, askingPrice, platform } = body

  if (!wardrobeItemId || !listingType) {
    return NextResponse.json({ error: 'wardrobeItemId and listingType are required' }, { status: 400 })
  }

  // Verify item belongs to user
  const item = await db.wardrobeItem.findFirst({
    where: { id: wardrobeItemId, userId: user.id, deletedAt: null },
  })
  if (!item) return NextResponse.json({ error: 'Item not found' }, { status: 404 })

  const listing = await db.circularFashionListing.create({
    data: {
      wardrobeItemId,
      userId: user.id,
      listingType,
      askingPrice: askingPrice ? askingPrice : null,
      platform: platform || null,
      status: 'active',
    },
  })

  return NextResponse.json({ listing }, { status: 201 })
}

export async function GET() {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const user = await db.user.findUnique({ where: { clerkId: userId } })
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

  const listings = await db.circularFashionListing.findMany({
    where: { userId: user.id, status: 'active' },
    include: { wardrobeItem: true },
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json({ listings })
}
