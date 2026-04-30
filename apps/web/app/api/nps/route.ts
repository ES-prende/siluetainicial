import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { db } from '@/lib/db'

export async function POST(req: NextRequest) {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const user = await db.user.findUnique({ where: { clerkId: userId } })
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

  const { score, reason } = await req.json()

  if (typeof score !== 'number' || score < 0 || score > 10) {
    return NextResponse.json({ error: 'score must be 0–10' }, { status: 400 })
  }

  // Store as a SmartAlert (reusing existing model for now)
  // In production: dedicated NpsResponse table
  await db.smartAlert.create({
    data: {
      userId:    user.id,
      alertType: 'nps_response',
      message:   `NPS ${score}/10${reason ? ` — ${reason}` : ''}`,
      severity:  'info',
    },
  })

  const category =
    score >= 9 ? 'promoter' :
    score >= 7 ? 'passive'  :
    'detractor'

  return NextResponse.json({ received: true, category })
}
