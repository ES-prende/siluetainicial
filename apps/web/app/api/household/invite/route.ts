import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { db } from '@/lib/db'

export async function POST(req: NextRequest) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const user = await db.user.findUnique({ where: { clerkId: userId } })
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

  const { email } = await req.json()
  if (!email?.trim()) return NextResponse.json({ error: 'email required' }, { status: 400 })

  // Verify inviter is household owner
  const membership = await db.householdMember.findFirst({
    where: { userId: user.id, role: 'owner' },
  })
  if (!membership) {
    return NextResponse.json({ error: 'Only the household owner can invite members' }, { status: 403 })
  }

  // Find invited user by email
  const invitee = await db.user.findUnique({ where: { email } })
  if (!invitee) {
    // MOCK: In production — send invite email via Resend/SendGrid
    return NextResponse.json({
      invited: false,
      message: `Invite sent to ${email}. They'll join when they sign up.`,
    })
  }

  // Check not already in a household
  const alreadyMember = await db.householdMember.findFirst({ where: { userId: invitee.id } })
  if (alreadyMember) {
    return NextResponse.json({ error: 'User is already in a household' }, { status: 409 })
  }

  await db.householdMember.create({
    data: {
      householdId: membership.householdId,
      userId:      invitee.id,
      role:        'member',
    },
  })

  return NextResponse.json({
    invited: true,
    member: { id: invitee.id, firstName: invitee.firstName, email: invitee.email },
  })
}

export async function DELETE(req: NextRequest) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const user = await db.user.findUnique({ where: { clerkId: userId } })
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

  const { memberId } = await req.json()

  // Owner removes member, or member removes themselves
  const ownerMembership = await db.householdMember.findFirst({
    where: { userId: user.id, role: 'owner' },
  })

  if (!ownerMembership && memberId !== user.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  await db.householdMember.deleteMany({
    where: {
      userId:      memberId,
      householdId: ownerMembership?.householdId,
    },
  })

  return NextResponse.json({ removed: true })
}
