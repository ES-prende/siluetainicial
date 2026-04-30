'use client'
import { useState } from 'react'

interface NpsSurveyProps {
  onDismiss?: () => void
}

export function NpsSurvey({ onDismiss }: NpsSurveyProps) {
  const [score,     setScore]     = useState<number | null>(null)
  const [reason,    setReason]    = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const submit = async () => {
    if (score === null) return
    setSubmitting(true)
    try {
      await fetch('/api/nps', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ score, reason }),
      })
      setSubmitted(true)
      setTimeout(() => onDismiss?.(), 2500)
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <div className="bg-white border-2 border-black rounded-2xl p-5 text-center space-y-2 shadow-xl">
        <p className="text-3xl">🙏</p>
        <p className="font-bold">Thank you for your feedback!</p>
        <p className="text-sm text-gray-500">Your input shapes SILUETA.</p>
      </div>
    )
  }

  return (
    <div className="bg-white border-2 border-black rounded-2xl p-5 shadow-xl space-y-4">
      <div className="flex items-start justify-between">
        <div>
          <p className="font-bold">How likely are you to recommend SILUETA?</p>
          <p className="text-xs text-gray-400 mt-0.5">0 = Not at all · 10 = Absolutely</p>
        </div>
        <button onClick={onDismiss} className="text-gray-300 hover:text-black text-xl transition-colors">×</button>
      </div>

      {/* Score grid */}
      <div className="grid grid-cols-11 gap-1">
        {Array.from({ length: 11 }, (_, i) => (
          <button key={i} onClick={() => setScore(i)}
            className={`py-2 rounded-lg text-sm font-bold transition-all ${
              score === i
                ? i >= 9 ? 'bg-teal-500 text-white'
                  : i >= 7 ? 'bg-amber-400 text-white'
                  : 'bg-red-400 text-white'
                : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
            }`}>
            {i}
          </button>
        ))}
      </div>

      {score !== null && (
        <>
          <div>
            <p className="text-sm font-bold mb-1">
              {score >= 9 ? '🎉 Awesome! What do you love most?' :
               score >= 7 ? '👍 What could make it a 10?' :
               '😔 What went wrong? We want to fix it.'}
            </p>
            <textarea
              value={reason}
              onChange={e => setReason(e.target.value)}
              placeholder="Tell us more (optional)…"
              rows={2}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-black resize-none"
            />
          </div>
          <button onClick={submit} disabled={submitting}
            className="w-full bg-black text-white py-2.5 rounded-xl font-bold text-sm hover:opacity-90 disabled:opacity-40">
            {submitting ? 'Sending…' : 'Submit'}
          </button>
        </>
      )}
    </div>
  )
}
