'use client'
import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'

interface Detection {
  category: string
  type: string
  color: string
  aiConfidence: number
}

export function ClothingUpload() {
  const [state, setState] = useState<'idle' | 'uploading' | 'review' | 'saving' | 'done'>('idle')
  const [detection, setDetection] = useState<Detection | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [season, setSeason] = useState('all_season')
  const inputRef = useRef<HTMLInputElement>(null)
  const router = useRouter()

  const handleFile = async (file: File) => {
    setPreview(URL.createObjectURL(file))
    setState('uploading')

    const formData = new FormData()
    formData.append('file', file)

    try {
      const res = await fetch('/api/upload/clothing', { method: 'POST', body: formData })
      const data = await res.json()
      setDetection(data.detection)
      setName(data.item.name)
      setState('review')
    } catch {
      setState('idle')
      alert('Upload failed — try again')
    }
  }

  const handleSave = async () => {
    setState('saving')
    await new Promise(r => setTimeout(r, 800))
    setState('done')
    setTimeout(() => router.push('/app/wardrobe'), 1000)
  }

  const SEASONS = [
    { value: 'summer', label: '☀️ Summer' },
    { value: 'winter', label: '❄️ Winter' },
    { value: 'spring', label: '🌸 Spring' },
    { value: 'fall',   label: '🍂 Fall' },
    { value: 'all_season', label: '🔄 All Season' },
  ]

  if (state === 'done') {
    return (
      <div className="text-center py-16">
        <div className="text-6xl mb-4">✅</div>
        <h2 className="text-2xl font-bold">Added to wardrobe!</h2>
        <p className="text-gray-500 mt-2">Redirecting...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Drop zone */}
      {state === 'idle' && (
        <label
          className="block border-2 border-dashed border-gray-300 rounded-2xl p-16 text-center cursor-pointer hover:border-black transition-colors"
          onDragOver={e => e.preventDefault()}
          onDrop={e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) handleFile(f) }}
        >
          <div className="text-5xl mb-3">👕</div>
          <p className="font-bold text-lg mb-1">Drop clothing photo here</p>
          <p className="text-gray-400 text-sm">or click to browse · JPG, PNG, WEBP</p>
          <input ref={inputRef} type="file" accept="image/*" className="hidden"
            onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f) }} />
        </label>
      )}

      {/* Processing */}
      {state === 'uploading' && (
        <div className="text-center py-12 space-y-3">
          <div className="text-5xl animate-bounce">🔍</div>
          <p className="font-bold">AI detecting your item...</p>
          <p className="text-gray-400 text-sm">YOLOv8 + color analysis</p>
        </div>
      )}

      {/* Review */}
      {state === 'review' && detection && (
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            {preview && <img src={preview} alt="clothing" className="w-full rounded-xl object-cover max-h-64" />}
          </div>
          <div className="space-y-4">
            <div>
              <p className="text-xs text-gray-400 mb-1">AI detected · {Math.round(detection.aiConfidence * 100)}% confidence</p>
              <div className="flex gap-2">
                <span className="bg-black text-white text-xs px-3 py-1 rounded-full capitalize">{detection.category}</span>
                <span className="border border-gray-300 text-xs px-3 py-1 rounded-full capitalize">{detection.type}</span>
                <span className="border border-gray-300 text-xs px-3 py-1 rounded-full capitalize">{detection.color}</span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold mb-1">Name</label>
              <input value={name} onChange={e => setName(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-black" />
            </div>

            <div>
              <label className="block text-sm font-bold mb-2">Season</label>
              <div className="grid grid-cols-3 gap-2">
                {SEASONS.map(s => (
                  <button key={s.value} onClick={() => setSeason(s.value)}
                    className={`py-1.5 px-2 rounded-lg border text-xs font-medium transition-all ${
                      season === s.value ? 'bg-black text-white border-black' : 'border-gray-200 hover:border-gray-400'
                    }`}>
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-3">
              <button onClick={handleSave}
                className="flex-1 bg-black text-white py-2.5 rounded-xl font-bold hover:opacity-90 text-sm">
                {'✅ Save to Wardrobe'}
              </button>
              <button onClick={() => { setState('idle'); setPreview(null); setDetection(null) }}
                className="px-4 py-2.5 border border-gray-300 rounded-xl text-sm hover:border-black">
                Retry
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
