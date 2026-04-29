'use client'
import { useState } from 'react'
import { CommentThread } from './comment-thread'

interface WardrobeItem {
  id: string
  name: string | null
  color: string | null
  category: string
}

interface Author {
  id:        string
  firstName: string | null
  lastName:  string | null
}

interface Comment {
  id:        string
  content:   string
  createdAt: string
  user: { id: string; firstName: string | null }
}

interface OutfitShareCardProps {
  shareId:       string
  author:        Author
  outfit: {
    name?:       string | null
    topItem?:    WardrobeItem | null
    bottomItem?: WardrobeItem | null
    shoesItem?:  WardrobeItem | null
  }
  likesCount:    number
  commentsCount: number
  likedByMe:     boolean
  recentComments: Comment[]
  createdAt:     string
}

function colorDot(color: string | null) {
  if (!color) return '#d1d5db'
  const map: Record<string, string> = {
    black: '#1a1a1a', white: '#f5f5f5', grey: '#9ca3af', gray: '#9ca3af',
    red: '#ef4444', blue: '#3b82f6', green: '#22c55e', yellow: '#eab308',
    navy: '#1e3a5f', beige: '#d4b896', brown: '#92400e',
  }
  return map[color.toLowerCase()] ?? '#d1d5db'
}

export function OutfitShareCard({
  shareId, author, outfit,
  likesCount: initialLikes,
  commentsCount: initialCommentsCount,
  likedByMe: initialLiked,
  recentComments: initialComments,
  createdAt,
}: OutfitShareCardProps) {
  const [liked,         setLiked]         = useState(initialLiked)
  const [likes,         setLikes]         = useState(initialLikes)
  const [showComments,  setShowComments]  = useState(false)
  const [commentsCount, setCommentsCount] = useState(initialCommentsCount)

  const authorName = [author.firstName, author.lastName].filter(Boolean).join(' ') || 'Anonymous'

  const toggleLike = async () => {
    const optimistic = !liked
    setLiked(optimistic)
    setLikes(n => n + (optimistic ? 1 : -1))

    const res = await fetch(`/api/social/${shareId}/like`, { method: 'POST' })
    const data = await res.json()
    setLiked(data.liked)
    setLikes(data.likesCount)
  }

  const items = [outfit.topItem, outfit.bottomItem, outfit.shoesItem].filter(Boolean) as WardrobeItem[]

  return (
    <article className="bg-white border border-gray-200 rounded-2xl overflow-hidden hover:shadow-md transition-shadow">
      {/* Avatar strip */}
      <div className="flex items-center gap-3 px-4 pt-4 pb-3">
        <div className="w-8 h-8 rounded-full bg-black text-white flex items-center justify-center text-xs font-bold">
          {authorName[0]?.toUpperCase() ?? '?'}
        </div>
        <div className="flex-1">
          <p className="text-sm font-bold">{authorName}</p>
          <p className="text-[10px] text-gray-400">
            {new Date(createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </p>
        </div>
        <span className="text-xs text-gray-400">👗 Outfit</span>
      </div>

      {/* Outfit visual */}
      <div className="mx-4 mb-3 bg-gray-50 rounded-xl p-4">
        {outfit.name && (
          <p className="text-sm font-bold mb-2 text-center">{outfit.name}</p>
        )}
        <div className="flex justify-center gap-3">
          {items.length > 0 ? items.map(item => (
            <div key={item.id} className="text-center">
              <div className="w-10 h-10 rounded-full mx-auto border-2 border-white shadow-sm"
                style={{ backgroundColor: colorDot(item.color) }} />
              <p className="text-[9px] text-gray-500 mt-1 max-w-[64px] truncate">{item.name}</p>
            </div>
          )) : (
            <p className="text-gray-400 text-sm py-4">No items attached</p>
          )}
        </div>
      </div>

      {/* Actions row */}
      <div className="flex items-center gap-4 px-4 pb-3">
        <button
          onClick={toggleLike}
          className={`flex items-center gap-1.5 text-sm font-medium transition-all ${
            liked ? 'text-red-500' : 'text-gray-500 hover:text-red-400'
          }`}>
          {liked ? '❤️' : '🤍'} {likes}
        </button>

        <button
          onClick={() => setShowComments(v => !v)}
          className="flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-black transition-colors">
          💬 {commentsCount}
        </button>

        <button
          onClick={async () => {
            await navigator.clipboard.writeText(window.location.origin + `/s/${shareId}`)
          }}
          className="ml-auto text-gray-400 hover:text-black text-sm transition-colors">
          🔗 Share
        </button>
      </div>

      {/* Comments */}
      {showComments && (
        <div className="border-t border-gray-100 px-4 py-3">
          <CommentThread
            shareId={shareId}
            initialComments={initialComments}
            onNewComment={() => setCommentsCount(n => n + 1)}
          />
        </div>
      )}
    </article>
  )
}
