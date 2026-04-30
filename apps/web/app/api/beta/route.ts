import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { randomBytes } from 'crypto'

export async function POST(req: NextRequest) {
  const { email } = await req.json()

  if (!email?.includes('@')) {
    return NextResponse.json({ error: 'Valid email required' }, { status: 400 })
  }

  const existing = await db.betaInvite.findUnique({ where: { email } })
  if (existing) {
    return NextResponse.json({
      joined: false,
      message: 'You are already on the waitlist! We\'ll be in touch.',
    })
  }

  const invite = await db.betaInvite.create({
    data: {
      email,
      inviteToken: randomBytes(16).toString('hex'),
    },
  })

  // MOCK: In production → send welcome email via Resend
  // await sendWelcomeEmail(email, invite.inviteToken)

  return NextResponse.json({
    joined: true,
    message: 'You\'re on the list! We\'ll send your invite soon.',
    position: await db.betaInvite.count(),
  }, { status: 201 })
}

export async function GET() {
  // Public count for social proof (no auth needed)
  const total = await db.betaInvite.count()
  return NextResponse.json({ waitlistCount: total })
}
