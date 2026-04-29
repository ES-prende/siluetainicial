import Link from 'next/link'

export default function HomePage() {
  return (
    <div className="space-y-20">
      {/* Hero */}
      <section className="py-20 text-center">
        <h1 className="text-5xl md:text-7xl font-bold mb-6">
          Your Shape, Your Style
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-8">
          AI-powered virtual wardrobe with realistic try-on. Scan your body once, explore endless outfit combinations.
        </p>
        <div className="flex gap-4 justify-center">
          <Link
            href="/sign-up"
            className="bg-black text-white px-8 py-3 rounded-lg font-bold hover:opacity-90"
          >
            Get Started
          </Link>
          <Link
            href="#features"
            className="border-2 border-black px-8 py-3 rounded-lg font-bold hover:bg-gray-light"
          >
            Learn More
          </Link>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20">
        <h2 className="text-4xl font-bold text-center mb-12">Features</h2>
        <div className="grid md:grid-cols-3 gap-8">
          {[
            {
              icon: '📸',
              title: 'Body Scan',
              desc: 'Upload a photo, get your 3D avatar with exact measurements.',
            },
            {
              icon: '👕',
              title: 'Virtual Wardrobe',
              desc: 'Organize all your clothes, see them on your avatar.',
            },
            {
              icon: '✨',
              title: 'AI Stylist',
              desc: 'Get outfit recommendations based on mood, weather, occasion.',
            },
            {
              icon: '👗',
              title: 'Try-On',
              desc: 'See how clothes look on you before wearing them.',
            },
            {
              icon: '💫',
              title: 'Hairstyles & Makeup',
              desc: 'Complete your look with hairstyles and makeup combinations.',
            },
            {
              icon: '🎯',
              title: 'Smart Alerts',
              desc: 'Get notified about missing items and style suggestions.',
            },
          ].map((feature) => (
            <div key={feature.title} className="bg-gray-light rounded-lg p-6">
              <div className="text-4xl mb-3">{feature.icon}</div>
              <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
              <p className="text-gray-600">{feature.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-black text-white rounded-lg p-12 text-center">
        <h2 className="text-4xl font-bold mb-4">Ready to start?</h2>
        <p className="text-xl mb-8 opacity-90">
          Join the closed beta and revolutionize how you dress.
        </p>
        <Link
          href="/sign-up"
          className="bg-white text-black px-8 py-3 rounded-lg font-bold hover:opacity-90 inline-block"
        >
          Get Started for Free
        </Link>
      </section>
    </div>
  )
}
