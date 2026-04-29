// ─── Core types for the SILUETA Glasses SDK ───────────────────────────────

export interface SiluetaGlassesOptions {
  /** Your SILUETA API key */
  apiKey: string
  /** Override API base URL (default: https://api.silueta.app) */
  baseUrl?: string
  /** Enable verbose SDK logging */
  debug?: boolean
}

// ─── Avatar ───────────────────────────────────────────────────────────────

export interface AvatarMeasurements {
  height?:        number  // cm
  chest?:         number  // cm
  waist?:         number  // cm
  hips?:          number  // cm
  shoulderWidth?: number  // cm
  armLength?:     number  // cm
  inseam?:        number  // cm
}

export interface Avatar {
  userId:       string
  measurements: AvatarMeasurements
  meshUrl?:     string   // GLB/VRM mesh URL from body scan
  skinTone?:    string
  bodyShape?:   string
}

// ─── Clothing ─────────────────────────────────────────────────────────────

export type ClothingSlot = 'top' | 'bottom' | 'shoes' | 'accessory' | 'outerwear'

export interface ClothingItem {
  id:       string
  name:     string
  category: ClothingSlot
  color?:   string
  brand?:   string
  /** Mesh URL (GLB, VRM, or FBX) for 3D overlay */
  meshUrl?: string
  /** Fallback image if no 3D mesh available */
  imageUrl?: string
}

export interface OutfitPayload {
  top?:    ClothingItem
  bottom?: ClothingItem
  shoes?:  ClothingItem
  accessories?: ClothingItem[]
}

// ─── Try-On ───────────────────────────────────────────────────────────────

export interface FitResult {
  slot:   ClothingSlot
  status: 'perfect' | 'tight' | 'loose' | 'unavailable'
  note?:  string
}

export interface TryOnResult {
  outfitId:    string
  avatarId:    string
  fits:        FitResult[]
  renderUrl?:  string   // Pre-rendered image for low-power glasses
  glbSceneUrl?: string  // Full 3D scene for capable devices
}

// ─── Export formats ───────────────────────────────────────────────────────

export type ExportFormat = 'glb' | 'vrm' | 'fbx' | 'usdz'

export interface ExportOptions {
  format:       ExportFormat
  includeRig?:  boolean  // Include skeleton for animation
  lod?:         0 | 1 | 2  // Level of detail (0=high, 2=low for glasses)
  textureSize?: 512 | 1024 | 2048
}

export interface ExportResult {
  format:    ExportFormat
  url:       string
  sizeBytes: number
  lod:       number
}

// ─── Device ───────────────────────────────────────────────────────────────

export type DeviceProfile = 'meta-ray-ban' | 'snap-spectacles' | 'generic-ar' | 'web'

export interface DeviceCapabilities {
  profile:       DeviceProfile
  supports3D:    boolean
  supportsHaptics: boolean
  maxTexturePx:  number
  preferredFormat: ExportFormat
}

// ─── Events ───────────────────────────────────────────────────────────────

export type GlassesEventType =
  | 'outfit:loaded'
  | 'outfit:unloaded'
  | 'fit:report'
  | 'export:complete'
  | 'error'

export interface GlassesEvent<T = unknown> {
  type:      GlassesEventType
  payload:   T
  timestamp: number
}
