import { currentUser } from '@/lib/auth/current-user'
import { db } from '@/lib/db'
import { notFound } from 'next/navigation'
import Link from 'next/link'

export default async function DashboardPage() {
  const user = await currentUser()
  if (!user) notFound()

  const [
    wardrobeCount,
    outfitCount,
    scanCount,
    shareCount,
    recentItems,
    smartAlerts,
  ] = await Promise.all([
    db.wardrobeItem.count({ where: { userId: user.id, deletedAt: null } }),
    db.outfit.count({ where: { userId: user.id } }),
    db.bodyMeasurement.count({ where: { userId: user.id } }),
    db.outfitShare.count({ where: { sharedByUserId: user.id } }),
    db.wardrobeItem.findMany({
      where: { userId: user.id, deletedAt: null },
      orderBy: { createdAt: 'desc' },
      take: 4,
      select: { id: true, name: true, category: true, color: true, season: true },
    }),
    db.smartAlert.findMany({
      where: { userId: user.id, dismissed: false },
      orderBy: { createdAt: 'desc' },
      take: 3,
    }),
  ])

  const firstName = user.firstName ?? 'there'
  const hour      = new Date().getHours()
  const greeting  = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'

  const STATS = [
    { label: 'Wardrobe items', value: wardrobeCount, icon: '👗', href: '/app/wardrobe' },
    { label: 'Saved outfits',  value: outfitCount,   icon: '✨', href: '/app/try-on'  },
    { label: 'Body scans',     value: scanCount,      icon: '📏', href: '/app/body-timeline' },
    { label: 'Shared looks',   value: shareCount,     icon: '👥', href: '/app/social'  },
  ]

  const QUICK_ACTIONS = [
    { label: '📸 Body Scan',  href: '/app/onboarding/body-scan', primary: true  },
    { label: '+ Add Item',    href: '/app/wardrobe/upload',       primary: true  },
    { label: '🧍 Try-On',    href: '/app/try-on',                primary: false },
    { label: '✨ AI Stylist', href: '/app/recommendations',       primary: false },
    { label: '📅 Calendar',  href: '/app/calendar',              primary: false },
    { label: '🌿 Eco Score', href: '/app/sustainability',        primary: false },
  ]

  const CAT_COLOR: Record<string, string> = {
    top: '#1a1a1a', bottom: '#36454f', shoes: '#222', outerwear: '#4b5563',
    dress: '#7c3aed', accessory: '#b45309',
  }

  const steps = [
    { label: 'Body Scan',        done: user.bodyScanCompleted, href: '/app/onboarding/body-scan' },
    { label: 'First item added', done: wardrobeCount > 0,       href: '/app/wardrobe/upload'      },
    { label: 'First outfit',     done: outfitCount   > 0,       href: '/app/try-on'               },
    { label: 'AI recommendation',done: false,                   href: '/app/recommendations'      },
  ]
  const progress = steps.filter(s => s.done).length

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Greeting */}
      <div>
        <h1 className="text-4xl font-bold">{greeting}, {firstName}! 👋</h1>
        <p className="text-gray-500 mt-1 text-sm">Your Shape, Your Style — SILUETA</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {STATS.map(s => (
          <Link key={s.label} href={s.href}
            className="bg-white border border-gray-200 rounded-2xl p-4 hover:border-black hover:shadow-sm transition-all">
            <p className="text-2xl mb-1">{s.icon}</p>
            <p className="text-3xl font-bold">{s.value}</p>
            <p className="text-xs text-gray-400 mt-1">{s.label}</p>
          </Link>
        ))}
      </div>

      {/* Smart alerts */}
      {smartAlerts.length > 0 && (
        <div className="space-y-2">
          {smartAlerts.map(alert => (
            <div key={alert.id}
              className="flex items-center gap-3 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
              <span className="text-lg">🔔</span>
              <p className="text-sm text-amber-800">{alert.message}</p>
            </div>
          ))}
        </div>
      )}

      {/* Setup progress */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold">Setup Progress</h2>
          <span className="text-sm font-bold text-gray-500">{progress}/4</span>
        </div>
        <div className="space-y-3 mb-4">
          {steps.map(step => (
            <div key={step.label} className="flex items-center gap-3">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                step.done ? 'bg-black text-white' : 'bg-gray-100 text-gray-400'
              }`}>
                {step.done ? '✓' : '·'}
              </div>
              <span className={`text-sm flex-1 ${step.done ? 'text-gray-400 line-through' : ''}`}>
                {step.label}
              </span>
              {!step.done && (
                <Link href={step.href}
                  className="text-xs font-bold underline text-gray-400 hover:text-black">
                  Start →
                </Link>
              )}
            </div>
          ))}
        </div>
        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
          <div className="h-full bg-black rounded-full transition-all duration-500"
            style={{ width: `${(progress / 4) * 100}%` }} />
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Quick actions */}
        <div className="bg-white border border-gray-200 rounded-2xl p-5">
          <h2 className="font-bold mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-2">
            {QUICK_ACTIONS.map(a => (
              <Link key={a.label} href={a.href}
                className={`py-3 px-3 rounded-xl text-sm font-bold text-center transition-all ${
                  a.primary ? 'bg-black text-white hover:opacity-90' : 'border-2 border-gray-200 hover:border-black'
                }`}>
                {a.label}
              </Link>
            ))}
          </div>
        </div>

        {/* Recent items */}
        <div className="bg-white border border-gray-200 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold">Recent Items</h2>
            <Link href="/app/wardrobe" className="text-xs text-gray-400 hover:text-black underline">
              See all →
            </Link>
          </div>
          {recentItems.length === 0 ? (
            <div className="text-center py-6">
              <p className="text-gray-400 text-sm">No items yet.</p>
              <Link href="/app/wardrobe/upload"
                className="text-xs font-bold underline mt-1 block text-gray-500 hover:text-black">
                Add your first item →
              </Link>
            </div>
          ) : (
            <div className="space-y-2.5">
              {recentItems.map(item => (
                <div key={item.id} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full shrink-0 border border-gray-100"
                    style={{ backgroundColor: CAT_COLOR[item.category] ?? '#e5e7eb' }} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{item.name ?? 'Unnamed'}</p>
                    <p className="text-xs text-gray-400 capitalize">{item.category} · {item.season}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
