'use client'
import { useState } from 'react'

const OCCASIONS = ['casual', 'work', 'date', 'party', 'wedding', 'sport']
const WEATHERS  = [
  { id: 'hot',  label: 'Hot ☀️' },
  { id: 'warm', label: 'Warm 🌤' },
  { id: 'cool', label: 'Cool 🌥' },
  { id: 'cold', label: 'Cold ❄️' },
]
const MOODS = [
  { id: 'confident', label: '😎 Confident' },
  { id: 'playful',   label: '🎉 Playful' },
  { id: 'elegant',   label: '✨ Elegant' },
  { id: 'relaxed',   label: '😌 Relaxed' },
]

interface Recommendation {
  outfitName:      string
  reason:          string
  items:           string[]
  confidenceScore: number
  styleNote:       string
}

interface ApiResponse {
  recommendations: Recommendation[]
  meta: {
    occasion:     string
    weather:      string
    mood:         string
    wardrobeSize: number
    model:        string
    note:         string
  }
}

export default function RecommendationsPage() {
  const [occasion, setOccasion] = useState('casual')
  const [weather,  setWeather]  = useState('warm')
  const [mood,     setMood]     = useState('confident')
  const [loading,  setLoading]  = useState(false)
  const [result,   setResult]   = useState<ApiResponse | null>(null)
  const [error,    setError]    = useState<string | null>(null)

  const generate = async () => {
    setLoading(true)
    setError(null)

    try {
      const res = await fetch('/api/recommendations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ occasion, weather, mood }),
      })

      if (!res.ok) throw new Error('Failed to get recommendations')

      const data: ApiResponse = await res.json()
      setResult(data)
    } catch {
      setError('Could not generate recommendations — try again.')
    } finally {
      setLoading(false)
    }
  }

  const saveOutfit = async (rec: Recommendation) => {
    await fetch('/api/outfits', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: rec.outfitName,
        occasion,
        notes: rec.styleNote,
      }),
    })
    alert(`✅ "${rec.outfitName}" saved to your wardrobe!`)
  }

  return (
    <div className="max-w-2xl mx-auto py-10 px-4">
      <h1 className="text-3xl font-bold mb-2">AI Stylist</h1>
      <p className="text-gray-500 mb-8 text-sm">
        Tell me about your day — I'll pick the perfect outfit from your wardrobe.
      </p>

      <div className="space-y-5 mb-8">
        {/* Occasion */}
        <div>
          <label className="block font-bold mb-2 text-sm">Occasion</label>
          <div className="flex flex-wrap gap-2">
            {OCCASIONS.map(o => (
              <button key={o} onClick={() => setOccasion(o)}
                className={`px-4 py-2 rounded-full border-2 text-sm font-medium capitalize transition-all ${
                  occasion === o ? 'bg-black text-white border-black' : 'border-gray-300 hover:border-black'
                }`}>
                {o}
              </button>
            ))}
          </div>
        </div>

        {/* Weather */}
        <div>
          <label className="block font-bold mb-2 text-sm">Weather</label>
          <div className="flex flex-wrap gap-2">
            {WEATHERS.map(w => (
              <button key={w.id} onClick={() => setWeather(w.id)}
                className={`px-4 py-2 rounded-full border-2 text-sm font-medium transition-all ${
                  weather === w.id ? 'bg-black text-white border-black' : 'border-gray-300 hover:border-black'
                }`}>
                {w.label}
              </button>
            ))}
          </div>
        </div>

        {/* Mood */}
        <div>
          <label className="block font-bold mb-2 text-sm">How do you want to feel?</label>
          <div className="flex flex-wrap gap-2">
            {MOODS.map(m => (
              <button key={m.id} onClick={() => setMood(m.id)}
                className={`px-4 py-2 rounded-full border-2 text-sm font-medium transition-all ${
                  mood === m.id ? 'bg-black text-white border-black' : 'border-gray-300 hover:border-black'
                }`}>
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <button onClick={generate}
          className="w-full bg-black text-white py-3 rounded-xl font-bold hover:opacity-90 disabled:opacity-50"
          disabled={loading}>
          {loading ? '✨ AI is thinking...' : '✨ Generate Outfits'}
        </button>

        {error && <p className="text-red-500 text-sm text-center">{error}</p>}
      </div>

      {result && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold">Your Looks</h2>
            <span className="text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded-full">
              {result.meta.wardrobeSize} items scanned
            </span>
          </div>

          {result.recommendations.map((rec, i) => (
            <div key={i} className="border-2 border-gray-200 rounded-2xl p-5 space-y-3 hover:border-black transition-colors">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-bold text-lg">{rec.outfitName}</h3>
                <span className="text-xs font-bold text-teal-600 bg-teal-50 px-2 py-1 rounded-full shrink-0">
                  {Math.round(rec.confidenceScore * 100)}% match
                </span>
              </div>

              <p className="text-sm text-gray-600">{rec.reason}</p>

              <div className="flex flex-wrap gap-1">
                {rec.items.map((item, j) => (
                  <span key={j} className="bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded-full">
                    {item}
                  </span>
                ))}
              </div>

              <p className="text-xs text-gray-400 italic">💡 {rec.styleNote}</p>

              <div className="flex gap-2 pt-1">
                <button
                  onClick={() => saveOutfit(rec)}
                  className="flex-1 bg-black text-white py-2 rounded-lg text-sm font-bold hover:opacity-90">
                  💾 Save
                </button>
                <a href="/app/try-on"
                  className="flex-1 border-2 border-black py-2 rounded-lg text-sm font-bold text-center hover:bg-gray-50">
                  🧍 Try On
                </a>
              </div>
            </div>
          ))}

          <p className="text-center text-xs text-gray-400 pt-2">
            {result.meta.note}
          </p>
        </div>
      )}
    </div>
  )
}
