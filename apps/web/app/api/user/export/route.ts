/**
 * GDPR Article 20 — Right to Data Portability
 * Returns a complete JSON export of everything SILUETA holds for the user.
 */
import { NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { db } from '@/lib/db'

export async function GET() {
  const { userId } = await auth()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const user = await db.user.findUnique({ where: { clerkId: userId } })
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

  // Gather all user data in parallel
  const [
    bodyMeasurements,
    wardrobeItems,
    outfits,
    outfitRecommendations,
    emotionRatings,
    outfitShares,
    priceWatchlist,
    calendarConnections,
    outfitReservations,
    circularListings,
    sustainabilityScores,
    household,
  ] = await Promise.all([
    db.bodyMeasurement.findMany({ where: { userId: user.id } }),
    db.wardrobeItem.findMany({ where: { userId: user.id } }),
    db.outfit.findMany({ where: { userId: user.id } }),
    db.outfitRecommendation.findMany({ where: { userId: user.id } }),
    db.emotionRating.findMany({ where: { userId: user.id } }),
    db.outfitShare.findMany({ where: { sharedByUserId: user.id } }),
    db.priceWatchlist.findMany({ where: { userId: user.id } }),
    db.calendarConnection.findMany({ where: { userId: user.id } }),
    db.outfitReservation.findMany({ where: { userId: user.id } }),
    db.circularFashionListing.findMany({ where: { userId: user.id } }),
    db.sustainabilityScore.findMany({
      where: { wardrobeItem: { userId: user.id } },
    }),
    db.householdMember.findFirst({
      where: { userId: user.id },
      include: { household: true },
    }),
  ])

  const exportData = {
    exportedAt: new Date().toISOString(),
    exportVersion: '1.0',
    gdprNote: 'This export contains all personal data SILUETA holds about you under GDPR Art. 20.',
    profile: {
      id:                user.id,
      email:             user.email,
      firstName:         user.firstName,
      lastName:          user.lastName,
      preferredLanguage: user.preferredLanguage,
      bodyScanCompleted: user.bodyScanCompleted,
      onboardingCompleted: user.onboardingCompleted,
      createdAt:         user.createdAt,
    },
    bodyMeasurements,
    wardrobeItems,
    outfits,
    recommendations:    outfitRecommendations,
    emotionRatings,
    outfitShares,
    priceWatchlist,
    calendarConnections: calendarConnections.map(c => ({
      ...c,
      // Redact tokens from export per security best practice
      accessToken:  c.accessToken  ? '[REDACTED]' : null,
      refreshToken: c.refreshToken ? '[REDACTED]' : null,
    })),
    outfitReservations,
    circularFashionListings: circularListings,
    sustainabilityScores,
    household: household
      ? { name: household.household.name, role: household.role, joinedAt: household.joinedAt }
      : null,
  }

  return new NextResponse(JSON.stringify(exportData, null, 2), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Content-Disposition': `attachment; filename="silueta-data-export-${new Date().toISOString().split('T')[0]}.json"`,
    },
  })
}
