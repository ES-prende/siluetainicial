import { ClothingUpload } from '@/components/wardrobe/clothing-upload'
import Link from 'next/link'

export default function ClothingUploadPage() {
  return (
    <div className="max-w-2xl mx-auto py-16 px-4">
      <div className="mb-8">
        <p className="text-sm text-gray-400 mb-1">Step 2 of 3</p>
        <h1 className="text-3xl font-bold mb-2">Upload Your Clothing</h1>
        <p className="text-gray-500">
          Take a photo of each garment. Our AI will detect the type, color and category automatically.
        </p>
      </div>

      <ClothingUpload />

      <div className="mt-8 flex justify-between items-center text-sm text-gray-400">
        <Link href="/app/onboarding/body-scan" className="hover:text-black">← Back</Link>
        <Link href="/app/wardrobe" className="hover:text-black">Skip → View Wardrobe</Link>
      </div>
    </div>
  )
}
