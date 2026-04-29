import type {
  SiluetaGlassesOptions,
  Avatar,
  OutfitPayload,
  TryOnResult,
  FitResult,
  ClothingSlot,
  ExportOptions,
  ExportResult,
  DeviceCapabilities,
  DeviceProfile,
  GlassesEvent,
  GlassesEventType,
} from './types'
import { exportGLB }  from './exporters/glb'
import { exportVRM }  from './exporters/vrm'
import { exportUSDZ } from './exporters/usdz'

type EventHandler<T = unknown> = (event: GlassesEvent<T>) => void

/** Device capability profiles — sorted by rendering power */
const DEVICE_PROFILES: Record<DeviceProfile, DeviceCapabilities> = {
  'meta-ray-ban': {
    profile: 'meta-ray-ban', supports3D: false, supportsHaptics: false,
    maxTexturePx: 0, preferredFormat: 'glb',
  },
  'snap-spectacles': {
    profile: 'snap-spectacles', supports3D: true, supportsHaptics: false,
    maxTexturePx: 512, preferredFormat: 'glb',
  },
  'generic-ar': {
    profile: 'generic-ar', supports3D: true, supportsHaptics: true,
    maxTexturePx: 1024, preferredFormat: 'glb',
  },
  'web': {
    profile: 'web', supports3D: true, supportsHaptics: false,
    maxTexturePx: 2048, preferredFormat: 'glb',
  },
}

/**
 * SiluetaGlassesSDK — device-agnostic virtual try-on for smart glasses + AR.
 *
 * @example
 * ```ts
 * import { SiluetaGlassesSDK } from '@silueta/glasses-sdk'
 *
 * const sdk = new SiluetaGlassesSDK({ apiKey: 'sk_live_...' })
 * await sdk.loadAvatar(userId)
 * await sdk.tryOn({ top: shirt, bottom: trousers, shoes: sneakers })
 * const glb = await sdk.export({ format: 'glb', lod: 2 })
 * ```
 */
export class SiluetaGlassesSDK {
  private readonly apiKey:  string
  private readonly baseUrl: string
  private readonly debug:   boolean

  private avatar:  Avatar | null = null
  private outfit:  OutfitPayload = {}
  private device:  DeviceCapabilities = DEVICE_PROFILES['web']
  private handlers: Map<GlassesEventType, EventHandler[]> = new Map()

  constructor(options: SiluetaGlassesOptions) {
    this.apiKey  = options.apiKey
    this.baseUrl = options.baseUrl ?? 'https://api.silueta.app'
    this.debug   = options.debug   ?? false
  }

  // ─── Device ──────────────────────────────────────────────────────────────

  /** Tell the SDK which glasses/device is rendering */
  setDevice(profile: DeviceProfile): this {
    this.device = DEVICE_PROFILES[profile]
    this.log(`Device set: ${profile}`)
    return this
  }

  getDeviceCapabilities(): DeviceCapabilities {
    return this.device
  }

  // ─── Avatar ──────────────────────────────────────────────────────────────

  /** Load avatar from SILUETA API by userId */
  async loadAvatar(userId: string): Promise<Avatar> {
    this.log(`Loading avatar for user ${userId}`)

    // MOCK: In production → GET /api/avatar/:userId with apiKey auth
    const mockAvatar: Avatar = {
      userId,
      measurements: { height: 170, chest: 90, waist: 74, hips: 94, shoulderWidth: 42 },
      meshUrl: `${this.baseUrl}/static/avatars/${userId}.glb`,
    }

    this.avatar = mockAvatar
    return mockAvatar
  }

  /** Set avatar directly (for clients that already have the data) */
  setAvatar(avatar: Avatar): this {
    this.avatar = avatar
    return this
  }

  // ─── Try-On ──────────────────────────────────────────────────────────────

  /** Load outfit onto avatar and compute fit */
  async tryOn(outfit: OutfitPayload): Promise<TryOnResult> {
    if (!this.avatar) throw new Error('Call loadAvatar() first')

    this.outfit = outfit
    this.log(`Trying on outfit: ${JSON.stringify(Object.keys(outfit))}`)

    // Compute mock fit report based on measurements
    const fits: FitResult[] = []
    const m = this.avatar.measurements

    const slots: ClothingSlot[] = ['top', 'bottom', 'shoes']
    slots.forEach(slot => {
      const item = outfit[slot as keyof OutfitPayload]
      if (!item || Array.isArray(item)) return
      // Simplified fit logic — production uses ML regression on measurements
      const chestOk = !m.chest || (m.chest >= 82 && m.chest <= 102)
      fits.push({
        slot,
        status: chestOk ? 'perfect' : m.chest && m.chest > 102 ? 'tight' : 'loose',
      })
    })

    const result: TryOnResult = {
      outfitId:    `outfit_${Date.now()}`,
      avatarId:    this.avatar.userId,
      fits,
      renderUrl:   `${this.baseUrl}/static/renders/preview_${Date.now()}.jpg`,
      glbSceneUrl: this.device.supports3D
        ? `${this.baseUrl}/static/renders/scene_${Date.now()}.glb`
        : undefined,
    }

    this.emit('outfit:loaded', result)
    this.emit('fit:report', fits)
    return result
  }

  /** Remove current outfit from avatar */
  unload(): this {
    this.outfit = {}
    this.emit('outfit:unloaded', null)
    return this
  }

  // ─── Export ──────────────────────────────────────────────────────────────

  /** Export avatar + current outfit as a 3D asset */
  async export(options: ExportOptions): Promise<ExportResult> {
    if (!this.avatar) throw new Error('Call loadAvatar() first')

    // Auto-tune LOD for device if not specified
    const lod = options.lod ?? (
      this.device.profile === 'meta-ray-ban'    ? 2 :
      this.device.profile === 'snap-spectacles' ? 2 :
      this.device.profile === 'generic-ar'      ? 1 : 0
    )

    const opts: ExportOptions = { ...options, lod }
    this.log(`Exporting as ${options.format} (LOD ${lod})`)

    let result: ExportResult
    switch (options.format) {
      case 'vrm':
        result = await exportVRM(this.avatar, this.outfit, opts, this.baseUrl, this.apiKey)
        break
      case 'usdz':
        result = await exportUSDZ(this.avatar, this.outfit, opts, this.baseUrl, this.apiKey)
        break
      case 'glb':
      default:
        result = await exportGLB(this.avatar, this.outfit, opts, this.baseUrl, this.apiKey)
    }

    this.emit('export:complete', result)
    return result
  }

  // ─── Events ──────────────────────────────────────────────────────────────

  on<T = unknown>(type: GlassesEventType, handler: EventHandler<T>): this {
    const list = this.handlers.get(type) ?? []
    this.handlers.set(type, [...list, handler as EventHandler])
    return this
  }

  off(type: GlassesEventType, handler: EventHandler): this {
    const list = this.handlers.get(type) ?? []
    this.handlers.set(type, list.filter(h => h !== handler))
    return this
  }

  private emit<T>(type: GlassesEventType, payload: T): void {
    const event: GlassesEvent<T> = { type, payload, timestamp: Date.now() }
    this.handlers.get(type)?.forEach(h => h(event as GlassesEvent))
  }

  // ─── Utils ───────────────────────────────────────────────────────────────

  private log(msg: string): void {
    if (this.debug) console.log(`[SiluetaGlassesSDK] ${msg}`)
  }

  /** SDK version */
  static readonly VERSION = '0.1.0'
}
