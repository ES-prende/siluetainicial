import { auth } from '@clerk/nextjs/server'
import { db } from '@/lib/db'

/**
 * Returns the current user from our DB (not just Clerk).
 * Clerk middleware guarantees auth is valid on protected routes.
 */
export async function currentUser() {
  const { userId } = await auth()
  if (!userId) return null

  return db.user.findUnique({ where: { clerkId: userId } })
}

export async function requireUser() {
  const user = await currentUser()
  if (!user) throw new Error('Unauthorized')
  return user
}
