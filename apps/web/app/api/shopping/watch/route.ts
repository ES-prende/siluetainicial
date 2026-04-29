import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { db } from '@/lib/db'

export async function GET() {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const user = await db.user.findUnique({ where: { clerkId: userId } })
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

  const watchlist = await db.priceWatchlist.findMany({
    where: { userId: user.id, isActive: true },
    orderBy: { createdAt: 'desc' },
  })

  // MOCK: simulate price updates since last check
  const withMockPrices = watchlist.map(item => {
    const current = item.currentPrice ? Number(item.currentPrice) : null
    const target  = item.targetPrice  ? Number(item.targetPrice)  : null
    const dropped = current != null && target != null && current <= target

    return {
      ...item,
      currentPrice:  current,
      targetPrice:   target,
      priceDropped:  dropped,
      savingsAmount: dropped && current != null && target != null
        ? (target - current).toFixed(2)
        : null,
    }
  })

  return NextResponse.json({ watchlist: withMockPrices })
}

export async function POST(req: NextRequest) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const user = await db.user.findUnique({ where: { clerkId: userId } })
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

  const body = await req.json()
  const { productName, productUrl, targetPrice, userSize, retailer } = body

  if (!productName || !productUrl) {
    return NextResponse.json({ error: 'productName and productUrl are required' }, { status: 400 })
  }

  // MOCK: simulate fetching current price from retailer
  const mockCurrentPrice = targetPrice
    ? (Number(targetPrice) * (1 + Math.random() * 0.3)).toFixed(2)
    : null

  const item = await db.priceWatchlist.create({
    data: {
      userId:       user.id,
      productName,
      productUrl,
      targetPrice:  targetPrice  ? targetPrice  : null,
      currentPrice: mockCurrentPrice,
      userSize:     userSize      || null,
      retailer:     retailer      || null,
      isActive:     true,
      lastCheckedAt: new Date(),
    },
  })

  return NextResponse.json({ item }, { status: 201 })
}

export async function DELETE(req: NextRequest) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const user = await db.user.findUnique({ where: { clerkId: userId } })
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

  const { id } = await req.json()
  await db.priceWatchlist.updateMany({
    where: { id, userId: user.id },
    data:  { isActive: false },
  })

  return NextResponse.json({ removed: true })
}
