/**
 * @silueta/sdk — B2B Retailer & API SDK
 * Embed virtual try-on directly in any e-commerce product page.
 *
 * @version 0.1.0
 * @example
 * ```ts
 * import { SiluetaClient } from '@silueta/sdk'
 *
 * const client = new SiluetaClient({ apiKey: 'sk_live_...' })
 *
 * // Get user measurements for size recommendation
 * const profile = await client.users.getProfile(userId)
 *
 * // Recommend sizes for a product
 * const sizes = await client.products.recommendSize({
 *   userId,
 *   productId: 'prd_abc123',
 *   category: 'top',
 * })
 *
 * // Trigger virtual try-on in embedded widget
 * await client.tryOn.embed('#try-on-container', { userId, productId: 'prd_abc123' })
 * ```
 */

export const SDK_VERSION = '0.1.0'

// ─── Types ────────────────────────────────────────────────────────────────

export interface SiluetaClientOptions {
  apiKey:   string
  baseUrl?: string
  debug?:   boolean
}

export interface UserProfile {
  userId:       string
  measurements: {
    height?:        number
    chest?:         number
    waist?:         number
    hips?:          number
    shoulderWidth?: number
    inseam?:        number
  }
  bodyShape?: string
  skinTone?:  string
}

export interface SizeRecommendation {
  productId:       string
  recommendedSize: string
  confidence:      number   // 0–1
  fit:             'true_to_size' | 'runs_small' | 'runs_large'
  alternativeSize?: string
  note?:           string
}

export interface ProductPayload {
  id:       string
  name:     string
  category: 'top' | 'bottom' | 'shoes' | 'dress' | 'outerwear' | 'accessory'
  brand?:   string
  color?:   string
  meshUrl?: string   // 3D asset URL (GLB/VRM)
  imageUrl?: string
  sizes:    string[]
}

export interface TryOnEmbedOptions {
  userId:     string
  productId:  string
  onFitReady?: (result: { fit: string; size: string }) => void
}

// ─── Sub-clients ──────────────────────────────────────────────────────────

class UsersSubClient {
  constructor(
    private readonly base: string,
    private readonly key:  string,
  ) {}

  async getProfile(userId: string): Promise<UserProfile> {
    // MOCK: In production → GET {base}/v1/users/{userId}
    return {
      userId,
      measurements: { height: 170, chest: 90, waist: 74, hips: 94 },
    }
  }
}

class ProductsSubClient {
  constructor(
    private readonly base: string,
    private readonly key:  string,
  ) {}

  async register(product: ProductPayload): Promise<{ id: string; status: string }> {
    // MOCK: In production → POST {base}/v1/products
    return { id: product.id, status: 'registered' }
  }

  async recommendSize(params: {
    userId:     string
    productId:  string
    category:   ProductPayload['category']
  }): Promise<SizeRecommendation> {
    // MOCK: real implementation calls ML size-prediction model
    return {
      productId:       params.productId,
      recommendedSize: 'M',
      confidence:      0.91,
      fit:             'true_to_size',
      note:            'Based on your chest (90cm) and waist (74cm) measurements.',
    }
  }
}

class TryOnSubClient {
  constructor(
    private readonly base: string,
    private readonly key:  string,
  ) {}

  /**
   * Embed the SILUETA try-on widget into a DOM element.
   * The widget renders the user's avatar wearing the given product.
   */
  embed(selector: string, options: TryOnEmbedOptions): void {
    // MOCK: In production → injects an <iframe> or Web Component with the 3D scene
    if (typeof document === 'undefined') return // SSR guard
    const el = document.querySelector(selector)
    if (!el) return

    el.innerHTML = `
      <div style="
        width:100%;min-height:400px;background:#f9fafb;border-radius:16px;
        display:flex;align-items:center;justify-content:center;flex-direction:column;gap:12px;
        font-family:sans-serif;color:#374151;
      ">
        <div style="font-size:56px">🧍</div>
        <p style="font-weight:700;margin:0">SILUETA Try-On</p>
        <p style="font-size:13px;color:#9ca3af;margin:0">
          Product: ${options.productId} · User: ${options.userId}
        </p>
        <p style="font-size:11px;color:#d1d5db;margin:0">
          Powered by @silueta/sdk v${SDK_VERSION}
        </p>
      </div>
    `
  }
}

// ─── Main client ─────────────────────────────────────────────────────────

export class SiluetaClient {
  readonly users:    UsersSubClient
  readonly products: ProductsSubClient
  readonly tryOn:    TryOnSubClient

  private readonly debug: boolean

  constructor(private readonly options: SiluetaClientOptions) {
    this.debug    = options.debug ?? false
    this.users    = new UsersSubClient(this.baseUrl, options.apiKey)
    this.products = new ProductsSubClient(this.baseUrl, options.apiKey)
    this.tryOn    = new TryOnSubClient(this.baseUrl, options.apiKey)
  }

  get baseUrl(): string {
    return this.options.baseUrl ?? 'https://api.silueta.app'
  }
}
