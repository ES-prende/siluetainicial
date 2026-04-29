import { NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { db } from '@/lib/db'

export async function GET() {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const user = await db.user.findUnique({ where: { clerkId: userId } })
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

  const measurements = await db.bodyMeasurement.findMany({
    where: { userId: user.id },
    orderBy: { scanDate: 'asc' },
  })

  // Compute deltas between consecutive scans
  const timeline = measurements.map((m, i) => {
    const prev = measurements[i - 1]
    const delta = prev
      ? {
          chest:  m.chest  && prev.chest  ? Number(m.chest)  - Number(prev.chest)  : null,
          waist:  m.waist  && prev.waist  ? Number(m.waist)  - Number(prev.waist)  : null,
          hips:   m.hips   && prev.hips   ? Number(m.hips)   - Number(prev.hips)   : null,
          weight: null, // not stored yet
        }
      : null

    return {
      id:            m.id,
      scanDate:      m.scanDate,
      height:        m.height        ? Number(m.height)        : null,
      chest:         m.chest         ? Number(m.chest)         : null,
      waist:         m.waist         ? Number(m.waist)         : null,
      hips:          m.hips          ? Number(m.hips)          : null,
      shoulderWidth: m.shoulderWidth ? Number(m.shoulderWidth) : null,
      armLength:     m.armLength     ? Number(m.armLength)     : null,
      inseam:        m.inseam        ? Number(m.inseam)        : null,
      confidenceScore: Number(m.confidenceScore),
      delta,
    }
  })

  // MOCK: If user has no scans yet, return sample data so UI renders
  const mockTimeline = timeline.length > 0 ? timeline : [
    {
      id: 'mock-1', scanDate: new Date('2025-10-01'),
      height: 170, chest: 92, waist: 78, hips: 96, shoulderWidth: 42, armLength: 58, inseam: 80,
      confidenceScore: 0.94, delta: null,
    },
    {
      id: 'mock-2', scanDate: new Date('2025-12-15'),
      height: 170, chest: 91, waist: 76, hips: 95, shoulderWidth: 42, armLength: 58, inseam: 80,
      confidenceScore: 0.96, delta: { chest: -1, waist: -2, hips: -1, weight: null },
    },
    {
      id: 'mock-3', scanDate: new Date('2026-02-20'),
      height: 170, chest: 90, waist: 74, hips: 94, shoulderWidth: 42, armLength: 58, inseam: 80,
      confidenceScore: 0.97, delta: { chest: -1, waist: -2, hips: -1, weight: null },
    },
    {
      id: 'mock-4', scanDate: new Date('2026-04-01'),
      height: 170, chest: 90, waist: 73, hips: 94, shoulderWidth: 42, armLength: 58, inseam: 80,
      confidenceScore: 0.98, delta: { chest: 0, waist: -1, hips: 0, weight: null },
    },
  ]

  return NextResponse.json({
    timeline: mockTimeline,
    isMock: timeline.length === 0,
    totalScans: measurements.length,
  })
}
