import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { db } from '@/lib/db'

export async function GET(req: NextRequest) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const user = await db.user.findUnique({ where: { clerkId: userId } })
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

  const { searchParams } = new URL(req.url)
  const type  = searchParams.get('type') || 'following' // 'following' | 'discover'
  const page  = parseInt(searchParams.get('page')  || '1')
  const limit = parseInt(searchParams.get('limit') || '20')
  const skip  = (page - 1) * limit

  // Get IDs of users this user follows
  const follows = await db.userFollows.findMany({
    where: { followerId: user.id },
    select: { followingId: true },
  })
  const followingIds = follows.map(f => f.followingId)

  const where =
    type === 'following' && followingIds.length > 0
      ? { sharedByUserId: { in: followingIds }, isPublic: true }
      : { isPublic: true } // discover = all public shares

  const [shares, total] = await Promise.all([
    db.outfitShare.findMany({
      where,
      include: {
        sharedByUser: { select: { id: true, firstName: true, lastName: true } },
        outfit: {
          include: { topItem: true, bottomItem: true, shoesItem: true },
        },
        likes:    { where: { userId: user.id }, select: { userId: true } },
        comments: {
          take: 2,
          orderBy: { createdAt: 'desc' },
          include: { user: { select: { firstName: true } } },
        },
        _count: { select: { likes: true, comments: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    db.outfitShare.count({ where }),
  ])

  const feed = shares.map(s => ({
    ...s,
    likedByMe:    s.likes.length > 0,
    likesCount:   s._count.likes,
    commentsCount: s._count.comments,
  }))

  return NextResponse.json({
    feed,
    pagination: { total, page, limit, pages: Math.ceil(total / limit) },
    followingCount: followingIds.length,
  })
}
