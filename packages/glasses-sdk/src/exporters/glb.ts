import type { Avatar, OutfitPayload, ExportOptions, ExportResult } from '../types'

/**
 * GLB exporter — packages avatar + outfit into a single binary glTF scene.
 * In production: calls the SILUETA render API which uses Three.js GLTFExporter.
 * In mock mode: returns a placeholder URL.
 */
export async function exportGLB(
  avatar: Avatar,
  outfit: OutfitPayload,
  options: ExportOptions,
  apiUrl: string,
  apiKey: string,
): Promise<ExportResult> {
  const lod = options.lod ?? 1

  // Build mesh manifest — server assembles the scene
  const manifest = {
    avatarMeshUrl: avatar.meshUrl,
    measurements:  avatar.measurements,
    items: [
      outfit.top,
      outfit.bottom,
      outfit.shoes,
      ...(outfit.accessories ?? []),
    ].filter(Boolean).map(i => ({
      id:      i!.id,
      slot:    i!.category,
      meshUrl: i!.meshUrl,
      color:   i!.color,
    })),
    lod,
    textureSize: options.textureSize ?? 1024,
  }

  // MOCK: return deterministic URL
  // PRODUCCIÓN: POST to /api/export/glb and return presigned S3 URL
  const mockUrl =
    `${apiUrl}/static/exports/mock-scene-lod${lod}.glb`

  return {
    format:    'glb',
    url:       mockUrl,
    sizeBytes: lod === 0 ? 4_200_000 : lod === 1 ? 1_800_000 : 320_000,
    lod,
  }
}
