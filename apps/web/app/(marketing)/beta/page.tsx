'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'

const INNOVATIONS = [
  { icon: '🧍', title: 'Virtual Try-On',       desc: 'Real 3D avatar with your exact measurements.' },
  { icon: '🤖', title: 'AI Stylist',            desc: 'Claude picks perfect outfits for every occasion.' },
  { icon: '📏', title: 'Body Timeline',         desc: 'Track how your body evolves over time.' },
  { icon: '🌿', title: 'Sustainability Score',  desc: 'Know the eco-footprint of every item you own.' },
  { icon: '📅', title: 'Outfit Calendar',       desc: 'AI predicts what to wear each day.' },
  { icon: '🏷️', title: 'Price Tracker',         desc: 'Get alerted the moment items hit your target price.' },
  { icon: '👗', title: 'Smart Glasses SDK',     desc: 'Try on clothes on Meta Ray-Ban style glasses.' },
  { icon: '🏠', title: 'Household Wardrobe',    desc: 'Share clothes with family and roommates.' },
  { icon: '♻️', title: 'Circular Fashion',      desc: 'Donate, sell, or swap items in one click.' },
]

const TESTIMONIALS = [
  { name: 'Lucía M.', text: 'I stopped buying the wrong size entirely. The AI fit report is insane.' },
  { name: 'James T.', text: 'Finally know what to wear every morning. Calendar feature is a game changer.' },
  { name: 'Ana P.',   text: 'The sustainability scores made me rethink how I shop. 10/10.' },
]

export default function BetaPage() {
  const [email,    setEmail]    = useState('')
  const [joined,   setJoined]   = useState(false)
  const [message,  setMessage]  = useState('')
  const [loading,  setLoading]  = useState(false)
  const [count,    setCount]    = useState<number | null>(null)

  useEffect(() => {
    fetch('/api/beta').then(r => r.json()).then(d => setCount(d.waitlistCount))
  }, [])

  const join = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim()) return
    setLoading(true)
    try {
      const res  = await fetch('/api/beta', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })
      const data = await res.json()
      setMessage(data.message)
      if (data.joined) { setJoined(true); setCount(n => (n ?? 0) + 1) }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Hero */}
      <div className="max-w-4xl mx-auto px-6 pt-24 pb-16 text-center space-y-8">
        <div className="inline-block bg-white/10 text-white text-xs font-bold px-4 py-1.5 rounded-full mb-2">
          🚀 Closed Beta · Limited spots
        </div>
        <h1 className="text-5xl md:text-7xl font-bold leading-tight">
          Your Shape,<br />Your Style.
        </h1>
        <p className="text-xl text-gray-300 max-w-2xl mx-auto">
          SILUETA is the AI-powered virtual wardrobe that learns your body, knows your style, and dresses you perfectly — every single day.
        </p>

        {/* Waitlist form */}
        {joined ? (
          <div className="bg-white/10 rounded-2xl px-8 py-6 max-w-md mx-auto space-y-2">
            <p className="text-3xl">🎉</p>
            <p className="font-bold text-xl">You&apos;re on the list!</p>
            <p className="text-gray-300 text-sm">{message}</p>
            {count && <p className="text-xs text-gray-500">#{count} in line</p>}
          </div>
        ) : (
          <form onSubmit={join} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
            <input
              value={email} onChange={e => setEmail(e.target.value)}
              type="email" placeholder="your@email.com" required
              className="flex-1 bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder:text-gray-500 focus:outline-none focus:border-white"
            />
            <button type="submit" disabled={loading}
              className="bg-white text-black px-6 py-3 rounded-xl font-bold hover:opacity-90 disabled:opacity-50 whitespace-nowrap">
              {loading ? 'Joining…' : 'Join Beta →'}
            </button>
          </form>
        )}

        {count !== null && (
          <p className="text-gray-500 text-sm">
            🔥 <strong className="text-white">{count}</strong> people already on the waitlist
          </p>
        )}
      </div>

      {/* Innovations grid */}
      <div className="max-w-5xl mx-auto px-6 pb-20">
        <h2 className="text-2xl font-bold text-center mb-10 text-gray-300">
          9 features you won&apos;t find anywhere else
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {INNOVATIONS.map(f => (
            <div key={f.title} className="bg-white/5 border border-white/10 rounded-2xl p-5">
              <p className="text-3xl mb-3">{f.icon}</p>
              <p className="font-bold mb-1">{f.title}</p>
              <p className="text-sm text-gray-400">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Testimonials */}
      <div className="max-w-4xl mx-auto px-6 pb-20">
        <h2 className="text-2xl font-bold text-center mb-10 text-gray-300">Beta tester voices</h2>
        <div className="grid sm:grid-cols-3 gap-4">
          {TESTIMONIALS.map(t => (
            <div key={t.name} className="bg-white/5 border border-white/10 rounded-2xl p-5">
              <p className="text-sm text-gray-300 italic mb-4">&ldquo;{t.text}&rdquo;</p>
              <p className="text-xs font-bold text-gray-500">— {t.name}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-white/10 py-8 text-center text-gray-600 text-xs space-x-6">
        <Link href="/privacy" className="hover:text-white transition-colors">Privacy</Link>
        <Link href="/terms"   className="hover:text-white transition-colors">Terms</Link>
        <Link href="/sign-up" className="hover:text-white transition-colors">Sign Up</Link>
        <span>© 2026 SILUETA</span>
      </footer>
    </div>
  )
}
