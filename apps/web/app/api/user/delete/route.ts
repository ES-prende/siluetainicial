/**
 * GDPR Article 17 — Right to Erasure ("Right to be Forgotten")
 * Permanently deletes all user data from SILUETA.
 * Clerk account deletion is triggered separately via Clerk dashboard / webhook.
 */
import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { db } from '@/lib/db'

export async function DELETE(req: NextRequest) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const user = await db.user.findUnique({ where: { clerkId: userId } })
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

  // Require explicit confirmation to prevent accidental deletion
  const body = await req.json().catch(() => ({}))
  if (body.confirm !== 'DELETE_MY_ACCOUNT') {
    return NextResponse.json({
      error: 'Send { "confirm": "DELETE_MY_ACCOUNT" } to confirm deletion.',
    }, { status: 400 })
  }

  // Cascading deletes handle related records via Prisma schema's onDelete: Cascade
  // Additional cleanup: soft-deleted wardrobe items, price watchlist, etc.
  await db.user.delete({ where: { id: user.id } })

  return NextResponse.json({
    deleted: true,
    message: 'All your data has been permanently deleted from SILUETA. Your Clerk account must be deleted separately.',
    deletedAt: new Date().toISOString(),
  })
}
