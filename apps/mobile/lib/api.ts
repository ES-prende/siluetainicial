// SILUETA Mobile API client
// Points to Next.js backend — update BASE_URL for production

const BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000'

async function request<T>(
  path: string,
  options: RequestInit = {},
  token?: string,
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> ?? {}),
  }
  if (token) headers['Authorization'] = `Bearer ${token}`

  const res = await fetch(`${BASE_URL}${path}`, { ...options, headers })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }))
    throw new Error(err.error ?? 'Request failed')
  }
  return res.json() as Promise<T>
}

// ─── Wardrobe ────────────────────────────────────────
export const getWardrobe = (token: string, params = '') =>
  request<{ items: unknown[]; pagination: unknown }>(`/api/wardrobe${params}`, {}, token)

export const getWardrobeStats = (token: string) =>
  request<{ stats: unknown; alerts: unknown[] }>('/api/wardrobe/stats', {}, token)

// ─── Outfits ─────────────────────────────────────────
export const getOutfits = (token: string) =>
  request<{ outfits: unknown[] }>('/api/outfits', {}, token)

export const createOutfit = (token: string, body: object) =>
  request<{ outfit: unknown }>('/api/outfits', { method: 'POST', body: JSON.stringify(body) }, token)

// ─── Recommendations ──────────────────────────────────
export const getRecommendations = (
  token: string,
  body: { occasion: string; weather: string; mood: string },
) =>
  request<{ recommendations: unknown[]; meta: unknown }>(
    '/api/recommendations',
    { method: 'POST', body: JSON.stringify(body) },
    token,
  )

// ─── Social ───────────────────────────────────────────
export const getFeed = (token: string, type = 'discover') =>
  request<{ feed: unknown[]; pagination: unknown }>(`/api/social/feed?type=${type}`, {}, token)

export const toggleLike = (token: string, shareId: string) =>
  request<{ liked: boolean; likesCount: number }>(
    `/api/social/${shareId}/like`,
    { method: 'POST' },
    token,
  )

export const postComment = (token: string, shareId: string, content: string) =>
  request<{ comment: unknown }>(
    `/api/social/${shareId}/comments`,
    { method: 'POST', body: JSON.stringify({ content }) },
    token,
  )

export const shareOutfit = (token: string, outfitId: string) =>
  request<{ share: unknown }>(
    '/api/social/share',
    { method: 'POST', body: JSON.stringify({ outfitId }) },
    token,
  )

// ─── Body ─────────────────────────────────────────────
export const getBodyTimeline = (token: string) =>
  request<{ timeline: unknown[]; isMock: boolean }>('/api/body-timeline', {}, token)

// ─── Sustainability ────────────────────────────────────
export const getSustainability = (token: string) =>
  request<{ items: unknown[]; summary: unknown }>('/api/sustainability', {}, token)

// ─── Calendar ─────────────────────────────────────────
export const getCalendarPredictions = (token: string) =>
  request<{ week: unknown[] }>('/api/calendar/predictions', {}, token)
