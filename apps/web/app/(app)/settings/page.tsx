'use client'
import { useState } from 'react'
import { NpsSurvey } from '@/components/nps/nps-survey'

export default function SettingsPage() {
  const [showNps,       setShowNps]       = useState(false)
  const [deleting,      setDeleting]      = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState('')
  const [deleteMsg,     setDeleteMsg]     = useState('')
  const [exporting,     setExporting]     = useState(false)

  const handleExport = async () => {
    setExporting(true)
    try {
      const res  = await fetch('/api/user/export')
      const blob = await res.blob()
      const url  = URL.createObjectURL(blob)
      const a    = document.createElement('a')
      a.href = url
      a.download = `silueta-data-${new Date().toISOString().split('T')[0]}.json`
      a.click()
      URL.revokeObjectURL(url)
    } finally {
      setExporting(false)
    }
  }

  const handleDelete = async () => {
    if (deleteConfirm !== 'DELETE_MY_ACCOUNT') return
    setDeleting(true)
    try {
      const res  = await fetch('/api/user/delete', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ confirm: 'DELETE_MY_ACCOUNT' }),
      })
      const data = await res.json()
      if (data.deleted) {
        setDeleteMsg('Data deleted. Redirecting…')
        setTimeout(() => { window.location.href = '/sign-in' }, 2000)
      }
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto py-10 px-4 space-y-10">
      <h1 className="text-3xl font-bold">Settings</h1>

      {/* Privacy & GDPR */}
      <section className="space-y-3">
        <h2 className="font-bold text-sm text-gray-500 uppercase tracking-wider">Privacy & GDPR</h2>
        <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden divide-y divide-gray-100">
          {[
            {
              icon: '📥',
              title: 'Export my data',
              desc: 'Download all data SILUETA holds about you (GDPR Art. 20).',
              cta: (
                <button onClick={handleExport} disabled={exporting}
                  className="bg-black text-white px-4 py-2 rounded-xl text-xs font-bold hover:opacity-90 disabled:opacity-40 shrink-0">
                  {exporting ? 'Preparing…' : 'Export JSON'}
                </button>
              ),
            },
            {
              icon: '🍪',
              title: 'Cookie preferences',
              desc: 'Reset cookie consent to show the preferences banner again.',
              cta: (
                <button onClick={() => { localStorage.removeItem('silueta_cookie_consent'); window.location.reload() }}
                  className="border border-gray-200 px-4 py-2 rounded-xl text-xs font-bold hover:border-black shrink-0">
                  Reset
                </button>
              ),
            },
            {
              icon: '📄',
              title: 'Privacy Policy',
              desc: 'How we collect, store, and protect your data. EU-hosted, GDPR & CCPA compliant.',
              cta: (
                <a href="/privacy" target="_blank"
                  className="border border-gray-200 px-4 py-2 rounded-xl text-xs font-bold hover:border-black shrink-0">
                  View →
                </a>
              ),
            },
            {
              icon: '📋',
              title: 'Terms of Service',
              desc: 'The rules for using SILUETA.',
              cta: (
                <a href="/terms" target="_blank"
                  className="border border-gray-200 px-4 py-2 rounded-xl text-xs font-bold hover:border-black shrink-0">
                  View →
                </a>
              ),
            },
          ].map(item => (
            <div key={item.title} className="flex items-center gap-4 px-5 py-4">
              <span className="text-xl shrink-0">{item.icon}</span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold">{item.title}</p>
                <p className="text-xs text-gray-400 mt-0.5">{item.desc}</p>
              </div>
              {item.cta}
            </div>
          ))}
        </div>
      </section>

      {/* NPS Feedback */}
      <section className="space-y-3">
        <h2 className="font-bold text-sm text-gray-500 uppercase tracking-wider">Feedback</h2>
        {showNps ? (
          <NpsSurvey onDismiss={() => setShowNps(false)} />
        ) : (
          <button onClick={() => setShowNps(true)}
            className="w-full bg-white border border-gray-200 rounded-2xl px-5 py-4 text-left hover:border-black transition-all">
            <p className="font-semibold text-sm">📊 Rate SILUETA (NPS)</p>
            <p className="text-xs text-gray-400 mt-0.5">
              How likely are you to recommend us? Takes 30 seconds.
            </p>
          </button>
        )}
      </section>

      {/* Danger zone */}
      <section className="space-y-3">
        <h2 className="font-bold text-sm text-red-400 uppercase tracking-wider">Danger Zone</h2>
        <div className="bg-white border-2 border-red-200 rounded-2xl p-5 space-y-4">
          <div>
            <p className="font-semibold text-sm">🗑️ Delete my account</p>
            <p className="text-xs text-gray-500 mt-0.5">
              Permanently removes all your data — wardrobe, scans, outfits, everything. Irreversible.
            </p>
          </div>
          <input
            value={deleteConfirm}
            onChange={e => setDeleteConfirm(e.target.value)}
            placeholder='Type "DELETE_MY_ACCOUNT" to confirm'
            className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-red-400"
          />
          <button
            onClick={handleDelete}
            disabled={deleteConfirm !== 'DELETE_MY_ACCOUNT' || deleting}
            className="w-full bg-red-500 text-white py-2.5 rounded-xl font-bold text-sm hover:bg-red-600 disabled:opacity-30 transition-all">
            {deleting ? 'Deleting…' : 'Delete all my data'}
          </button>
          {deleteMsg && <p className="text-sm text-red-500 text-center">{deleteMsg}</p>}
        </div>
      </section>
    </div>
  )
}
