'use client'
import { useState } from 'react'

interface Scan {
  id: string
  scanDate: string | Date
  chest:   number | null
  waist:   number | null
  hips:    number | null
  height:  number | null
  delta:   { chest: number | null; waist: number | null; hips: number | null } | null
  confidenceScore: number
}

interface MeasurementChartProps {
  timeline: Scan[]
  isMock?: boolean
}

const METRICS = [
  { key: 'chest' as const, label: 'Chest', color: '#0d9488' },
  { key: 'waist' as const, label: 'Waist', color: '#6366f1' },
  { key: 'hips'  as const, label: 'Hips',  color: '#f59e0b' },
]

export function MeasurementChart({ timeline, isMock }: MeasurementChartProps) {
  const [active, setActive] = useState<'chest' | 'waist' | 'hips'>('waist')

  if (timeline.length === 0) {
    return (
      <div className="text-center py-16 text-gray-400">
        <div className="text-5xl mb-3">📏</div>
        <p className="font-bold">No scans yet</p>
        <p className="text-sm">Do your first body scan to start tracking evolution.</p>
      </div>
    )
  }

  const values = timeline.map(s => s[active] ?? 0).filter(v => v > 0)
  const min    = Math.floor(Math.min(...values) - 3)
  const max    = Math.ceil(Math.max(...values)  + 3)
  const range  = max - min || 1

  const W = 600
  const H = 180
  const PAD_L = 40
  const PAD_R = 20
  const PAD_T = 16
  const PAD_B = 32
  const chartW = W - PAD_L - PAD_R
  const chartH = H - PAD_T - PAD_B

  const points = timeline.map((s, i) => {
    const x = PAD_L + (i / Math.max(timeline.length - 1, 1)) * chartW
    const y = PAD_T + chartH - ((( s[active] ?? min) - min) / range) * chartH
    return { x, y, scan: s }
  })

  const first = points[0]
  const last  = points[points.length - 1]
  if (!first || !last) return null

  const polyline = points.map(p => `${p.x},${p.y}`).join(' ')
  const area = `M${first.x},${PAD_T + chartH} ` +
    points.map(p => `L${p.x},${p.y}`).join(' ') +
    ` L${last.x},${PAD_T + chartH} Z`

  const metricColor = METRICS.find(m => m.key === active)?.color ?? '#0d9488'

  return (
    <div className="space-y-4">
      {/* Metric tabs */}
      <div className="flex gap-2">
        {METRICS.map(m => (
          <button key={m.key} onClick={() => setActive(m.key)}
            className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all border-2 ${
              active === m.key ? 'text-white border-transparent' : 'border-gray-200 text-gray-500 hover:border-gray-400'
            }`}
            style={active === m.key ? { backgroundColor: m.color, borderColor: m.color } : {}}>
            {m.label}
          </button>
        ))}
      </div>

      {/* SVG Chart */}
      <div className="overflow-x-auto">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ minWidth: 320 }}>
          {/* Grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map(t => {
            const y = PAD_T + t * chartH
            const val = Math.round(max - t * range)
            return (
              <g key={t}>
                <line x1={PAD_L} y1={y} x2={W - PAD_R} y2={y}
                  stroke="#e5e7eb" strokeWidth="1" strokeDasharray="4,4" />
                <text x={PAD_L - 6} y={y + 4} textAnchor="end" fontSize="9" fill="#9ca3af">
                  {val}
                </text>
              </g>
            )
          })}

          {/* Area fill */}
          <path d={area} fill={metricColor} fillOpacity="0.08" />

          {/* Line */}
          <polyline points={polyline} fill="none" stroke={metricColor} strokeWidth="2.5"
            strokeLinecap="round" strokeLinejoin="round" />

          {/* Points + labels */}
          {points.map((p, i) => (
            <g key={i}>
              <circle cx={p.x} cy={p.y} r="5" fill={metricColor} stroke="white" strokeWidth="2" />
              <text x={p.x} y={PAD_T + chartH + 18} textAnchor="middle" fontSize="9" fill="#6b7280">
                {new Date(p.scan.scanDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </text>
              {/* Value tooltip on last scan */}
              {i === points.length - 1 && last && (
                <text x={p.x + 8} y={p.y - 8} fontSize="10" fill={metricColor} fontWeight="bold">
                  {p.scan[active]}cm
                </text>
              )}
            </g>
          ))}
        </svg>
      </div>

      {isMock && (
        <p className="text-xs text-center text-amber-500">
          ⚠️ Sample data — scan your body to see real measurements
        </p>
      )}
    </div>
  )
}
