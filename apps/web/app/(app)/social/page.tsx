'use client'
import { useEffect, useState } from 'react'
import { OutfitShareCard } from '@/components/social/outfit-share-card'

interface FeedItem {
  id:            string
  createdAt:     string
  likedByMe:     boolean
  likesCount:    number
  commentsCount: number
  sharedByUser:  { id: string; firstName: string | null; lastName: string | null }
  outfit: {
    name?:       string | null
    topItem?:    { id: string; name: string | null; color: string | null; category: string } | null
    bottomItem?: { id: string; name: string | null; color: string | null; category: string } | null
    shoesItem?:  { id: string; name: string | null; color: string | null; category: string } | null
  }
  comments: Array<{
    id: string; content: string; createdAt: string
    user: { id: string; firstName: string | null }
  }>
}

interface PaginationInfo {
  total: number; page: number; pages: number
}

export default function SocialPage() {
  const [feed,       setFeed]       = useState<FeedItem[]>([])
  const [loading,    setLoading]    = useState(true)
  const [tab,        setTab]        = useState<'following' | 'discover'>('discover')
  const [pagination, setPagination] = useState<PaginationInfo | null>(null)
  const [followCount, setFollowCount] = useState(0)

  const load = async (type: 'following' | 'discover') => {
    setLoading(true)
    try {
      const res  = await fetch(`/api/social/feed?type=${type}`)
      const data = await res.json()
      setFeed(data.feed ?? [])
      setPagination(data.pagination ?? null)
      setFollowCount(data.followingCount ?? 0)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load(tab) }, [tab])

  return (
    <div className="max-w-2xl mx-auto py-10 px-4 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Community</h1>
          <p className="text-gray-500 text-sm mt-1">Style inspiration from the SILUETA community.</p>
        </div>
        <a href="/app/try-on"
          className="bg-black text-white px-4 py-2 rounded-xl text-sm font-bold hover:opacity-90">
          + Share outfit
        </a>
      </div>

      {/* Tab toggle */}
      <div className="flex gap-2 bg-gray-100 p-1 rounded-xl w-fit">
        {(['discover', 'following'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-5 py-1.5 rounded-lg text-sm font-medium capitalize transition-all ${
              tab === t ? 'bg-white shadow text-black' : 'text-gray-500'
            }`}>
            {t === 'following' ? `👥 Following (${followCount})` : '🌍 Discover'}
          </button>
        ))}
      </div>

      {/* Empty — following but no follows yet */}
      {!loading && tab === 'following' && followCount === 0 && (
        <div className="text-center py-16 space-y-3">
          <p className="text-4xl">👥</p>
          <p className="font-bold">You're not following anyone yet</p>
          <p className="text-sm text-gray-500">Switch to Discover to find people to follow.</p>
          <button onClick={() => setTab('discover')}
            className="bg-black text-white px-5 py-2 rounded-xl text-sm font-bold hover:opacity-90">
            Explore →
          </button>
        </div>
      )}

      {/* Feed */}
      {loading ? (
        <div className="space-y-4">
          {[1,2,3].map(i => (
            <div key={i} className="h-48 bg-gray-100 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : feed.length === 0 ? (
        <div className="text-center py-16 space-y-2">
          <p className="text-4xl">👗</p>
          <p className="font-bold">No outfits here yet</p>
          <p className="text-sm text-gray-500">Be the first to share your look!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {feed.map(item => (
            <OutfitShareCard
              key={item.id}
              shareId={item.id}
              author={item.sharedByUser}
              outfit={item.outfit}
              likesCount={item.likesCount}
              commentsCount={item.commentsCount}
              likedByMe={item.likedByMe}
              recentComments={item.comments}
              createdAt={item.createdAt}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination && pagination.pages > 1 && (
        <p className="text-center text-xs text-gray-400">
          Showing page {pagination.page} of {pagination.pages} · {pagination.total} shares
        </p>
      )}
    </div>
  )
}
