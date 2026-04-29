import type { Avatar, OutfitPayload, ExportOptions, ExportResult } from '../types'

/**
 * USDZ exporter — Apple AR Quick Look format for iOS/visionOS.
 * USDZ is required for native ARKit integration on iPhone and Apple Vision Pro.
 */
export async function exportUSDZ(
  avatar: Avatar,
  outfit: OutfitPayload,
  options: ExportOptions,
  apiUrl: string,
  _apiKey: string,
): Promise<ExportResult> {
  const lod = options.lod ?? 1

  // MOCK: production calls Apple Reality Composer SDK via Python worker
  const mockUrl = `${apiUrl}/static/exports/mock-avatar-lod${lod}.usdz`

  return {
    format:    'usdz',
    url:       mockUrl,
    sizeBytes: lod === 0 ? 5_000_000 : lod === 1 ? 1_600_000 : 380_000,
    lod,
  }
}
