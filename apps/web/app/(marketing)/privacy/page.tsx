export const metadata = { title: 'Privacy Policy — SILUETA' }

export default function PrivacyPage() {
  return (
    <div className="max-w-3xl mx-auto py-16 px-4 prose prose-sm">
      <h1 className="text-3xl font-bold mb-2">Privacy Policy</h1>
      <p className="text-gray-500 text-sm mb-10">Last updated: April 2026 · GDPR &amp; CCPA compliant</p>

      {[
        {
          title: '1. Who we are',
          body: 'SILUETA ("we", "us") is a virtual wardrobe and AI styling platform. Our data controller is located in the European Union. Contact: privacy@silueta.app',
        },
        {
          title: '2. Data we collect',
          body: `We collect:
• Account data: name, email (via Clerk authentication)
• Body measurements: derived from photos you upload for body scanning
• Wardrobe data: clothing photos, AI-detected metadata
• Usage data: outfit history, AI recommendation interactions
• Technical data: IP address, device type, browser (session only)`,
        },
        {
          title: '3. How we use your data',
          body: `• Provide virtual try-on and AI styling services
• Improve AI models (anonymised, aggregated only)
• Send transactional emails (price alerts, invite notifications)
• Marketing communications (with your explicit consent)`,
        },
        {
          title: '4. Legal basis (GDPR)',
          body: `• Contract performance — to provide the SILUETA service
• Legitimate interests — fraud prevention, security
• Consent — marketing emails, optional analytics cookies`,
        },
        {
          title: '5. Data storage & transfers',
          body: 'All data is stored in the EU (Supabase EU — AWS eu-west-1, Dublin, Ireland). We do not transfer data outside the EEA without adequate safeguards. Body scan images are stored encrypted in AWS S3 eu-west-1.',
        },
        {
          title: '6. Data retention',
          body: 'Account data is retained while your account is active. Body measurements and wardrobe data are deleted within 30 days of account deletion. Anonymised analytics are retained for 24 months.',
        },
        {
          title: '7. Your rights (GDPR/CCPA)',
          body: `You have the right to:
• Access — download all your data at Settings → Export Data
• Rectification — edit your data in Settings
• Erasure — delete your account at Settings → Delete Account
• Portability — JSON export available at any time
• Object — opt out of marketing at any time
• Lodge a complaint — with your local data protection authority`,
        },
        {
          title: '8. Cookies',
          body: 'We use strictly necessary cookies (authentication), optional analytics cookies, and optional marketing cookies. You can manage your preferences via the cookie banner or at Settings.',
        },
        {
          title: '9. Third parties',
          body: `• Clerk — authentication (SOC 2 Type II certified)
• AWS S3 eu-west-1 — file storage
• Supabase EU — database
• Vercel — web hosting (EU region)
• Anthropic — AI recommendations (data not retained by Anthropic)`,
        },
        {
          title: '10. Children',
          body: 'SILUETA is not directed at children under 16. We do not knowingly collect data from minors.',
        },
        {
          title: '11. Changes',
          body: 'We will notify you by email 30 days before material changes to this policy.',
        },
        {
          title: '12. Contact',
          body: 'privacy@silueta.app · DPO contact: dpo@silueta.app',
        },
      ].map(s => (
        <section key={s.title} className="mb-8">
          <h2 className="text-lg font-bold mb-2">{s.title}</h2>
          <p className="text-gray-700 text-sm whitespace-pre-line leading-relaxed">{s.body}</p>
        </section>
      ))}
    </div>
  )
}
