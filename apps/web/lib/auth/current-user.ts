import { auth, currentUser as clerkCurrentUser } from '@clerk/nextjs/server'
import { db } from '@/lib/db'

/**
 * Returns the current user from our DB (not just Clerk).
 * Auto-provisions the user on first access if the row is missing
 * (e.g. webhook hasn't fired yet or hasn't been configured).
 */
export async function currentUser() {
  const { userId } = await auth()
  if (!userId) return null

  let user = await db.user.findUnique({ where: { clerkId: userId } })
  if (user) return user

  const clerk = await clerkCurrentUser()
  if (!clerk) return null

  const email =
    clerk.emailAddresses.find((e) => e.id === clerk.primaryEmailAddressId)?.emailAddress ??
    clerk.emailAddresses[0]?.emailAddress ??
    `${userId}@silueta.app`

  user = await db.user.upsert({
    where: { clerkId: userId },
    create: {
      clerkId: userId,
      email,
      firstName: clerk.firstName ?? null,
      lastName: clerk.lastName ?? null,
    },
    update: {
      email,
      firstName: clerk.firstName ?? null,
      lastName: clerk.lastName ?? null,
    },
  })

  return user
}

export async function requireUser() {
  const user = await currentUser()
  if (!user) throw new Error('Unauthorized')
  return user
}
