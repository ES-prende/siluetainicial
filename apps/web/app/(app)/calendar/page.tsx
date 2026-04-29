'use client'
import { useEffect, useState } from 'react'
import { WeekView } from '@/components/calendar/week-view'

interface Suggestion {
  top:    { id: string; name: string; color: string } | null
  bottom: { id: string; name: string; color: string } | null
  shoes:  { id: string; name: string; color: string } | null
  reason: string
}

interface DayPrediction {
  date:          string
  dayName:       string
  weather:       string
  eventName:     string | null
  reserved:      boolean
  reservationId: string | null
  suggestion:    Suggestion
}

export default function CalendarPage() {
  const [week,    setWeek]    = useState<DayPrediction[]>([])
  const [loading, setLoading] = useState(true)
  const [isMock,  setIsMock]  = useState(false)
  const [saved,   setSaved]   = useState(0)

  useEffect(() => {
    fetch('/api/calendar/predictions')
      .then(r => r.json())
      .then(d => { setWeek(d.week ?? []); setIsMock(d.isMock ?? false) })
      .finally(() => setLoading(false))
  }, [])

  const handleReserve = async (date: string, suggestion: Suggestion) => {
    // Create a temporary outfit from suggestion, then reserve
    const outfitRes = await fetch('/api/outfits', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: `Auto — ${new Date(date + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}`,
        topItemId:    suggestion.top?.id    ?? null,
        bottomItemId: suggestion.bottom?.id ?? null,
        shoesItemId:  suggestion.shoes?.id  ?? null,
      }),
    })
    const outfitData = await outfitRes.json()

    if (outfitData.outfit?.id) {
      await fetch('/api/calendar/reserve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          outfitId:    outfitData.outfit.id,
          reservedFor: date,
          eventName:   week.find(d => d.date === date)?.eventName ?? null,
        }),
      })
    }
    setSaved(n => n + 1)
  }

  return (
    <div className="max-w-6xl mx-auto py-10 px-4 space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Outfit Calendar</h1>
          <p className="text-gray-500 text-sm mt-1">
            AI predicts your best outfit for each day — Innovation 6.
          </p>
        </div>
        {saved > 0 && (
          <div className="bg-teal-50 border border-teal-200 rounded-xl px-4 py-2 text-sm text-teal-800 font-medium shrink-0">
            ✅ {saved} outfit{saved > 1 ? 's' : ''} reserved
          </div>
        )}
      </div>

      {/* How it works */}
      <div className="grid sm:grid-cols-3 gap-3 text-sm">
        {[
          { icon: '🌤️', title: 'Weather-aware', desc: 'Matches your outfit to the forecast each morning.' },
          { icon: '📅', title: 'Event-linked',  desc: 'Detects meetings, dates, and occasions from your calendar.' },
          { icon: '🤖', title: 'AI-powered',    desc: 'Claude picks from your wardrobe — no repeats, always fresh.' },
        ].map(c => (
          <div key={c.title} className="bg-gray-50 rounded-2xl p-4">
            <p className="text-2xl mb-1">{c.icon}</p>
            <p className="font-bold text-xs mb-0.5">{c.title}</p>
            <p className="text-xs text-gray-500">{c.desc}</p>
          </div>
        ))}
      </div>

      {/* Week view */}
      {loading ? (
        <div className="grid grid-cols-7 gap-3">
          {[1,2,3,4,5,6,7].map(i => (
            <div key={i} className="h-56 bg-gray-100 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : (
        <WeekView week={week} onReserve={handleReserve} />
      )}

      {isMock && (
        <p className="text-center text-xs text-amber-500">
          ⚠️ Sample predictions — add items to your wardrobe for real AI suggestions
        </p>
      )}

      {/* Connect Google Calendar CTA */}
      <div className="bg-white border-2 border-dashed border-gray-300 rounded-2xl p-6 flex items-center justify-between">
        <div>
          <p className="font-bold">📅 Connect Google Calendar</p>
          <p className="text-sm text-gray-500 mt-0.5">
            Auto-detect events and get smarter predictions.
          </p>
        </div>
        <button className="bg-black text-white px-5 py-2 rounded-xl font-bold text-sm hover:opacity-90">
          Connect
        </button>
      </div>
    </div>
  )
}
