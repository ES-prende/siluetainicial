'use client'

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

interface PriceCardProps {
  item:     PriceItem
  onRemove: (id: string) => void
}

export function PriceCard({ item, onRemove }: PriceCardProps) {
  const diff = item.currentPrice != null && item.targetPrice != null
    ? ((item.currentPrice - item.targetPrice) / item.targetPrice * 100).toFixed(0)
    : null

  return (
    <div className={`bg-white border-2 rounded-2xl p-4 transition-all ${
      item.priceDropped ? 'border-teal-400 bg-teal-50/30' : 'border-gray-200 hover:border-gray-400'
    }`}>
      {/* Header */}
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-2">
            {item.priceDropped && (
              <span className="bg-teal-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full animate-pulse">
                🔔 Price dropped!
              </span>
            )}
          </div>
          <a href={item.productUrl} target="_blank" rel="noopener noreferrer"
            className="font-bold text-sm hover:underline line-clamp-2 mt-1">
            {item.productName}
          </a>
          {item.retailer && (
            <p className="text-xs text-gray-400 mt-0.5">{item.retailer}</p>
          )}
        </div>
        <button onClick={() => onRemove(item.id)}
          className="text-gray-300 hover:text-red-400 transition-colors text-lg shrink-0">
          ×
        </button>
      </div>

      {/* Prices */}
      <div className="flex items-end gap-4 mb-3">
        <div>
          <p className="text-[10px] text-gray-400 mb-0.5">Current price</p>
          <p className={`text-xl font-bold ${item.priceDropped ? 'text-teal-600' : ''}`}>
            {item.currentPrice != null ? `€${item.currentPrice}` : '—'}
          </p>
        </div>
        {item.targetPrice != null && (
          <div>
            <p className="text-[10px] text-gray-400 mb-0.5">Target price</p>
            <p className="text-sm font-medium text-gray-500">€{item.targetPrice}</p>
          </div>
        )}
        {diff != null && (
          <div className="ml-auto text-right">
            <p className="text-[10px] text-gray-400 mb-0.5">vs target</p>
            <p className={`text-sm font-bold ${Number(diff) <= 0 ? 'text-teal-600' : 'text-amber-500'}`}>
              {Number(diff) > 0 ? '+' : ''}{diff}%
            </p>
          </div>
        )}
      </div>

      {/* Savings banner */}
      {item.priceDropped && item.savingsAmount && (
        <div className="bg-teal-100 text-teal-800 text-xs font-bold rounded-xl px-3 py-2 mb-3">
          🎉 Saving €{item.savingsAmount} vs target — grab it before it goes up!
        </div>
      )}

      {/* Meta */}
      <div className="flex items-center justify-between text-[10px] text-gray-400">
        {item.userSize && <span>Size: <strong>{item.userSize}</strong></span>}
        {item.lastCheckedAt && (
          <span>
            Last checked: {new Date(item.lastCheckedAt).toLocaleDateString('en-US', {
              month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
            })}
          </span>
        )}
      </div>
    </div>
  )
}
