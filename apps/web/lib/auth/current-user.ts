import { auth, currentUser as clerkCurrentUser } from '@clerk/nextjs/server'
import { db } from '@/lib/db'

export async function currentUser() {
  const { userId } = await auth()

  if (!userId) {
    return null
  }

  try {
    const user = await db.user.findUnique({
      where: {
        clerkId: userId,
      },
    })

    return user
  } catch (error) {
    console.error('Error fetching user:', error)
    return null
  }
}

export async function requireAuth() {
  const user = await currentUser()
  
  if (!user) {
    throw new Error('Unauthorized')
  }

  return user
}
