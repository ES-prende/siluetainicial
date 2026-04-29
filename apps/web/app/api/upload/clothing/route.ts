import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { db } from '@/lib/db'

export async function POST(req: NextRequest) {
  const { userId: clerkId } = await auth()
  if (!clerkId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const user = await db.user.findUnique({ where: { clerkId } })
  if (!user) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const formData = await req.formData()
  const file = formData.get('file') as File | null
  if (!file) return NextResponse.json({ error: 'No file' }, { status: 400 })

  // MOCK — production: forward to FastAPI YOLOv8 service
  const mock = {
    category: 'top', type: 'blazer', color: 'black',
    colorHex: '#1a1a1a', season: 'all_season', aiConfidence: 0.91,
    photoUrl: `https://mock-s3.silueta.app/wardrobe/${user.id}/${Date.now()}.jpg`,
  }

  const item = await db.wardrobeItem.create({
    data: {
      userId: user.id, name: `New ${mock.type}`,
      category: mock.category, type: mock.type,
      color: mock.color, colorHex: mock.colorHex, season: mock.season,
      photoUrl: mock.photoUrl,
      aiDetectedCategory: mock.category, aiConfidence: mock.aiConfidence,
    },
  })

  return NextResponse.json({ item, detection: mock }, { status: 201 })
}
