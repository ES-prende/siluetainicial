'use client'
import { useState } from 'react'

export default function BodyScanPage() {
  const [step, setStep] = useState<'upload' | 'processing' | 'done'>('upload')
  const [file, setFile] = useState<File | null>(null)

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (!f) return
    setFile(f)
    setStep('processing')

    // MOCK: simulate API call
    await new Promise((r) => setTimeout(r, 2000))
    setStep('done')
  }

  return (
    <div className="max-w-xl mx-auto py-16 px-4">
      <h1 className="text-3xl font-bold mb-2">Body Scan</h1>
      <p className="text-gray-600 mb-8">
        Upload a full-body photo to generate your 3D avatar with precise measurements.
      </p>

      {step === 'upload' && (
        <label className="block border-2 border-dashed border-gray-400 rounded-xl p-12 text-center cursor-pointer hover:border-black transition-colors">
          <div className="text-5xl mb-4">📸</div>
          <p className="font-bold text-lg mb-1">Upload full-body photo</p>
          <p className="text-gray-500 text-sm">Stand straight, arms slightly apart, plain background</p>
          <input type="file" accept="image/*" className="hidden" onChange={handleUpload} />
        </label>
      )}

      {step === 'processing' && (
        <div className="text-center py-12">
          <div className="text-5xl mb-4 animate-pulse">🔄</div>
          <p className="font-bold text-lg">Generating your avatar...</p>
          <p className="text-gray-500 text-sm mt-2">MediaPipe + SMPL body model — takes ~5 seconds</p>
        </div>
      )}

      {step === 'done' && (
        <div className="text-center py-12 space-y-4">
          <div className="text-6xl">🧍</div>
          <h2 className="text-2xl font-bold">Avatar created!</h2>
          <div className="bg-gray-50 rounded-lg p-4 text-left text-sm space-y-1">
            <p>📏 Height: <strong>170 cm</strong></p>
            <p>👚 Chest: <strong>90 cm</strong></p>
            <p>⚖️  Waist: <strong>75 cm</strong></p>
            <p>🦋 Hips: <strong>95 cm</strong></p>
            <p>✅ Confidence: <strong>87%</strong></p>
          </div>
          <a
            href="/app/onboarding/clothing-upload"
            className="block bg-black text-white py-3 rounded-lg font-bold hover:opacity-90"
          >
            Next: Upload Clothing →
          </a>
        </div>
      )}
    </div>
  )
}
