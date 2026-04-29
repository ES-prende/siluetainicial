import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { db } from '@/lib/db'

export async function GET() {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const user = await db.user.findUnique({ where: { clerkId: userId } })
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

  // Find household where user is a member
  const membership = await db.householdMember.findFirst({
    where: { userId: user.id },
    include: {
      household: {
        include: {
          members: {
            include: {
              user: {
                select: { id: true, firstName: true, lastName: true, email: true },
              },
            },
          },
        },
      },
    },
  })

  if (!membership) return NextResponse.json({ household: null })

  const hh = membership.household
  const enriched = {
    ...hh,
    myRole: membership.role,
    isOwner: hh.createdBy === user.id,
  }

  return NextResponse.json({ household: enriched })
}

export async function POST(req: NextRequest) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const user = await db.user.findUnique({ where: { clerkId: userId } })
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

  const { name } = await req.json()
  if (!name?.trim()) return NextResponse.json({ error: 'name required' }, { status: 400 })

  // Can't be in two households
  const existing = await db.householdMember.findFirst({ where: { userId: user.id } })
  if (existing) return NextResponse.json({ error: 'Already in a household' }, { status: 409 })

  const household = await db.household.create({
    data: {
      name: name.trim(),
      createdBy: user.id,
      members: {
        create: { userId: user.id, role: 'owner' },
      },
    },
    include: {
      members: {
        include: { user: { select: { id: true, firstName: true, lastName: true, email: true } } },
      },
    },
  })

  return NextResponse.json({ household }, { status: 201 })
}
