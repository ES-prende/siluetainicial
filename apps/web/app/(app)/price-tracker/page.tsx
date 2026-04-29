'use client'
import { useEffect, useState } from 'react'
import { PriceCard } from '@/components/shopping/price-card'

interface PriceItem {
  id:           string
  productName:  string
  productUrl:   string
  retailer:     string | null
  userSize:     string | null
  targetPrice:  number | null
  currentPrice: number | null
  priceDropped: boolean
  savingsAmount: string | null
  lastCheckedAt: string | null
}

const RETAILERS = ['Zara', 'H&M', 'Mango', 'Asos', 'Uniqlo', 'Nike', 'Adidas', 'Other']

export default function PriceTrackerPage() {
  const [watchlist, setWatchlist] = useState<PriceItem[]>([])
  const [loading,   setLoading]   = useState(true)
  const [adding,    setAdding]    = useState(false)
  const [showForm,  setShowForm]  = useState(false)

  // Form state
  const [form, setForm] = useState({
    productName: '', productUrl: '', targetPrice: '',
    userSize: '', retailer: '',
  })

  useEffect(() => {
    fetch('/api/shopping/watch')
      .then(r => r.json())
      .then(d => setWatchlist(d.watchlist ?? []))
      .finally(() => setLoading(false))
  }, [])

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.productName || !form.productUrl) return
    setAdding(true)
    try {
      const res = await fetch('/api/shopping/watch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productName: form.productName,
          productUrl:  form.productUrl,
          targetPrice: form.targetPrice ? parseFloat(form.targetPrice) : undefined,
          userSize:    form.userSize    || undefined,
          retailer:    form.retailer   || undefined,
        }),
      })
      const data = await res.json()
      if (data.item) {
        setWatchlist(prev => [data.item, ...prev])
        setForm({ productName: '', productUrl: '', targetPrice: '', userSize: '', retailer: '' })
        setShowForm(false)
      }
    } finally {
      setAdding(false)
    }
  }

  const handleRemove = async (id: string) => {
    await fetch('/api/shopping/watch', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    })
    setWatchlist(prev => prev.filter(i => i.id !== id))
  }

  const droppedCount = watchlist.filter(i => i.priceDropped).length

  return (
    <div className="max-w-3xl mx-auto py-10 px-4 space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Price Tracker</h1>
          <p className="text-gray-500 text-sm mt-1">
            Watch items — we alert you when the price drops — Innovation 8.
          </p>
        </div>
        <button onClick={() => setShowForm(v => !v)}
          className="bg-black text-white px-4 py-2 rounded-xl text-sm font-bold hover:opacity-90 shrink-0">
          {showForm ? '✕ Cancel' : '+ Track Item'}
        </button>
      </div>

      {/* Price drop banner */}
      {droppedCount > 0 && (
        <div className="bg-teal-50 border-2 border-teal-300 rounded-2xl px-5 py-4 flex items-center gap-3">
          <span className="text-2xl">🔔</span>
          <div>
            <p className="font-bold text-teal-800">
              {droppedCount} item{droppedCount > 1 ? 's' : ''} dropped to target price!
            </p>
            <p className="text-sm text-teal-600">Check the cards below to grab the deals.</p>
          </div>
        </div>
      )}

      {/* Add form */}
      {showForm && (
        <form onSubmit={handleAdd}
          className="bg-white border-2 border-black rounded-2xl p-6 space-y-4">
          <h2 className="font-bold text-lg">Track a new item</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold mb-1">Product name *</label>
              <input value={form.productName} onChange={e => setForm(f => ({ ...f, productName: e.target.value }))}
                placeholder="Black slim trousers" required
                className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-black" />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Product URL *</label>
              <input value={form.productUrl} onChange={e => setForm(f => ({ ...f, productUrl: e.target.value }))}
                placeholder="https://zara.com/..." required type="url"
                className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-black" />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Target price (€)</label>
              <input value={form.targetPrice} onChange={e => setForm(f => ({ ...f, targetPrice: e.target.value }))}
                placeholder="49.99" type="number" step="0.01" min="0"
                className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-black" />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Your size</label>
              <input value={form.userSize} onChange={e => setForm(f => ({ ...f, userSize: e.target.value }))}
                placeholder="M / 38 / 10"
                className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-black" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold mb-1">Retailer</label>
              <div className="flex flex-wrap gap-2">
                {RETAILERS.map(r => (
                  <button key={r} type="button" onClick={() => setForm(f => ({ ...f, retailer: r }))}
                    className={`px-3 py-1 rounded-full text-xs border transition-all ${
                      form.retailer === r ? 'bg-black text-white border-black' : 'border-gray-200 hover:border-black'
                    }`}>
                    {r}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <button type="submit" disabled={adding}
            className="w-full bg-black text-white py-3 rounded-xl font-bold hover:opacity-90 disabled:opacity-40 text-sm">
            {adding ? 'Adding…' : '🔔 Start tracking'}
          </button>
        </form>
      )}

      {/* Stats row */}
      {watchlist.length > 0 && (
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Watching',     value: watchlist.length         },
            { label: 'Price drops',  value: droppedCount             },
            { label: 'Avg savings',  value: droppedCount > 0 ? `€${
              (watchlist
                .filter(i => i.savingsAmount)
                .reduce((s, i) => s + parseFloat(i.savingsAmount ?? '0'), 0) / droppedCount
              ).toFixed(0)}` : '—'
            },
          ].map(s => (
            <div key={s.label} className="bg-white border border-gray-200 rounded-2xl p-4 text-center">
              <p className="text-2xl font-bold">{s.value}</p>
              <p className="text-xs text-gray-400 mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Watchlist */}
      {loading ? (
        <div className="space-y-4">
          {[1,2,3].map(i => <div key={i} className="h-32 bg-gray-100 rounded-2xl animate-pulse" />)}
        </div>
      ) : watchlist.length === 0 ? (
        <div className="text-center py-16 space-y-3">
          <p className="text-5xl">🏷️</p>
          <p className="font-bold text-lg">No items tracked yet</p>
          <p className="text-gray-500 text-sm">Add your first item to get price drop alerts.</p>
          <button onClick={() => setShowForm(true)}
            className="bg-black text-white px-5 py-2 rounded-xl font-bold text-sm hover:opacity-90">
            + Track first item
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Drops first */}
          {[...watchlist].sort((a, b) => (b.priceDropped ? 1 : 0) - (a.priceDropped ? 1 : 0))
            .map(item => (
              <PriceCard key={item.id} item={item} onRemove={handleRemove} />
            ))}
        </div>
      )}
    </div>
  )
}
