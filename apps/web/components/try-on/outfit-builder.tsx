'use client'
import { useState, useEffect } from 'react'
import { AvatarViewer, SelectedItems, FitReport } from './avatar-viewer'

interface WardrobeItem {
  id: string
  name: string
  category: string
  color: string
  imageUrl?: string | null
}

export interface OutfitSelection {
  topItemId:    string | null
  bottomItemId: string | null
  shoesItemId:  string | null
}

interface OutfitBuilderProps {
  initialItems?: WardrobeItem[]
  onSave?: (name: string, selection: OutfitSelection) => Promise<void>
}

const HAIRSTYLES = [
  { id: 'bun',      label: '🩱 Low Bun' },
  { id: 'waves',    label: '🌊 Waves' },
  { id: 'straight', label: '📏 Straight' },
  { id: 'curly',    label: '🌀 Curly' },
  { id: 'braids',   label: '🪢 Braids' },
]

const LIGHTING = [
  { id: 'studio',  label: '💡 Studio' },
  { id: 'natural', label: '☀️ Natural' },
  { id: 'fashion', label: '✨ Fashion' },
] as const

export function OutfitBuilder({ initialItems = [], onSave }: OutfitBuilderProps) {
  const [wardrobe, setWardrobe]   = useState<WardrobeItem[]>(initialItems)
  const [loading, setLoading]     = useState(initialItems.length === 0)
  const [selected, setSelected]   = useState<SelectedItems>({
    top: null, bottom: null, shoes: null, hairstyle: 'bun',
  })
  const [lighting, setLighting]   = useState<'studio' | 'natural' | 'fashion'>('studio')
  const [fitReport, setFitReport] = useState<FitReport | null>(null)
  const [outfitName, setOutfitName] = useState('')
  const [saving, setSaving]       = useState(false)
  const [saved, setSaved]         = useState(false)

  useEffect(() => {
    if (initialItems.length > 0) { setWardrobe(initialItems); setLoading(false); return }
    fetch('/api/wardrobe?limit=100')
      .then(r => r.json())
      .then(d => { setWardrobe(d.items ?? []); setLoading(false) })
      .catch(() => setLoading(false))
  }, [initialItems])

  const tops    = wardrobe.filter(i => i.category === 'top')
  const bottoms = wardrobe.filter(i => i.category === 'bottom')
  const shoes   = wardrobe.filter(i => i.category === 'shoes')

  const hasItems = selected.top || selected.bottom || selected.shoes

  const handleSave = async () => {
    if (!outfitName.trim()) return
    setSaving(true)
    try {
      await onSave?.(outfitName, {
        topItemId:    selected.top,
        bottomItemId: selected.bottom,
        shoesItemId:  selected.shoes,
      })
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } finally {
      setSaving(false)
    }
  }

  const FIT_COLOR: Record<string, string> = {
    perfect: 'text-teal-600',
    tight:   'text-red-500',
    loose:   'text-amber-500',
  }

  return (
    <div className="grid md:grid-cols-5 gap-6">
      {/* ── Avatar Viewer ── */}
      <div className="md:col-span-2 space-y-4">
        <div className="bg-gray-50 rounded-2xl overflow-hidden" style={{ height: 420 }}>
          <AvatarViewer
            selectedItems={selected}
            lighting={lighting}
            onFitReport={setFitReport}
          />
        </div>

        {/* Fit Report */}
        {fitReport && (
          <div className="bg-white border border-gray-200 rounded-xl p-3 text-xs space-y-1">
            <p className="font-bold text-gray-500 mb-1">Fit Report</p>
            {(['top', 'bottom', 'shoes'] as const).map(slot => (
              fitReport[slot] && (
                <div key={slot} className="flex justify-between">
                  <span className="capitalize text-gray-500">{slot}</span>
                  <span className={`font-semibold capitalize ${FIT_COLOR[fitReport[slot]!] ?? ''}`}>
                    {fitReport[slot]}
                  </span>
                </div>
              )
            ))}
          </div>
        )}

        {/* Lighting */}
        <div>
          <p className="text-xs font-bold text-gray-500 mb-2">Lighting</p>
          <div className="flex gap-2">
            {LIGHTING.map(l => (
              <button key={l.id} onClick={() => setLighting(l.id)}
                className={`flex-1 py-1.5 text-xs rounded-lg border transition-all ${
                  lighting === l.id ? 'bg-black text-white border-black' : 'border-gray-200 hover:border-gray-400'
                }`}>
                {l.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Selectors ── */}
      <div className="md:col-span-3 space-y-5">
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-24 bg-gray-100 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : (
          <>
            {/* Tops */}
            <ItemSection
              label="Tops"
              items={tops}
              selectedId={selected.top}
              onSelect={id => setSelected(s => ({ ...s, top: s.top === id ? null : id }))}
            />

            {/* Bottoms */}
            <ItemSection
              label="Bottoms"
              items={bottoms}
              selectedId={selected.bottom}
              onSelect={id => setSelected(s => ({ ...s, bottom: s.bottom === id ? null : id }))}
            />

            {/* Shoes */}
            <ItemSection
              label="Shoes"
              items={shoes}
              selectedId={selected.shoes}
              onSelect={id => setSelected(s => ({ ...s, shoes: s.shoes === id ? null : id }))}
            />

            {/* Hairstyle */}
            <div>
              <p className="font-bold mb-2 text-sm">Hairstyle</p>
              <div className="flex flex-wrap gap-2">
                {HAIRSTYLES.map(h => (
                  <button key={h.id}
                    onClick={() => setSelected(s => ({ ...s, hairstyle: h.id }))}
                    className={`py-1.5 px-3 rounded-xl border text-xs transition-all ${
                      selected.hairstyle === h.id
                        ? 'bg-black text-white border-black'
                        : 'border-gray-200 hover:border-gray-400'
                    }`}>
                    {h.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Save Outfit */}
            <div className="pt-2 space-y-2">
              <input
                value={outfitName}
                onChange={e => setOutfitName(e.target.value)}
                placeholder="Name this outfit (e.g. Monday Office Look)"
                className="w-full border border-gray-300 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-black"
              />
              <div className="flex gap-3">
                <button
                  onClick={handleSave}
                  disabled={saving || !outfitName.trim() || !hasItems}
                  className="flex-1 bg-black text-white py-2.5 rounded-xl font-bold hover:opacity-90 text-sm disabled:opacity-40">
                  {saved ? '✅ Saved!' : saving ? 'Saving...' : '💾 Save Outfit'}
                </button>
                <a href="/app/recommendations"
                  className="flex-1 border-2 border-black py-2.5 rounded-xl font-bold text-center text-sm hover:bg-gray-50">
                  ✨ AI Suggestions
                </a>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

// ── Sub-component ──
function ItemSection({
  label, items, selectedId, onSelect,
}: {
  label: string
  items: WardrobeItem[]
  selectedId: string | null
  onSelect: (id: string) => void
}) {
  if (items.length === 0) {
    return (
      <div>
        <p className="font-bold text-sm mb-2">{label}</p>
        <p className="text-xs text-gray-400 italic">
          No {label.toLowerCase()} in wardrobe —{' '}
          <a href="/app/wardrobe/upload" className="underline">add some</a>
        </p>
      </div>
    )
  }

  return (
    <div>
      <p className="font-bold text-sm mb-2">{label}</p>
      <div className="flex gap-3 overflow-x-auto pb-1">
        {items.map(item => (
          <button key={item.id} onClick={() => onSelect(item.id)}
            className={`shrink-0 w-20 p-2 rounded-xl border-2 text-center transition-all ${
              selectedId === item.id
                ? 'border-black bg-black text-white'
                : 'border-gray-200 hover:border-gray-400'
            }`}>
            <div className="w-8 h-8 rounded-full mx-auto mb-1"
              style={{ backgroundColor: colorForItem(item.color) }} />
            <div className="text-[10px] leading-tight truncate">{item.name}</div>
          </button>
        ))}
      </div>
    </div>
  )
}

function colorForItem(color: string): string {
  const map: Record<string, string> = {
    black: '#1a1a1a', white: '#f5f5f5', grey: '#9ca3af', gray: '#9ca3af',
    red: '#ef4444', blue: '#3b82f6', green: '#22c55e', yellow: '#eab308',
    purple: '#a855f7', pink: '#ec4899', orange: '#f97316', brown: '#92400e',
    navy: '#1e3a5f', beige: '#d4b896', cream: '#fffdd0',
  }
  return map[color.toLowerCase()] ?? '#d1d5db'
}
