'use client'
import { useEffect, useState } from 'react'
import { MeasurementChart } from '@/components/body/measurement-chart'

interface Scan {
  id: string
  scanDate: string
  height:        number | null
  chest:         number | null
  waist:         number | null
  hips:          number | null
  shoulderWidth: number | null
  armLength:     number | null
  inseam:        number | null
  confidenceScore: number
  delta: { chest: number | null; waist: number | null; hips: number | null } | null
}

function DeltaBadge({ value }: { value: number | null }) {
  if (value == null || value === 0) return <span className="text-gray-400 text-xs">—</span>
  const up = value > 0
  return (
    <span className={`text-xs font-bold ${up ? 'text-red-500' : 'text-teal-600'}`}>
      {up ? '▲' : '▼'} {Math.abs(value).toFixed(1)} cm
    </span>
  )
}

export default function BodyTimelinePage() {
  const [timeline, setTimeline] = useState<Scan[]>([])
  const [isMock,   setIsMock]   = useState(false)
  const [loading,  setLoading]  = useState(true)

  useEffect(() => {
    fetch('/api/body-timeline')
      .then(r => r.json())
      .then(d => {
        setTimeline(d.timeline ?? [])
        setIsMock(d.isMock ?? false)
      })
      .finally(() => setLoading(false))
  }, [])

  const latest = timeline[timeline.length - 1]
  const first  = timeline[0]

  const totalDelta = latest && first
    ? {
        chest: latest.chest && first.chest ? latest.chest - first.chest : null,
        waist: latest.waist && first.waist ? latest.waist - first.waist : null,
        hips:  latest.hips  && first.hips  ? latest.hips  - first.hips  : null,
      }
    : null

  return (
    <div className="max-w-4xl mx-auto py-10 px-4 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Body Timeline</h1>
        <p className="text-gray-500 text-sm mt-1">
          Track how your measurements evolve over time — Innovation 3.
        </p>
      </div>

      {/* Summary cards */}
      {latest && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Height',  value: latest.height,        unit: 'cm', key: null },
            { label: 'Chest',   value: latest.chest,         unit: 'cm', key: 'chest' as const },
            { label: 'Waist',   value: latest.waist,         unit: 'cm', key: 'waist' as const },
            { label: 'Hips',    value: latest.hips,          unit: 'cm', key: 'hips'  as const },
          ].map(stat => (
            <div key={stat.label} className="bg-white border border-gray-200 rounded-2xl p-4">
              <p className="text-xs text-gray-400 mb-1">{stat.label}</p>
              <p className="text-2xl font-bold">
                {stat.value ?? '—'}
                <span className="text-sm font-normal text-gray-400 ml-1">{stat.unit}</span>
              </p>
              {stat.key && totalDelta && (
                <div className="mt-1">
                  <DeltaBadge value={totalDelta[stat.key]} />
                  {totalDelta[stat.key] != null && (
                    <span className="text-[10px] text-gray-400 ml-1">since first scan</span>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Chart */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6">
        <h2 className="font-bold mb-4">Measurement Evolution</h2>
        {loading ? (
          <div className="h-48 bg-gray-100 rounded-xl animate-pulse" />
        ) : (
          <MeasurementChart timeline={timeline} isMock={isMock} />
        )}
      </div>

      {/* Scan history table */}
      {timeline.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-100">
            <h2 className="font-bold">Scan History</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  {['Date', 'Chest', 'Waist', 'Hips', 'Shoulder', 'Confidence'].map(h => (
                    <th key={h} className="px-4 py-2 text-left text-xs font-bold text-gray-500">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[...timeline].reverse().map((s, i) => (
                  <tr key={s.id} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                    <td className="px-4 py-2.5 text-xs text-gray-500">
                      {new Date(s.scanDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                    <td className="px-4 py-2.5 font-medium">{s.chest ?? '—'}</td>
                    <td className="px-4 py-2.5 font-medium">{s.waist ?? '—'}</td>
                    <td className="px-4 py-2.5 font-medium">{s.hips ?? '—'}</td>
                    <td className="px-4 py-2.5 font-medium">{s.shoulderWidth ?? '—'}</td>
                    <td className="px-4 py-2.5">
                      <span className={`text-xs font-bold ${
                        s.confidenceScore >= 0.9 ? 'text-teal-600' : 'text-amber-500'
                      }`}>
                        {Math.round(s.confidenceScore * 100)}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CTA — scan now */}
      <div className="bg-black rounded-2xl p-6 flex items-center justify-between">
        <div>
          <p className="text-white font-bold">Ready for a new scan?</p>
          <p className="text-gray-400 text-sm">Keep your measurements up to date.</p>
        </div>
        <a href="/app/onboarding/body-scan"
          className="bg-white text-black px-5 py-2 rounded-xl font-bold text-sm hover:opacity-90">
          📸 Scan Now
        </a>
      </div>
    </div>
  )
}
