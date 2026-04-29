import { auth } from '@clerk/nextjs/server'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { SignOutButton } from '@clerk/nextjs'

import { getCurrentDbUser } from '@/lib/auth/current-db-user'

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { userId } = await auth()
  if (!userId) redirect('/sign-in')

  const dbUser = await getCurrentDbUser()
  if (!dbUser) redirect('/sign-in')

  return (
    <div className="min-h-screen">
      <header className="flex items-center justify-between border-b border-gray-medium/30 px-6 py-4">
        <Link href="/app/dashboard" className="font-display text-xl font-bold tracking-tight">
          SILUETA
        </Link>
        <nav className="flex items-center gap-5 text-sm">
          <Link href="/app/wardrobe"        className="hover:text-teal transition-colors">👗 Wardrobe</Link>
          <Link href="/app/try-on"          className="hover:text-teal transition-colors">🧍 Try-On</Link>
          <Link href="/app/recommendations" className="hover:text-teal transition-colors">✨ Stylist</Link>
          <Link href="/app/calendar"        className="hover:text-teal transition-colors">📅 Calendar</Link>
          <Link href="/app/sustainability"  className="hover:text-teal transition-colors">🌿 Eco</Link>
          <Link href="/app/social"           className="hover:text-teal transition-colors">👥 Social</Link>
          <Link href="/app/price-tracker"   className="hover:text-teal transition-colors">🏷️ Prices</Link>
          <Link href="/app/household"       className="hover:text-teal transition-colors">🏠 Household</Link>
          <Link href="/app/body-timeline"   className="hover:text-teal transition-colors">📏 Body</Link>
          <Link href="/app/settings"        className="hover:text-teal transition-colors">Settings</Link>
          <SignOutButton>
            <button className="text-charcoal hover:text-teal transition-colors">Sign out</button>
          </SignOutButton>
        </nav>
      </header>
      <main className="px-6 py-6">{children}</main>
    </div>
  )
}
