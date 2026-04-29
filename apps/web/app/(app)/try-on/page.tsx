'use client'
import { useState } from 'react'

const ITEMS = {
  tops: [
    { id: 't1', name: 'Black Blazer', emoji: '🧥' },
    { id: 't2', name: 'White Shirt', emoji: '👔' },
  ],
  bottoms: [
    { id: 'b1', name: 'Grey Trousers', emoji: '👖' },
    { id: 'b2', name: 'Black Jeans', emoji: '👖' },
  ],
  shoes: [
    { id: 's1', name: 'Black Heels', emoji: '👠' },
    { id: 's2', name: 'White Sneakers', emoji: '👟' },
  ],
}

export default function TryOnPage() {
  const [selected, setSelected] = useState({ top: 't1', bottom: 'b1', shoes: 's1' })
  const [hairstyle, setHairstyle] = useState('bun')
  const [saved, setSaved] = useState(false)

  return (
    <div className="max-w-5xl mx-auto py-10 px-4">
      <h1 className="text-3xl font-bold mb-8">Try-On Studio</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Avatar Viewer */}
        <div className="md:col-span-1 bg-gray-50 rounded-2xl p-6 flex flex-col items-center justify-center min-h-96">
          <div className="text-8xl mb-4">🧍</div>
          <div className="text-center space-y-1 text-sm">
            <p>{ITEMS.tops.find(i => i.id === selected.top)?.emoji} {ITEMS.tops.find(i => i.id === selected.top)?.name}</p>
            <p>{ITEMS.bottoms.find(i => i.id === selected.bottom)?.emoji} {ITEMS.bottoms.find(i => i.id === selected.bottom)?.name}</p>
            <p>{ITEMS.shoes.find(i => i.id === selected.shoes)?.emoji} {ITEMS.shoes.find(i => i.id === selected.shoes)?.name}</p>
            <p>💆 Hairstyle: {hairstyle}</p>
          </div>
          <p className="text-xs text-gray-400 mt-4 text-center">
            3D avatar renders with Three.js in production
          </p>
        </div>

        {/* Selectors */}
        <div className="md:col-span-2 space-y-5">
          {(['tops', 'bottoms', 'shoes'] as const).map(cat => (
            <div key={cat}>
              <h3 className="font-bold capitalize mb-2">{cat}</h3>
              <div className="flex gap-3">
                {ITEMS[cat].map(item => (
                  <button key={item.id}
                    onClick={() => setSelected(s => ({ ...s, [cat.slice(0, -1)]: item.id }))}
                    className={`flex-1 p-3 rounded-xl border-2 text-center transition-all ${
                      selected[cat.slice(0, -1) as keyof typeof selected] === item.id
                        ? 'border-black bg-black text-white'
                        : 'border-gray-200 hover:border-gray-400'
                    }`}>
                    <div className="text-2xl">{item.emoji}</div>
                    <div className="text-xs mt-1">{item.name}</div>
                  </button>
                ))}
              </div>
            </div>
          ))}

          {/* Hairstyle */}
          <div>
            <h3 className="font-bold mb-2">Hairstyle</h3>
            <div className="flex gap-3">
              {[{ id: 'bun', label: '🩱 Low Bun' }, { id: 'waves', label: '🌊 Waves' }, { id: 'straight', label: '📏 Straight' }].map(h => (
                <button key={h.id}
                  onClick={() => setHairstyle(h.id)}
                  className={`flex-1 p-2 rounded-xl border-2 text-sm transition-all ${
                    hairstyle === h.id ? 'border-black bg-black text-white' : 'border-gray-200 hover:border-gray-400'
                  }`}>
                  {h.label}
                </button>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button
              onClick={() => setSaved(true)}
              className="flex-1 bg-black text-white py-3 rounded-xl font-bold hover:opacity-90">
              {saved ? '✅ Saved!' : '💾 Save Outfit'}
            </button>
            <a href="/app/recommendations"
              className="flex-1 border-2 border-black py-3 rounded-xl font-bold text-center hover:bg-gray-50">
              ✨ Get AI Suggestions
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
