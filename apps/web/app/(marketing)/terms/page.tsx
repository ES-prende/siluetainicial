export const metadata = { title: 'Terms of Service — SILUETA' }

export default function TermsPage() {
  return (
    <div className="max-w-3xl mx-auto py-16 px-4">
      <h1 className="text-3xl font-bold mb-2">Terms of Service</h1>
      <p className="text-gray-500 text-sm mb-10">Last updated: April 2026</p>

      {[
        { title: '1. Acceptance', body: 'By using SILUETA you agree to these Terms. If you do not agree, do not use the service.' },
        { title: '2. Description', body: 'SILUETA provides AI-powered virtual wardrobe, body scanning, try-on, and styling services. The service is provided "as is" during the closed beta period.' },
        { title: '3. Beta programme', body: 'The service is in closed beta. Features may change, and we may experience downtime. Beta users get free access in exchange for feedback.' },
        { title: '4. Your content', body: 'You retain ownership of photos and data you upload. By uploading, you grant SILUETA a licence to process your data to provide the service. We do not sell your personal data.' },
        { title: '5. Acceptable use', body: 'You must not use SILUETA to upload illegal content, attempt to reverse-engineer the service, or abuse the AI systems. Violations will result in account termination.' },
        { title: '6. Intellectual property', body: 'SILUETA, its AI models, and the virtual try-on technology are owned by SILUETA. The @silueta/glasses-sdk is released under the MIT licence.' },
        { title: '7. Limitation of liability', body: 'To the fullest extent permitted by law, SILUETA is not liable for indirect, incidental, or consequential damages arising from use of the service.' },
        { title: '8. Governing law', body: 'These Terms are governed by the laws of Spain. Disputes will be resolved in the courts of Madrid, Spain.' },
        { title: '9. Changes', body: 'We may update these Terms with 30 days notice. Continued use after the effective date constitutes acceptance.' },
        { title: '10. Contact', body: 'legal@silueta.app' },
      ].map(s => (
        <section key={s.title} className="mb-6">
          <h2 className="font-bold mb-1">{s.title}</h2>
          <p className="text-gray-700 text-sm leading-relaxed">{s.body}</p>
        </section>
      ))}
    </div>
  )
}
