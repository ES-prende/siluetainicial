import { currentUser } from '@/lib/auth/current-user'
import { redirect } from 'next/navigation'

export default async function DashboardPage() {
  const user = await currentUser()

  if (!user) {
    redirect('/sign-in')
  }

  return (
    <div className="container mx-auto py-12">
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-4xl font-bold text-black">Welcome, {user.firstName || 'User'}!</h1>
          <p className="text-gray-600 mt-2">Your Shape, Your Style — SILUETA</p>
        </div>

        {/* Onboarding Progress */}
        <div className="bg-gray-light border border-gray-medium rounded-lg p-6">
          <h2 className="text-2xl font-bold mb-4">Onboarding Progress</h2>
          <div className="space-y-3">
            <div className="flex items-center">
              <div className={`w-6 h-6 rounded-full mr-3 ${user.bodyScanCompleted ? 'bg-teal' : 'bg-gray-medium'}`} />
              <span className="text-lg">{user.bodyScanCompleted ? '✓' : '→'} Body Scan</span>
            </div>
            <div className="flex items-center">
              <div className={`w-6 h-6 rounded-full mr-3 ${user.onboardingCompleted ? 'bg-teal' : 'bg-gray-medium'}`} />
              <span className="text-lg">{user.onboardingCompleted ? '✓' : '→'} Upload Clothing</span>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-4">
          <button className="bg-black text-white py-4 rounded-lg font-bold hover:opacity-90">
            📸 Scan Body
          </button>
          <button className="bg-teal text-white py-4 rounded-lg font-bold hover:opacity-90">
            👕 Upload Clothing
          </button>
          <button className="border-2 border-black py-4 rounded-lg font-bold hover:bg-gray-light">
            👗 Wardrobe
          </button>
          <button className="border-2 border-black py-4 rounded-lg font-bold hover:bg-gray-light">
            ✨ Try-On
          </button>
        </div>

        {/* Stats */}
        <div className="bg-white border border-gray-medium rounded-lg p-6">
          <h3 className="text-lg font-bold mb-4">Your Stats</h3>
          <p className="text-gray-600">No data yet — start by scanning your body!</p>
        </div>
      </div>
    </div>
  )
}
