import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { db } from '@/lib/db'
import { randomBytes } from 'crypto'

export async function POST(req: NextRequest) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const user = await db.user.findUnique({ where: { clerkId: userId } })
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

  const { outfitId, isPublic = true } = await req.json()
  if (!outfitId) return NextResponse.json({ error: 'outfitId required' }, { status: 400 })

  const outfit = await db.outfit.findFirst({ where: { id: outfitId, userId: user.id } })
  if (!outfit) return NextResponse.json({ error: 'Outfit not found' }, { status: 404 })

  // Idempotent: return existing share if already shared
  const existing = await db.outfitShare.findFirst({ where: { outfitId, sharedByUserId: user.id } })
  if (existing) return NextResponse.json({ share: existing })

  const share = await db.outfitShare.create({
    data: {
      outfitId,
      sharedByUserId: user.id,
      shareToken: randomBytes(8).toString('hex'),
      isPublic,
    },
    include: {
      outfit: { include: { topItem: true, bottomItem: true, shoesItem: true } },
    },
  })

  return NextResponse.json({ share }, { status: 201 })
}
