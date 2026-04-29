'use client'
import { useState } from 'react'

const OCCASIONS = ['Casual', 'Work', 'Date', 'Party', 'Wedding', 'Sport']
const WEATHERS = ['Hot ☀️', 'Warm 🌤', 'Cool 🌥', 'Cold ❄️']

export default function RecommendationsPage() {
  const [occasion, setOccasion] = useState('Casual')
  const [weather, setWeather] = useState('Warm 🌤')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<null | object>(null)

  const generate = async () => {
    setLoading(true)
    await new Promise(r => setTimeout(r, 1500))
    setResult({
      top: '🧥 Black structured blazer',
      bottom: '👖 Tailored charcoal trousers',
      shoes: '👠 Black leather ankle boots',
      hairstyle: '💆 Low bun',
      makeup: '💄 Natural bold lip',
      reason: `For a ${occasion} occasion in ${weather} weather — structured minimal look. Based on your confidence profile, dark tones boost your rating by 34%.`,
      sustainability: 71,
      emotionalBoost: '⚡ This outfit type scores 4.8/5 in your history.',
    })
    setLoading(false)
  }

  return (
    <div className="max-w-2xl mx-auto py-10 px-4">
      <h1 className="text-3xl font-bold mb-2">AI Stylist</h1>
      <p className="text-gray-500 mb-8">Tell me about your day — I'll pick the perfect outfit.</p>

      <div className="space-y-5 mb-8">
        <div>
          <label className="block font-bold mb-2">Occasion</label>
          <div className="flex flex-wrap gap-2">
            {OCCASIONS.map(o => (
              <button key={o} onClick={() => setOccasion(o)}
                className={`px-4 py-2 rounded-full border-2 text-sm font-medium transition-all ${
                  occasion === o ? 'bg-black text-white border-black' : 'border-gray-300 hover:border-black'
                }`}>{o}</button>
            ))}
          </div>
        </div>

        <div>
          <label className="block font-bold mb-2">Weather</label>
          <div className="flex flex-wrap gap-2">
            {WEATHERS.map(w => (
              <button key={w} onClick={() => setWeather(w)}
                className={`px-4 py-2 rounded-full border-2 text-sm font-medium transition-all ${
                  weather === w ? 'bg-black text-white border-black' : 'border-gray-300 hover:border-black'
                }`}>{w}</button>
            ))}
          </div>
        </div>

        <button onClick={generate}
          className="w-full bg-black text-white py-3 rounded-xl font-bold hover:opacity-90 disabled:opacity-50"
          disabled={loading}>
          {loading ? '✨ Thinking...' : '✨ Generate Outfit'}
        </button>
      </div>

      {result && (
        <div className="border-2 border-black rounded-2xl p-6 space-y-3">
          <h2 className="text-xl font-bold mb-4">Your Look</h2>
          {Object.entries(result).map(([k, v]) =>
            k !== 'reason' && k !== 'sustainability' && k !== 'emotionalBoost' ? (
              <p key={k} className="text-sm"><strong className="capitalize">{k}:</strong> {v as string}</p>
            ) : null
          )}
          <div className="border-t pt-3 mt-3">
            <p className="text-sm text-gray-600 italic">{(result as any).reason}</p>
            <p className="text-sm mt-2">{(result as any).emotionalBoost}</p>
            <p className="text-xs text-green-600 mt-1">🌱 Sustainability score: {(result as any).sustainability}/100</p>
          </div>
          <button className="w-full bg-black text-white py-2 rounded-lg text-sm font-bold hover:opacity-90 mt-2">
            💾 Save this outfit
          </button>
        </div>
      )}
    </div>
  )
}
