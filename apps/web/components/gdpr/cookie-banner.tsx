'use client'
import { useState, useEffect } from 'react'

const STORAGE_KEY = 'silueta_cookie_consent'

export function CookieBanner() {
  const [visible, setVisible] = useState(false)
  const [details, setDetails] = useState(false)

  useEffect(() => {
    const consent = localStorage.getItem(STORAGE_KEY)
    if (!consent) setVisible(true)
  }, [])

  const accept = (all: boolean) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      necessary:   true,
      analytics:   all,
      marketing:   all,
      acceptedAt:  new Date().toISOString(),
    }))
    setVisible(false)
  }

  if (!visible) return null

  return (
    <div className="fixed bottom-0 inset-x-0 z-50 p-4 sm:p-6">
      <div className="max-w-2xl mx-auto bg-white border-2 border-black rounded-2xl shadow-2xl p-5 space-y-4">
        <div className="flex items-start gap-3">
          <span className="text-2xl shrink-0">🍪</span>
          <div className="flex-1">
            <p className="font-bold mb-1">Cookie & Privacy preferences</p>
            <p className="text-sm text-gray-600">
              SILUETA uses cookies to keep you signed in and improve your experience.
              We are GDPR & CCPA compliant — your data is hosted in the EU.
              {' '}<a href="/privacy" className="underline">Privacy Policy</a>
            </p>
          </div>
        </div>

        {details && (
          <div className="bg-gray-50 rounded-xl p-4 text-xs space-y-2">
            {[
              { name: 'Necessary',  desc: 'Authentication, security, session state.', locked: true },
              { name: 'Analytics',  desc: 'Anonymous usage stats to improve the product.', locked: false },
              { name: 'Marketing',  desc: 'Personalised recommendations & emails.', locked: false },
            ].map(c => (
              <div key={c.name} className="flex items-start gap-2">
                <span className={`mt-0.5 font-bold ${c.locked ? 'text-teal-600' : 'text-gray-400'}`}>
                  {c.locked ? '✓' : '○'}
                </span>
                <div>
                  <span className="font-bold">{c.name}</span>
                  {c.locked && <span className="text-gray-400 ml-1">(required)</span>}
                  <p className="text-gray-500">{c.desc}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          <button onClick={() => accept(true)}
            className="flex-1 bg-black text-white py-2.5 rounded-xl font-bold text-sm hover:opacity-90">
            Accept all
          </button>
          <button onClick={() => accept(false)}
            className="flex-1 border-2 border-gray-300 py-2.5 rounded-xl font-bold text-sm hover:border-black">
            Necessary only
          </button>
          <button onClick={() => setDetails(v => !v)}
            className="text-sm text-gray-400 hover:text-black px-3 underline">
            {details ? 'Hide details' : 'Details'}
          </button>
        </div>
      </div>
    </div>
  )
}
