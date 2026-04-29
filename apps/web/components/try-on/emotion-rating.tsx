'use client'
import { useState } from 'react'

interface EmotionRatingProps {
  outfitId?: string
  outfitName?: string
  onSubmit?: (rating: EmotionData) => void
}

export interface EmotionData {
  confidence: number   // 1-5
  comfort:    number   // 1-5
  mood:       string
  notes:      string
}

const MOODS = [
  { id: 'powerful',    emoji: '💪', label: 'Powerful' },
  { id: 'elegant',     emoji: '✨', label: 'Elegant' },
  { id: 'playful',     emoji: '🎉', label: 'Playful' },
  { id: 'comfortable', emoji: '😌', label: 'Comfortable' },
  { id: 'confident',   emoji: '😎', label: 'Confident' },
  { id: 'creative',    emoji: '🎨', label: 'Creative' },
]

export function EmotionRating({ outfitId, outfitName, onSubmit }: EmotionRatingProps) {
  const [confidence, setConfidence] = useState(0)
  const [comfort,    setComfort]    = useState(0)
  const [mood,       setMood]       = useState('')
  const [notes,      setNotes]      = useState('')
  const [submitted,  setSubmitted]  = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async () => {
    if (!confidence || !comfort || !mood) return
    setSubmitting(true)

    const data: EmotionData = { confidence, comfort, mood, notes }

    try {
      if (outfitId) {
        await fetch('/api/emotional-profile/rate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ outfitId, ...data }),
        })
      }
      onSubmit?.(data)
      setSubmitted(true)
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <div className="text-center py-8 space-y-2">
        <div className="text-4xl">💖</div>
        <p className="font-bold">Feeling logged!</p>
        <p className="text-sm text-gray-500">
          SILUETA learns your style with every rating.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      {outfitName && (
        <p className="text-sm text-gray-500">
          How did you feel wearing <span className="font-semibold text-black">{outfitName}</span>?
        </p>
      )}

      {/* Confidence */}
      <div>
        <p className="text-sm font-bold mb-2">Confidence</p>
        <StarRow value={confidence} onChange={setConfidence}
          labels={['Not at all', 'Slightly', 'Somewhat', 'Very', 'Extremely']} />
      </div>

      {/* Comfort */}
      <div>
        <p className="text-sm font-bold mb-2">Physical Comfort</p>
        <StarRow value={comfort} onChange={setComfort}
          labels={['Uncomfortable', 'Slightly OK', 'Comfortable', 'Very Comfy', 'Perfect']} />
      </div>

      {/* Mood */}
      <div>
        <p className="text-sm font-bold mb-2">Vibe</p>
        <div className="grid grid-cols-3 gap-2">
          {MOODS.map(m => (
            <button key={m.id} onClick={() => setMood(m.id)}
              className={`py-2 px-1 rounded-xl border-2 text-center transition-all ${
                mood === m.id
                  ? 'border-black bg-black text-white'
                  : 'border-gray-200 hover:border-gray-400'
              }`}>
              <div className="text-xl">{m.emoji}</div>
              <div className="text-[10px] mt-0.5">{m.label}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Notes */}
      <div>
        <p className="text-sm font-bold mb-1">Optional notes</p>
        <textarea
          value={notes}
          onChange={e => setNotes(e.target.value)}
          placeholder="What did people say? What occasion was this for?"
          rows={2}
          className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-black resize-none"
        />
      </div>

      <button
        onClick={handleSubmit}
        disabled={submitting || !confidence || !comfort || !mood}
        className="w-full bg-black text-white py-2.5 rounded-xl font-bold text-sm hover:opacity-90 disabled:opacity-40">
        {submitting ? 'Saving...' : '💖 Log my feeling'}
      </button>
    </div>
  )
}

function StarRow({
  value, onChange, labels,
}: { value: number; onChange: (v: number) => void; labels: string[] }) {
  const [hover, setHover] = useState(0)

  return (
    <div className="space-y-1">
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map(i => (
          <button
            key={i}
            onClick={() => onChange(i)}
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(0)}
            className="flex-1 text-2xl transition-transform hover:scale-110">
            {i <= (hover || value) ? '⭐' : '☆'}
          </button>
        ))}
      </div>
      {(hover || value) > 0 && (
        <p className="text-xs text-gray-500 text-center">
          {labels[(hover || value) - 1]}
        </p>
      )}
    </div>
  )
}
