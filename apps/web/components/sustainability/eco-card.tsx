'use client'
import { useState } from 'react'

interface EcoScore {
  co2KgEstimate:       string | number | null
  waterLitersEstimate: string | number | null
  materialType:        string | null
  recyclable:          boolean
  sourceScore:         number | null
}

interface EcoItem {
  id:       string
  name:     string | null
  category: string
  color:    string
  score:    EcoScore
  listed:   boolean
}

interface EcoCardProps {
  item: EcoItem
  onList?: (id: string, type: string) => Promise<void>
}

const MATERIAL_ICON: Record<string, string> = {
  cotton: '🌿', polyester: '🧪', wool: '🐑', linen: '🌾', recycled: '♻️',
}

export function EcoCard({ item, onList }: EcoCardProps) {
  const [listing, setListing] = useState(false)
  const [listed, setListed]   = useState(item.listed)

  const score = item.score.sourceScore ?? 0
  const bar   = Math.min(score, 100)

  const barColor =
    score >= 80 ? '#0d9488' :
    score >= 60 ? '#f59e0b' :
    '#ef4444'

  const handleList = async (type: string) => {
    setListing(true)
    try {
      await onList?.(item.id, type)
      setListed(true)
    } finally {
      setListing(false)
    }
  }

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-4 hover:shadow-sm transition-shadow">
      <div className="flex items-start justify-between gap-2 mb-3">
        <div>
          <p className="font-semibold text-sm">{item.name ?? 'Unnamed item'}</p>
          <p className="text-xs text-gray-400 capitalize">{item.category} · {item.color}</p>
        </div>
        <div className="flex gap-1 shrink-0">
          {item.score.recyclable && (
            <span className="bg-teal-50 text-teal-700 text-[10px] px-2 py-0.5 rounded-full font-bold">
              ♻️ Recyclable
            </span>
          )}
          {listed && (
            <span className="bg-purple-50 text-purple-700 text-[10px] px-2 py-0.5 rounded-full font-bold">
              Listed
            </span>
          )}
        </div>
      </div>

      {/* Eco score bar */}
      <div className="mb-3">
        <div className="flex justify-between text-[10px] text-gray-400 mb-1">
          <span>Eco Score</span>
          <span className="font-bold" style={{ color: barColor }}>{score}/100</span>
        </div>
        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
          <div className="h-full rounded-full transition-all"
            style={{ width: `${bar}%`, backgroundColor: barColor }} />
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-2 text-center mb-3">
        <div className="bg-gray-50 rounded-lg p-2">
          <p className="text-[10px] text-gray-400">CO₂</p>
          <p className="text-xs font-bold">{item.score.co2KgEstimate ?? '—'} kg</p>
        </div>
        <div className="bg-gray-50 rounded-lg p-2">
          <p className="text-[10px] text-gray-400">Water</p>
          <p className="text-xs font-bold">{item.score.waterLitersEstimate ?? '—'} L</p>
        </div>
        <div className="bg-gray-50 rounded-lg p-2">
          <p className="text-[10px] text-gray-400">Material</p>
          <p className="text-xs font-bold">
            {item.score.materialType
              ? `${MATERIAL_ICON[item.score.materialType] ?? '🏷️'} ${item.score.materialType}`
              : '—'}
          </p>
        </div>
      </div>

      {/* Circular fashion CTA */}
      {!listed && (
        <div className="flex gap-1.5">
          {(['donate', 'sell', 'swap'] as const).map(type => (
            <button key={type} onClick={() => handleList(type)}
              disabled={listing}
              className="flex-1 text-[10px] font-bold py-1.5 rounded-lg border border-gray-200 hover:border-black capitalize transition-all disabled:opacity-40">
              {listing ? '...' : type}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
