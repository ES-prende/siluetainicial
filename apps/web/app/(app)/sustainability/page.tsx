'use client'
import { useEffect, useState } from 'react'
import { EcoCard } from '@/components/sustainability/eco-card'

interface EcoSummary {
  totalItems:       number
  totalCo2Kg:       string
  totalWaterL:      number
  avgSourceScore:   number
  recyclableCount:  number
  circularListings: number
}

interface EcoItem {
  id:       string
  name:     string | null
  category: string
  color:    string
  score: {
    co2KgEstimate:       string | number | null
    waterLitersEstimate: string | number | null
    materialType:        string | null
    recyclable:          boolean
    sourceScore:         number | null
  }
  listed: boolean
}

export default function SustainabilityPage() {
  const [summary,  setSummary]  = useState<EcoSummary | null>(null)
  const [items,    setItems]    = useState<EcoItem[]>([])
  const [loading,  setLoading]  = useState(true)
  const [filter,   setFilter]   = useState<'all' | 'low' | 'high'>('all')

  useEffect(() => {
    fetch('/api/sustainability')
      .then(r => r.json())
      .then(d => { setSummary(d.summary); setItems(d.items ?? []) })
      .finally(() => setLoading(false))
  }, [])

  const handleList = async (itemId: string, type: string) => {
    await fetch('/api/circular', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ wardrobeItemId: itemId, listingType: type }),
    })
    setItems(prev => prev.map(i => i.id === itemId ? { ...i, listed: true } : i))
  }

  const filtered = items.filter(i => {
    const s = i.score.sourceScore ?? 0
    if (filter === 'low')  return s < 70
    if (filter === 'high') return s >= 80
    return true
  })

  const scoreColor = (s: number) => s >= 80 ? '#0d9488' : s >= 60 ? '#f59e0b' : '#ef4444'

  return (
    <div className="max-w-5xl mx-auto py-10 px-4 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Sustainability</h1>
        <p className="text-gray-500 text-sm mt-1">
          Eco footprint of your wardrobe + circular fashion — Innovation 5.
        </p>
      </div>

      {/* Summary KPI cards */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {[1,2,3,4,5,6].map(i => <div key={i} className="h-24 bg-gray-100 rounded-2xl animate-pulse" />)}
        </div>
      ) : summary && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          <KpiCard label="Wardrobe items"  value={String(summary.totalItems)}    icon="👗" />
          <KpiCard label="Total CO₂"       value={`${summary.totalCo2Kg} kg`}    icon="☁️"
            note="equivalent emissions" />
          <KpiCard label="Water footprint" value={`${(summary.totalWaterL / 1000).toFixed(1)}k L`} icon="💧"
            note="total litres" />
          <KpiCard label="Avg eco score"   value={`${summary.avgSourceScore}/100`} icon="🌿"
            accent={scoreColor(summary.avgSourceScore)} />
          <KpiCard label="Recyclable"      value={`${summary.recyclableCount} items`} icon="♻️" />
          <KpiCard label="Circular listed" value={`${summary.circularListings} listed`} icon="🔄"
            note="donate · sell · swap" />
        </div>
      )}

      {/* Planet meter */}
      {summary && (
        <div className="bg-white border border-gray-200 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold">Planet Score</h2>
            <span className="text-2xl font-bold" style={{ color: scoreColor(summary.avgSourceScore) }}>
              {summary.avgSourceScore}/100
            </span>
          </div>
          <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
            <div className="h-full rounded-full transition-all"
              style={{
                width: `${summary.avgSourceScore}%`,
                background: `linear-gradient(to right, #ef4444, #f59e0b, #0d9488)`,
              }} />
          </div>
          <div className="flex justify-between text-xs text-gray-400 mt-1">
            <span>High impact</span>
            <span>Eco-friendly</span>
          </div>
        </div>
      )}

      {/* Item grid */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold">Item Breakdown</h2>
          <div className="flex gap-2 text-xs">
            {([['all', 'All'], ['high', '🌿 High score'], ['low', '⚠️ Low score']] as const).map(([v, l]) => (
              <button key={v} onClick={() => setFilter(v)}
                className={`px-3 py-1.5 rounded-full border transition-all ${
                  filter === v ? 'bg-black text-white border-black' : 'border-gray-200 hover:border-black'
                }`}>
                {l}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1,2,3,4,5,6].map(i => <div key={i} className="h-48 bg-gray-100 rounded-2xl animate-pulse" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <p className="text-4xl mb-3">🌿</p>
            <p className="font-bold">No items match this filter</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map(item => (
              <EcoCard key={item.id} item={item} onList={handleList} />
            ))}
          </div>
        )}
      </div>

      {/* Circular tips */}
      <div className="bg-black rounded-2xl p-6 space-y-3">
        <h2 className="text-white font-bold text-lg">🔄 Circular Fashion Tips</h2>
        <div className="grid sm:grid-cols-3 gap-4 text-sm text-gray-300">
          <div>
            <p className="font-bold text-white mb-1">Donate</p>
            <p>Items worn 5+ times can be donated to local charities or textile banks.</p>
          </div>
          <div>
            <p className="font-bold text-white mb-1">Sell</p>
            <p>High-quality items can be resold on Vinted, Depop, or local swap meets.</p>
          </div>
          <div>
            <p className="font-bold text-white mb-1">Swap</p>
            <p>Refresh your wardrobe without spending — swap with friends or community.</p>
          </div>
        </div>
      </div>
    </div>
  )
}

function KpiCard({
  label, value, icon, note, accent,
}: {
  label: string
  value: string
  icon:  string
  note?: string
  accent?: string
}) {
  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-4">
      <p className="text-2xl mb-1">{icon}</p>
      <p className="text-xs text-gray-400">{label}</p>
      <p className="text-xl font-bold" style={accent ? { color: accent } : {}}>
        {value}
      </p>
      {note && <p className="text-[10px] text-gray-400 mt-0.5">{note}</p>}
    </div>
  )
}
