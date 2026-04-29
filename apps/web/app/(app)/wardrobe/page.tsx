export default function WardrobePage() {
  const mockItems = [
    { id: '1', name: 'Black Blazer', category: 'top', season: 'all_season', color: '#1a1a1a', emoji: '🧥' },
    { id: '2', name: 'White Linen Shirt', category: 'top', season: 'summer', color: '#f5f5f5', emoji: '👔' },
    { id: '3', name: 'Grey Trousers', category: 'bottom', season: 'all_season', color: '#808080', emoji: '👖' },
    { id: '4', name: 'Black Jeans', category: 'bottom', season: 'all_season', color: '#1a1a1a', emoji: '👖' },
    { id: '5', name: 'White Sneakers', category: 'shoes', season: 'summer', color: '#ffffff', emoji: '👟' },
    { id: '6', name: 'Black Heels', category: 'shoes', season: 'all_season', color: '#1a1a1a', emoji: '👠' },
  ]

  return (
    <div className="max-w-4xl mx-auto py-10 px-4">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">My Wardrobe</h1>
          <p className="text-gray-500">{mockItems.length} items · 3 categories</p>
        </div>
        <a href="/app/onboarding/clothing-upload"
          className="bg-black text-white px-4 py-2 rounded-lg font-bold hover:opacity-90 text-sm">
          + Add Item
        </a>
      </div>

      {/* Filters */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {['All', 'Tops', 'Bottoms', 'Shoes', 'Summer', 'Winter'].map(f => (
          <button key={f}
            className="px-4 py-1.5 border border-gray-300 rounded-full text-sm hover:border-black transition-colors">
            {f}
          </button>
        ))}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {mockItems.map(item => (
          <div key={item.id} className="border border-gray-200 rounded-xl p-4 hover:border-black transition-colors cursor-pointer">
            <div className="h-32 rounded-lg mb-3 flex items-center justify-center text-5xl"
              style={{ backgroundColor: item.color + '20' }}>
              {item.emoji}
            </div>
            <p className="font-bold text-sm">{item.name}</p>
            <p className="text-gray-400 text-xs capitalize">{item.category} · {item.season.replace('_', ' ')}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
