import { ClothingUpload } from '@/components/wardrobe/clothing-upload'

export default function WardrobeUploadPage() {
  return (
    <div className="max-w-2xl mx-auto py-10 px-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Add Clothing Item</h1>
        <p className="text-gray-500 text-sm mt-1">
          Upload a photo — AI detects category, type, and color automatically.
        </p>
      </div>
      <ClothingUpload />
    </div>
  )
}
