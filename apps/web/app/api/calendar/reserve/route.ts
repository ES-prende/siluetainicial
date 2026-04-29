import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { db } from '@/lib/db'

export async function POST(req: NextRequest) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const user = await db.user.findUnique({ where: { clerkId: userId } })
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

  const body = await req.json()
  const { outfitId, reservedFor, eventName, eventType, weatherForecast } = body

  if (!outfitId || !reservedFor) {
    return NextResponse.json({ error: 'outfitId and reservedFor are required' }, { status: 400 })
  }

  // Verify outfit belongs to user
  const outfit = await db.outfit.findFirst({ where: { id: outfitId, userId: user.id } })
  if (!outfit) return NextResponse.json({ error: 'Outfit not found' }, { status: 404 })

  const reservation = await db.outfitReservation.create({
    data: {
      userId:          user.id,
      outfitId,
      reservedFor:     new Date(reservedFor),
      eventName:       eventName       || null,
      eventType:       eventType       || null,
      weatherForecast: weatherForecast || null,
      status:          'planned',
    },
    include: {
      outfit: { include: { topItem: true, bottomItem: true, shoesItem: true } },
    },
  })

  return NextResponse.json({ reservation }, { status: 201 })
}
