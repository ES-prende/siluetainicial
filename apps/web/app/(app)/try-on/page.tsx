'use client'
import { useState } from 'react'
import { OutfitBuilder, OutfitSelection } from '@/components/try-on/outfit-builder'
import { EmotionRating } from '@/components/try-on/emotion-rating'

export default function TryOnPage() {
  const [savedOutfitName, setSavedOutfitName] = useState<string | null>(null)
  const [savedOutfitId,   setSavedOutfitId]   = useState<string | null>(null)
  const [tab, setTab] = useState<'builder' | 'emotion'>('builder')

  const handleSave = async (name: string, selection: OutfitSelection) => {
    const res  = await fetch('/api/outfits', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, ...selection }),
    })
    const data = await res.json()
    setSavedOutfitName(name)
    setSavedOutfitId(data.outfit?.id ?? null)
  }

  return (
    <div className="max-w-6xl mx-auto py-10 px-4">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Try-On Studio</h1>
          <p className="text-gray-500 mt-1 text-sm">
            Build outfits, see the fit, log how you feel.
          </p>
        </div>

        {/* Tab switcher */}
        <div className="flex gap-2 bg-gray-100 p-1 rounded-xl">
          <button
            onClick={() => setTab('builder')}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
              tab === 'builder' ? 'bg-white shadow text-black' : 'text-gray-500'
            }`}>
            🧍 Builder
          </button>
          <button
            onClick={() => setTab('emotion')}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
              tab === 'emotion' ? 'bg-white shadow text-black' : 'text-gray-500'
            }`}>
            💖 Feelings
          </button>
        </div>
      </div>

      {/* Saved banner */}
      {savedOutfitName && tab === 'builder' && (
        <div className="mb-6 flex items-center justify-between bg-teal-50 border border-teal-200 rounded-xl px-4 py-3">
          <p className="text-sm text-teal-800">
            ✅ <span className="font-bold">{savedOutfitName}</span> saved to your wardrobe!
          </p>
          <button
            onClick={() => setTab('emotion')}
            className="text-xs font-bold text-teal-700 underline">
            Rate how you feel →
          </button>
        </div>
      )}

      {/* Content */}
      {tab === 'builder' ? (
        <OutfitBuilder onSave={handleSave} />
      ) : (
        <div className="max-w-md mx-auto">
          <EmotionRating
            outfitId={savedOutfitId ?? undefined}
            outfitName={savedOutfitName ?? undefined}
          />
        </div>
      )}
    </div>
  )
}
