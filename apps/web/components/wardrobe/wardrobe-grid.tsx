'use client'
import { useState, useEffect, useCallback } from 'react'

interface WardrobeItem {
  id: string
  name: string | null
  category: string
  type: string | null
  color: string | null
  colorHex: string | null
  season: string
  photoUrl: string
  brand: string | null
  condition: string | null
}

interface WardrobeGridProps {
  initialItems?: WardrobeItem[]
}

const CATEGORY_EMOJI: Record<string, string> = {
  top: '👔', bottom: '👖', dress: '👗', jacket: '🧥',
  shoes: '👟', accessory: '💍', hairstyle: '💆', makeup: '💄',
}

const FILTERS = {
  category: ['All', 'top', 'bottom', 'shoes', 'jacket', 'accessory'],
  season:   ['All', 'summer', 'winter', 'spring', 'fall', 'all_season'],
}

export function WardrobeGrid({ initialItems = [] }: WardrobeGridProps) {
  const [items, setItems] = useState<WardrobeItem[]>(initialItems)
  const [activeCategory, setActiveCategory] = useState('All')
  const [activeSeason, setActiveSeason] = useState('All')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(false)

  const fetchItems = useCallback(async () => {
    setLoading(true)
    const params = new URLSearchParams()
    if (activeCategory !== 'All') params.set('category', activeCategory)
    if (activeSeason   !== 'All') params.set('season', activeSeason)
    if (search) params.set('search', search)

    try {
      const res = await fetch(`/api/wardrobe?${params}`)
      const data = await res.json()
      setItems(data.items ?? [])
    } finally {
      setLoading(false)
    }
  }, [activeCategory, activeSeason, search])

  useEffect(() => { void fetchItems() }, [fetchItems])

  const deleteItem = async (id: string) => {
    if (!confirm('Remove this item?')) return
    await fetch(`/api/wardrobe/${id}`, { method: 'DELETE' })
    setItems(prev => prev.filter(i => i.id !== id))
  }

  return (
    <div className="space-y-5">
      {/* Search */}
      <input
        value={search} onChange={e => setSearch(e.target.value)}
        placeholder="Search by name, brand, type..."
        className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-black"
      />

      {/* Category filter */}
      <div className="flex gap-2 flex-wrap">
        {FILTERS.category.map(f => (
          <button key={f} onClick={() => setActiveCategory(f)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-all ${
              activeCategory === f ? 'bg-black text-white border-black' : 'border-gray-300 hover:border-black'
            }`}>
            {f === 'All' ? 'All Items' : (CATEGORY_EMOJI[f] ?? '') + ' ' + f}
          </button>
        ))}
      </div>

      {/* Season filter */}
      <div className="flex gap-2 flex-wrap">
        {FILTERS.season.map(f => (
          <button key={f} onClick={() => setActiveSeason(f)}
            className={`px-3 py-1 rounded-full text-xs border transition-all ${
              activeSeason === f ? 'bg-black text-white border-black' : 'border-gray-200 hover:border-gray-400'
            }`}>
            {f === 'All' ? '🔄 All Seasons' : f}
          </button>
        ))}
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-48 bg-gray-100 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <div className="text-5xl mb-3">👗</div>
          <p className="font-medium">No items found</p>
          <p className="text-sm mt-1">Try different filters or add new clothes</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {items.map(item => (
            <div key={item.id}
              className="group border border-gray-100 rounded-2xl overflow-hidden hover:border-black hover:shadow-sm transition-all cursor-pointer">
              <div className="h-36 flex items-center justify-center text-5xl"
                style={{ backgroundColor: (item.colorHex ?? '#f5f5f5') + '30' }}>
                {CATEGORY_EMOJI[item.category] ?? '👗'}
              </div>
              <div className="p-3">
                <p className="font-semibold text-sm truncate">{item.name ?? item.type ?? item.category}</p>
                <p className="text-gray-400 text-xs capitalize">{item.season.replace('_', ' ')}</p>
                {item.brand && <p className="text-gray-400 text-xs">{item.brand}</p>}
              </div>
              <div className="px-3 pb-3 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                <button className="flex-1 text-xs py-1 border border-gray-300 rounded-lg hover:border-black">
                  ✨ Try On
                </button>
                <button onClick={() => deleteItem(item.id)}
                  className="text-xs py-1 px-2 border border-red-200 text-red-500 rounded-lg hover:bg-red-50">
                  🗑
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
