import type { Metadata } from 'next'
import { ClerkProvider } from '@clerk/nextjs'
import { CookieBanner } from '@/components/gdpr/cookie-banner'
import './globals.css'

export const metadata: Metadata = {
  title: 'SILUETA — Your Shape, Your Style',
  description: 'AI-powered virtual wardrobe with realistic try-on. Scan your body, build outfits, get AI styling.',
  keywords: ['virtual wardrobe', 'AI stylist', 'try-on', 'body scan', 'fashion app'],
  openGraph: {
    title: 'SILUETA — Your Shape, Your Style',
    description: 'AI-powered virtual wardrobe with realistic 3D try-on.',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body className="font-sans antialiased">
          {children}
          <CookieBanner />
        </body>
      </html>
    </ClerkProvider>
  )
}
