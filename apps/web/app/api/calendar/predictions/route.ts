import { NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { db } from '@/lib/db'

const WEATHER_MOCK = ['sunny', 'cloudy', 'rainy', 'windy', 'hot', 'cold']
const EVENTS_MOCK  = [
  null, null, 'Team Meeting', null, 'Client Lunch', null, 'Weekend Casual',
]

export async function GET() {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const user = await db.user.findUnique({ where: { clerkId: userId } })
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

  // Get user's wardrobe for recommendations
  const wardrobe = await db.wardrobeItem.findMany({
    where: { userId: user.id, deletedAt: null },
    select: { id: true, name: true, category: true, color: true, season: true },
    take: 30,
  })

  const tops    = wardrobe.filter(i => i.category === 'top')
  const bottoms = wardrobe.filter(i => i.category === 'bottom')
  const shoes   = wardrobe.filter(i => i.category === 'shoes')

  // Get existing reservations for the next 7 days
  const today = new Date()
  const nextWeek = new Date(today)
  nextWeek.setDate(today.getDate() + 7)

  const reservations = await db.outfitReservation.findMany({
    where: {
      userId: user.id,
      reservedFor: { gte: today, lte: nextWeek },
      status: 'planned',
    },
    include: {
      outfit: {
        include: { topItem: true, bottomItem: true, shoesItem: true },
      },
    },
  })

  // Build 7-day prediction
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(today)
    date.setDate(today.getDate() + i)

    const weather   = WEATHER_MOCK[Math.floor(Math.random() * WEATHER_MOCK.length)]
    const eventName = EVENTS_MOCK[i]
    const existing  = reservations.find(
      r => new Date(r.reservedFor).toDateString() === date.toDateString()
    )

    // Pick wardrobe items based on weather/occasion
    const isForma = eventName?.toLowerCase().includes('meeting') || eventName?.toLowerCase().includes('lunch')
    const top    = isForma ? tops[0]    : tops[tops.length - 1]
    const bottom = isForma ? bottoms[0] : bottoms[bottoms.length - 1]
    const shoe   = isForma ? shoes[0]   : shoes[shoes.length - 1]

    return {
      date:        date.toISOString().split('T')[0],
      dayName:     date.toLocaleDateString('en-US', { weekday: 'long' }),
      weather,
      eventName,
      reserved:    !!existing,
      reservationId: existing?.id ?? null,
      suggestion: {
        top:    top    ? { id: top.id,    name: top.name    ?? 'Top',    color: top.color }    : null,
        bottom: bottom ? { id: bottom.id, name: bottom.name ?? 'Bottom', color: bottom.color } : null,
        shoes:  shoe   ? { id: shoe.id,   name: shoe.name   ?? 'Shoes',  color: shoe.color }   : null,
        reason: `${weather === 'rainy' ? 'Waterproof layers for rain' : `Great combo for ${eventName ?? 'the day'}`}.`,
      },
    }
  })

  return NextResponse.json({
    week: days,
    isMock: wardrobe.length === 0,
  })
}
