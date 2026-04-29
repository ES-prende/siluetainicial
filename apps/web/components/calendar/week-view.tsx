'use client'
import { useState } from 'react'

interface Suggestion {
  top:    { id: string; name: string; color: string } | null
  bottom: { id: string; name: string; color: string } | null
  shoes:  { id: string; name: string; color: string } | null
  reason: string
}

interface DayPrediction {
  date:         string
  dayName:      string
  weather:      string
  eventName:    string | null
  reserved:     boolean
  reservationId: string | null
  suggestion:   Suggestion
}

interface WeekViewProps {
  week: DayPrediction[]
  onReserve?: (date: string, suggestion: Suggestion) => Promise<void>
}

const WEATHER_ICON: Record<string, string> = {
  sunny: '☀️', cloudy: '☁️', rainy: '🌧️', windy: '💨', hot: '🔥', cold: '❄️',
}

function colorDot(color: string) {
  const map: Record<string, string> = {
    black: '#1a1a1a', white: '#f5f5f5', grey: '#9ca3af', gray: '#9ca3af',
    red: '#ef4444', blue: '#3b82f6', green: '#22c55e', yellow: '#eab308',
    navy: '#1e3a5f', beige: '#d4b896', brown: '#92400e', cream: '#fffdd0',
  }
  return map[color?.toLowerCase()] ?? '#d1d5db'
}

export function WeekView({ week, onReserve }: WeekViewProps) {
  const [reserving, setReserving] = useState<string | null>(null)
  const [reserved,  setReserved]  = useState<Set<string>>(
    new Set(week.filter(d => d.reserved).map(d => d.date))
  )

  const handleReserve = async (day: DayPrediction) => {
    setReserving(day.date)
    try {
      await onReserve?.(day.date, day.suggestion)
      setReserved(prev => new Set([...prev, day.date]))
    } finally {
      setReserving(null)
    }
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-3">
      {week.map(day => {
        const isReserved = reserved.has(day.date)
        const isToday    = day.date === new Date().toISOString().split('T')[0]

        return (
          <div key={day.date}
            className={`rounded-2xl border-2 p-3 flex flex-col gap-2 transition-all ${
              isToday
                ? 'border-black bg-black text-white'
                : isReserved
                  ? 'border-teal-400 bg-teal-50'
                  : 'border-gray-200 bg-white hover:border-gray-400'
            }`}>

            {/* Day header */}
            <div>
              <p className={`text-xs font-bold ${isToday ? 'text-gray-300' : 'text-gray-400'}`}>
                {day.dayName.slice(0, 3).toUpperCase()}
              </p>
              <p className={`text-lg font-bold leading-none ${isToday ? 'text-white' : ''}`}>
                {new Date(day.date + 'T12:00:00').getDate()}
              </p>
            </div>

            {/* Weather + event */}
            <div className="flex items-center gap-1">
              <span className="text-base">{WEATHER_ICON[day.weather] ?? '🌡️'}</span>
              {day.eventName && (
                <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full truncate ${
                  isToday ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-600'
                }`}>
                  {day.eventName}
                </span>
              )}
            </div>

            {/* Outfit suggestion */}
            <div className="flex-1 space-y-1">
              {[day.suggestion.top, day.suggestion.bottom, day.suggestion.shoes].map((item, i) =>
                item ? (
                  <div key={i} className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: colorDot(item.color) }} />
                    <span className={`text-[10px] truncate ${isToday ? 'text-gray-200' : 'text-gray-600'}`}>
                      {item.name}
                    </span>
                  </div>
                ) : null
              )}
            </div>

            {/* Reason */}
            <p className={`text-[9px] italic leading-tight ${isToday ? 'text-gray-400' : 'text-gray-400'}`}>
              {day.suggestion.reason}
            </p>

            {/* Reserve button */}
            <button
              onClick={() => handleReserve(day)}
              disabled={isReserved || reserving === day.date}
              className={`w-full text-[10px] font-bold py-1.5 rounded-lg transition-all ${
                isReserved
                  ? 'bg-teal-500 text-white cursor-default'
                  : isToday
                    ? 'bg-white text-black hover:opacity-90'
                    : 'border border-gray-200 hover:border-black hover:bg-black hover:text-white'
              }`}>
              {isReserved ? '✓ Reserved' : reserving === day.date ? '...' : 'Reserve'}
            </button>
          </div>
        )
      })}
    </div>
  )
}
