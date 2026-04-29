import type { Avatar, OutfitPayload, ExportOptions, ExportResult } from '../types'

/**
 * VRM exporter — VRM 1.0 format for metaverse / social AR platforms.
 * VRM adds humanoid bone mapping, spring bones, and material extensions
 * on top of glTF — ideal for VRChat, cluster.mu, Meta Horizon Worlds.
 */
export async function exportVRM(
  avatar: Avatar,
  outfit: OutfitPayload,
  options: ExportOptions,
  apiUrl: string,
  _apiKey: string,
): Promise<ExportResult> {
  const lod = options.lod ?? 1

  // MOCK: In production → POST to SILUETA render API which runs
  // @pixiv/three-vrm on the server with avatar + clothing meshes
  const mockUrl = `${apiUrl}/static/exports/mock-avatar-lod${lod}.vrm`

  return {
    format:    'vrm',
    url:       mockUrl,
    sizeBytes: lod === 0 ? 6_400_000 : lod === 1 ? 2_100_000 : 480_000,
    lod,
  }
}
