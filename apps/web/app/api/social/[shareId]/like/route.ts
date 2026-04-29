import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { db } from '@/lib/db'

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ shareId: string }> }
) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const user = await db.user.findUnique({ where: { clerkId: userId } })
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

  const { shareId } = await params

  const existing = await db.outfitLike.findFirst({
    where: { outfitShareId: shareId, userId: user.id },
  })

  if (existing) {
    // Unlike
    await db.outfitLike.delete({
      where: { outfitShareId_userId: { outfitShareId: shareId, userId: user.id } },
    })
    const count = await db.outfitLike.count({ where: { outfitShareId: shareId } })
    return NextResponse.json({ liked: false, likesCount: count })
  }

  // Like
  await db.outfitLike.create({ data: { outfitShareId: shareId, userId: user.id } })
  const count = await db.outfitLike.count({ where: { outfitShareId: shareId } })
  return NextResponse.json({ liked: true, likesCount: count })
}
